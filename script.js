// Store tasks in LocalStorage so they persist after refresh.
const STORAGE_KEY = "taskflow_tasks";

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");
const message = document.getElementById("message");
const totalTasks = document.getElementById("totalTasks");
const completedTasks = document.getElementById("completedTasks");
const taskCounter = document.getElementById("taskCounter");

let tasks = loadTasks();

// Create a safe ID for each task.
function createTaskId() {
  if (window.crypto && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return String(Date.now() + Math.random());
}

// Read tasks from LocalStorage.
function loadTasks() {
  const savedTasks = localStorage.getItem(STORAGE_KEY);

  if (!savedTasks) {
    return [];
  }

  try {
    return JSON.parse(savedTasks);
  } catch (error) {
    return [];
  }
}

// Save the current task list to LocalStorage.
function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// Show a short message to the user.
function showMessage(text, type = "") {
  message.textContent = text;
  message.className = `message ${type}`.trim();
}

// Update counters and empty state visibility.
function updateUI() {
  const completedCount = tasks.filter((task) => task.completed).length;

  totalTasks.textContent = tasks.length;
  completedTasks.textContent = completedCount;
  taskCounter.textContent = `${tasks.length} ${tasks.length === 1 ? "task" : "tasks"}`;

  emptyState.classList.toggle("hidden", tasks.length > 0);
}

// Render all tasks to the screen.
function renderTasks() {
  taskList.innerHTML = "";

  tasks.forEach((task) => {
    const listItem = document.createElement("li");
    listItem.className = `task-item ${task.completed ? "completed" : ""}`;
    listItem.dataset.id = task.id;

    const content = document.createElement("div");
    content.className = "task-content";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-toggle";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", `Mark ${task.text} as completed`);
    checkbox.addEventListener("change", () => toggleTask(task.id));

    const text = document.createElement("span");
    text.className = "task-text";
    text.textContent = task.text;

    content.appendChild(checkbox);
    content.appendChild(text);

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const completeButton = document.createElement("button");
    completeButton.type = "button";
    completeButton.className = "icon-btn complete-btn";
    completeButton.textContent = task.completed ? "Undo" : "Done";
    completeButton.addEventListener("click", () => toggleTask(task.id));

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "icon-btn delete-btn";
    deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", () => deleteTask(task.id));

    actions.appendChild(completeButton);
    actions.appendChild(deleteButton);

    listItem.appendChild(content);
    listItem.appendChild(actions);
    taskList.appendChild(listItem);
  });

  updateUI();
}

// Add a new task if the input is not empty.
function addTask(taskText) {
  const cleanedText = taskText.trim();

  if (!cleanedText) {
    showMessage("Please enter a task before adding it.", "error");
    return;
  }

  const newTask = {
    id: createTaskId(),
    text: cleanedText,
    completed: false,
  };

  tasks.unshift(newTask);
  saveTasks();
  renderTasks();
  taskInput.value = "";
  taskInput.focus();
  showMessage("Task added successfully.", "success");
}

// Toggle the completed state for a task.
function toggleTask(taskId) {
  tasks = tasks.map((task) => {
    if (task.id === taskId) {
      return { ...task, completed: !task.completed };
    }

    return task;
  });

  saveTasks();
  renderTasks();
}

// Delete a task by its ID.
function deleteTask(taskId) {
  tasks = tasks.filter((task) => task.id !== taskId);
  saveTasks();
  renderTasks();
  showMessage("Task deleted.");
}

// Handle form submission.
taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  addTask(taskInput.value);
});

// Render the tasks when the page first loads.
renderTasks();
