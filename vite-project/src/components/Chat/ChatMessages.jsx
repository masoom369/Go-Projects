function ChatMessages({ messages, currentSender, systemMessage }) {
  const escapeHtml = (text) => {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-8">
      <h2 className="text-2xl font-semibold text-gray-800 mb-6 pb-2 border-b-2 border-primary">Chat Messages</h2>

      <div id="messagesContainer" className="h-96 overflow-y-auto mb-6 p-4 border border-gray-200 rounded-md bg-gray-50">
        {messages.length === 0 && !systemMessage && (
          <div className="text-center text-gray-500 italic py-8">
            No messages yet. Start the conversation!
          </div>
        )}

        {systemMessage && (
          <div className="text-center text-gray-500 italic py-2">
            {systemMessage}
          </div>
        )}

        {messages.map((message, index) => (
          <div key={index} className={`mb-4 p-3 rounded-lg ${message.sender === currentSender ? 'bg-blue-100 ml-12' : 'bg-white mr-12'}`}>
            <div className="flex justify-between items-start mb-1">
              <span className={`font-semibold text-sm ${message.sender === currentSender ? 'text-blue-800' : 'text-gray-800'}`}>
                {escapeHtml(message.sender)}
              </span>
              <span className="text-xs text-gray-500">
                {new Date(message.timestamp).toLocaleTimeString()}
              </span>
            </div>
            <div className="text-gray-700" dangerouslySetInnerHTML={{ __html: escapeHtml(message.content) }} />
          </div>
        ))}
      </div>
    </div>
  );
}

export default ChatMessages;
