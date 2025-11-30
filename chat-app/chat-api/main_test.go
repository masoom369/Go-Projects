package main

import (
	"database/sql"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"testing"
	"time"

	_ "modernc.org/sqlite"
)

func setupTestDB(t *testing.T) *sql.DB {
	// Create temporary database for testing
	db, err := sql.Open("sqlite", ":memory:")
	if err != nil {
		t.Fatalf("Failed to open test database: %v", err)
	}

	// Create tables
	createTableSQL := `
	CREATE TABLE messages (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		sender TEXT NOT NULL,
		content TEXT NOT NULL,
		timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
		room TEXT DEFAULT 'general'
	);`

	_, err = db.Exec(createTableSQL)
	if err != nil {
		t.Fatalf("Failed to create test table: %v", err)
	}

	return db
}

func TestCreateMessage(t *testing.T) {
	db := setupTestDB(t)
	defer db.Close()

	messageStore = NewMessageStore(db)

	message := Message{
		Sender:  "TestUser",
		Content: "Hello, World!",
		Room:    "general",
	}

	// Test the store function directly since messages are created via WebSocket
	createdMessage, err := messageStore.Create(&message)
	if err != nil {
		t.Fatalf("Failed to create message: %v", err)
	}

	if createdMessage.Sender != message.Sender {
		t.Errorf("Expected sender %s, got %s", message.Sender, createdMessage.Sender)
	}

	if createdMessage.Content != message.Content {
		t.Errorf("Expected content %s, got %s", message.Content, createdMessage.Content)
	}
}

func TestGetMessages(t *testing.T) {
	db := setupTestDB(t)
	defer db.Close()

	messageStore = NewMessageStore(db)

	// Create a message first
	message := &Message{
		Sender:  "TestUser",
		Content: "Hello, World!",
		Room:    "general",
	}
	_, err := messageStore.Create(message)
	if err != nil {
		t.Fatalf("Failed to create test message: %v", err)
	}

	req, _ := http.NewRequest("GET", "/messages?room=general", nil)
	rr := httptest.NewRecorder()

	messagesHandler(rr, req)

	if rr.Code != http.StatusOK {
		t.Errorf("Expected status 200, got %d", rr.Code)
	}

	var messages []Message
	json.Unmarshal(rr.Body.Bytes(), &messages)

	if len(messages) != 1 {
		t.Errorf("Expected 1 message, got %d", len(messages))
	}

	if messages[0].Sender != "TestUser" {
		t.Errorf("Expected sender TestUser, got %s", messages[0].Sender)
	}
}

func TestMessageStoreCreate(t *testing.T) {
	db := setupTestDB(t)
	defer db.Close()

	messageStore = NewMessageStore(db)

	message := &Message{
		Sender:  "TestUser",
		Content: "Test message",
		Room:    "general",
	}

	createdMessage, err := messageStore.Create(message)
	if err != nil {
		t.Fatalf("Failed to create message: %v", err)
	}

	if createdMessage.ID == 0 {
		t.Errorf("Expected ID to be set, got 0")
	}

	if createdMessage.Sender != message.Sender {
		t.Errorf("Expected sender %s, got %s", message.Sender, createdMessage.Sender)
	}
}

func TestMessageStoreGetAll(t *testing.T) {
	db := setupTestDB(t)
	defer db.Close()

	messageStore = NewMessageStore(db)

	// Create multiple messages
	messages := []*Message{
		{Sender: "User1", Content: "Message 1", Room: "general"},
		{Sender: "User2", Content: "Message 2", Room: "general"},
		{Sender: "User1", Content: "Message 3", Room: "private"},
	}

	for _, msg := range messages {
		_, err := messageStore.Create(msg)
		if err != nil {
			t.Fatalf("Failed to create message: %v", err)
		}
	}

	// Get messages from general room
	generalMessages, err := messageStore.GetAll("general")
	if err != nil {
		t.Fatalf("Failed to get messages: %v", err)
	}

	if len(generalMessages) != 2 {
		t.Errorf("Expected 2 messages in general room, got %d", len(generalMessages))
	}

	// Get messages from private room
	privateMessages, err := messageStore.GetAll("private")
	if err != nil {
		t.Fatalf("Failed to get messages: %v", err)
	}

	if len(privateMessages) != 1 {
		t.Errorf("Expected 1 message in private room, got %d", len(privateMessages))
	}
}

func TestMessageTimestamp(t *testing.T) {
	db := setupTestDB(t)
	defer db.Close()

	messageStore = NewMessageStore(db)

	before := time.Now()
	message := &Message{
		Sender:  "TestUser",
		Content: "Test message",
		Room:    "general",
	}

	createdMessage, err := messageStore.Create(message)
	if err != nil {
		t.Fatalf("Failed to create message: %v", err)
	}

	after := time.Now()

	if createdMessage.Timestamp.Before(before) || createdMessage.Timestamp.After(after) {
		t.Errorf("Timestamp %v is not within expected range [%v, %v]", createdMessage.Timestamp, before, after)
	}
}

func TestMain(m *testing.M) {
	// Setup any global test configuration here if needed
	os.Exit(m.Run())
}
