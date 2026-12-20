const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");
const emptyMessage = document.getElementById("empty-message");
const taskCounter = document.getElementById("task-counter");
const storageKey = "todo-tasks";

let tasks = [];

// Load saved tasks, or start with an empty list.
try {
  const savedTasks = localStorage.getItem(storageKey);

  if (savedTasks) {
    const parsedTasks = JSON.parse(savedTasks);

    if (Array.isArray(parsedTasks)) {
      tasks = parsedTasks;
    }
  }
} catch (error) {
  console.error("Could not load tasks from Local Storage.", error);
}

function saveTasks() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(tasks));
  } catch (error) {
    console.error("Could not save tasks to Local Storage.", error);
  }
}

function renderTasks() {
  taskList.textContent = "";
  emptyMessage.hidden = tasks.length > 0;

  let completedCount = 0;

  tasks.forEach(function (task) {
    if (task.completed) {
      completedCount++;
    }
  });

  const remainingCount = tasks.length - completedCount;
  const totalLabel = tasks.length === 1 ? "task" : "tasks";
  const remainingLabel = remainingCount === 1 ? "task" : "tasks";

  taskCounter.textContent =
    completedCount +
    " of " +
    tasks.length +
    " " +
    totalLabel +
    " completed, " +
    remainingCount +
    " " +
    remainingLabel +
    " remaining";

  tasks.forEach(function (task, index) {
    const listItem = document.createElement("li");
    const checkbox = document.createElement("input");
    const taskText = document.createElement("span");
    const editButton = document.createElement("button");
    const deleteButton = document.createElement("button");

    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", "Mark task complete: " + task.text);

    taskText.textContent = task.text;

    if (task.completed) {
      listItem.classList.add("completed");
    }

    checkbox.addEventListener("change", function () {
      tasks[index].completed = checkbox.checked;
      saveTasks();
      renderTasks();
    });

    editButton.type = "button";
    editButton.textContent = "Edit";
    editButton.className = "edit-button";
    editButton.setAttribute("aria-label", "Edit task: " + task.text);

    editButton.addEventListener("click", function () {
      const updatedText = prompt("Edit your task:", task.text);

      // Leave the task unchanged if the user cancels or enters blank text.
      if (updatedText === null || updatedText.trim() === "") {
        return;
      }

      tasks[index].text = updatedText.trim();
      saveTasks();
      renderTasks();
    });

    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.className = "delete-button";
    deleteButton.setAttribute("aria-label", "Delete task: " + task.text);

    deleteButton.addEventListener("click", function () {
      tasks.splice(index, 1);
      saveTasks();
      renderTasks();
    });

    listItem.appendChild(checkbox);
    listItem.appendChild(taskText);
    listItem.appendChild(editButton);
    listItem.appendChild(deleteButton);
    taskList.appendChild(listItem);
  });
}

taskForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const taskText = taskInput.value.trim();

  if (taskText === "") {
    return;
  }

  tasks.push({ text: taskText, completed: false });
  saveTasks();
  renderTasks();
  taskInput.value = "";
  taskInput.focus();
});

renderTasks();