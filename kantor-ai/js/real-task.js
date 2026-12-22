const form = document.querySelector("#task-form");
const input = document.querySelector("#task-input");
if (form && input) {
  const panel = document.querySelector("#panel-task");
  const result = document.createElement("section");
  result.id = "real-task-result";
  result.className = "real-task-result";
  result.setAttribute("aria-live", "polite");
  result.hidden = true;
  form.insertAdjacentElement("afterend", result);

  const render = (task) => {
    result.replaceChildren();
    result.hidden = false;
    const heading = document.createElement("h3");
    heading.textContent = task.status === "running" ? "Hermes sedang mengerjakan" : task.status === "done" ? "Hasil kerja" : "Tugas gagal";
    const status = document.createElement("p");
    status.className = "real-task-status";
    status.textContent = `${task.status.toUpperCase()} · ${task.prompt}`;
    result.append(heading, status);
    if (task.status === "running") {
      const progress = document.createElement("p");
      progress.textContent = "Hermes menjalankan tugas dengan tools nyata. Tunggu hasilnya di sini…";
      result.append(progress);
    } else {
      const output = document.createElement("pre");
      output.textContent = task.output || task.error || "Hermes tidak mengembalikan teks.";
      result.append(output);
      for (const name of task.files || []) {
        const link = document.createElement("a");
        link.href = `/api/tasks/${encodeURIComponent(task.id)}/files/${name.split("/").map(encodeURIComponent).join("/")}`;
        link.textContent = `Unduh ${name}`;
        link.className = "real-task-file";
        link.download = name.split("/").at(-1);
        result.append(link);
      }
    }
  };

  const getTask = async (id) => {
    const response = await fetch(`/api/tasks/${encodeURIComponent(id)}`, { cache: "no-store" });
    if (!response.ok) throw new Error(`Server status ${response.status}`);
    return response.json();
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    event.stopImmediatePropagation();
    const prompt = input.value.trim();
    if (!prompt) return;
    if (prompt.length > 8000) {
      render({ status: "failed", prompt: "Tugas terlalu panjang (maksimal 8.000 karakter).", error: "" });
      return;
    }
    const button = form.querySelector("button[type=submit]");
    button.disabled = true;
    input.disabled = true;
    result.hidden = false;
    result.textContent = "Mengirim tugas ke Hermes…";
    window.dispatchEvent(new CustomEvent("kantor-real-task", { detail: { active: true, prompt } }));
    try {
      const response = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      const accepted = await response.json();
      if (!response.ok) throw new Error(accepted.error || `Server status ${response.status}`);
      input.value = "";
      let task = accepted;
      render({ ...task, prompt, status: "running" });
      while (task.status === "running" || task.status === "submitted") {
        await new Promise((resolve) => setTimeout(resolve, 2000));
        task = await getTask(accepted.id);
        render(task);
      }
    } catch (error) {
      render({ status: "failed", prompt, error: `Tidak bisa menyelesaikan tugas: ${error.message}` });
    } finally {
      window.dispatchEvent(new CustomEvent("kantor-real-task", { detail: { active: false } }));
      button.disabled = false;
      input.disabled = false;
      input.focus();
    }
  }, true);
}
