import { useState, useEffect } from 'react';

function TaskEditModal({ task, onUpdateTask, onClose }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    dueDate: '',
    priority: 'medium',
    status: 'pending'
  });

  useEffect(() => {
    if (task) {
      setFormData({
        title: task.title,
        description: task.description || '',
        dueDate: task.due_date ? new Date(task.due_date).toISOString().slice(0, 16) : '',
        priority: task.priority,
        status: task.status
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [task?.id]); // Only depend on task.id to avoid unnecessary re-renders

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const taskData = {
      title: formData.title,
      description: formData.description,
      due_date: formData.dueDate ? new Date(formData.dueDate).toISOString() : null,
      priority: formData.priority,
      status: formData.status
    };

    onUpdateTask(task.id, taskData);
  };

  const handleClose = () => {
    onClose();
  };

  if (!task) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-2xl font-semibold text-gray-800">Edit Task</h2>
          <span
            className="text-2xl cursor-pointer text-gray-400 hover:text-gray-600"
            onClick={handleClose}
          >
            &times;
          </span>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label htmlFor="editTitle" className="block text-sm font-medium text-gray-700 mb-1">Title:</label>
            <input
              type="text"
              id="editTitle"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              required
            />
          </div>

          <div>
            <label htmlFor="editDescription" className="block text-sm font-medium text-gray-700 mb-1">Description:</label>
            <textarea
              id="editDescription"
              name="description"
              rows="3"
              value={formData.description}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
            />
          </div>

          <div>
            <label htmlFor="editDueDate" className="block text-sm font-medium text-gray-700 mb-1">Due Date:</label>
            <input
              type="datetime-local"
              id="editDueDate"
              name="dueDate"
              value={formData.dueDate}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="editPriority" className="block text-sm font-medium text-gray-700 mb-1">Priority:</label>
              <select
                id="editPriority"
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <div>
              <label htmlFor="editStatus" className="block text-sm font-medium text-gray-700 mb-1">Status:</label>
              <select
                id="editStatus"
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              >
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={handleClose}
              className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-medium py-2 px-4 rounded-md transition duration-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-primary hover:bg-blue-600 text-white font-medium py-2 px-6 rounded-md transition duration-200"
            >
              Update Task
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default TaskEditModal;
