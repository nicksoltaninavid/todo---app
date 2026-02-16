document.addEventListener('DOMContentLoaded', () => {
    const taskInput = document.getElementById("task-input");
    const addTaskBtn = document.getElementById("add-task-btn");
    const taskList = document.getElementById("task-list");
    const emptyVideo = document.querySelector('.empty-video');
    const todosContainer = document.querySelector('.todos-container');
    const menuToggle = document.getElementById('menu-toggle');
    const sidebar = document.getElementById('sidebar');
    const savedDaysList = document.getElementById('saved-days-list');

    let currentDay = null;
    let tasks = [];
    let isEditing = false;
    let editIndex = null;


    menuToggle.addEventListener('click', () => {
        sidebar.classList.toggle('open');
        menuToggle.classList.toggle('open');
    });

   
    const toggleEmptyState = () => {
        const hasTask = taskList.children.length > 0;
        emptyVideo.style.display = hasTask ? 'none' : 'block';
        todosContainer.style.width = hasTask ? '100%' : '50%';
    };

    const adjustInputHeight = () => {
        taskInput.style.height = 'auto';
        taskInput.style.height = taskInput.scrollHeight + 'px';
    };

    taskInput.addEventListener('input', adjustInputHeight);


    const createDayItem = (day) => {
        if (document.querySelector(`#saved-days-list li[data-day="${day}"]`)) return;

        const li = document.createElement('li');
        li.dataset.day = day;

        const span = document.createElement('span');
        span.textContent = day;

        const deleteBtn = document.createElement('button');
        deleteBtn.textContent = '✕';
        deleteBtn.style.background = 'transparent';
        deleteBtn.style.border = 'none';
        deleteBtn.style.cursor = 'pointer';
        deleteBtn.style.color = '#a00000';

        li.appendChild(span);
        li.appendChild(deleteBtn);
        savedDaysList.appendChild(li);

        span.addEventListener('click', () => {
            loadTasksByDay(day);
            sidebar.classList.remove('open');
            menuToggle.classList.remove('open');
        });

        deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const allDays = JSON.parse(localStorage.getItem('allDays')) || {};
            delete allDays[day];
            localStorage.setItem('allDays', JSON.stringify(allDays));
            li.remove();

            if (currentDay === day) {
                currentDay = null;
                taskList.innerHTML = '';
                toggleEmptyState();
            }
        });
    };

    const loadSavedDays = () => {
        const allDays = JSON.parse(localStorage.getItem('allDays')) || {};
        Object.keys(allDays).forEach(createDayItem);
    };

    
    const createTaskElement = (text, index) => {
        const li = document.createElement('li');

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'checkbox';

        const span = document.createElement('span');
        span.textContent = text;

        const btns = document.createElement('div');
        btns.className = 'task-buttons';

        const editBtn = document.createElement('button');
        editBtn.className = 'edit-btn';
        editBtn.innerHTML = '<i class="fa-solid fa-pen"></i>';

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-btn';
        deleteBtn.innerHTML = '<i class="fa-solid fa-trash"></i>';

        btns.appendChild(editBtn);
        btns.appendChild(deleteBtn);

        li.appendChild(checkbox);
        li.appendChild(span);
        li.appendChild(btns);
        taskList.appendChild(li);

        editBtn.addEventListener('click', () => {
            if (isEditing) return;
            isEditing = true;
            editIndex = index;
            taskInput.value = text;
            adjustInputHeight();
        });

        deleteBtn.addEventListener('click', () => {
            li.remove();
            toggleEmptyState();
        });
    };

    const loadTasksByDay = (day) => {
        currentDay = day;
        localStorage.setItem('lastDay', day);
        taskList.innerHTML = '';
        tasks = [];

        const allDays = JSON.parse(localStorage.getItem('allDays')) || {};
        const dayTasks = allDays[day] || [];

        dayTasks.forEach((text, index) => {
            tasks.push({ text });
            createTaskElement(text, index);
        });

        toggleEmptyState();
        isEditing = false;
        editIndex = null;
    };


    const addTask = (e) => {
        e.preventDefault();
        const text = taskInput.value.trim();
        if (!text) return;

        const today = new Date().toISOString().split('T')[0];
        const allDays = JSON.parse(localStorage.getItem('allDays')) || {};

        if (!allDays[today]) {
            allDays[today] = [];
            createDayItem(today);
        }

        if (!currentDay) {
            currentDay = today;
        }

        if (isEditing && editIndex !== null) {
            allDays[currentDay][editIndex] = text;
            localStorage.setItem('allDays', JSON.stringify(allDays));
            loadTasksByDay(currentDay);
        } else {
            allDays[today].push(text);
            localStorage.setItem('allDays', JSON.stringify(allDays));

            if (currentDay === today) {
                createTaskElement(text, taskList.children.length);
            }
        }

        taskInput.value = '';
        adjustInputHeight();
        isEditing = false;
        editIndex = null;
        toggleEmptyState();
    };

    addTaskBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', e => {
        if (e.key === 'Enter') addTask(e);
    });


    loadSavedDays();
    taskList.innerHTML = '';
    toggleEmptyState();
});
