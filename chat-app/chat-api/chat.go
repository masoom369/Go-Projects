package main

import (
	"database/sql"
	"encoding/json"
	"log"
	"net/http"
	"time"

	"github.com/gorilla/websocket"
	_ "modernc.org/sqlite"
)

// Message represents a chat message
type Message struct {
	ID        int       `json:"id"`
	Sender    string    `json:"sender"`
	Content   string    `json:"content"`
	Timestamp time.Time `json:"timestamp"`
	Room      string    `json:"room"`
}

// MessageStore represents SQLite database storage for messages
type MessageStore struct {
	db *sql.DB
}

var messageStore *MessageStore

// NewMessageStore creates a new MessageStore with database connection
func NewMessageStore(db *sql.DB) *MessageStore {
	return &MessageStore{db: db}
}

// InitDB initializes the database and creates tables
func InitDB(dbPath string) (*sql.DB, error) {
	db, err := sql.Open("sqlite", dbPath)
	if err != nil {
		return nil, err
	}

	// Create messages table
	createTableSQL := `
	CREATE TABLE IF NOT EXISTS messages (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		sender TEXT NOT NULL,
		content TEXT NOT NULL,
		timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
		room TEXT DEFAULT 'general'
	);`

	_, err = db.Exec(createTableSQL)
	if err != nil {
		return nil, err
	}

	return db, nil
}

// Create adds a new message to the database
func (ms *MessageStore) Create(message *Message) (*Message, error) {
	query := `
		INSERT INTO messages (sender, content, timestamp, room)
		VALUES (?, ?, ?, ?)`

	now := time.Now()
	result, err := ms.db.Exec(query,
		message.Sender,
		message.Content,
		now,
		message.Room,
	)
	if err != nil {
		return nil, err
	}

	id, err := result.LastInsertId()
	if err != nil {
		return nil, err
	}

	message.ID = int(id)
	message.Timestamp = now

	return message, nil
}

// GetAll retrieves all messages
func (ms *MessageStore) GetAll(room string) ([]*Message, error) {
	query := `SELECT id, sender, content, timestamp, room
	          FROM messages WHERE room = ? ORDER BY timestamp ASC`

	rows, err := ms.db.Query(query, room)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	messages := make([]*Message, 0)
	for rows.Next() {
		var message Message
		var timestamp time.Time

		err := rows.Scan(
			&message.ID,
			&message.Sender,
			&message.Content,
			&timestamp,
			&message.Room,
		)
		if err != nil {
			return nil, err
		}

		message.Timestamp = timestamp
		messages = append(messages, &message)
	}

	return messages, nil
}



// HTTP Handlers

// messagesHandler handles /messages endpoint
func messagesHandler(w http.ResponseWriter, r *http.Request) {
	switch r.Method {
	case http.MethodGet:
		getMessages(w, r)
	case http.MethodOptions:
		// CORS preflight handled by middleware
		w.WriteHeader(http.StatusOK)
	default:
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
	}
}

// getMessages handles GET /messages
func getMessages(w http.ResponseWriter, r *http.Request) {
	room := r.URL.Query().Get("room")
	if room == "" {
		room = "general"
	}

	messages, err := messageStore.GetAll(room)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(messages)
}

// serveWs handles websocket requests from the peer.
func serveWs(w http.ResponseWriter, r *http.Request) {
	conn, err := upgrader.Upgrade(w, r, nil)
	if err != nil {
		log.Println(err)
		return
	}

	room := r.URL.Query().Get("room")
	if room == "" {
		room = "general"
	}

	sender := r.URL.Query().Get("sender")
	if sender == "" {
		sender = "Anonymous"
	}

	client := &Client{conn: conn, send: make(chan []byte, 256), room: room, sender: sender}
	hub.register <- client

	// Allow collection of memory referenced by the caller by doing all work in new goroutines.
	go client.writePump()
	go client.readPump()
}

// readPump pumps messages from the websocket connection to the hub.
func (c *Client) readPump() {
	defer func() {
		hub.unregister <- c
		c.conn.Close()
	}()

	c.conn.SetReadLimit(512)
	c.conn.SetReadDeadline(time.Now().Add(60 * time.Second))
	c.conn.SetPongHandler(func(string) error { c.conn.SetReadDeadline(time.Now().Add(60 * time.Second)); return nil })

	for {
		_, message, err := c.conn.ReadMessage()
		if err != nil {
			if websocket.IsUnexpectedCloseError(err, websocket.CloseGoingAway, websocket.CloseAbnormalClosure) {
				log.Printf("error: %v", err)
			}
			break
		}

		// Save message to database
		msg := &Message{
			Sender:  c.sender,
			Content: string(message),
			Room:    c.room,
		}
		_, err = messageStore.Create(msg)
		if err != nil {
			log.Printf("Failed to save message: %v", err)
		}

		// Broadcast the message
		hub.broadcast <- message
	}
}

// writePump pumps messages from the hub to the websocket connection.
func (c *Client) writePump() {
	ticker := time.NewTicker(54 * time.Second)
	defer func() {
		ticker.Stop()
		c.conn.Close()
	}()

	for {
		select {
		case message, ok := <-c.send:
			c.conn.SetWriteDeadline(time.Now().Add(10 * time.Second))
			if !ok {
				c.conn.WriteMessage(websocket.CloseMessage, []byte{})
				return
			}

			if err := c.conn.WriteMessage(websocket.TextMessage, message); err != nil {
				return
			}

		case <-ticker.C:
			c.conn.SetWriteDeadline(time.Now().Add(10 * time.Second))
			if err := c.conn.WriteMessage(websocket.PingMessage, nil); err != nil {
				return
			}
		}
	}
}
