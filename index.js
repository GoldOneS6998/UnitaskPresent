"use strict";

const key = "unitask.entregas.v1";
const $ = id => document.getElementById(id);
const form = $("taskForm");
const editor = $("editor");
let current = null;
let filter = "all";

function dateKey(offset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  const pad = n => String(n).padStart(2, "0");
  return [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join("-");
}

function exampleTasks() {
  return [
    ["Entregar el prototipo de la app", "Diseño de interfaces", 0],
    ["Resolver ejercicios de integrales", "Cálculo", 1],
    ["Documentar la API del equipo", "Desarrollo web", 3],
    ["Preparar la exposición final", "Comunicación", 5],
    ["Revisar el diagrama de clases", "Desarrollo web", -1, true],
  ].map(([title, subject, offset, done = false]) => ({ title, subject, due: dateKey(offset), done }));
}

function storageError() {
  $("storage").textContent = "No se pudo usar el almacenamiento local. Tus cambios durarán hasta cerrar la página.";
}

function load() {
  try {
    const saved = localStorage.getItem(key);
    if (saved === null) {
      const initial = exampleTasks();
      localStorage.setItem(key, JSON.stringify(initial));
      return initial;
    }
    const list = JSON.parse(saved);
    if (Array.isArray(list) && list.every(task =>
      task && typeof task.title === "string" && typeof task.subject === "string" &&
      typeof task.done === "boolean" && /^\d{4}-\d\d-\d\d$/.test(task.due) &&
      Number.isFinite(Date.parse(task.due)))) return list;
  } catch {
    storageError();
    return exampleTasks();
  }
  return [];
}

let tasks = load();
const checks = new WeakMap();

function save() {
  try {
    localStorage.setItem(key, JSON.stringify(tasks));
  } catch {
    storageError();
  }
  render();
}

function dueLabel(value) {
  if (value === dateKey()) return "Hoy";
  if (value === dateKey(1)) return "Mañana";
  const options = { day: "numeric", month: "short" };
  if (value.slice(0, 4) !== dateKey().slice(0, 4)) options.year = "numeric";
  return new Date(value + "T12:00:00").toLocaleDateString("es-MX", options);
}

function edit(task) {
  current = task;
  $("editorTitle").textContent = task ? "Editar tarea" : "Nueva tarea";
  form.elements.title.value = task?.title ?? "";
  form.elements.subject.value = task?.subject ?? "";
  form.elements.due.value = task?.due ?? dateKey();
  $("remove").hidden = !task;
  editor.showModal();
}

function render() {
  const completed = tasks.filter(task => task.done).length;
  $("progress").max = tasks.length || 1;
  $("progress").value = completed;
  $("progressText").textContent = tasks.length
    ? "Tareas completadas · " + completed + " de " + tasks.length
    : "Agrega tu primera tarea para empezar.";
  $("today").dateTime = dateKey();
  $("today").textContent = new Date().toLocaleDateString("es-MX", { dateStyle: "full" });
  for (const button of $("filters").children) {
    button.setAttribute("aria-pressed", String(button.dataset.filter === filter));
  }

  const subjects = [...new Set(tasks.map(task => task.subject))];
  $("subjects").replaceChildren(...subjects.map(name => new Option(name, name)));
  const visible = tasks.filter(task => filter === "all" || task.done === (filter === "done"));
  visible.sort((a, b) => Number(a.done) - Number(b.done) || a.due.localeCompare(b.due));
  $("empty").hidden = visible.length > 0;
  $("empty").textContent = filter === "done" ? "Todavía no has marcado ninguna tarea como lista."
    : tasks.length ? "Ya terminaste todas tus entregas." : "Aquí aparecerán tus próximas entregas.";

  $("tasks").replaceChildren(...visible.map(task => {
    const row = $("row").content.firstElementChild.cloneNode(true);
    const check = row.querySelector(".check");
    checks.set(task, check);
    check.checked = task.done;
    check.setAttribute("aria-label", "Completada: " + task.title);
    check.onchange = () => {
      task.done = check.checked;
      const index = visible.indexOf(task);
      save();
      const shown = $("tasks").querySelectorAll(".check");
      const next = filter === "all" ? checks.get(task) : shown[Math.min(index, shown.length - 1)];
      (next || $("filters").querySelector('[aria-pressed="true"]')).focus({ preventScroll: true });
    };
    const editButton = row.querySelector(".edit");
    editButton.onclick = () => edit(task);
    editButton.title = "Editar tarea";
    row.querySelector(".name").textContent = task.title;
    const subject = row.querySelector(".subject");
    subject.textContent = task.subject;
    subject.dataset.tone = subjects.indexOf(task.subject) % 4;
    const date = row.querySelector("time");
    date.dateTime = task.due;
    const overdue = !task.done && task.due < dateKey();
    date.textContent = (overdue ? "Venció el " : "") + dueLabel(task.due);
    date.classList.toggle("soon", !task.done && task.due <= dateKey());
    return row;
  }));
}

$("add").onclick = () => edit(null);
$("cancel").onclick = () => editor.close();
$("filters").onclick = event => {
  const chosen = event.target.dataset.filter;
  if (!chosen) return;
  filter = chosen;
  render();
};
$("remove").onclick = () => {
  if (!current || !window.confirm("¿Eliminar esta tarea?")) return;
  tasks = tasks.filter(task => task !== current);
  editor.close();
  save();
  $("add").focus();
};
form.onsubmit = event => {
  event.preventDefault();
  const fields = Object.fromEntries(new FormData(form));
  fields.title = fields.title.trim();
  fields.subject = fields.subject.trim();
  if (!fields.title || !fields.subject) return;
  if (current) Object.assign(current, fields);
  else {
    tasks.push({ ...fields, done: false });
    if (filter === "done") filter = "pending";
  }
  editor.close();
  save();
  $("add").focus();
};

window.addEventListener("storage", event => {
  if (event.key === key && !editor.open) {
    tasks = load();
    render();
  }
});
render();
