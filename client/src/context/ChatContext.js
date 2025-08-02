import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { chatAPI } from '../services/api';
import socketService from '../services/socket';
import { useAuth } from './AuthContext';

// Initial state
const initialState = {
  chats: [],
  activeChat: null,
  messages: [],
  onlineUsers: [],
  typingUsers: [],
  isLoading: false,
  error: null,
};

// Action types
const CHAT_TYPES = {
  SET_LOADING: 'SET_LOADING',
  SET_ERROR: 'SET_ERROR',
  SET_CHATS: 'SET_CHATS',
  ADD_CHAT: 'ADD_CHAT',
  SET_ACTIVE_CHAT: 'SET_ACTIVE_CHAT',
  SET_MESSAGES: 'SET_MESSAGES',
  ADD_MESSAGE: 'ADD_MESSAGE',
  UPDATE_MESSAGE: 'UPDATE_MESSAGE',
  SET_ONLINE_USERS: 'SET_ONLINE_USERS',
  UPDATE_USER_STATUS: 'UPDATE_USER_STATUS',
  SET_TYPING_USERS: 'SET_TYPING_USERS',
  CLEAR_ERROR: 'CLEAR_ERROR',
};

// Reducer
const chatReducer = (state, action) => {
  switch (action.type) {
    case CHAT_TYPES.SET_LOADING:
      return {
        ...state,
        isLoading: action.payload,
      };
    case CHAT_TYPES.SET_ERROR:
      return {
        ...state,
        error: action.payload,
        isLoading: false,
      };
    case CHAT_TYPES.SET_CHATS:
      return {
        ...state,
        chats: action.payload,
        isLoading: false,
      };
    case CHAT_TYPES.ADD_CHAT:
      return {
        ...state,
        chats: [action.payload, ...state.chats],
      };
    case CHAT_TYPES.SET_ACTIVE_CHAT:
      return {
        ...state,
        activeChat: action.payload,
        messages: [], // Clear messages when switching chats
      };
    case CHAT_TYPES.SET_MESSAGES:
      return {
        ...state,
        messages: action.payload,
        isLoading: false,
      };
    case CHAT_TYPES.ADD_MESSAGE:
      return {
        ...state,
        messages: [...state.messages, action.payload],
        chats: state.chats.map(chat =>
          chat._id === action.payload.chat
            ? { ...chat, lastMessage: action.payload, lastActivity: action.payload.createdAt }
            : chat
        ),
      };
    case CHAT_TYPES.UPDATE_MESSAGE:
      return {
        ...state,
        messages: state.messages.map(msg =>
          msg._id === action.payload._id ? action.payload : msg
        ),
      };
    case CHAT_TYPES.SET_ONLINE_USERS:
      return {
        ...state,
        onlineUsers: action.payload,
      };
    case CHAT_TYPES.UPDATE_USER_STATUS:
      return {
        ...state,
        onlineUsers: state.onlineUsers.map(user =>
          user.userId === action.payload.userId
            ? { ...user, ...action.payload }
            : user
        ),
      };
    case CHAT_TYPES.SET_TYPING_USERS:
      return {
        ...state,
        typingUsers: action.payload,
      };
    case CHAT_TYPES.CLEAR_ERROR:
      return {
        ...state,
        error: null,
      };
    default:
      return state;
  }
};

// Create context
const ChatContext = createContext();

