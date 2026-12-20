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

// Tell users when the current session cannot reliably use saved data.
const storageMessage = document.createElement("p");
storageMessage.setAttribute("role", "status");
storageMessage.hidden = true;
themeToggle.insertAdjacentElement("afterend", storageMessage);

function reportStorageProblem(action, error) {
  console.error(`Could not ${action}:`, error);
  storageMessage.textContent =
    "Saved data could not be read or updated. Changes may not persist after reload.";
  storageMessage.hidden = false;
}

function readStorage(key) {
  try {
    return localStorage.getItem(key);
  } catch (error) {
    reportStorageProblem("read saved data", error);
    return null;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (error) {
    reportStorageProblem("save data", error);
  }
}

let tasks = [];
const savedTasks = readStorage(TASKS_KEY);

if (savedTasks !== null) {
  try {
    const parsed = JSON.parse(savedTasks);

    if (Array.isArray(parsed)) {
      // Ignore malformed entries rather than allowing one to break rendering.
      tasks = parsed.filter(
        (task) =>
          task !== null &&
          typeof task === "object" &&
          typeof task.text === "string",
      );
    } else {
      throw new Error("Saved tasks are not an array.");
    }
  } catch (error) {
    reportStorageProblem("load saved tasks", error);
  }
}

const savedFilter = readStorage(FILTER_KEY);
if (["all", "active", "completed"].includes(savedFilter)) {
  taskFilter.value = savedFilter;
}

// The sort choice is intentionally not saved.
prioritySort.value = "original";

function saveTasks() {
  writeStorage(TASKS_KEY, JSON.stringify(tasks));
}

function getVisibleTasks() {
  const filter = taskFilter.value;

  const visible = tasks
    .map((task, index) => ({ task, index }))
    .filter(({ task }) => {
      if (filter === "active") return !task.completed;
      if (filter === "completed") return Boolean(task.completed);
      return true;
    });

  if (prioritySort.value !== "original") {
    const direction = prioritySort.value === "high-first" ? -1 : 1;

    visible.sort((a, b) => {
      const rankA = PRIORITY_RANK[a.task.priority] ?? PRIORITY_RANK.medium;
      const rankB = PRIORITY_RANK[b.task.priority] ?? PRIORITY_RANK.medium;

      return direction * (rankA - rankB) || a.index - b.index;
    });
  }

  return visible;
}

/*
 * focusRequest identifies a task by object reference, so focus follows it
 * even when a priority change moves its row. If the row disappears, focus
 * moves to the next visible row, then the previous row, or the filter.
 */
function renderTasks(focusRequest = null) {
  const visibleTasks = getVisibleTasks();
  const controlsByTask = new Map();

  taskList.replaceChildren();

  emptyMessage.hidden = visibleTasks.length > 0;

  if (visibleTasks.length === 0) {
    if (taskFilter.value === "active") {
      emptyMessage.textContent = "No active tasks.";
    } else if (taskFilter.value === "completed") {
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

  visibleTasks.forEach(({ task, index }, visibleIndex) => {
    const listItem = document.createElement("li");

    function focusAfterChange(control) {
      return {
        task,
        control,
        previousIndex: visibleIndex,
      };
    }

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = Boolean(task.completed);
    checkbox.setAttribute("aria-label", `Completed: ${task.text}`);

    checkbox.addEventListener("change", function () {
      task.completed = checkbox.checked;
      saveTasks();
      renderTasks(focusAfterChange("checkbox"));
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

    prioritySelect.value = PRIORITIES.includes(task.priority)
      ? task.priority
      : "medium";

    prioritySelect.addEventListener("change", function () {
      task.priority = prioritySelect.value;
      saveTasks();
      renderTasks(focusAfterChange("priority"));
    });

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.textContent = "Edit";
    editButton.setAttribute("aria-label", `Edit ${task.text}`);

    editButton.addEventListener("click", function () {
      const editedText = prompt("Edit your task:", task.text);

      if (editedText !== null && editedText.trim() !== "") {
        task.text = editedText.trim();
        saveTasks();
        renderTasks(focusAfterChange("edit"));
      }
    });

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.setAttribute("aria-label", `Delete ${task.text}`);

    deleteButton.addEventListener("click", function () {
      tasks.splice(index, 1);
      saveTasks();
      renderTasks(focusAfterChange("delete"));
    });

    controlsByTask.set(task, {
      checkbox,
      priority: prioritySelect,
      edit: editButton,
      delete: deleteButton,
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

  if (focusRequest) {
    const originalControls = controlsByTask.get(focusRequest.task);

    if (originalControls) {
      originalControls[focusRequest.control].focus();
    } else if (visibleTasks.length > 0) {
      const nextIndex = Math.min(
        focusRequest.previousIndex,
        visibleTasks.length - 1,
      );
      controlsByTask.get(visibleTasks[nextIndex].task).checkbox.focus();
    } else {
      taskFilter.focus();
    }
  }
}

function setTheme(dark, save = true) {
  document.documentElement.classList.toggle("dark", dark);
  themeToggle.textContent = dark
    ? "Switch to light mode"
    : "Switch to dark mode";

  if (save) {
    writeStorage(THEME_KEY, dark ? "dark" : "light");
  }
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
  writeStorage(FILTER_KEY, taskFilter.value);
  renderTasks();
});

prioritySort.addEventListener("change", function () {
  renderTasks();
});

clearCompletedButton.addEventListener("click", function () {
  tasks = tasks.filter((task) => !task.completed);
  saveTasks();
  renderTasks();

  // The button is now disabled, so give keyboard users a stable target.
  taskFilter.focus();
});

themeToggle.addEventListener("click", function () {
  setTheme(!document.documentElement.classList.contains("dark"));
});

const savedTheme = readStorage(THEME_KEY);
setTheme(savedTheme !== "light", false);
renderTasks();
