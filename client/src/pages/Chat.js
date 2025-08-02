import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useChat } from '../context/ChatContext';
import ChatSidebar from '../components/ChatSidebar';
import ChatWindow from '../components/ChatWindow';
import WelcomeScreen from '../components/WelcomeScreen';
// import WebSocketDebugger from '../components/WebSocketDebugger'; // Temporarily disabled to stop connection loops
import { Bars3Icon } from '@heroicons/react/24/outline';

const Chat = () => {
  const { user } = useAuth();
  const { activeChat, loadChats } = useChat();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (user) {
      loadChats();
    }
  }, [user, loadChats]);

  return (
    <div className="h-screen flex bg-gradient-to-br from-secondary-50 to-success-50 overflow-hidden">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden animate-fade-in"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`
        w-80 bg-white/80 backdrop-blur-sm border-r border-secondary-200/50 flex-shrink-0 z-50
        lg:relative lg:translate-x-0 transition-all duration-300 ease-in-out
        ${sidebarOpen ? 'fixed inset-y-0 left-0 translate-x-0' : 'fixed inset-y-0 left-0 -translate-x-full lg:translate-x-0'}
        shadow-soft-lg lg:shadow-none
      `}>
        <ChatSidebar onClose={() => setSidebarOpen(false)} />
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0 relative">
        {/* Mobile header */}
        <div className="lg:hidden bg-white/80 backdrop-blur-sm border-b border-secondary-200/50 p-4 flex items-center">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 -ml-2 rounded-lg hover:bg-secondary-100 transition-colors duration-200"
          >
            <Bars3Icon className="h-6 w-6 text-secondary-600" />
          </button>
          <h1 className="ml-3 text-lg font-semibold text-secondary-800">
            {activeChat ? (
              activeChat.type === 'direct' 
                ? activeChat.participants.find(p => p._id !== user.id)?.username 
                : activeChat.name
            ) : 'Chat'}
          </h1>
        </div>

        {/* Chat Content */}
        <div className="flex-1 min-h-0">
          {activeChat ? (
            <div className="h-full animate-fade-in">
              <ChatWindow />
            </div>
          ) : (
            <div className="h-full animate-scale-in">
              <WelcomeScreen />
            </div>
          )}
        </div>
      </div>

      {/* WebSocket Debugger - Temporarily disabled to stop connection loops */}
      {/* <WebSocketDebugger /> */}
    </div>
  );
};

export default Chat;
