// ====================================
// TASKFLOW - INTERACTIVE TASK MANAGER
// ====================================


// DOM ELEMENTS

const taskForm = document.getElementById("taskForm");

const taskTitle = document.getElementById("taskTitle");
const taskDescription = document.getElementById("taskDescription");
const taskPriority = document.getElementById("taskPriority");
const taskDate = document.getElementById("taskDate");

const editTaskId = document.getElementById("editTaskId");

const submitBtn = document.getElementById("submitBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");

const formHeading = document.getElementById("formHeading");

const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");

const searchInput = document.getElementById("searchInput");

const totalTasksElement = document.getElementById("totalTasks");
const pendingTasksElement = document.getElementById("pendingTasks");
const completedTasksElement = document.getElementById("completedTasks");

const taskCountElement = document.getElementById("taskCount");
const taskListHeading = document.getElementById("taskListHeading");

const navigationButtons = document.querySelectorAll(".nav-btn");


// DATA

let tasks = [];

let currentFilter = "all";


// LOAD DATA FROM LOCAL STORAGE

function loadTasks() {

    try {

        const savedTasks = localStorage.getItem("taskflowTasks");

        tasks = savedTasks ? JSON.parse(savedTasks) : [];

        if (!Array.isArray(tasks)) {
            tasks = [];
        }

    } catch (error) {

        console.error("Unable to load tasks:", error);

        tasks = [];

    }

}


// SAVE DATA

function saveTasks() {

    localStorage.setItem("taskflowTasks", JSON.stringify(tasks));

}


// DATE

function displayDate() {

    const today = new Date();

    document.getElementById("currentDate").textContent =
        today.toLocaleDateString("en-US", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric"
        });

}


// SAFE TEXT

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, function(character) {

        const characters = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return characters[character];

    });

}


// ADD OR UPDATE TASK

taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const title = taskTitle.value.trim();

    const description = taskDescription.value.trim();

    const priority = taskPriority.value;

    const date = taskDate.value;

    if (!title) {

        alert("Please enter a task title.");

        taskTitle.focus();

        return;

    }


    // EDIT EXISTING TASK

    if (editTaskId.value !== "") {

        const id = Number(editTaskId.value);

        const task = tasks.find(function(item) {

            return item.id === id;

        });

        if (task) {

            task.title = title;

            task.description = description;

            task.priority = priority;

            task.date = date;

            saveTasks();

            resetForm();

            renderTasks();

            alert("Task updated successfully!");

        }

        return;

    }


    // CREATE NEW TASK

    const newTask = {

        id: Date.now(),

        title: title,

        description: description,

        priority: priority,

        date: date,

        completed: false,

        createdAt: new Date().toISOString()

    };


    tasks.unshift(newTask);

    saveTasks();

    resetForm();

    renderTasks();

});


// RESET FORM

function resetForm() {

    taskForm.reset();

    editTaskId.value = "";

    formHeading.textContent = "Add New Task";

    submitBtn.textContent = "+ Add Task";

    cancelEditBtn.style.display = "none";

}


// CANCEL EDIT

cancelEditBtn.addEventListener("click", function() {

    resetForm();

});


// EDIT TASK

function editTask(id) {

    const task = tasks.find(function(item) {

        return item.id === id;

    });

    if (!task) {

        alert("Task not found!");

        return;

    }


    taskTitle.value = task.title;

    taskDescription.value = task.description;

    taskPriority.value = task.priority;

    taskDate.value = task.date || "";


    editTaskId.value = task.id;


    formHeading.textContent = "Edit Task";

    submitBtn.textContent = "Save Changes";

    cancelEditBtn.style.display = "inline-block";


    // Scroll to form

    document.querySelector(".task-form-section").scrollIntoView({

        behavior: "smooth",

        block: "start"

    });

    taskTitle.focus();

}


// COMPLETE / UNDO TASK

function toggleComplete(id) {

    const task = tasks.find(function(item) {

        return item.id === id;

    });

    if (!task) return;


    task.completed = !task.completed;


    saveTasks();

    renderTasks();

}


