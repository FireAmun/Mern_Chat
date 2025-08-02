import React, { useState, useRef, useEffect } from 'react';
import { 
  PaperAirplaneIcon, 
  PaperClipIcon, 
  FaceSmileIcon,
  PhotoIcon,
  DocumentIcon 
} from '@heroicons/react/24/outline';
import { useChat } from '../context/ChatContext';
import EmojiPicker from 'emoji-picker-react';
import toast from 'react-hot-toast';

const MessageInput = ({ chat }) => {
  const [message, setMessage] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [typingTimeout, setTypingTimeout] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);
  const imageInputRef = useRef(null);
  const textareaRef = useRef(null);
  const { sendMessage, uploadFile, sendTyping } = useChat();

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 120) + 'px';
    }
  }, [message]);

  // Handle typing indicator
  useEffect(() => {
    if (message.trim() && !isTyping) {
      setIsTyping(true);
      sendTyping(chat._id, true);
    }

    // Clear existing timeout
    if (typingTimeout) {
      clearTimeout(typingTimeout);
    }

    // Set new timeout to stop typing indicator
    const newTimeout = setTimeout(() => {
      setIsTyping(false);
      sendTyping(chat._id, false);
    }, 1000);

    setTypingTimeout(newTimeout);

    return () => {
      if (newTimeout) {
        clearTimeout(newTimeout);
      }
    };
  }, [message, chat._id, sendTyping]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!message.trim() || isUploading) return;

    const messageText = message.trim();
    setMessage('');
    
    // Stop typing indicator
    if (isTyping) {
      setIsTyping(false);
      sendTyping(chat._id, false);
    }

    const result = await sendMessage(chat._id, messageText);
    
    if (!result.success) {
      toast.error(result.error, {
        style: {
          background: '#ef4444',
          color: 'white',
        },
      });
      setMessage(messageText); // Restore message on error
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleEmojiClick = (emojiData) => {
    setMessage(prev => prev + emojiData.emoji);
    setShowEmojiPicker(false);
    textareaRef.current?.focus();
  };

  const handleFileSelect = async (e, fileType = 'file') => {
    const file = e.target.files[0];
    if (!file) return;

    // Check file size (10MB limit)
    if (file.size > 10 * 1024 * 1024) {
      toast.error('File size must be less than 10MB', {
        style: {
          background: '#f59e0b',
          color: 'white',
        },
      });
      return;
    }

    setIsUploading(true);
    
    const result = await uploadFile(chat._id, file);
    
    if (!result.success) {
      toast.error(result.error, {
        style: {
          background: '#ef4444',
          color: 'white',
        },
      });
    } else {
      toast.success(`${fileType === 'image' ? 'Image' : 'File'} uploaded successfully!`, {
        style: {
          background: '#10b981',
          color: 'white',
        },
      });
    }

    setIsUploading(false);
    // Reset file input
    e.target.value = '';
  };

  return (
    <div className="p-4 border-t border-secondary-200/50 bg-white/80 backdrop-blur-sm">
      {/* Emoji Picker */}
      {showEmojiPicker && (
        <>
          <div 
            className="fixed inset-0 z-40"
            onClick={() => setShowEmojiPicker(false)}
          />
          <div className="absolute bottom-20 right-4 z-50 animate-scale-in">
            <EmojiPicker
              onEmojiClick={handleEmojiClick}
              autoFocusSearch={false}
              emojiStyle="native"
              width={300}
              height={400}
              theme="light"
            />
          </div>
        </>
      )}

      <form onSubmit={handleSubmit} className="flex items-end space-x-3">
        {/* File Upload Inputs */}
        <input
          ref={fileInputRef}
          type="file"
          onChange={(e) => handleFileSelect(e, 'file')}
          className="hidden"
          accept=".pdf,.doc,.docx,.txt,.zip,.rar"
        />
        
        <input
          ref={imageInputRef}
          type="file"
          onChange={(e) => handleFileSelect(e, 'image')}
          className="hidden"
          accept="image/*"
        />
        
        {/* Attachment Options */}
        <div className="flex space-x-1">
          <button
            type="button"
            onClick={() => imageInputRef.current?.click()}
            disabled={isUploading}
            className="group flex-shrink-0 p-2.5 text-secondary-500 hover:text-success-600 hover:bg-success-50 rounded-2xl transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
            title="Send Photo"
          >
            <PhotoIcon className="h-5 w-5 group-hover:scale-110 transition-transform duration-200" />
          </button>
          
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="group flex-shrink-0 p-2.5 text-secondary-500 hover:text-success-600 hover:bg-success-50 rounded-2xl transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
            title="Attach File"
          >
            <DocumentIcon className="h-5 w-5 group-hover:scale-110 transition-transform duration-200" />
          </button>
        </div>

        {/* Message Input */}
        <div className="flex-1 relative">
          <div className="relative bg-secondary-50/80 rounded-3xl border border-secondary-200/50 focus-within:border-success-300 focus-within:bg-white transition-all duration-200 shadow-inner-soft">
            <textarea
              ref={textareaRef}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your message..."
              disabled={isUploading}
              className="w-full px-5 py-3 pr-12 bg-transparent border-none resize-none focus:outline-none placeholder-secondary-400 text-secondary-700 max-h-32 scrollbar-thin scrollbar-thumb-secondary-300 scrollbar-track-transparent"
              rows="1"
            />
            
            {/* Emoji Button */}
            <button
              type="button"
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              className={`absolute right-3 bottom-3 p-1.5 rounded-xl transition-all duration-200 hover:scale-110 ${
                showEmojiPicker 
                  ? 'text-success-600 bg-success-50' 
                  : 'text-secondary-500 hover:text-warning-500 hover:bg-warning-50'
              }`}
              title="Add Emoji"
            >
              <FaceSmileIcon className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Send Button */}
        <button
          type="submit"
          disabled={!message.trim() || isUploading}
          className={`group flex-shrink-0 p-3 rounded-2xl transition-all duration-200 shadow-soft ${
            message.trim() && !isUploading
              ? 'bg-gradient-to-r from-success-500 to-success-600 text-white hover:from-success-600 hover:to-success-700 hover:scale-105 hover:shadow-soft-lg'
              : 'bg-secondary-200 text-secondary-400 cursor-not-allowed'
          }`}
          title="Send Message"
        >
          <PaperAirplaneIcon 
            className={`h-5 w-5 transition-transform duration-200 ${
              message.trim() && !isUploading ? 'group-hover:translate-x-0.5 group-hover:-translate-y-0.5' : ''
            }`} 
          />
        </button>
      </form>

      {/* Status Indicators */}
      {isUploading && (
        <div className="mt-3 flex items-center space-x-2 text-sm text-success-600 animate-fade-in">
          <div className="w-4 h-4 border-2 border-success-600 border-t-transparent rounded-full animate-spin"></div>
          <span>Uploading file...</span>
        </div>
      )}
      
      {isTyping && !isUploading && (
        <div className="mt-3 flex items-center space-x-2 text-xs text-secondary-500 animate-fade-in">
          <div className="flex space-x-1">
            <div className="w-1.5 h-1.5 bg-secondary-400 rounded-full animate-typing"></div>
            <div className="w-1.5 h-1.5 bg-secondary-400 rounded-full animate-typing" style={{ animationDelay: '0.2s' }}></div>
            <div className="w-1.5 h-1.5 bg-secondary-400 rounded-full animate-typing" style={{ animationDelay: '0.4s' }}></div>
          </div>
          <span>You are typing...</span>
        </div>
      )}
    </div>
  );
};

export default MessageInput;
