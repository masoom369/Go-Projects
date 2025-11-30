function TaskFilters({ priorityFilter, statusFilter, onPriorityFilterChange, onStatusFilterChange, onRefresh }) {
  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-8">
      <h2 className="text-2xl font-semibold text-gray-800 mb-6 pb-2 border-b-2 border-primary">Tasks</h2>

      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <select
          value={priorityFilter}
          onChange={(e) => onPriorityFilterChange(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
        >
          <option value="">All Priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => onStatusFilterChange(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>

        <button
          onClick={onRefresh}
          className="bg-secondary hover:bg-gray-600 text-white font-medium py-2 px-6 rounded-md transition duration-200"
        >
          Refresh
        </button>
      </div>
    </div>
  );
}

export default TaskFilters;
