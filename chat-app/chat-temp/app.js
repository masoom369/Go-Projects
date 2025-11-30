// API and WebSocket base URL
const API_BASE = 'http://localhost:8080';
const WS_BASE = 'ws://localhost:8080';

// DOM elements
const senderInput = document.getElementById('sender');
const roomInput = document.getElementById('room');
const connectBtn = document.getElementById('connectBtn');
const disconnectBtn = document.getElementById('disconnectBtn');
const messagesContainer = document.getElementById('messagesContainer');
const messageInput = document.getElementById('messageInput');
const sendBtn = document.getElementById('sendBtn');

// Global variables
let ws = null;
let currentSender = '';
let currentRoom = 'general';

// Initialize the application
document.addEventListener('DOMContentLoaded', function () {
    setupEventListeners();
});

// Setup event listeners
function setupEventListeners() {
    connectBtn.addEventListener('click', function (event) {
        event.preventDefault();
        event.stopPropagation();
        connectToChat();
    });

    disconnectBtn.addEventListener('click', function (event) {
        event.preventDefault();
        event.stopPropagation();
        disconnectFromChat();
    });

    sendBtn.addEventListener('click', function (event) {
        event.preventDefault();
        event.stopPropagation();
        sendMessage();
    });

    messageInput.addEventListener('keypress', function (event) {
        if (event.key === 'Enter') {
            event.preventDefault();
            event.stopPropagation();
            sendMessage();
        }
    });
}

// API functions
async function apiRequest(url, options = {}) {
    try {
        const response = await fetch(url, {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        console.error('API request failed:', error);
        throw error;
    }
}

// Load message history
async function loadMessageHistory(room) {
    try {
        const messages = await apiRequest(`${API_BASE}/messages?room=${encodeURIComponent(room)}`);
        displayMessages(messages);
    } catch (error) {
        console.error('Failed to load message history:', error);
        addSystemMessage('Failed to load message history. Please check if the server is running.');
    }
}

// Display messages in the UI
function displayMessages(messages) {
    messagesContainer.innerHTML = '';

    if (messages.length === 0) {
        addSystemMessage('No messages yet. Start the conversation!');
        return;
    }

    messages.forEach(message => {
        addMessageToUI(message);
    });

    // Scroll to bottom
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// Add a message to the UI
function addMessageToUI(message) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `mb-4 p-3 rounded-lg ${message.sender === currentSender ? 'bg-blue-100 ml-12' : 'bg-white mr-12'
        }`;

    const timestamp = new Date(message.timestamp).toLocaleTimeString();
    messageDiv.innerHTML = `
        <div class="flex justify-between items-start mb-1">
            <span class="font-semibold text-sm ${message.sender === currentSender ? 'text-blue-800' : 'text-gray-800'}">${escapeHtml(message.sender)}</span>
            <span class="text-xs text-gray-500">${timestamp}</span>
        </div>
        <div class="text-gray-700">${escapeHtml(message.content)}</div>
    `;

    messagesContainer.appendChild(messageDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// Add a system message
function addSystemMessage(text) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'text-center text-gray-500 italic py-2';
    messageDiv.textContent = text;
    messagesContainer.appendChild(messageDiv);
}

// Connect to chat
function connectToChat() {
    const sender = senderInput.value.trim();
    const room = roomInput.value.trim();

    if (!sender) {
        alert('Please enter your name');
        return;
    }

    currentSender = sender;
    currentRoom = room || 'general';

    // Load message history first
    loadMessageHistory(currentRoom);

    // Connect to WebSocket
    const wsUrl = `${WS_BASE}/ws?sender=${encodeURIComponent(currentSender)}&room=${encodeURIComponent(currentRoom)}`;
    ws = new WebSocket(wsUrl);

    ws.onopen = function (event) {
        console.log('Connected to chat');
        updateConnectionState(true);
        addSystemMessage(`Connected to room "${currentRoom}" as "${currentSender}"`);
    };

    ws.onmessage = function (event) {
        try {
            const message = JSON.parse(event.data);
            addMessageToUI(message);
        } catch (error) {
            console.error('Failed to parse message:', error);
        }
    };

    ws.onclose = function (event) {
        console.log('Disconnected from chat');
        updateConnectionState(false);
        addSystemMessage('Disconnected from chat');
    };

    ws.onerror = function (error) {
        console.error('WebSocket error:', error);
        addSystemMessage('Connection error. Please try again.');
        updateConnectionState(false);
    };
}

// Disconnect from chat
function disconnectFromChat() {
    if (ws) {
        ws.close();
        ws = null;
    }
    updateConnectionState(false);
}

// Send a message
function sendMessage() {
    const message = messageInput.value.trim();
    if (!message || !ws || ws.readyState !== WebSocket.OPEN) {
        return;
    }

    try {
        ws.send(message);
        messageInput.value = '';
    } catch (error) {
        console.error('Failed to send message:', error);
        addSystemMessage('Failed to send message. Please try again.');
    }
}

// Update UI based on connection state
function updateConnectionState(connected) {
    connectBtn.disabled = connected;
    disconnectBtn.disabled = !connected;
    messageInput.disabled = !connected;
    sendBtn.disabled = !connected;

    if (!connected) {
        currentSender = '';
        currentRoom = 'general';
    }
}

// Utility function to escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Handle network errors gracefully
window.addEventListener('offline', function () {
    addSystemMessage('You are offline. Please check your internet connection.');
    disconnectFromChat();
});

window.addEventListener('online', function () {
    addSystemMessage('You are back online.');
});
