// Timer Variables
let workDuration = 25;
let shortBreak = 5;
let longBreak = 15;
let pomodoroTarget = 4;
let timer;
let totalSeconds;
let remainingSeconds;
let sessionType = "Work";
let pomodoroCount = 0;
let isRunning = false;

// DOM Elements
const timerDisplay = document.getElementById("timer");
const startBtn = document.getElementById("start");
const pauseBtn = document.getElementById("pause");
const resetBtn = document.getElementById("reset");
const sessionTypeDisplay = document.getElementById("session-type");
const pomodoroCountDisplay = document.getElementById("pomodoro-count");
const pomodoroBlocksContainer = document.getElementById("pomodoro-blocks");
const progressCircle = document.getElementById("progress");
const themeToggle = document.getElementById("theme-toggle");

// Task Elements
const taskInput = document.getElementById("task-input");
const addTaskBtn = document.getElementById("add-task");
const tasksList = document.getElementById("tasks-list");

// Settings Elements
const workInput = document.getElementById("work-duration");
const shortBreakInput = document.getElementById("short-break");
const longBreakInput = document.getElementById("long-break");
const pomodoroTargetInput = document.getElementById("pomodoro-target");
const saveSettingsBtn = document.getElementById("save-settings");

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    loadSettings();
    resetTimer();
    createPomodoroBlocks();
    loadTasks();
    requestNotificationPermission();
});

function resetTimer() {
    clearInterval(timer);
    isRunning = false;
    
    if (sessionType === "Work") {
        totalSeconds = workDuration * 60;
    } else if (sessionType === "Short Break") {
        totalSeconds = shortBreak * 60;
    } else {
        totalSeconds = longBreak * 60;
    }
    
    remainingSeconds = totalSeconds;
    updateDisplay();
    updateProgress();
}

