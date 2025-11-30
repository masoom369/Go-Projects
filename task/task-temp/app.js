// API base URL - change this to match your backend server
const API_BASE = 'http://localhost:8080';

// DOM elements
const taskForm = document.getElementById('taskForm');
const editForm = document.getElementById('editForm');
const tasksContainer = document.getElementById('tasksContainer');
const refreshBtn = document.getElementById('refreshBtn');
const filterPriority = document.getElementById('filterPriority');
const filterStatus = document.getElementById('filterStatus');
const editModal = document.getElementById('editModal');
const closeBtn = document.querySelector('.close');

// Global variables
let allTasks = [];

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    loadTasks();
    setupEventListeners();
});

// Setup event listeners
function setupEventListeners() {
    taskForm.addEventListener('submit', handleCreateTask);
    editForm.addEventListener('submit', handleUpdateTask);
    refreshBtn.addEventListener('click', loadTasks);
    filterPriority.addEventListener('change', filterTasks);
    filterStatus.addEventListener('change', filterTasks);
    closeBtn.addEventListener('click', closeModal);

    // Close modal when clicking outside
    window.addEventListener('click', function(event) {
        if (event.target === editModal) {
            closeModal();
        }
    });
}

// API functions
async function apiRequest(url, options = {}) {
    try {
        const response = await fetch(url, {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        console.error('API request failed:', error);
        alert('An error occurred. Please check the console for details.');
        throw error;
    }
}

// Load all tasks from the API
async function loadTasks() {
    try {
        allTasks = await apiRequest(`${API_BASE}/tasks`);
        displayTasks(allTasks);
    } catch (error) {
        console.error('Failed to load tasks:', error);
        tasksContainer.innerHTML = '<p class="text-red-600 text-center py-8">Failed to load tasks. Please check if the backend server is running.</p>';
    }
}

// Display tasks in the UI
function displayTasks(tasks) {
    tasksContainer.innerHTML = '';

    if (tasks.length === 0) {
        tasksContainer.innerHTML = '<p class="text-gray-500 text-center py-8 col-span-full">No tasks found.</p>';
        return;
    }

    tasks.forEach(task => {
        const taskCard = createTaskCard(task);
        tasksContainer.appendChild(taskCard);
    });
}

// Create a task card element
function createTaskCard(task) {
    const card = document.createElement('div');
    card.className = 'bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow duration-200';

    const dueDate = new Date(task.due_date).toLocaleString();
    const priorityClasses = {
        low: 'bg-green-100 text-green-800',
        medium: 'bg-yellow-100 text-yellow-800',
        high: 'bg-red-100 text-red-800'
    };
    const statusClasses = {
        pending: 'bg-gray-100 text-gray-800',
        in_progress: 'bg-blue-100 text-blue-800',
        completed: 'bg-green-100 text-green-800'
    };

    card.innerHTML = `
        <h3 class="text-xl font-semibold text-gray-800 mb-3">${escapeHtml(task.title)}</h3>
        <p class="text-gray-600 mb-4">${escapeHtml(task.description || 'No description')}</p>
        <div class="flex justify-between items-center mb-4">
            <span class="text-sm text-gray-500">Due: ${dueDate}</span>
            <span class="px-2 py-1 rounded-full text-xs font-medium ${priorityClasses[task.priority] || 'bg-gray-100 text-gray-800'}">${task.priority}</span>
        </div>
        <div class="flex justify-between items-center mb-4">
            <span class="px-3 py-1 rounded-full text-xs font-medium ${statusClasses[task.status] || 'bg-gray-100 text-gray-800'}">${task.status.replace('_', ' ')}</span>
        </div>
        <div class="flex gap-2">
            <button class="bg-success hover:bg-green-600 text-white font-medium py-2 px-4 rounded-md transition duration-200" onclick="editTask(${task.id})">Edit</button>
            <button class="bg-danger hover:bg-red-600 text-white font-medium py-2 px-4 rounded-md transition duration-200" onclick="deleteTask(${task.id})">Delete</button>
        </div>
    `;

    return card;
}

// Filter tasks based on selected filters
function filterTasks() {
    const priorityFilter = filterPriority.value;
    const statusFilter = filterStatus.value;

    let filteredTasks = allTasks;

    if (priorityFilter) {
        filteredTasks = filteredTasks.filter(task => task.priority === priorityFilter);
    }

    if (statusFilter) {
        filteredTasks = filteredTasks.filter(task => task.status === statusFilter);
    }

    displayTasks(filteredTasks);
}

// Handle form submission for creating a new task
async function handleCreateTask(event) {
    event.preventDefault();

    const formData = new FormData(taskForm);
    const taskData = {
        title: formData.get('title'),
        description: formData.get('description'),
        due_date: formData.get('dueDate') ? new Date(formData.get('dueDate')).toISOString() : null,
        priority: formData.get('priority'),
        status: formData.get('status')
    };

    try {
        await apiRequest(`${API_BASE}/tasks`, {
            method: 'POST',
            body: JSON.stringify(taskData)
        });

        taskForm.reset();
        loadTasks();
        alert('Task created successfully!');
    } catch (error) {
        console.error('Failed to create task:', error);
    }
}

// Edit a task (open modal with task data)
function editTask(id) {
    const task = allTasks.find(t => t.id === id);
    if (!task) return;

    document.getElementById('editId').value = task.id;
    document.getElementById('editTitle').value = task.title;
    document.getElementById('editDescription').value = task.description;

    if (task.due_date) {
        const dueDate = new Date(task.due_date);
        document.getElementById('editDueDate').value = dueDate.toISOString().slice(0, 16);
    }

    document.getElementById('editPriority').value = task.priority;
    document.getElementById('editStatus').value = task.status;

    editModal.classList.remove('hidden');
}

// Handle form submission for updating a task
async function handleUpdateTask(event) {
    event.preventDefault();

    const formData = new FormData(editForm);
    const taskId = formData.get('editId');
    const taskData = {
        title: formData.get('editTitle'),
        description: formData.get('editDescription'),
        due_date: formData.get('editDueDate') ? new Date(formData.get('editDueDate')).toISOString() : null,
        priority: formData.get('editPriority'),
        status: formData.get('editStatus')
    };

    try {
        await apiRequest(`${API_BASE}/tasks/${taskId}`, {
            method: 'PUT',
            body: JSON.stringify(taskData)
        });

        closeModal();
        loadTasks();
        alert('Task updated successfully!');
    } catch (error) {
        console.error('Failed to update task:', error);
    }
}

// Delete a task
async function deleteTask(id) {
    if (!confirm('Are you sure you want to delete this task?')) {
        return;
    }

    try {
        await apiRequest(`${API_BASE}/tasks/${id}`, {
            method: 'DELETE'
        });

        loadTasks();
        alert('Task deleted successfully!');
    } catch (error) {
        console.error('Failed to delete task:', error);
    }
}

// Close the edit modal
function closeModal() {
    editModal.classList.add('hidden');
    editForm.reset();
}

// Utility function to escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Handle network errors gracefully
window.addEventListener('offline', function() {
    alert('You are offline. Please check your internet connection.');
});

window.addEventListener('online', function() {
    loadTasks();
});
