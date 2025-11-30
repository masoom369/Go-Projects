# Real-Time Chat Application

A full-stack real-time chat application built with Go (backend) and vanilla JavaScript (frontend). This project demonstrates WebSocket implementation, message broadcasting, database persistence, and modern web development practices.

## Project Structure

```
chat-app/
├── chat-api/          # Go backend API with WebSocket support
│   ├── main.go       # Server setup and configuration
│   ├── chat.go       # Models, database functions, WebSocket handlers
│   ├── main_test.go  # Unit tests
│   ├── go.mod        # Go module file
│   └── chats.db      # SQLite database (created automatically)
├── chat-temp/         # Frontend chat application
│   ├── index.html    # Main HTML page with Tailwind CSS
│   └── app.js        # JavaScript WebSocket client
└── README.md         # This file
```

## Features

### Backend (Go API with WebSocket)
- WebSocket server for real-time messaging
- RESTful API for message history
- SQLite database storage using pure-Go driver
- Message broadcasting to all connected clients
- Room-based chat support
- Connection management and cleanup
- JSON message handling
- Input validation and error handling
- HTTP request logging middleware
- Comprehensive unit tests

### Frontend (Vanilla JavaScript with WebSocket)
- Responsive chat interface
- Real-time message updates via WebSocket
- Message history loading
- User name and room selection
- Connect/disconnect functionality
- Message input with Enter key support
- Auto-scrolling message container
- Error handling and user feedback
- System status messages

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/messages` | Get message history (query param: ?room=roomname) |
| WS | `/ws` | WebSocket endpoint for real-time chat (query params: sender, room) |

## Message Data Model

```json
{
  "id": 1,
  "sender": "username",
  "content": "Hello, world!",
  "timestamp": "2025-11-30T12:00:00Z",
  "room": "general"
}
```

## Getting Started

### Prerequisites
- Go 1.19 or later
- Modern web browser with JavaScript and WebSocket support

### Installation & Setup

1. **Navigate to the project directory**
   ```bash
   cd Go-Projects/chat-app
   ```

2. **Start the Backend Server**
   ```bash
   cd chat-api
   go run main.go
   ```
   The server will start on `http://localhost:8080` and create a `chats.db` SQLite database file.

3. **Open the Frontend**
   - Open `chat-temp/index.html` in your web browser
   - Or serve the `chat-temp` directory with a local web server (recommended for CORS compatibility)

4. **Alternative: Use VS Code Live Server**
   - Right-click on `chat-temp/index.html` in VS Code
   - Select "Open with Live Server"
   - The frontend will be served on a local development server

## Usage

### Frontend Interface
- **Join Chat**: Enter your name and optional room name, then click "Connect to Chat"
- **Send Messages**: Type your message and press Enter or click "Send"
- **View Messages**: Messages appear in real-time in the chat area
- **Disconnect**: Click "Disconnect" to leave the chat
- **Message History**: Previous messages are loaded when you join a room

### API Testing
You can test the API directly using curl or tools like Postman:

```bash
# Get message history for a room
curl "http://localhost:8080/messages?room=general"

# WebSocket connection (use a WebSocket client)
ws://localhost:8080/ws?sender=YourName&room=general
```

## Running Tests

```bash
cd chat-api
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
