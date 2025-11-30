import { useState } from "react";
import ChatApp from "./components/Chat/ChatApp";
import TaskApp from "./components/Task/TaskApp";
import "./app.css";
function App() {
  const [activeApp, setActiveApp] = useState("chat"); // 'chat' or 'task'

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <div className="flex justify-center">
            <div className="bg-white rounded-lg shadow-md p-2">
              <div className="flex gap-2">
                <button
                  onClick={() => setActiveApp("chat")}
                  className={`px-6 py-3 rounded-md font-medium transition duration-200 border-2 ${
                    activeApp === "chat"
                      ? "bg-primary text-white border-primary"
                      : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50 hover:border-primary"
                  }`}
                >
                  Chat Application
                </button>
                <button
                  onClick={() => setActiveApp("task")}
                  className={`px-6 py-3 rounded-md font-medium transition duration-200 border-2 ${
                    activeApp === "task"
                      ? "bg-primary text-white border-primary"
                      : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50 hover:border-primary"
                  }`}
                >
                  Task Management
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="app-content">
          {activeApp === "chat" ? (
            <ChatApp />
          ) : activeApp === "task" ? (
            <TaskApp />
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500">Select an application above</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
