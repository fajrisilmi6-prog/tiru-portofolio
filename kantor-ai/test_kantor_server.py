import json
import tempfile
import threading
import unittest
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import Request, urlopen

import kantor_server


class KantorServerTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.run_dir = Path(self.tmp.name)
        self.orig_run_dir = kantor_server.RUN_DIR
        self.orig_start = kantor_server.start_task
        kantor_server.RUN_DIR = self.run_dir
        kantor_server.TASKS.clear()
        self.server = kantor_server.ThreadingHTTPServer(("127.0.0.1", 0), kantor_server.KantorHandler)
        self.port = self.server.server_address[1]
        self.origin = f"http://127.0.0.1:{self.port}"
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()

    def tearDown(self):
        self.server.shutdown()
        self.server.server_close()
        kantor_server.RUN_DIR = self.orig_run_dir
        kantor_server.start_task = self.orig_start
        self.tmp.cleanup()

    def post(self, body, origin=None):
        headers = {"Content-Type": "application/json"}
        if origin is not None:
            headers["Origin"] = origin
        req = Request(f"{self.origin}/api/tasks", data=json.dumps(body).encode(), method="POST", headers=headers)
        return urlopen(req)

    def test_rejects_blank_prompt(self):
        with self.assertRaises(HTTPError) as cm:
            self.post({"prompt": "   "}, origin=self.origin)
        self.assertEqual(cm.exception.code, 400)

    def test_rejects_foreign_origin(self):
        with self.assertRaises(HTTPError) as cm:
            self.post({"prompt": "halo"}, origin="http://evil.example")
        self.assertEqual(cm.exception.code, 403)

    def test_rejects_missing_origin(self):
        with self.assertRaises(HTTPError) as cm:
            self.post({"prompt": "halo"}, origin=None)
        self.assertEqual(cm.exception.code, 403)

    def test_creates_task_and_reads_result(self):
        def fake_start(prompt, task_id):
            kantor_server.save_task(task_id, {**kantor_server.TASKS[task_id], "status": "done", "output": "hasil tes"})
        kantor_server.start_task = fake_start
        def fake_start(prompt, task_id):
            kantor_server.save_task(task_id, {"id": task_id, "status": "done", "prompt": prompt, "output": "hasil tes", "files": []})
        kantor_server.start_task = fake_start
        with self.post({"prompt": "Buat ringkasan"}, origin=self.origin) as res:
            self.assertEqual(res.status, 202)
            task_id = json.loads(res.read())["id"]
        self.assertRegex(task_id, r"^[a-f0-9]{32}$")
        for _ in range(50):
            with urlopen(f"{self.origin}/api/tasks/{task_id}") as res:
                task = json.loads(res.read())
            if task["status"] == "done":
                break
            threading.Event().wait(0.05)
        self.assertEqual(task["status"], "done")
        self.assertEqual(task["output"], "hasil tes")

    def test_rejects_traversal_in_files(self):
        task_id = "a" * 32
        (self.run_dir / task_id).mkdir()
        (self.run_dir / "secret.txt").write_text("rahasia")
        with self.assertRaises(HTTPError) as cm:
            urlopen(f"{self.origin}/api/tasks/{task_id}/files/../../secret.txt")
        self.assertIn(cm.exception.code, (400, 404))


if __name__ == "__main__":
    unittest.main()