// Provider component
export const ChatProvider = ({ children }) => {
  const [state, dispatch] = useReducer(chatReducer, initialState);
  const { user, isAuthenticated } = useAuth();

  // Initialize socket listeners
  useEffect(() => {
    if (!isAuthenticated || !user) return;

    // Socket event listeners
    const handleNewMessage = (message) => {
      dispatch({
        type: CHAT_TYPES.ADD_MESSAGE,
        payload: message,
      });
    };

    const handleUserTyping = (data) => {
      if (data.userId === user.id) return; // Don't show typing for current user
      
      dispatch({
        type: CHAT_TYPES.SET_TYPING_USERS,
        payload: data.isTyping
          ? [...state.typingUsers.filter(u => u.userId !== data.userId), data]
          : state.typingUsers.filter(u => u.userId !== data.userId),
      });

      // Clear typing after 3 seconds
      if (data.isTyping) {
        setTimeout(() => {
          dispatch({
            type: CHAT_TYPES.SET_TYPING_USERS,
            payload: state.typingUsers.filter(u => u.userId !== data.userId),
          });
        }, 3000);
      }
    };

    const handleMessageRead = (data) => {
      dispatch({
        type: CHAT_TYPES.UPDATE_MESSAGE,
        payload: {
          ...state.messages.find(msg => msg._id === data.messageId),
          readBy: [
            ...state.messages.find(msg => msg._id === data.messageId)?.readBy || [],
            { user: data.readBy, readAt: new Date() }
          ],
        },
      });
    };

    const handleUserOnline = (data) => {
      dispatch({
        type: CHAT_TYPES.UPDATE_USER_STATUS,
        payload: data,
      });
    };

    const handleUserOffline = (data) => {
      dispatch({
        type: CHAT_TYPES.UPDATE_USER_STATUS,
        payload: data,
      });
    };

    // Register socket listeners
    socketService.onNewMessage(handleNewMessage);
    socketService.onUserTyping(handleUserTyping);
    socketService.onMessageRead(handleMessageRead);
    socketService.onUserOnline(handleUserOnline);
    socketService.onUserOffline(handleUserOffline);

    // Join user's chat rooms
    const chatIds = state.chats.map(chat => chat._id);
    socketService.joinRooms(chatIds);

    // Cleanup on unmount
    return () => {
      socketService.off('newMessage', handleNewMessage);
      socketService.off('userTyping', handleUserTyping);
      socketService.off('messageReadReceipt', handleMessageRead);
      socketService.off('userOnline', handleUserOnline);
      socketService.off('userOffline', handleUserOffline);
    };
  }, [isAuthenticated, user?.id]);

  // Load chats
  const loadChats = useCallback(async () => {
    try {
      dispatch({ type: CHAT_TYPES.SET_LOADING, payload: true });
      const response = await chatAPI.getChats();
      dispatch({
        type: CHAT_TYPES.SET_CHATS,
        payload: response.data,
      });
    } catch (error) {
      dispatch({
        type: CHAT_TYPES.SET_ERROR,
        payload: error.response?.data?.message || 'Failed to load chats',
      });
    }
  }, []);

  // Create chat
  const createChat = useCallback(async (chatData) => {
    try {
      const response = await chatAPI.createChat(chatData);
      dispatch({
        type: CHAT_TYPES.ADD_CHAT,
        payload: response.data,
      });
      
      // Join the new chat room
      socketService.joinRoom(response.data._id);
      
      return { success: true, chat: response.data };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to create chat';
      dispatch({
        type: CHAT_TYPES.SET_ERROR,
        payload: message,
      });
      return { success: false, error: message };
    }
  }, []);

  // Set active chat
  const setActiveChat = useCallback(async (chat) => {
    dispatch({
      type: CHAT_TYPES.SET_ACTIVE_CHAT,
      payload: chat,
    });

    if (chat) {
      // Join chat room
      socketService.joinRoom(chat._id);
      
      // Load messages
      await loadMessages(chat._id);
    }
  }, []);

  // Load messages
  const loadMessages = useCallback(async (chatId) => {
    try {
      dispatch({ type: CHAT_TYPES.SET_LOADING, payload: true });
      const response = await chatAPI.getMessages(chatId);
      dispatch({
        type: CHAT_TYPES.SET_MESSAGES,
        payload: response.data,
      });
    } catch (error) {
      dispatch({
        type: CHAT_TYPES.SET_ERROR,
        payload: error.response?.data?.message || 'Failed to load messages',
      });
    }
  }, []);

  // Send message
  const sendMessage = useCallback(async (chatId, content, type = 'text') => {
    try {
      const response = await chatAPI.sendMessage(chatId, { content, type });
      const message = response.data;
      
      // Add message to local state
      dispatch({
        type: CHAT_TYPES.ADD_MESSAGE,
        payload: message,
      });

      // Emit through socket for real-time delivery
      socketService.sendMessage({
        ...message,
        chatId,
      });

      return { success: true, message };
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to send message';
      dispatch({
        type: CHAT_TYPES.SET_ERROR,
        payload: errorMessage,
      });
      return { success: false, error: errorMessage };
    }
  }, []);

  // Upload file
  const uploadFile = useCallback(async (chatId, file) => {
    try {
      const response = await chatAPI.uploadFile(chatId, file);
      const message = response.data;
      
      // Add message to local state
      dispatch({
        type: CHAT_TYPES.ADD_MESSAGE,
        payload: message,
      });

      // Emit through socket for real-time delivery
      socketService.sendMessage({
        ...message,
        chatId,
      });

      return { success: true, message };
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to upload file';
      dispatch({
        type: CHAT_TYPES.SET_ERROR,
        payload: errorMessage,
      });
      return { success: false, error: errorMessage };
    }
  }, []);

  // Send typing indicator
  const sendTyping = useCallback((chatId, isTyping) => {
    if (user) {
      socketService.sendTyping(chatId, user.username, isTyping);
    }
  }, [user]);

  // Mark message as read
  const markAsRead = useCallback(async (chatId, messageId) => {
    try {
      await chatAPI.markAsRead(chatId, messageId);
      socketService.sendMessageRead(chatId, messageId);
    } catch (error) {
      console.error('Failed to mark message as read:', error);
    }
  }, []);

  // Clear error
  const clearError = useCallback(() => {
    dispatch({ type: CHAT_TYPES.CLEAR_ERROR });
  }, []);

  const value = {
    ...state,
    loadChats,
    createChat,
    setActiveChat,
    loadMessages,
    sendMessage,
    uploadFile,
    sendTyping,
    markAsRead,
    clearError,
  };

  return (
    <ChatContext.Provider value={value}>
      {children}
    </ChatContext.Provider>
  );
};

// Hook to use chat context
export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
};
