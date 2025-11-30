import { useState } from 'react';

function ChatConnectionForm({ onConnect }) {
  const [sender, setSender] = useState('');
  const [room, setRoom] = useState('general');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!sender.trim()) {
      alert('Please enter your name');
      return;
    }
    onConnect(sender.trim(), room.trim());
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-8">
      <h2 className="text-2xl font-semibold text-gray-800 mb-6 pb-2 border-b-2 border-primary">Join Chat</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="sender" className="block text-sm font-medium text-gray-700 mb-1">Your Name:</label>
          <input
            type="text"
            id="sender"
            value={sender}
            onChange={(e) => setSender(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            placeholder="Enter your name"
            required
          />
        </div>

        <div>
          <label htmlFor="room" className="block text-sm font-medium text-gray-700 mb-1">Room:</label>
          <input
            type="text"
            id="room"
            value={room}
            onChange={(e) => setRoom(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            placeholder="Enter room name"
          />
        </div>

        <button
          type="submit"
          className="w-full sm:w-auto bg-primary hover:bg-blue-600 text-white font-medium py-2 px-6 rounded-md transition duration-200"
        >
          Connect to Chat
        </button>
      </form>
    </div>
  );
}

export default ChatConnectionForm;
