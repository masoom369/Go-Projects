package main

import (
	"bytes"
	"database/sql"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"strconv"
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
	CREATE TABLE tasks (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		title TEXT NOT NULL,
		description TEXT,
		due_date DATETIME,
		priority TEXT DEFAULT 'medium',
		status TEXT DEFAULT 'pending',
		created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
		updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
	);`

	_, err = db.Exec(createTableSQL)
	if err != nil {
		t.Fatalf("Failed to create test table: %v", err)
	}

	return db
}

func TestCreateTask(t *testing.T) {
	db := setupTestDB(t)
	defer db.Close()

	store = NewTaskStore(db)

	dueDate := time.Now().Add(24 * time.Hour)
	task := Task{
		Title:       "Test Task",
		Description: "Test Description",
		DueDate:     &dueDate,
		Priority:    "high",
		Status:      "pending",
	}

	body, _ := json.Marshal(task)
	req, _ := http.NewRequest("POST", "/tasks", bytes.NewBuffer(body))
	req.Header.Set("Content-Type", "application/json")
	rr := httptest.NewRecorder()

	tasksHandler(rr, req)

	if rr.Code != http.StatusCreated {
		t.Errorf("Expected status 201, got %d", rr.Code)
	}

	var createdTask Task
	json.Unmarshal(rr.Body.Bytes(), &createdTask)

	if createdTask.Title != task.Title {
		t.Errorf("Expected title %s, got %s", task.Title, createdTask.Title)
	}
}

func TestGetTasks(t *testing.T) {
	db := setupTestDB(t)
	defer db.Close()

	store = NewTaskStore(db)

	// Create a task first
	dueDate := time.Now().Add(24 * time.Hour)
	task := &Task{
		Title:       "Test Task",
		Description: "Test Description",
		DueDate:     &dueDate,
		Priority:    "high",
		Status:      "pending",
	}
	_, err := store.Create(task)
	if err != nil {
		t.Fatalf("Failed to create test task: %v", err)
	}

	req, _ := http.NewRequest("GET", "/tasks", nil)
	rr := httptest.NewRecorder()

	tasksHandler(rr, req)

	if rr.Code != http.StatusOK {
		t.Errorf("Expected status 200, got %d", rr.Code)
	}

	var tasks []Task
	json.Unmarshal(rr.Body.Bytes(), &tasks)

	if len(tasks) != 1 {
		t.Errorf("Expected 1 task, got %d", len(tasks))
	}
}

func TestGetTask(t *testing.T) {
	db := setupTestDB(t)
	defer db.Close()

	store = NewTaskStore(db)

	dueDate := time.Now().Add(24 * time.Hour)
	task := &Task{
		Title:       "Test Task",
		Description: "Test Description",
		DueDate:     &dueDate,
		Priority:    "high",
		Status:      "pending",
	}
	createdTask, err := store.Create(task)
	if err != nil {
		t.Fatalf("Failed to create test task: %v", err)
	}

	req, _ := http.NewRequest("GET", "/tasks/"+strconv.Itoa(createdTask.ID), nil)
	rr := httptest.NewRecorder()

	taskHandler(rr, req)

	if rr.Code != http.StatusOK {
		t.Errorf("Expected status 200, got %d", rr.Code)
	}

	var retrievedTask Task
	json.Unmarshal(rr.Body.Bytes(), &retrievedTask)

	if retrievedTask.ID != createdTask.ID {
		t.Errorf("Expected ID %d, got %d", createdTask.ID, retrievedTask.ID)
	}
}

func TestUpdateTask(t *testing.T) {
	db := setupTestDB(t)
	defer db.Close()

	store = NewTaskStore(db)

	dueDate := time.Now().Add(24 * time.Hour)
	task := &Task{
		Title:       "Test Task",
		Description: "Test Description",
		DueDate:     &dueDate,
		Priority:    "high",
		Status:      "pending",
	}
	createdTask, err := store.Create(task)
	if err != nil {
		t.Fatalf("Failed to create test task: %v", err)
	}

	updatedDueDate := time.Now().Add(48 * time.Hour)
	updatedTask := Task{
		Title:       "Updated Task",
		Description: "Updated Description",
		DueDate:     &updatedDueDate,
		Priority:    "low",
		Status:      "completed",
	}

	body, _ := json.Marshal(updatedTask)
	req, _ := http.NewRequest("PUT", "/tasks/"+strconv.Itoa(createdTask.ID), bytes.NewBuffer(body))
	req.Header.Set("Content-Type", "application/json")
	rr := httptest.NewRecorder()

	taskHandler(rr, req)

	if rr.Code != http.StatusOK {
		t.Errorf("Expected status 200, got %d", rr.Code)
	}

	var resultTask Task
	json.Unmarshal(rr.Body.Bytes(), &resultTask)

	if resultTask.Title != updatedTask.Title {
		t.Errorf("Expected title %s, got %s", updatedTask.Title, resultTask.Title)
	}
}

func TestDeleteTask(t *testing.T) {
	db := setupTestDB(t)
	defer db.Close()

	store = NewTaskStore(db)

	dueDate := time.Now().Add(24 * time.Hour)
	task := &Task{
		Title:       "Test Task",
		Description: "Test Description",
		DueDate:     &dueDate,
		Priority:    "high",
		Status:      "pending",
	}
	createdTask, err := store.Create(task)
	if err != nil {
		t.Fatalf("Failed to create test task: %v", err)
	}

	req, _ := http.NewRequest("DELETE", "/tasks/"+strconv.Itoa(createdTask.ID), nil)
	rr := httptest.NewRecorder()

	taskHandler(rr, req)

	if rr.Code != http.StatusNoContent {
		t.Errorf("Expected status 204, got %d", rr.Code)
	}

	// Check if task is deleted
	_, err = store.Get(createdTask.ID)
	if err == nil {
		t.Errorf("Expected task to be deleted")
	}
}

func TestMain(m *testing.M) {
	// Setup any global test configuration here if needed
	os.Exit(m.Run())
}
