import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useChat } from '../context/ChatContext';
import { 
  PlusIcon, 
  MagnifyingGlassIcon, 
  UserIcon, 
  XMarkIcon,
  ArrowRightOnRectangleIcon,
  ChatBubbleLeftRightIcon 
} from '@heroicons/react/24/outline';
import ChatItem from './ChatItem';
import NewChatModal from './NewChatModal';
import toast from 'react-hot-toast';

const ChatSidebar = ({ onClose }) => {
  const { user, logout } = useAuth();
  const { chats, setActiveChat, activeChat } = useChat();
  const [showNewChatModal, setShowNewChatModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredChats, setFilteredChats] = useState([]);

  // Filter chats based on search query
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredChats(chats);
    } else {
      const filtered = chats.filter(chat => {
        const chatName = chat.type === 'direct' 
          ? chat.participants.find(p => p._id !== user.id)?.username || 'Unknown'
          : chat.name;
        return chatName.toLowerCase().includes(searchQuery.toLowerCase());
      });
      setFilteredChats(filtered);
    }
  }, [chats, searchQuery, user?.id]);

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Logged out successfully', {
        style: {
          background: '#10b981',
          color: 'white',
        },
      });
    } catch (error) {
      toast.error('Error logging out');
    }
  };

  return (
    <div className="h-full flex flex-col bg-gradient-to-b from-white to-secondary-50/30">
      {/* Header */}
      <div className="p-6 border-b border-secondary-200/50 bg-white/80 backdrop-blur-sm">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-gradient-to-r from-success-500 to-success-600 rounded-xl shadow-soft">
              <ChatBubbleLeftRightIcon className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-secondary-800 to-secondary-600 bg-clip-text text-transparent">
              Chats
            </h1>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowNewChatModal(true)}
              className="group p-2.5 text-secondary-500 hover:text-success-600 hover:bg-success-50 rounded-xl transition-all duration-200 hover:scale-105 hover:shadow-soft"
              title="New Chat"
            >
              <PlusIcon className="h-5 w-5 group-hover:rotate-90 transition-transform duration-200" />
            </button>
            {onClose && (
              <button
                onClick={onClose}
                className="lg:hidden p-2.5 text-secondary-500 hover:text-secondary-700 hover:bg-secondary-100 rounded-xl transition-all duration-200"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
            )}
          </div>
        </div>

        {/* Search */}
        <div className="relative group">
          <MagnifyingGlassIcon className="h-5 w-5 absolute left-4 top-1/2 transform -translate-y-1/2 text-secondary-400 group-focus-within:text-success-500 transition-colors duration-200" />
          <input
            type="text"
            placeholder="Search conversations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-secondary-50/80 border border-secondary-200/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-success-500/50 focus:border-success-300 focus:bg-white transition-all duration-200 text-secondary-700 placeholder-secondary-400"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 hover:bg-secondary-200 rounded-full transition-colors duration-200"
            >
              <XMarkIcon className="h-4 w-4 text-secondary-400" />
            </button>
          )}
        </div>
      </div>

      {/* Chat List */}
      <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-secondary-300 scrollbar-track-transparent">
        {filteredChats.length === 0 ? (
          <div className="p-8 text-center animate-fade-in">
            <div className="mb-4">
              <ChatBubbleLeftRightIcon className="h-12 w-12 text-secondary-300 mx-auto" />
            </div>
            <p className="text-secondary-500 font-medium mb-2">
              {searchQuery ? 'No chats found' : 'No conversations yet'}
            </p>
            <p className="text-sm text-secondary-400">
              {searchQuery ? 'Try searching for something else' : 'Start a new conversation to get chatting!'}
            </p>
          </div>
        ) : (
          <div className="p-2">
            {filteredChats.map((chat, index) => (
              <div
                key={chat._id}
                className="animate-slide-up"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <ChatItem
                  chat={chat}
                  isActive={activeChat?._id === chat._id}
                  onClick={() => {
                    setActiveChat(chat);
                    onClose?.();
                  }}
                  user={user}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* User Info & Logout */}
      <div className="p-4 border-t border-secondary-200/50 bg-white/80 backdrop-blur-sm">
        <div className="flex items-center space-x-3 p-3 rounded-2xl bg-gradient-to-r from-secondary-50/80 to-success-50/30 border border-secondary-200/30">
          <div className="flex-shrink-0 relative">
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt={user.username}
                className="h-12 w-12 rounded-2xl object-cover ring-2 ring-white shadow-soft"
              />
            ) : (
              <div className="h-12 w-12 bg-gradient-to-r from-success-500 to-success-600 rounded-2xl flex items-center justify-center shadow-soft">
                <UserIcon className="h-7 w-7 text-white" />
              </div>
            )}
            <div className="absolute -bottom-1 -right-1 h-4 w-4 bg-success-500 rounded-full border-2 border-white shadow-sm"></div>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-secondary-800 truncate">
              {user?.username}
            </p>
            <p className="text-xs text-secondary-500 truncate">
              {user?.email}
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="group p-2 text-secondary-500 hover:text-error-600 hover:bg-error-50 rounded-xl transition-all duration-200 hover:scale-105"
            title="Logout"
          >
            <ArrowRightOnRectangleIcon className="h-5 w-5 group-hover:translate-x-0.5 transition-transform duration-200" />
          </button>
        </div>
      </div>

      {/* New Chat Modal */}
      {showNewChatModal && (
        <NewChatModal
          isOpen={showNewChatModal}
          onClose={() => setShowNewChatModal(false)}
        />
      )}
    </div>
  );
};

export default ChatSidebar;
