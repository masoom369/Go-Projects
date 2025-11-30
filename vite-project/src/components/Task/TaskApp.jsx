import { useState, useEffect } from 'react';
import axios from 'axios';
import TaskForm from './TaskForm';
import TaskList from './TaskList';
import TaskFilters from './TaskFilters';
import TaskEditModal from './TaskEditModal';

const API_BASE = 'http://localhost:8081';

function TaskApp() {
  const [tasks, setTasks] = useState([]);
  const [filteredTasks, setFilteredTasks] = useState([]);
  const [editingTask, setEditingTask] = useState(null);
  const [priorityFilter, setPriorityFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const loadTasks = async () => {
    try {
      const response = await axios.get(`${API_BASE}/tasks`);
      setTasks(response.data);
    } catch (error) {
      console.error('Failed to load tasks:', error);
      alert('Failed to load tasks. Please check if the backend server is running.');
    }
  };

  const filterTasks = () => {
    let filtered = tasks;

    if (priorityFilter) {
      filtered = filtered.filter(task => task.priority === priorityFilter);
    }

    if (statusFilter) {
      filtered = filtered.filter(task => task.status === statusFilter);
    }

    setFilteredTasks(filtered);
  };

  useEffect(() => {
    loadTasks();
  }, []);

  useEffect(() => {
    filterTasks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tasks, priorityFilter, statusFilter]);

  const createTask = async (taskData) => {
    try {
      await axios.post(`${API_BASE}/tasks`, taskData);
      await loadTasks();
      alert('Task created successfully!');
    } catch (error) {
      console.error('Failed to create task:', error);
      alert('Failed to create task. Please try again.');
    }
  };

  const updateTask = async (taskId, taskData) => {
    try {
      await axios.put(`${API_BASE}/tasks/${taskId}`, taskData);
      await loadTasks();
      setEditingTask(null);
      alert('Task updated successfully!');
    } catch (error) {
      console.error('Failed to update task:', error);
      alert('Failed to update task. Please try again.');
    }
  };

  const deleteTask = async (taskId) => {
    if (!confirm('Are you sure you want to delete this task?')) {
      return;
    }

    try {
      await axios.delete(`${API_BASE}/tasks/${taskId}`);
      await loadTasks();
      alert('Task deleted successfully!');
    } catch (error) {
      console.error('Failed to delete task:', error);
      alert('Failed to delete task. Please try again.');
    }
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
  };

  const handleCloseModal = () => {
    setEditingTask(null);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      <h1 className="text-4xl font-bold text-center text-gray-800 mb-12">Task Management System</h1>

      <TaskForm onCreateTask={createTask} />

      <TaskFilters
        priorityFilter={priorityFilter}
        statusFilter={statusFilter}
        onPriorityFilterChange={setPriorityFilter}
        onStatusFilterChange={setStatusFilter}
        onRefresh={loadTasks}
      />

      <TaskList
        tasks={filteredTasks}
        onEditTask={handleEditTask}
        onDeleteTask={deleteTask}
      />

      {editingTask && (
        <TaskEditModal
          task={editingTask}
          onUpdateTask={updateTask}
          onClose={handleCloseModal}
        />
      )}
    </div>
  );
}

export default TaskApp;
