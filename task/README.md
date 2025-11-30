# Task Management System

A full-stack task management application built with Go (backend) and vanilla JavaScript (frontend). This project demonstrates RESTful API design, CRUD operations, and modern web development practices.

## Project Structure

```
task/
├── task-api/          # Go backend API
│   ├── main.go       # Server setup and configuration
│   ├── task.go       # Models, database functions, and handlers
│   ├── main_test.go  # Unit tests
│   ├── go.mod        # Go module file
│   └── tasks.db      # SQLite database (created automatically)
├── task-temp/         # Frontend application
│   ├── index.html    # Main HTML page with Tailwind CSS
│   └── app.js        # JavaScript functionality
└── README.md         # This file
```

## Features

### Backend (Go API)
- RESTful API with CRUD operations for tasks
- SQLite database storage using pure-Go driver
- JSON request/response handling
- Input validation and error handling
- HTTP request logging middleware
- Sorting tasks by due date
- Comprehensive unit tests

### Frontend (Vanilla JavaScript)
- Responsive web interface
- Create, read, update, and delete tasks
- Filter tasks by priority and status
- Modal-based task editing
- Real-time updates
- Error handling and user feedback

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/tasks` | Get all tasks |
| GET | `/tasks/{id}` | Get a specific task |
| POST | `/tasks` | Create a new task |
| PUT | `/tasks/{id}` | Update a task |
| DELETE | `/tasks/{id}` | Delete a task |

## Task Data Model

```json
{
  "id": 1,
  "title": "Task Title",
  "description": "Task Description",
  "due_date": "2025-12-01T00:00:00Z",
  "priority": "high|medium|low",
  "status": "pending|in_progress|completed",
  "created_at": "2025-11-30T12:00:00Z",
  "updated_at": "2025-11-30T12:00:00Z"
}
```

## Getting Started

### Prerequisites
- Go 1.19 or later
- Modern web browser with JavaScript enabled

### Installation & Setup

1. **Navigate to the project directory**
   ```bash
   cd Go-Projects/task
   ```

2. **Start the Backend API**
   ```bash
   cd task-api
   go run main.go
   ```
   The API server will start on `http://localhost:8080` and create a `tasks.db` SQLite database file.

3. **Open the Frontend**
   - Open `task-temp/index.html` in your web browser
   - Or serve the `task-temp` directory with a local web server (recommended for CORS compatibility)

4. **Alternative: Use VS Code Live Server**
   - Right-click on `task-temp/index.html` in VS Code
   - Select "Open with Live Server"
   - The frontend will be served on a local development server

## Usage

### Frontend Interface
- **Add Task**: Fill out the form at the top and click "Add Task"
- **View Tasks**: All tasks are displayed in card format below
- **Filter Tasks**: Use the priority and status dropdowns to filter tasks
- **Edit Task**: Click the "Edit" button on any task card
- **Delete Task**: Click the "Delete" button (confirmation required)
- **Refresh**: Click "Refresh" to reload tasks from the server

### API Testing
You can test the API directly using curl or tools like Postman:

```bash
# Get all tasks
curl http://localhost:8080/tasks

# Create a task
curl -X POST http://localhost:8080/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Learn Go","description":"Study Go programming","priority":"high"}'

# Get a specific task
curl http://localhost:8080/tasks/1

# Update a task
curl -X PUT http://localhost:8080/tasks/1 \
  -H "Content-Type: application/json" \
  -d '{"title":"Updated Task","status":"completed"}'

# Delete a task
curl -X DELETE http://localhost:8080/tasks/1
```

## Running Tests

```bash
cd task-api
go test
```

## Development Notes

### Backend
- Uses Go's standard `net/http` package for the web server
- SQLite database operations using pure-Go driver
- JSON encoding/decoding with `encoding/json`
- Time handling with Go's `time` package
- Logging middleware for request monitoring

### Frontend
- Vanilla JavaScript with modern async/await syntax
- Fetch API for HTTP requests
- DOM manipulation for dynamic content
- Tailwind CSS for responsive styling
- Modal dialogs for editing
- Event-driven architecture
- CORS-compatible for local development servers

## Future Enhancements

- **Database Integration**: Replace in-memory storage with SQLite/PostgreSQL
- **User Authentication**: JWT-based authentication system
- **Real-time Updates**: WebSocket integration for live updates
- **Task Categories**: Group tasks by categories or projects
- **File Attachments**: Allow file uploads with tasks
- **Email Notifications**: Send reminders for due tasks
- **Mobile App**: React Native or Flutter mobile application

## Technologies Used

- **Backend**: Go, net/http, encoding/json, sync, time
- **Frontend**: HTML5, JavaScript (ES6+), Tailwind CSS
- **Testing**: Go testing framework
- **Styling**: Tailwind CSS (CDN), Responsive Design

## License

This project is open source and available under the [MIT License](LICENSE).

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## Support

If you encounter any issues or have questions:
1. Check the browser console for JavaScript errors
2. Verify the Go server is running on port 8080
3. Check the Go server logs for API errors
4. Ensure CORS settings if running frontend on different port
