import { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import ChatConnectionForm from './ChatConnectionForm';
import ChatMessages from './ChatMessages';
import ChatInput from './ChatInput';

const API_BASE = 'http://localhost:8080';
const WS_BASE = 'ws://localhost:8080';

function ChatApp() {
  const [isConnected, setIsConnected] = useState(false);
  const [currentSender, setCurrentSender] = useState('');
  const [currentRoom, setCurrentRoom] = useState('general');
  const [messages, setMessages] = useState([]);
  const [systemMessage, setSystemMessage] = useState('');
  const wsRef = useRef(null);

  const connectToChat = async (sender, room) => {
    setCurrentSender(sender);
    setCurrentRoom(room || 'general');

    // Load message history first
    try {
      const response = await axios.get(`${API_BASE}/messages`, {
        params: { room: room || 'general' }
      });
      setMessages(response.data);
    } catch (error) {
      console.error('Failed to load message history:', error);
      setSystemMessage('Failed to load message history. Please check if the server is running.');
    }

    // Connect to WebSocket
    const wsUrl = `${WS_BASE}/ws?sender=${encodeURIComponent(sender)}&room=${encodeURIComponent(room || 'general')}`;
    wsRef.current = new WebSocket(wsUrl);

    wsRef.current.onopen = () => {
      console.log('Connected to chat');
      setIsConnected(true);
      setSystemMessage(`Connected to room "${room || 'general'}" as "${sender}"`);
    };

    wsRef.current.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        setMessages(prev => [...prev, message]);
      } catch (error) {
        console.error('Failed to parse message:', error);
      }
    };

    wsRef.current.onclose = () => {
      console.log('Disconnected from chat');
      setIsConnected(false);
      setSystemMessage('Disconnected from chat');
    };

    wsRef.current.onerror = (error) => {
      console.error('WebSocket error:', error);
      setSystemMessage('Connection error. Please try again.');
      setIsConnected(false);
    };
  };

  const disconnectFromChat = () => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setIsConnected(false);
    setCurrentSender('');
    setCurrentRoom('general');
  };

  const sendMessage = (message) => {
    if (!message.trim() || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
      return;
    }

    try {
      wsRef.current.send(message);
    } catch (error) {
      console.error('Failed to send message:', error);
      setSystemMessage('Failed to send message. Please try again.');
    }
  };

  useEffect(() => {
    const handleOffline = () => {
      setSystemMessage('You are offline. Please check your internet connection.');
      disconnectFromChat();
    };

    const handleOnline = () => {
      setSystemMessage('You are back online.');
    };

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);

    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <h1 className="text-4xl font-bold text-center text-gray-800 mb-12">Real-Time Chat Application</h1>

      {!isConnected ? (
        <ChatConnectionForm onConnect={connectToChat} />
      ) : (
        <>
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <h2 className="text-2xl font-semibold text-gray-800 mb-6 pb-2 border-b-2 border-primary">Chat</h2>
            <div className="flex gap-2 mb-4">
              <span className="text-sm text-gray-600">Connected as: <strong>{currentSender}</strong></span>
              <span className="text-sm text-gray-600">Room: <strong>{currentRoom}</strong></span>
            </div>
            <button
              onClick={disconnectFromChat}
              className="w-full sm:w-auto bg-gray-300 hover:bg-gray-400 text-gray-800 font-medium py-2 px-6 rounded-md transition duration-200"
            >
              Disconnect
            </button>
          </div>

          <ChatMessages messages={messages} currentSender={currentSender} systemMessage={systemMessage} />
          <ChatInput onSendMessage={sendMessage} disabled={!isConnected} />
        </>
      )}
    </div>
  );
}

export default ChatApp;