// DELETE TASK

function deleteTask(id) {

    const task = tasks.find(function(item) {

        return item.id === id;

    });

    if (!task) return;


    const confirmed = confirm(

        "Are you sure you want to delete '" + task.title + "'?"

    );


    if (!confirmed) return;


    tasks = tasks.filter(function(item) {

        return item.id !== id;

    });


    // If deleted task was being edited

    if (Number(editTaskId.value) === id) {

        resetForm();

    }


    saveTasks();

    renderTasks();

}


// FILTER TASKS

navigationButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        navigationButtons.forEach(function(btn) {

            btn.classList.remove("active");

        });


        button.classList.add("active");


        currentFilter = button.dataset.filter;


        if (currentFilter === "all") {

            taskListHeading.textContent = "All Tasks";

        }

        else if (currentFilter === "pending") {

            taskListHeading.textContent = "Pending Tasks";

        }

        else {

            taskListHeading.textContent = "Completed Tasks";

        }


        renderTasks();

    });

});


// SEARCH

searchInput.addEventListener("input", function() {

    renderTasks();

});


// RENDER TASKS

function renderTasks() {


    // UPDATE STATISTICS

    const total = tasks.length;

    const completed = tasks.filter(function(task) {

        return task.completed;

    }).length;

    const pending = total - completed;


    totalTasksElement.textContent = total;

    pendingTasksElement.textContent = pending;

    completedTasksElement.textContent = completed;


    // FILTER

    let filteredTasks = tasks.filter(function(task) {


        if (currentFilter === "pending" && task.completed) {

            return false;

        }


        if (currentFilter === "completed" && !task.completed) {

            return false;

        }


        return true;

    });


    // SEARCH

    const searchText = searchInput.value.trim().toLowerCase();


    filteredTasks = filteredTasks.filter(function(task) {

        return (

            task.title.toLowerCase().includes(searchText) ||

            task.description.toLowerCase().includes(searchText)

        );

    });


    // UPDATE COUNT

    taskCountElement.textContent =

        filteredTasks.length +

        (filteredTasks.length === 1 ? " task" : " tasks");


    // CLEAR LIST

    taskList.innerHTML = "";


    // EMPTY STATE

    if (filteredTasks.length === 0) {

        emptyState.style.display = "block";

        return;

    }

    emptyState.style.display = "none";


    // DISPLAY TASKS

    filteredTasks.forEach(function(task) {


        const card = document.createElement("div");

        card.className = "task-card";


        if (task.completed) {

            card.classList.add("completed");

        }


        const priorityClass =

            task.priority === "High" ? "priority-high" :

            task.priority === "Medium" ? "priority-medium" :

            "priority-low";


        const formattedDate = task.date

            ? new Date(task.date + "T00:00:00").toLocaleDateString()

            : "No due date";


        card.innerHTML = `

            <div class="task-info">

                <h3 class="task-title">

                    ${escapeHTML(task.title)}

                </h3>

                <p class="task-description">

                    ${escapeHTML(task.description || "No description provided.")}

                </p>

                <div class="task-meta">

                    <span class="priority ${priorityClass}">

                        ${escapeHTML(task.priority)} Priority

                    </span>

                    <span class="task-date">

                        📅 ${escapeHTML(formattedDate)}

                    </span>

                </div>

            </div>


            <div class="task-actions">

                <button

                    class="complete-button"

                    onclick="toggleComplete(${task.id})"

                >

                    ${task.completed ? "↩ Undo" : "✓ Complete"}

                </button>


                <button

                    class="edit-button"

                    onclick="editTask(${task.id})"

                >

                    ✏ Edit

                </button>


                <button

                    class="delete-button"

                    onclick="deleteTask(${task.id})"

                >

                    🗑 Delete

                </button>

            </div>

        `;


        taskList.appendChild(card);

    });

}


// INITIALIZE APP

loadTasks();

displayDate();

renderTasks();