function updateDisplay() {
    const minutes = Math.floor(remainingSeconds / 60);
    const seconds = remainingSeconds % 60;
    timerDisplay.textContent = `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
    sessionTypeDisplay.textContent = sessionType + " Session";
    pomodoroCountDisplay.textContent = `Completed: ${pomodoroCount}`;
}

function updateProgress() {
    const circumference = 2 * Math.PI * 90;
    const progress = (totalSeconds - remainingSeconds) / totalSeconds;
    const offset = circumference - (progress * circumference);
    progressCircle.style.strokeDashoffset = offset;
}

function startTimer() {
    if (isRunning) return;
    isRunning = true;
    
    timer = setInterval(() => {
        if (remainingSeconds > 0) {
            remainingSeconds--;
            updateDisplay();
            updateProgress();
        } else {
            clearInterval(timer);
            isRunning = false;
            handleSessionEnd();
        }
    }, 1000);
}

function pauseTimer() {
    clearInterval(timer);
    isRunning = false;
}

function handleSessionEnd() {
    playNotificationSound();
    
    if (sessionType === "Work") {
        pomodoroCount++;
        updatePomodoroBlocks();
        notifyUser(`Work session completed! Time for a ${pomodoroCount % pomodoroTarget === 0 ? 'long' : 'short'} break.`);
        sessionType = (pomodoroCount % pomodoroTarget === 0) ? "Long Break" : "Short Break";
    } else {
        notifyUser("Break time over! Ready to get back to work?");
        sessionType = "Work";
    }
    
    resetTimer();
}

function createPomodoroBlocks() {
    pomodoroBlocksContainer.innerHTML = '';
    for (let i = 0; i < pomodoroTarget; i++) {
        const block = document.createElement('div');
        block.className = 'pomodoro-block';
        pomodoroBlocksContainer.appendChild(block);
    }
}

function updatePomodoroBlocks() {
    const blocks = pomodoroBlocksContainer.querySelectorAll('.pomodoro-block');
    blocks.forEach((block, index) => {
        if (index < pomodoroCount % pomodoroTarget) {
            block.classList.add('completed');
        } else {
            block.classList.remove('completed');
        }
    });
}

// Notifications
function requestNotificationPermission() {
    if ("Notification" in window && Notification.permission === "default") {
        Notification.requestPermission();
    }
}

function notifyUser(message) {
    if ("Notification" in window && Notification.permission === "granted") {
        new Notification("Pomodoro Timer", {
            body: message,
            icon: "🍅"
        });
    }
}

function playNotificationSound() {
    const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUarm7blmGgU7k9n1unEiBC13yO/eizEIHWq+8+OWT');
    audio.play().catch(() => {}); // Ignore errors if audio fails
}

// Tasks Management
function addTask() {
    const taskText = taskInput.value.trim();
    if (!taskText) return;
    
    const taskItem = document.createElement('li');
    taskItem.className = 'task-item';
    taskItem.innerHTML = `
        <span class="task-text">${taskText}</span>
        <button class="delete-task" onclick="deleteTask(this)">🗑️</button>
    `;
    
    taskItem.addEventListener('click', function(e) {
        if (e.target.classList.contains('delete-task')) return;
        this.classList.toggle('completed');
        saveTasks();
    });
    
    tasksList.appendChild(taskItem);
    taskInput.value = '';
    saveTasks();
}

function deleteTask(button) {
    button.parentElement.remove();
    saveTasks();
}

function saveTasks() {
    const tasks = [];
    tasksList.querySelectorAll('.task-item').forEach(item => {
        tasks.push({
            text: item.querySelector('.task-text').textContent,
            completed: item.classList.contains('completed')
        });
    });
    localStorage.setItem('pomodoroTasks', JSON.stringify(tasks));
}

function loadTasks() {
    const savedTasks = localStorage.getItem('pomodoroTasks');
    if (savedTasks) {
        const tasks = JSON.parse(savedTasks);
        tasks.forEach(task => {
            const taskItem = document.createElement('li');
            taskItem.className = `task-item ${task.completed ? 'completed' : ''}`;
            taskItem.innerHTML = `
                <span class="task-text">${task.text}</span>
                <button class="delete-task" onclick="deleteTask(this)">🗑️</button>
            `;
            
            taskItem.addEventListener('click', function(e) {
                if (e.target.classList.contains('delete-task')) return;
                this.classList.toggle('completed');
                saveTasks();
            });
            
            tasksList.appendChild(taskItem);
        });
    }
}

// Settings Management
function saveSettings() {
    workDuration = parseInt(workInput.value) || 25;
    shortBreak = parseInt(shortBreakInput.value) || 5;
    longBreak = parseInt(longBreakInput.value) || 15;
    pomodoroTarget = parseInt(pomodoroTargetInput.value) || 4;
    
    localStorage.setItem('pomodoroSettings', JSON.stringify({
        workDuration,
        shortBreak,
        longBreak,
        pomodoroTarget
    }));
    
    createPomodoroBlocks();
    resetTimer();
    
    // Show feedback
    saveSettingsBtn.textContent = '✅ Saved!';
    setTimeout(() => {
        saveSettingsBtn.textContent = '💾 Save Settings';
    }, 2000);
}

function loadSettings() {
    const savedSettings = localStorage.getItem('pomodoroSettings');
    if (savedSettings) {
        const settings = JSON.parse(savedSettings);
        workDuration = settings.workDuration || 25;
        shortBreak = settings.shortBreak || 5;
        longBreak = settings.longBreak || 15;
        pomodoroTarget = settings.pomodoroTarget || 4;
        
        workInput.value = workDuration;
        shortBreakInput.value = shortBreak;
        longBreakInput.value = longBreak;
        pomodoroTargetInput.value = pomodoroTarget;
    }
}

// Theme Toggle
function toggleTheme() {
    document.body.classList.toggle('dark');
    const isDark = document.body.classList.contains('dark');
    themeToggle.textContent = isDark ? '☀️' : '🌙';
    localStorage.setItem('pomodoroTheme', isDark ? 'dark' : 'light');
}

// Load theme preference
const savedTheme = localStorage.getItem('pomodoroTheme');
if (savedTheme === 'dark') {
    document.body.classList.add('dark');
    themeToggle.textContent = '☀️';
}

// Event Listeners
startBtn.addEventListener('click', startTimer);
pauseBtn.addEventListener('click', pauseTimer);
resetBtn.addEventListener('click', resetTimer);
addTaskBtn.addEventListener('click', addTask);
saveSettingsBtn.addEventListener('click', saveSettings);
themeToggle.addEventListener('click', toggleTheme);

// Enter key for task input
taskInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        addTask();
    }
});

// Keyboard shortcuts
document.addEventListener('keydown', function(e) {
    if (e.ctrlKey || e.metaKey) {
        switch(e.key) {
            case ' ':
                e.preventDefault();
                if (isRunning) {
                    pauseTimer();
                } else {
                    startTimer();
                }
                break;
            case 'r':
                e.preventDefault();
                resetTimer();
                break;
        }
    }
});