import React, { useState } from 'react';
import { 
  UserIcon, 
  CheckIcon, 
  DocumentArrowDownIcon,
  PhotoIcon,
  EyeIcon
} from '@heroicons/react/24/outline';

const MessageItem = ({ message, currentUser, isFirstInGroup, isLastInGroup, chat }) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [isImageExpanded, setIsImageExpanded] = useState(false);
  const isOwnMessage = message.sender._id === currentUser.id;

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const getReadStatus = () => {
    if (!isOwnMessage) return null;
    
    const readByOthers = message.readBy?.filter(read => read.user._id !== currentUser.id) || [];
    
    if (readByOthers.length === 0) {
      return <CheckIcon className="h-3.5 w-3.5 text-secondary-400" />;
    } else if (chat.type === 'direct' || readByOthers.length === chat.participants.length - 1) {
      return (
        <div className="flex">
          <CheckIcon className="h-3.5 w-3.5 text-primary-400 -mr-1" />
          <CheckIcon className="h-3.5 w-3.5 text-primary-400" />
        </div>
      );
    } else {
      return (
        <div className="flex">
          <CheckIcon className="h-3.5 w-3.5 text-secondary-400 -mr-1" />
          <CheckIcon className="h-3.5 w-3.5 text-secondary-400" />
        </div>
      );
    }
  };

  const getFileIcon = (fileName) => {
    const extension = fileName?.split('.').pop()?.toLowerCase();
    const imageTypes = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
    
    if (imageTypes.includes(extension)) {
      return <PhotoIcon className="h-5 w-5" />;
    }
    return <DocumentArrowDownIcon className="h-5 w-5" />;
  };

  const getFileTypeColor = (fileName) => {
    const extension = fileName?.split('.').pop()?.toLowerCase();
    const colors = {
      pdf: 'from-error-500 to-error-600',
      doc: 'from-primary-500 to-primary-600',
      docx: 'from-primary-500 to-primary-600',
      txt: 'from-secondary-500 to-secondary-600',
      zip: 'from-warning-500 to-warning-600',
      rar: 'from-warning-500 to-warning-600',
    };
    return colors[extension] || 'from-secondary-500 to-secondary-600';
  };

  const renderMessageContent = () => {
    switch (message.type) {
      case 'image':
        return (
          <div className="relative group">
            <div className="relative overflow-hidden rounded-2xl">
              <img
                src={`http://localhost:5000${message.fileUrl}`}
                alt={message.fileName}
                className={`max-w-xs rounded-2xl cursor-pointer transition-all duration-300 hover:scale-[1.02] ${
                  imageLoaded ? 'opacity-100' : 'opacity-0'
                } ${isImageExpanded ? 'max-w-none w-full max-h-96' : ''}`}
                onLoad={() => setImageLoaded(true)}
                onClick={() => setIsImageExpanded(!isImageExpanded)}
              />
              
              {/* Image overlay */}
              <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-20 transition-opacity duration-200 rounded-2xl flex items-center justify-center">
                <EyeIcon className="h-8 w-8 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
              </div>
              
              {!imageLoaded && (
                <div className="absolute inset-0 bg-gradient-to-r from-secondary-200 to-secondary-300 rounded-2xl animate-pulse flex items-center justify-center">
                  <div className="text-secondary-500 flex flex-col items-center">
                    <PhotoIcon className="h-8 w-8 mb-2" />
                    <span className="text-sm">Loading image...</span>
                  </div>
                </div>
              )}
            </div>
            
            {message.content && (
              <p className="mt-3 text-sm opacity-90">{message.content}</p>
            )}
          </div>
        );
      
      case 'file':
        return (
          <div className="group">
            <div className="flex items-center space-x-3 p-4 bg-white/10 backdrop-blur-sm rounded-2xl border border-white/20 max-w-xs hover:bg-white/20 transition-all duration-200 hover:scale-[1.02]">
              <div className="flex-shrink-0">
                <div className={`h-12 w-12 bg-gradient-to-r ${getFileTypeColor(message.fileName)} rounded-xl flex items-center justify-center shadow-soft`}>
                  {getFileIcon(message.fileName)}
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate">
                  {message.fileName}
                </p>
                {message.fileSize && (
                  <p className="text-xs opacity-70">
                    {(message.fileSize / 1024 / 1024).toFixed(2)} MB
                  </p>
                )}
              </div>
              <button
                onClick={() => window.open(`http://localhost:5000${message.fileUrl}`, '_blank')}
                className="flex-shrink-0 p-2 rounded-xl bg-white/20 hover:bg-white/30 transition-all duration-200 hover:scale-110"
                title="Download file"
              >
                <DocumentArrowDownIcon className="h-4 w-4" />
              </button>
            </div>
            
            {message.content && (
              <p className="mt-3 text-sm opacity-90">{message.content}</p>
            )}
          </div>
        );
      
      default:
        return (
          <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">
            {message.content}
          </p>
        );
    }
  };

  return (
    <div className={`flex mb-1 ${isOwnMessage ? 'justify-end' : 'justify-start'} message-bubble`}>
      <div className={`flex max-w-xs lg:max-w-md ${isOwnMessage ? 'flex-row-reverse' : 'flex-row'}`}>
        {/* Avatar */}
        {!isOwnMessage && isLastInGroup && (
          <div className="flex-shrink-0 mr-3 mt-auto">
            {message.sender.avatar ? (
              <img
                src={message.sender.avatar}
                alt={message.sender.username}
                className="h-8 w-8 rounded-full ring-2 ring-white shadow-soft hover:scale-110 transition-transform duration-200"
              />
            ) : (
              <div className="h-8 w-8 bg-gradient-to-r from-secondary-400 to-secondary-500 rounded-full flex items-center justify-center ring-2 ring-white shadow-soft hover:scale-110 transition-transform duration-200">
                <UserIcon className="h-4 w-4 text-white" />
              </div>
            )}
          </div>
        )}
        
        {!isOwnMessage && !isLastInGroup && (
          <div className="w-8 mr-3" /> // Spacer for alignment
        )}

        {/* Message Content */}
        <div className={`${isOwnMessage ? 'ml-3' : ''} max-w-full`}>
          {/* Sender Name (for group chats and others' messages) */}
          {!isOwnMessage && chat.type === 'group' && isFirstInGroup && (
            <p className="text-xs font-medium text-secondary-600 mb-2 ml-1">
              {message.sender.username}
            </p>
          )}

          {/* Message Bubble */}
          <div
            className={`px-4 py-3 relative ${
              isOwnMessage
                ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-soft'
                : 'bg-white/90 backdrop-blur-sm text-secondary-800 shadow-soft border border-white/50'
            } ${
              isFirstInGroup && isLastInGroup
                ? 'rounded-2xl'
                : isFirstInGroup
                ? isOwnMessage
                  ? 'rounded-2xl rounded-br-lg'
                  : 'rounded-2xl rounded-bl-lg'
                : isLastInGroup
                ? isOwnMessage
                  ? 'rounded-2xl rounded-tr-lg'
                  : 'rounded-2xl rounded-tl-lg'
                : isOwnMessage
                ? 'rounded-2xl rounded-r-lg'
                : 'rounded-2xl rounded-l-lg'
            } hover:scale-[1.02] transition-all duration-200 group`}
          >
            {/* Message content */}
            {renderMessageContent()}
            
            {/* Hover effect for own messages */}
            {isOwnMessage && (
              <div className="absolute inset-0 bg-gradient-to-r from-primary-400/20 to-primary-600/20 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none" />
            )}
          </div>

          {/* Message Footer */}
          {isLastInGroup && (
            <div className={`flex items-center mt-2 text-xs ${
              isOwnMessage ? 'justify-end text-secondary-500' : 'justify-start text-secondary-500'
            }`}>
              <span className="mr-2 font-medium">{formatTime(message.createdAt)}</span>
              {message.edited && (
                <span className="mr-2 italic text-secondary-400">edited</span>
              )}
              <div className="flex items-center">
                {getReadStatus()}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessageItem;
