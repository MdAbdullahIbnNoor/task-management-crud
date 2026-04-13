const API = "http://localhost:5000/api/tasks";

async function fetchTasks() {
  const res = await fetch(API);
  const tasks = await res.json();

  const list = document.getElementById("taskList");
  list.innerHTML = "";

  tasks.forEach(task => {
    const li = document.createElement("li");

    if (task.completed) {
      li.classList.add("completed");
    }

    li.innerHTML = `
      <span>${task.title}</span>
      <div class="task-buttons">
        <button class="complete" onclick="toggleTask('${task._id}', ${task.completed})">
          ✔
        </button>
        <button onclick="deleteTask('${task._id}')">
          ❌
        </button>
      </div>
    `;

    list.appendChild(li);
  });
}

// ADD TASK
async function addTask() {
  const input = document.getElementById("taskInput");

  if (!input.value.trim()) return alert("Task cannot be empty!");

  await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: input.value })
  });

  input.value = "";
  fetchTasks();
}

// DELETE
async function deleteTask(id) {
  await fetch(`${API}/${id}`, { method: "DELETE" });
  fetchTasks();
}

// TOGGLE COMPLETE
async function toggleTask(id, currentStatus) {
  await fetch(`${API}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ completed: !currentStatus })
  });

  fetchTasks();
}

fetchTasks();