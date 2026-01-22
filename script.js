// ========== ГЛОБАЛЬНЫЕ ПЕРЕМЕННЫЕ И ФУНКЦИИ ==========
let tasks = [];
let taskList;

// 1. Функция обновления статистики
function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    
    document.getElementById('totalCount').textContent = total;
    document.getElementById('completedCount').textContent = completed;
}

// 2. Сохранение в localStorage
function saveTasksToLocalStorage() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// 3. Загрузка из localStorage
function loadTasksFromLocalStorage() {
    const savedTasks = localStorage.getItem('tasks');
    if (savedTasks) {
        try {
            tasks = JSON.parse(savedTasks);
        } catch (error) {
            tasks = [];
        }
    }
}

// 4. Рендер задач
function renderTasks(filterType = 'all') {
    if (!taskList) return;
    
    let tasksToShow = tasks;
    if (filterType === 'active') tasksToShow = tasks.filter(t => !t.completed);
    if (filterType === 'completed') tasksToShow = tasks.filter(t => t.completed);
    
    taskList.innerHTML = tasksToShow.map(task => `
        <li style="padding: 10px; border: 1px solid #ccc; margin: 5px; background-color: aqua; border-radius: 10px;">
            <input type="checkbox" data-id="${task.id}" ${task.completed ? 'checked' : ''}>
            ${task.text}
            <button class="delete-btn" onclick="deleteTask(${task.id})">✕ Delete</button>
        </li>
    `).join('');
    
    updateStats(); // Обновляем статистику после рендера
}

// 5. Удаление задачи (глобальная для onclick)
window.deleteTask = function(id) {
    tasks = tasks.filter(task => task.id !== id);
    renderTasks();
    saveTasksToLocalStorage();
};

// ========== ИНИЦИАЛИЗАЦИЯ ==========
document.addEventListener('DOMContentLoaded', function() {
    // Находим элементы
    const taskInput = document.getElementById('taskInput');
    const addButton = document.getElementById('addButton');
    taskList = document.getElementById('taskList');
    
    // Загружаем сохранённые задачи
    loadTasksFromLocalStorage();
    renderTasks();
    
    // 1. Функция добавления задачи
    function addTask(text) {
        const task = {
            id: Date.now(),
            text: text,
            completed: false
        };
        tasks.push(task);
        renderTasks();
        saveTasksToLocalStorage();
    }
    
    // 2. Обработчики
    addButton.addEventListener('click', () => {
        const text = taskInput.value.trim();
        if (text) {
            addTask(text);
            taskInput.value = '';
        }
    });
    
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addButton.click();
    });
    
    // 3. Обработчик чекбоксов
    taskList.addEventListener('change', (e) => {
        if (e.target.type === 'checkbox') {
            const id = parseInt(e.target.dataset.id);
            const task = tasks.find(t => t.id === id);
            if (task) {
                task.completed = !task.completed;
                renderTasks();
                saveTasksToLocalStorage();
            }
        }
    });
    
    // 4. Фильтры
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            renderTasks(this.dataset.filter);
        });
    });
    
    // 5. Тема
    document.querySelectorAll('input[name="theme"]').forEach(radio => {
        radio.addEventListener('change', function() {
            document.body.classList.toggle('dark-theme', this.value === 'dark');
            localStorage.setItem('theme', this.value);
        });
    });
    
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.body.classList.toggle('dark-theme', savedTheme === 'dark');
    document.querySelector(`input[value="${savedTheme}"]`).checked = true;
});