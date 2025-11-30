package main

import (
	"database/sql"
	"encoding/json"
	"net/http"
	"strconv"
	"strings"
	"time"

	_ "modernc.org/sqlite"
)

// Task represents a task in the system
type Task struct {
	ID          int        `json:"id"`
	Title       string     `json:"title"`
	Description string     `json:"description"`
	DueDate     *time.Time `json:"due_date,omitempty"`
	Priority    string     `json:"priority"` // low, medium, high
	Status      string     `json:"status"`   // pending, in_progress, completed
	CreatedAt   time.Time  `json:"created_at"`
	UpdatedAt   time.Time  `json:"updated_at"`
}

// TaskStore represents SQLite database storage for tasks
type TaskStore struct {
	db *sql.DB
}

var store *TaskStore

// NewTaskStore creates a new TaskStore with database connection
func NewTaskStore(db *sql.DB) *TaskStore {
	return &TaskStore{db: db}
}

// InitDB initializes the database and creates tables
func InitDB(dbPath string) (*sql.DB, error) {
	db, err := sql.Open("sqlite", dbPath)
	if err != nil {
		return nil, err
	}

	// Create tasks table
	createTableSQL := `
	CREATE TABLE IF NOT EXISTS tasks (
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
		return nil, err
	}

	return db, nil
}

// Create adds a new task to the database
func (ts *TaskStore) Create(task *Task) (*Task, error) {
	query := `
		INSERT INTO tasks (title, description, due_date, priority, status, created_at, updated_at)
		VALUES (?, ?, ?, ?, ?, ?, ?)`

	now := time.Now()
	result, err := ts.db.Exec(query,
		task.Title,
		task.Description,
		task.DueDate,
		task.Priority,
		task.Status,
		now,
		now,
	)
	if err != nil {
		return nil, err
	}

	id, err := result.LastInsertId()
	if err != nil {
		return nil, err
	}

	task.ID = int(id)
	task.CreatedAt = now
	task.UpdatedAt = now

	return task, nil
}

// Get retrieves a task by ID
func (ts *TaskStore) Get(id int) (*Task, error) {
	query := `SELECT id, title, description, due_date, priority, status, created_at, updated_at
	          FROM tasks WHERE id = ?`

	var task Task
	var dueDate, createdAt, updatedAt sql.NullTime

	err := ts.db.QueryRow(query, id).Scan(
		&task.ID,
		&task.Title,
		&task.Description,
		&dueDate,
		&task.Priority,
		&task.Status,
		&createdAt,
		&updatedAt,
	)

	if err != nil {
		if err == sql.ErrNoRows {
			return nil, nil // Task not found
		}
		return nil, err
	}

	if dueDate.Valid {
		t := dueDate.Time
		task.DueDate = &t
	}
	if createdAt.Valid {
		task.CreatedAt = createdAt.Time
	}
	if updatedAt.Valid {
		task.UpdatedAt = updatedAt.Time
	}

	return &task, nil
}

// GetAll retrieves all tasks with sorting
func (ts *TaskStore) GetAll() ([]*Task, error) {
	query := `SELECT id, title, description, due_date, priority, status, created_at, updated_at
	          FROM tasks ORDER BY due_date ASC, created_at DESC`

	rows, err := ts.db.Query(query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	tasks := make([]*Task, 0) // Initialize with empty slice to avoid nil
	for rows.Next() {
		var task Task
		var dueDate, createdAt, updatedAt sql.NullTime

		err := rows.Scan(
			&task.ID,
			&task.Title,
			&task.Description,
			&dueDate,
			&task.Priority,
			&task.Status,
			&createdAt,
			&updatedAt,
		)
		if err != nil {
			return nil, err
		}

		if dueDate.Valid {
			t := dueDate.Time
			task.DueDate = &t
		}
		if createdAt.Valid {
			task.CreatedAt = createdAt.Time
		}
		if updatedAt.Valid {
			task.UpdatedAt = updatedAt.Time
		}

		tasks = append(tasks, &task)
	}

	// Sort tasks by due date (earliest first)
	sortTasksByDueDate(tasks)

	return tasks, nil
}

// Update modifies an existing task
func (ts *TaskStore) Update(id int, updatedTask *Task) (*Task, error) {
	// First check if task exists
	existing, err := ts.Get(id)
	if err != nil {
		return nil, err
	}
	if existing == nil {
		return nil, nil // Task not found
	}

	query := `
		UPDATE tasks
		SET title = ?, description = ?, due_date = ?, priority = ?, status = ?, updated_at = ?
		WHERE id = ?`

	now := time.Now()
	_, err = ts.db.Exec(query,
		updatedTask.Title,
		updatedTask.Description,
		updatedTask.DueDate,
		updatedTask.Priority,
		updatedTask.Status,
		now,
		id,
	)
	if err != nil {
		return nil, err
	}

	// Return updated task
	updatedTask.ID = id
	updatedTask.CreatedAt = existing.CreatedAt
	updatedTask.UpdatedAt = now

	return updatedTask, nil
}

// Delete removes a task from the database
func (ts *TaskStore) Delete(id int) error {
	query := `DELETE FROM tasks WHERE id = ?`

	result, err := ts.db.Exec(query, id)
	if err != nil {
		return err
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return err
	}

	if rowsAffected == 0 {
		return sql.ErrNoRows // Task not found
	}

	return nil
}

// sortTasksByDueDate sorts tasks by due date (earliest first), handling nil pointers
func sortTasksByDueDate(tasks []*Task) {
	for i := 0; i < len(tasks)-1; i++ {
		for j := i + 1; j < len(tasks); j++ {
			// Handle nil pointers - tasks without due dates go to the end
			if tasks[i].DueDate == nil && tasks[j].DueDate != nil {
				// i has no due date, j has due date - no swap needed
				continue
			}
			if tasks[i].DueDate != nil && tasks[j].DueDate == nil {
				// i has due date, j doesn't - swap so nil goes to end
				tasks[i], tasks[j] = tasks[j], tasks[i]
				continue
			}
			if tasks[i].DueDate != nil && tasks[j].DueDate != nil {
				// Both have due dates - compare them
				if tasks[i].DueDate.After(*tasks[j].DueDate) {
					tasks[i], tasks[j] = tasks[j], tasks[i]
				}
			}
			// If both are nil, keep current order
		}
	}
}

// HTTP Handlers

// tasksHandler handles /tasks endpoint
func tasksHandler(w http.ResponseWriter, r *http.Request) {
	switch r.Method {
	case http.MethodGet:
		getTasks(w, r)
	case http.MethodPost:
		createTask(w, r)
	case http.MethodOptions:
		// CORS preflight handled by middleware
		w.WriteHeader(http.StatusOK)
	default:
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
	}
}

// taskHandler handles /tasks/{id} endpoint
func taskHandler(w http.ResponseWriter, r *http.Request) {
	switch r.Method {
	case http.MethodOptions:
		// CORS preflight handled by middleware
		w.WriteHeader(http.StatusOK)
		return
	}

	idStr := strings.TrimPrefix(r.URL.Path, "/tasks/")
	id, err := strconv.Atoi(idStr)
	if err != nil {
		http.Error(w, "Invalid task ID", http.StatusBadRequest)
		return
	}

	switch r.Method {
	case http.MethodGet:
		getTask(w, r, id)
	case http.MethodPut:
		updateTask(w, r, id)
	case http.MethodDelete:
		deleteTask(w, r, id)
	default:
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
	}
}

// getTasks handles GET /tasks
func getTasks(w http.ResponseWriter, r *http.Request) {
	tasks, err := store.GetAll()
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(tasks)
}

// createTask handles POST /tasks
func createTask(w http.ResponseWriter, r *http.Request) {
	var task Task
	if err := json.NewDecoder(r.Body).Decode(&task); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	// Basic validation
	if task.Title == "" {
		http.Error(w, "Title is required", http.StatusBadRequest)
		return
	}

	// Set defaults
	if task.Priority == "" {
		task.Priority = "medium"
	}
	if task.Status == "" {
		task.Status = "pending"
	}

	createdTask, err := store.Create(&task)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(createdTask)
}

// getTask handles GET /tasks/{id}
func getTask(w http.ResponseWriter, r *http.Request, id int) {
	task, err := store.Get(id)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	if task == nil {
		http.Error(w, "Task not found", http.StatusNotFound)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(task)
}

// updateTask handles PUT /tasks/{id}
func updateTask(w http.ResponseWriter, r *http.Request, id int) {
	var updatedTask Task
	if err := json.NewDecoder(r.Body).Decode(&updatedTask); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	// Validation
	if updatedTask.Title == "" {
		http.Error(w, "Title is required", http.StatusBadRequest)
		return
	}

	task, err := store.Update(id, &updatedTask)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	if task == nil {
		http.Error(w, "Task not found", http.StatusNotFound)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(task)
}

// deleteTask handles DELETE /tasks/{id}
func deleteTask(w http.ResponseWriter, r *http.Request, id int) {
	err := store.Delete(id)
	if err != nil {
		if err == sql.ErrNoRows {
			http.Error(w, "Task not found", http.StatusNotFound)
		} else {
			http.Error(w, err.Error(), http.StatusInternalServerError)
		}
		return
	}

	w.WriteHeader(http.StatusNoContent)
}
