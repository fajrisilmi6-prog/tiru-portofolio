"""Tailnet-only task runner for the Kantor AI static UI."""
from __future__ import annotations

import json
import os
import re
import subprocess
import threading
import uuid
from datetime import datetime, timezone
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlparse

ROOT = Path(__file__).resolve().parents[1]
RUN_DIR = Path.home() / ".hermes" / "cache" / "kantor-ai-jobs"
TASKS: dict[str, dict] = {}
LOCK = threading.RLock()
TASK_RE = re.compile(r"[a-f0-9]{32}")
MAX_PROMPT = 8000


def save_task(task_id: str, task: dict) -> None:
    with LOCK:
        TASKS[task_id] = task
        task_dir = RUN_DIR / task_id
        task_dir.mkdir(parents=True, exist_ok=True)
        (task_dir / "task.json").write_text(json.dumps(task, ensure_ascii=False), encoding="utf-8")


def start_task(prompt: str, task_id: str) -> None:
    task_dir = RUN_DIR / task_id
    task_dir.mkdir(parents=True, exist_ok=True)
    existing = TASKS.get(task_id, {})
    save_task(task_id, {
        "id": task_id, "status": "running", "prompt": prompt,
        "created_at": existing.get("created_at") or datetime.now(timezone.utc).isoformat(),
        "output": "", "error": "", "files": [],
    })
    query = (
        "Kerjakan tugas berikut sampai menghasilkan artefak nyata yang bisa diverifikasi. "
        "Gunakan tool yang tersedia (web, terminal, file, browser, code_execution) bila relevan. "
        "Simpan semua file hasil hanya di direktori kerja saat ini. Jangan mengaku menjalankan "
        "sesuatu yang tidak benar-benar kamu jalankan. Jika ada blocker, jelaskan blocker dan "
        "apa yang sudah berhasil. Di akhir, rangkum hasil, file yang dibuat (path relatif), dan "
        "verifikasi/tests yang benar-benar dijalankan.\n\nTUGAS USER:\n" + prompt
    )
    query_path = task_dir / "request.txt"
    query_path.write_text(query, encoding="utf-8")
    try:
        proc = subprocess.run(
            ["hermes", "chat", "--query-file", str(query_path), "--oneshot", "-Q",
             "--format", "text", "--run-budget", "900", "--in", str(task_dir),
             "--source", "tool"],
            cwd=task_dir, capture_output=True, text=True, timeout=960, check=False,
            env={**os.environ, "NO_COLOR": "1"},
        )
        output = (proc.stdout or "").strip()
        stderr = (proc.stderr or "").strip()
        status = "done" if proc.returncode == 0 and output else "failed"
        if status == "failed":
            details = output or stderr or f"Hermes keluar dengan exit code {proc.returncode}."
            output = details[-20000:]
        files = sorted(
            p.relative_to(task_dir).as_posix() for p in task_dir.rglob("*")
            if p.is_file() and p.name not in {"task.json", "request.txt"}
        )
        save_task(task_id, {**TASKS[task_id], "status": status, "output": output[-30000:],
                           "error": stderr[-4000:] if status == "failed" else "", "files": files,
                           "finished_at": datetime.now(timezone.utc).isoformat(),
                           "exit_code": proc.returncode})
    except subprocess.TimeoutExpired:
        save_task(task_id, {**TASKS[task_id], "status": "failed", "error": "Melewati batas 16 menit; hentikan proses dan pecah tugas.", "finished_at": datetime.now(timezone.utc).isoformat()})
    except OSError as exc:
        save_task(task_id, {**TASKS[task_id], "status": "failed", "error": f"Tidak bisa menjalankan Hermes: {exc}", "finished_at": datetime.now(timezone.utc).isoformat()})


class KantorHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def log_message(self, fmt, *args):
        print(f"[{self.log_date_time_string()}] {fmt % args}", flush=True)

    def json_response(self, code: int, data: dict) -> None:
        body = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        if self.path != "/api/tasks":
            return self.json_response(404, {"error": "Endpoint tidak ditemukan."})
        origin = self.headers.get("Origin")
        host = self.headers.get("Host")
        if not origin or not host or urlparse(origin).netloc.lower() != host.lower():
            return self.json_response(403, {"error": "Origin tidak diizinkan."})
        try:
            size = int(self.headers.get("Content-Length", "0"))
            if size < 1 or size > 12000:
                return self.json_response(413, {"error": "Ukuran permintaan tidak valid."})
            payload = json.loads(self.rfile.read(size))
            prompt = payload.get("prompt") if isinstance(payload, dict) else None
        except (ValueError, json.JSONDecodeError):
            return self.json_response(400, {"error": "JSON tidak valid."})
        if not isinstance(prompt, str) or not prompt.strip() or len(prompt.strip()) > MAX_PROMPT:
            return self.json_response(400, {"error": f"Tugas harus berisi 1–{MAX_PROMPT} karakter."})
        task_id = uuid.uuid4().hex
        save_task(task_id, {
            "id": task_id, "status": "submitted", "prompt": prompt.strip(),
            "created_at": datetime.now(timezone.utc).isoformat(),
            "output": "", "error": "", "files": [],
        })
        threading.Thread(target=start_task, args=(prompt.strip(), task_id), daemon=True).start()
        self.json_response(202, {"id": task_id, "status": "submitted"})

    def do_GET(self):
        parts = self.path.split("?")[0].split("/")
        if len(parts) == 4 and parts[:3] == ["", "api", "tasks"]:
            task_id = parts[3]
            if not TASK_RE.fullmatch(task_id):
                return self.json_response(404, {"error": "Tugas tidak ditemukan."})
            with LOCK:
                task = TASKS.get(task_id)
            if task is None:
                file = RUN_DIR / task_id / "task.json"
                if file.is_file():
                    task = json.loads(file.read_text(encoding="utf-8"))
            if task is None:
                return self.json_response(404, {"error": "Tugas tidak ditemukan."})
            return self.json_response(200, task)
        if len(parts) >= 5 and parts[:3] == ["", "api", "tasks"] and parts[4] == "files":
            task_id = parts[3]
            rel = unquote("/".join(parts[5:]))
            candidate = (RUN_DIR / task_id / rel).resolve()
            base = (RUN_DIR / task_id).resolve()
            if not TASK_RE.fullmatch(task_id) or not rel or base not in candidate.parents or not candidate.is_file():
                return self.json_response(404, {"error": "File tidak ditemukan."})
            return self.send_file(candidate)
        return super().do_GET()

    def send_file(self, path: Path) -> None:
        body = path.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", "application/octet-stream")
        self.send_header("Content-Disposition", f'attachment; filename="{path.name.replace(chr(34), "")}"')
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


if __name__ == "__main__":
    RUN_DIR.mkdir(parents=True, exist_ok=True)
    server = ThreadingHTTPServer((os.getenv("KANTOR_HOST", "127.0.0.1"), int(os.getenv("KANTOR_PORT", "18926"))), KantorHandler)
    print(f"Kantor AI server aktif di {server.server_address}; hasil di {RUN_DIR}", flush=True)
    server.serve_forever()
