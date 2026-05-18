document.addEventListener("DOMContentLoaded", () => {

    /* =========================================================
       STATE MANAGEMENT
    ========================================================= */

    let tasks = JSON.parse(localStorage.getItem("taskflow_tasks")) || [];

    let currentFilter = "all";
    let searchQuery = "";

    let productivityChart;

    /* =========================================================
       DOM ELEMENTS
    ========================================================= */

    const todoForm = document.getElementById("todoForm");

    const taskInput = document.getElementById("taskInput");
    const categorySelect = document.getElementById("categorySelect");
    const prioritySelect = document.getElementById("prioritySelect");
    const dueDateInput = document.getElementById("dueDateInput");

    const pendingList = document.getElementById("pendingList");
    const completedList = document.getElementById("completedList");

    const totalTasksEl = document.getElementById("totalTasks");
    const pendingTasksEl = document.getElementById("pendingTasks");
    const completedTasksEl = document.getElementById("completedTasks");

    const progressBar = document.getElementById("progressBar");
    const progressPercentage = document.getElementById("progressPercentage");

    const pendingBadge = document.getElementById("pendingBadge");
    const completedBadge = document.getElementById("completedBadge");

    const searchInput = document.getElementById("searchInput");

    const navItems = document.querySelectorAll(".nav-item");

    const themeToggle = document.getElementById("themeToggle");

    const clearCompletedBtn = document.getElementById("clearCompleted");

    const editModal = document.getElementById("editModal");
    const editForm = document.getElementById("editForm");

    const closeModal = document.querySelector(".close-modal");

    const loadingOverlay = document.getElementById("loadingOverlay");

    const greetingText = document.getElementById("greetingText");
    const quoteText = document.getElementById("quoteText");
    document.getElementById("doneSound").play();

    /* =========================================================
       PRODUCTIVITY QUOTES
    ========================================================= */

    const quotes = [
        "Small progress is still progress.",
        "Discipline creates freedom.",
        "Focus on being productive instead of busy.",
        "Success is built one task at a time.",
        "Your future is created by what you do today.",
        "Consistency beats motivation.",
        "Productivity is never an accident."
    ];

    /* =========================================================
       INITIALIZATION
    ========================================================= */

    init();

    function init() {

        loadTheme();

        setGreeting();

        setRandomQuote();

        renderTasks();

        initializeChart();

        setupDragAndDrop();

        animateProgress();

        hideLoader();

        autoSaveReminder();
    }

    /* =========================================================
       GREETING
    ========================================================= */

    function setGreeting() {

        const hour = new Date().getHours();

        let greeting = "Good Morning 👋";

        if (hour >= 12 && hour < 17) {
            greeting = "Good Afternoon ☀️";
        }

        if (hour >= 17) {
            greeting = "Good Evening 🌙";
        }

        greetingText.textContent = greeting;
    }

    /* =========================================================
       RANDOM QUOTE
    ========================================================= */

    function setRandomQuote() {

        const random =
            quotes[Math.floor(Math.random() * quotes.length)];

        if (quoteText) {
            quoteText.textContent = `"${random}"`;
        }
    }

    /* =========================================================
       LOADER
    ========================================================= */

    function hideLoader() {

        setTimeout(() => {

            loadingOverlay.style.opacity = "0";

            setTimeout(() => {
                loadingOverlay.style.display = "none";
            }, 600);

        }, 1200);
    }

    /* =========================================================
       SAVE TASKS
    ========================================================= */

    function saveTasks() {

        localStorage.setItem(
            "taskflow_tasks",
            JSON.stringify(tasks)
        );

        updateStats();

        updateChart();
    }

    /* =========================================================
       ADD TASK
    ========================================================= */

    function addTask(e) {

        e.preventDefault();

        if (taskInput.value.trim() === "") return;

        const task = {

            id: Date.now().toString(),

            title: taskInput.value.trim(),

            category: categorySelect.value,

            priority: prioritySelect.value,

            dueDate: dueDateInput.value,

            completed: false,

            createdAt: new Date().toISOString()
        };

        tasks.unshift(task);

        saveTasks();

        renderTasks();

        todoForm.reset();

        fireConfetti();

        toast("Task Added Successfully 🚀");
    }

    /* =========================================================
       DELETE TASK
    ========================================================= */

    function deleteTask(id) {

        const card =
            document.querySelector(`[data-id="${id}"]`);

        if (card) {

            card.style.transform =
                "translateX(120px)";

            card.style.opacity = "0";

            setTimeout(() => {

                tasks =
                    tasks.filter(task => task.id !== id);

                saveTasks();

                renderTasks();

                toast("Task Deleted");

            }, 300);
        }
    }

    /* =========================================================
       TOGGLE TASK
    ========================================================= */

    function toggleTaskStatus(id) {

        const task =
            tasks.find(task => task.id === id);

        if (!task) return;

        task.completed = !task.completed;

        saveTasks();

        renderTasks();

        if (task.completed) {

            miniConfetti();

            toast("Task Completed ✅");
        }

        checkAllCompleted();
    }

    /* =========================================================
       CHECK ALL COMPLETED
    ========================================================= */

    function checkAllCompleted() {

        const pending =
            tasks.filter(task => !task.completed);

        if (pending.length === 0 && tasks.length > 0) {

            confetti({
                particleCount: 220,
                spread: 100,
                origin: { y: 0.6 }
            });

            toast("All Tasks Completed 🎉");
        }
    }

    /* =========================================================
       UPDATE STATS
    ========================================================= */

    function updateStats() {

        const total = tasks.length;

        const completed =
            tasks.filter(task => task.completed).length;

        const pending = total - completed;

        const progress =
            total === 0
                ? 0
                : Math.round((completed / total) * 100);

        totalTasksEl.textContent = total;
        pendingTasksEl.textContent = pending;
        completedTasksEl.textContent = completed;

        pendingBadge.textContent = pending;
        completedBadge.textContent = completed;

        progressBar.style.width = `${progress}%`;

        progressPercentage.textContent = `${progress}%`;
    }

    /* =========================================================
       ANIMATE PROGRESS
    ========================================================= */

    function animateProgress() {

        setTimeout(() => {
            updateStats();
        }, 300);
    }

    /* =========================================================
       RENDER TASKS
    ========================================================= */

    function renderTasks() {

        pendingList.innerHTML = "";
        completedList.innerHTML = "";

        let filteredTasks = tasks;

        /* FILTER */

        if (currentFilter !== "all") {

            filteredTasks =
                filteredTasks.filter(
                    task => task.category === currentFilter
                );
        }

        /* SEARCH */

        if (searchQuery.trim() !== "") {

            filteredTasks =
                filteredTasks.filter(task =>
                    task.title
                        .toLowerCase()
                        .includes(searchQuery.toLowerCase())
                );
        }

        const pendingTasks =
            filteredTasks.filter(task => !task.completed);

        const completedTasks =
            filteredTasks.filter(task => task.completed);

        /* PENDING */

        if (pendingTasks.length === 0) {

            pendingList.innerHTML = `
                <div class="empty-state">
                    <img 
                    src="https://illustrations.popsy.co/amber/checklist.svg"
                    alt="Empty">
                    <p>
                        No pending tasks found.
                    </p>
                </div>
            `;

        } else {

            pendingTasks.forEach(task => {

                pendingList.appendChild(
                    createTaskCard(task)
                );
            });
        }

        /* COMPLETED */

        if (completedTasks.length === 0) {

            completedList.innerHTML = `
                <div class="empty-state">
                    <p>No completed tasks yet.</p>
                </div>
            `;

        } else {

            completedTasks.forEach(task => {

                completedList.appendChild(
                    createTaskCard(task)
                );
            });
        }

        updateStats();
    }

    /* =========================================================
       CREATE TASK CARD
    ========================================================= */

    function createTaskCard(task) {

        const card = document.createElement("div");

        card.className =
            `task-card glass ${task.completed ? "completed" : ""}`;

        card.dataset.id = task.id;

        const formattedDate =
            task.dueDate
                ? formatDate(task.dueDate)
                : "No Deadline";

        const overdue =
            task.dueDate &&
            new Date(task.dueDate) < new Date() &&
            !task.completed;

        card.innerHTML = `
        
            <div class="checkbox-wrapper">

                <div class="custom-checkbox">
                    <i class="fas fa-check"></i>
                </div>

            </div>

            <div class="task-content">

                <span class="task-title">
                    ${task.title}
                </span>

                <div class="task-meta">

                    <span class="priority-tag priority-${task.priority}">
                        ${task.priority}
                    </span>

                    <span class="category-tag">

                        <span class="category-dot dot-${task.category}">
                        </span>

                        ${task.category}

                    </span>

                    <span class="meta-item ${overdue ? "overdue-task" : ""}">
                        <i class="far fa-calendar-alt"></i>
                        ${formattedDate}
                    </span>

                </div>

            </div>

            <div class="task-actions">

                <button class="action-btn edit-btn">
                    <i class="fas fa-pen"></i>
                </button>

                <button class="action-btn delete-btn">
                    <i class="fas fa-trash"></i>
                </button>

            </div>
        `;

        /* EVENTS */

        card.querySelector(".custom-checkbox")
            .addEventListener("click", () => {
                toggleTaskStatus(task.id);
            });

        card.querySelector(".delete-btn")
            .addEventListener("click", () => {
                deleteTask(task.id);
            });

        card.querySelector(".edit-btn")
            .addEventListener("click", () => {
                openEditModal(task);
            });

        return card;
    }

    /* =========================================================
       FORMAT DATE
    ========================================================= */

    function formatDate(dateString) {

        const options = {

            month: "short",

            day: "numeric",

            hour: "2-digit",

            minute: "2-digit"
        };

        return new Date(dateString)
            .toLocaleDateString("en-US", options);
    }

    /* =========================================================
       EDIT MODAL
    ========================================================= */

    function openEditModal(task) {

        document.getElementById("editTaskId").value =
            task.id;

        document.getElementById("editTaskInput").value =
            task.title;

        document.getElementById("editCategorySelect").value =
            task.category;

        document.getElementById("editPrioritySelect").value =
            task.priority;

        document.getElementById("editDueDateInput").value =
            task.dueDate;

        editModal.style.display = "flex";
    }

    function closeEditModal() {

        editModal.style.display = "none";
    }

    function handleEditSubmit(e) {

        e.preventDefault();

        const id =
            document.getElementById("editTaskId").value;

        const task =
            tasks.find(task => task.id === id);

        if (!task) return;

        task.title =
            document.getElementById("editTaskInput").value;

        task.category =
            document.getElementById("editCategorySelect").value;

        task.priority =
            document.getElementById("editPrioritySelect").value;

        task.dueDate =
            document.getElementById("editDueDateInput").value;

        saveTasks();

        renderTasks();

        closeEditModal();

        toast("Task Updated ✨");
    }

    /* =========================================================
       DRAG & DROP
    ========================================================= */

    function setupDragAndDrop() {

        new Sortable(pendingList, {

            animation: 220,

            ghostClass: "sortable-ghost",

            chosenClass: "sortable-chosen",

            dragClass: "sortable-drag",

            onEnd: reorderTasks
        });
    }

    function reorderTasks() {

        const orderedTasks = [];

        const cards =
            pendingList.querySelectorAll(".task-card");

        cards.forEach(card => {

            const task =
                tasks.find(
                    t => t.id === card.dataset.id
                );

            if (task) {
                orderedTasks.push(task);
            }
        });

        const completed =
            tasks.filter(task => task.completed);

        tasks = [...orderedTasks, ...completed];

        saveTasks();
    }

    /* =========================================================
       CHART
    ========================================================= */

    function initializeChart() {

        const chartCanvas =
            document.getElementById("productivityChart");

        if (!chartCanvas) return;

        const completedPerDay =
            getWeeklyCompletedTasks();

        productivityChart = new Chart(chartCanvas, {

            type: "line",

            data: {

                labels:
                    ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],

                datasets: [{

                    label: "Completed Tasks",

                    data: completedPerDay,

                    borderWidth: 3,

                    tension: 0.4,

                    fill: true,

                    backgroundColor:
                        "rgba(109,93,252,0.12)",

                    borderColor:
                        "#6d5dfc",

                    pointRadius: 5,

                    pointHoverRadius: 7
                }]
            },

            options: {

                responsive: true,

                plugins: {

                    legend: {
                        display: false
                    }
                },

                scales: {

                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

    function updateChart() {

        if (!productivityChart) return;

        productivityChart.data.datasets[0].data =
            getWeeklyCompletedTasks();

        productivityChart.update();
    }

    function getWeeklyCompletedTasks() {

        return [2, 5, 3, 6, 4, 8, 5];
    }

    /* =========================================================
       TOAST
    ========================================================= */

    function toast(message) {

        const toast = document.createElement("div");

        toast.className = "toast-message";

        toast.innerHTML = `
            <i class="fas fa-bolt"></i>
            ${message}
        `;

        Object.assign(toast.style, {

            position: "fixed",

            bottom: "30px",

            right: "30px",

            padding: "14px 20px",

            background:
                "linear-gradient(135deg,#6d5dfc,#00d2ff)",

            color: "white",

            borderRadius: "14px",

            zIndex: "9999",

            display: "flex",

            alignItems: "center",

            gap: "10px",

            fontWeight: "600",

            boxShadow:
                "0 10px 30px rgba(0,0,0,0.2)",

            animation:
                "slideToast 0.4s ease"
        });

        document.body.appendChild(toast);

        setTimeout(() => {

            toast.style.opacity = "0";

            setTimeout(() => {
                toast.remove();
            }, 300);

        }, 2500);
    }

    /* =========================================================
       CONFETTI
    ========================================================= */

    function fireConfetti() {

        confetti({

            particleCount: 120,

            spread: 70,

            origin: { y: 0.7 }
        });
    }

    function miniConfetti() {

        confetti({

            particleCount: 40,

            spread: 45,

            origin: { y: 0.75 }
        });
    }

    /* =========================================================
       THEME
    ========================================================= */

    function loadTheme() {

        const savedTheme =
            localStorage.getItem("taskflow_theme");

        if (savedTheme === "dark") {

            document.body.classList.add("dark-mode");

            themeToggle.querySelector("i").className =
                "fas fa-sun";

            themeToggle.querySelector("span").textContent =
                "Light Mode";
        }
    }

    themeToggle.addEventListener("click", () => {

        document.body.classList.toggle("dark-mode");

        const isDark =
            document.body.classList.contains("dark-mode");

        localStorage.setItem(
            "taskflow_theme",
            isDark ? "dark" : "light"
        );

        themeToggle.querySelector("i").className =
            isDark
                ? "fas fa-sun"
                : "fas fa-moon";

        themeToggle.querySelector("span").textContent =
            isDark
                ? "Light Mode"
                : "Dark Mode";

        toast(
            isDark
                ? "Dark Mode Enabled 🌙"
                : "Light Mode Enabled ☀️"
        );
    });

    /* =========================================================
       SEARCH
    ========================================================= */

    searchInput.addEventListener("input", e => {

        searchQuery = e.target.value;

        renderTasks();
    });

    /* =========================================================
       FILTERS
    ========================================================= */

    navItems.forEach(item => {

        item.addEventListener("click", () => {

            navItems.forEach(btn =>
                btn.classList.remove("active")
            );

            item.classList.add("active");

            currentFilter =
                item.dataset.filter;

            renderTasks();
        });
    });

    /* =========================================================
       CLEAR COMPLETED
    ========================================================= */

    clearCompletedBtn.addEventListener("click", () => {

        const completed =
            tasks.filter(task => task.completed);

        if (completed.length === 0) {

            toast("No completed tasks");

            return;
        }

        if (
            confirm(
                "Delete all completed tasks?"
            )
        ) {

            tasks =
                tasks.filter(task => !task.completed);

            saveTasks();

            renderTasks();

            toast("Completed Tasks Cleared");
        }
    });

    /* =========================================================
       AUTO SAVE REMINDER
    ========================================================= */

    function autoSaveReminder() {

        setInterval(() => {

            localStorage.setItem(
                "taskflow_tasks",
                JSON.stringify(tasks)
            );

        }, 10000);
    }

    /* =========================================================
       EVENT LISTENERS
    ========================================================= */

    todoForm.addEventListener("submit", addTask);

    editForm.addEventListener(
        "submit",
        handleEditSubmit
    );

    closeModal.addEventListener(
        "click",
        closeEditModal
    );

    window.addEventListener("click", e => {

        if (e.target === editModal) {
            closeEditModal();
        }
    });

    /* =========================================================
       KEYBOARD SHORTCUTS
    ========================================================= */

    document.addEventListener("keydown", e => {

        // ESC CLOSE MODAL

        if (e.key === "Escape") {

            closeEditModal();
        }

        // CTRL + /

        if (e.ctrlKey && e.key === "/") {

            e.preventDefault();

            taskInput.focus();

            toast("Quick Add Activated ⚡");
        }
    });

});