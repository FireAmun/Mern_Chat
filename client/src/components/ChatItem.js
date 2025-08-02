import React from 'react';
import { UserIcon, UsersIcon, PhotoIcon, DocumentIcon } from '@heroicons/react/24/outline';

const ChatItem = ({ chat, isActive, onClick, user }) => {
  const getChatName = () => {
    if (chat.type === 'direct') {
      const otherUser = chat.participants.find(p => p._id !== user.id);
      return otherUser?.username || 'Unknown User';
    }
    return chat.name || 'Group Chat';
  };

  const getChatAvatar = () => {
    if (chat.type === 'direct') {
      const otherUser = chat.participants.find(p => p._id !== user.id);
      return otherUser?.avatar;
    }
    return chat.avatar;
  };

  const getLastMessage = () => {
    if (!chat.lastMessage) return 'Start a conversation';
    
    const { content, type, sender } = chat.lastMessage;
    const senderName = sender._id === user.id ? 'You' : sender.username;
    
    switch (type) {
      case 'image':
        return (
          <div className="flex items-center space-x-1">
            <PhotoIcon className="h-4 w-4 text-secondary-400" />
            <span>{senderName}: Photo</span>
          </div>
        );
      case 'file':
        return (
          <div className="flex items-center space-x-1">
            <DocumentIcon className="h-4 w-4 text-secondary-400" />
            <span>{senderName}: File</span>
          </div>
        );
      default:
        return `${senderName}: ${content}`;
    }
  };

  const formatTime = (date) => {
    if (!date) return '';
    const messageDate = new Date(date);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (messageDate.toDateString() === today.toDateString()) {
      return messageDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (messageDate.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return messageDate.toLocaleDateString();
    }
  };

  const isOnline = () => {
    if (chat.type === 'group') return false;
    const otherUser = chat.participants.find(p => p._id !== user.id);
    return otherUser?.isOnline;
  };

  const getUnreadCount = () => {
    // This would come from your chat data - placeholder for now
    return chat.unreadCount || 0;
  };

  return (
    <div
      onClick={onClick}
      className={`group relative p-4 mx-2 my-1 cursor-pointer rounded-2xl transition-all duration-200 hover:scale-[1.02] hover:shadow-soft transform ${
        isActive 
          ? 'bg-gradient-to-r from-success-50 to-success-100/50 shadow-soft border border-success-200/50' 
          : 'hover:bg-white/80 hover:shadow-soft'
      }`}
    >
      {/* Active indicator */}
      {isActive && (
        <div className="absolute left-0 top-1/2 transform -translate-y-1/2 w-1 h-8 bg-gradient-to-b from-success-500 to-success-600 rounded-r-full shadow-sm"></div>
      )}

      <div className="flex items-center space-x-3">
        {/* Avatar */}
        <div className="relative flex-shrink-0">
          {getChatAvatar() ? (
            <img
              src={getChatAvatar()}
              alt={getChatName()}
              className="h-12 w-12 rounded-2xl object-cover ring-2 ring-white shadow-soft group-hover:scale-105 transition-transform duration-200"
            />
          ) : (
            <div className={`h-12 w-12 rounded-2xl flex items-center justify-center shadow-soft group-hover:scale-105 transition-all duration-200 ${
              chat.type === 'direct' 
                ? 'bg-gradient-to-r from-success-400 to-success-500' 
                : 'bg-gradient-to-r from-secondary-400 to-secondary-500'
            }`}>
              {chat.type === 'direct' ? (
                <UserIcon className="h-6 w-6 text-white" />
              ) : (
                <UsersIcon className="h-6 w-6 text-white" />
              )}
            </div>
          )}
          
          {/* Online indicator for direct chats */}
          {chat.type === 'direct' && isOnline() && (
            <div className="absolute -bottom-0.5 -right-0.5 h-4 w-4 bg-success-500 rounded-full border-2 border-white shadow-sm animate-pulse-subtle"></div>
          )}
          
          {/* Unread count badge */}
          {getUnreadCount() > 0 && (
            <div className="absolute -top-1 -right-1 h-5 w-5 bg-error-500 rounded-full flex items-center justify-center border-2 border-white shadow-sm animate-bounce-subtle">
              <span className="text-xs font-bold text-white">
                {getUnreadCount() > 9 ? '9+' : getUnreadCount()}
              </span>
            </div>
          )}
        </div>

        {/* Chat Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <h3 className={`text-sm font-semibold truncate transition-colors duration-200 ${
              isActive ? 'text-success-700' : 'text-secondary-800 group-hover:text-secondary-900'
            }`}>
              {getChatName()}
            </h3>
            <span className={`text-xs font-medium transition-colors duration-200 ${
              isActive ? 'text-success-600' : 'text-secondary-500'
            }`}>
              {formatTime(chat.lastActivity)}
            </span>
          </div>
          <div className={`text-sm truncate transition-colors duration-200 ${
            isActive ? 'text-success-600' : 'text-secondary-500'
          }`}>
            {getLastMessage()}
          </div>
        </div>
      </div>

      {/* Hover effect overlay */}
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
    </div>
  );
};

export default ChatItem;
