function TaskItem({ task, onEdit, onDelete }) {
  const escapeHtml = (text) => {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  };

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

  return (
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow duration-200">
      <h3 className="text-xl font-semibold text-gray-800 mb-3" dangerouslySetInnerHTML={{ __html: escapeHtml(task.title) }} />
      <p className="text-gray-600 mb-4" dangerouslySetInnerHTML={{ __html: escapeHtml(task.description || 'No description') }} />
      <div className="flex justify-between items-center mb-4">
        <span className="text-sm text-gray-500">Due: {dueDate}</span>
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${priorityClasses[task.priority] || 'bg-gray-100 text-gray-800'}`}>
          {task.priority}
        </span>
      </div>
      <div className="flex justify-between items-center mb-4">
        <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusClasses[task.status] || 'bg-gray-100 text-gray-800'}`}>
          {task.status.replace('_', ' ')}
        </span>
      </div>
      <div className="flex gap-2">
        <button
          className="bg-success hover:bg-green-600 text-white font-medium py-2 px-4 rounded-md transition duration-200"
          onClick={() => onEdit(task)}
        >
          Edit
        </button>
        <button
          className="bg-danger hover:bg-red-600 text-white font-medium py-2 px-4 rounded-md transition duration-200"
          onClick={() => onDelete(task.id)}
        >
          Delete
        </button>
      </div>
    </div>
  );
}

export default TaskItem;
