const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const deadlineInput = document.getElementById("todo-deadline");
const list = document.getElementById("todo-list");
const counter = document.getElementById("task-counter");

// Pakai key 'todos_v3' untuk struktur data otomatis
let todos = JSON.parse(localStorage.getItem("todos_v3")) || [];

function saveAndRender() {
  localStorage.setItem("todos_v3", JSON.stringify(todos));
  renderTodos();
}

// Hitung prioritas & teks sisa hari otomatis berdasarkan deadline
function getAutoPriority(dateString) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [year, month, day] = dateString.split("-").map(Number);
  const deadline = new Date(year, month - 1, day);
  deadline.setHours(0, 0, 0, 0);

  const diffTime = deadline - today;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return { label: "Penting", note: "Terlewat!" };
  } else if (diffDays === 0) {
    return { label: "Penting", note: "Hari ini" };
  } else if (diffDays === 1) {
    return { label: "Penting", note: "Besok" };
  } else if (diffDays <= 4) {
    return { label: "Sedang", note: `${diffDays} hari lagi` };
  } else {
    return { label: "Rendah", note: `${diffDays} hari lagi` };
  }
}

function formatDate(dateString) {
  if (!dateString) return "-";
  const [year, month, day] = dateString.split("-").map(Number);
  const dateObj = new Date(year, month - 1, day);
  return dateObj.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

function renderTodos() {
  list.innerHTML = "";

  const remaining = todos.filter((todo) => !todo.completed).length;
  counter.textContent = `${remaining} tugas tersisa`;

  todos.forEach((todo, index) => {
    const li = document.createElement("li");

    const leftDiv = document.createElement("div");
    leftDiv.className = "todo-left";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = todo.completed;
    checkbox.addEventListener("change", () => {
      todos[index].completed = checkbox.checked;
      saveAndRender();
    });

    const infoDiv = document.createElement("div");
    infoDiv.className = "todo-info";

    const span = document.createElement("span");
    span.textContent = todo.text;
    span.className = `task-text ${todo.completed ? "completed" : ""}`;

    // Hitung prioritas secara real-time setiap kali ditampilkan
    const autoPriority = getAutoPriority(todo.deadline);

    const metaDiv = document.createElement("div");
    metaDiv.className = "meta-info";

    const priorityBadge = document.createElement("span");
    priorityBadge.textContent = autoPriority.label;
    priorityBadge.className = `badge ${autoPriority.label}`;

    const deadlineSpan = document.createElement("span");
    deadlineSpan.textContent = `${formatDate(todo.deadline)} (${autoPriority.note})`;

    metaDiv.appendChild(priorityBadge);
    metaDiv.appendChild(deadlineSpan);

    infoDiv.appendChild(span);
    infoDiv.appendChild(metaDiv);

    leftDiv.appendChild(checkbox);
    leftDiv.appendChild(infoDiv);

    const delBtn = document.createElement("button");
    delBtn.textContent = "Hapus";
    delBtn.className = "delete-btn";
    delBtn.addEventListener("click", () => {
      todos.splice(index, 1);
      saveAndRender();
    });

    li.appendChild(leftDiv);
    li.appendChild(delBtn);
    list.appendChild(li);
  });
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = input.value.trim();
  const deadline = deadlineInput.value;

  if (!text || !deadline) return;

  todos.push({
    text,
    deadline,
    completed: false
  });

  saveAndRender();
  form.reset();
});

renderTodos();
