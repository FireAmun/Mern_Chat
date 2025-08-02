import React from 'react';

const TypingIndicator = ({ users }) => {
  const getTypingText = () => {
    if (users.length === 1) {
      return `${users[0].username} is typing...`;
    } else if (users.length === 2) {
      return `${users[0].username} and ${users[1].username} are typing...`;
    } else {
      return `${users[0].username} and ${users.length - 1} others are typing...`;
    }
  };

  return (
    <div className="flex justify-start">
      <div className="flex max-w-xs lg:max-w-md">
        <div className="w-8 mr-3" /> {/* Spacer for alignment */}
        <div className="bg-gray-100 px-4 py-2 rounded-lg">
          <div className="flex items-center space-x-1">
            <span className="text-sm text-gray-600">{getTypingText()}</span>
            <div className="flex space-x-1">
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TypingIndicator;
