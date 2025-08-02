import React, { useEffect, useRef } from 'react';
import MessageItem from './MessageItem';
import TypingIndicator from './TypingIndicator';
import { useChat } from '../context/ChatContext';

const MessageList = ({ messages, currentUser, chat }) => {
  const messagesContainerRef = useRef(null);
  const { typingUsers } = useChat();

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  }, [messages]);

  // Group messages by date
  const groupMessagesByDate = (messages) => {
    const groups = {};
    
    messages.forEach(message => {
      const date = new Date(message.createdAt).toDateString();
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(message);
    });
    
    return groups;
  };

  const formatDateHeader = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      });
    }
  };

  const messageGroups = groupMessagesByDate(messages);
  const activeTypingUsers = typingUsers.filter(user => 
    user.chatId === chat._id && user.userId !== currentUser.id
  );

  return (
    <div 
      ref={messagesContainerRef}
      className="flex-1 overflow-y-auto p-4 space-y-4"
    >
      {Object.keys(messageGroups).length === 0 ? (
        <div className="flex items-center justify-center h-full">
          <div className="text-center text-gray-500">
            <p className="text-lg font-medium mb-2">No messages yet</p>
            <p className="text-sm">Start the conversation by sending a message!</p>
          </div>
        </div>
      ) : (
        Object.entries(messageGroups).map(([date, groupMessages]) => (
          <div key={date}>
            {/* Date Header */}
            <div className="flex justify-center mb-4">
              <span className="px-3 py-1 text-xs text-gray-500 bg-gray-100 rounded-full">
                {formatDateHeader(date)}
              </span>
            </div>

            {/* Messages for this date */}
            <div className="space-y-3">
              {groupMessages.map((message, index) => {
                const previousMessage = index > 0 ? groupMessages[index - 1] : null;
                const nextMessage = index < groupMessages.length - 1 ? groupMessages[index + 1] : null;
                
                const isFirstInGroup = !previousMessage || 
                  previousMessage.sender._id !== message.sender._id ||
                  (new Date(message.createdAt) - new Date(previousMessage.createdAt)) > 300000; // 5 minutes
                
                const isLastInGroup = !nextMessage || 
                  nextMessage.sender._id !== message.sender._id ||
                  (new Date(nextMessage.createdAt) - new Date(message.createdAt)) > 300000; // 5 minutes

                return (
                  <MessageItem
                    key={message._id}
                    message={message}
                    currentUser={currentUser}
                    isFirstInGroup={isFirstInGroup}
                    isLastInGroup={isLastInGroup}
                    chat={chat}
                  />
                );
              })}
            </div>
          </div>
        ))
      )}

      {/* Typing Indicator */}
      {activeTypingUsers.length > 0 && (
        <TypingIndicator users={activeTypingUsers} />
      )}
    </div>
  );
};

export default MessageList;
