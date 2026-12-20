const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskPriority = document.getElementById("task-priority");
const taskList = document.getElementById("task-list");
const emptyMessage = document.getElementById("empty-message");
const taskCounter = document.getElementById("task-counter");
const taskFilter = document.getElementById("task-filter");
const prioritySort = document.getElementById("priority-sort");
const clearCompletedButton = document.getElementById("clear-completed");
const themeToggle = document.getElementById("theme-toggle");

const TASKS_KEY = "tasks";
const FILTER_KEY = "todo-filter";
const THEME_KEY = "todo-theme";
const PRIORITIES = ["low", "medium", "high"];
const PRIORITY_RANK = { low: 0, medium: 1, high: 2 };

let tasks = [];

try {
  const savedTasks = JSON.parse(localStorage.getItem(TASKS_KEY) || "[]");
  if (Array.isArray(savedTasks)) {
    tasks = savedTasks;
  }
} catch (error) {
  console.error("Could not load saved tasks:", error);
}

const savedFilter = localStorage.getItem(FILTER_KEY);
if (["all", "active", "completed"].includes(savedFilter)) {
  taskFilter.value = savedFilter;
}

function saveTasks() {
  localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
}

function renderTasks() {
  const filter = taskFilter.value;
  taskList.innerHTML = "";

  const visibleTasks = tasks
    .map((task, index) => ({ task, index }))
    .filter(({ task }) => {
      if (filter === "active") return !task.completed;
      if (filter === "completed") return task.completed;
      return true;
    });

  if (prioritySort.value !== "original") {
    const direction = prioritySort.value === "high-first" ? -1 : 1;

    visibleTasks.sort((a, b) => {
      const rankA = PRIORITY_RANK[a.task.priority] ?? PRIORITY_RANK.medium;
      const rankB = PRIORITY_RANK[b.task.priority] ?? PRIORITY_RANK.medium;

      return direction * (rankA - rankB) || a.index - b.index;
    });
  }

  emptyMessage.hidden = visibleTasks.length > 0;

  if (visibleTasks.length === 0) {
    if (filter === "active") {
      emptyMessage.textContent = "No active tasks.";
    } else if (filter === "completed") {
      emptyMessage.textContent = "No completed tasks.";
    } else {
      emptyMessage.textContent = "Add your first task above!";
    }
  }

  const completedCount = tasks.filter((task) => task.completed).length;
  const remainingCount = tasks.length - completedCount;
  const taskWord = tasks.length === 1 ? "task" : "tasks";

  taskCounter.textContent =
    tasks.length === 0
      ? "No tasks yet"
      : `${completedCount} of ${tasks.length} ${taskWord} completed; ${remainingCount} remaining`;

  clearCompletedButton.disabled = completedCount === 0;

  visibleTasks.forEach(({ task, index }) => {
    const listItem = document.createElement("li");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", `Mark ${task.text} as completed`);

    checkbox.addEventListener("change", function () {
      tasks[index].completed = checkbox.checked;
      saveTasks();
      renderTasks();
    });

    const taskText = document.createElement("span");
    taskText.textContent = task.text;

    if (task.completed) {
      taskText.classList.add("completed");
    }

    const prioritySelect = document.createElement("select");
    prioritySelect.setAttribute("aria-label", `Priority for ${task.text}`);

    PRIORITIES.forEach((priority) => {
      const option = document.createElement("option");
      option.value = priority;
      option.textContent = priority[0].toUpperCase() + priority.slice(1);
      prioritySelect.appendChild(option);
    });

    // Tasks saved before priorities were added default to Medium.
    prioritySelect.value = PRIORITIES.includes(task.priority)
      ? task.priority
      : "medium";

    prioritySelect.addEventListener("change", function () {
      tasks[index].priority = prioritySelect.value;
      saveTasks();
      renderTasks();
    });

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.textContent = "Edit";
    editButton.setAttribute("aria-label", `Edit ${task.text}`);

    editButton.addEventListener("click", function () {
      const editedText = prompt("Edit your task:", task.text);

      if (editedText !== null && editedText.trim() !== "") {
        tasks[index].text = editedText.trim();
        saveTasks();
        renderTasks();
      }
    });

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.setAttribute("aria-label", `Delete ${task.text}`);

    deleteButton.addEventListener("click", function () {
      tasks.splice(index, 1);
      saveTasks();
      renderTasks();
    });

    listItem.append(
      checkbox,
      taskText,
      prioritySelect,
      editButton,
      deleteButton,
    );
    taskList.appendChild(listItem);
  });
}

function setTheme(dark) {
  document.documentElement.classList.toggle("dark", dark);
  themeToggle.textContent = dark
    ? "Switch to light mode"
    : "Switch to dark mode";
  localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
}

taskForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const text = taskInput.value.trim();
  if (text === "") return;

  tasks.push({
    text,
    completed: false,
    priority: taskPriority.value,
  });

  saveTasks();
  renderTasks();

  taskInput.value = "";
  taskInput.focus();
});

taskFilter.addEventListener("change", function () {
  localStorage.setItem(FILTER_KEY, taskFilter.value);
  renderTasks();
});

prioritySort.addEventListener("change", renderTasks);

clearCompletedButton.addEventListener("click", function () {
  tasks = tasks.filter((task) => !task.completed);
  saveTasks();
  renderTasks();
});

themeToggle.addEventListener("click", function () {
  setTheme(!document.documentElement.classList.contains("dark"));
});

const savedTheme = localStorage.getItem(THEME_KEY);
setTheme(savedTheme !== "light");
renderTasks();
