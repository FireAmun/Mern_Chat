import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { authAPI } from '../services/api';
import socketService from '../services/socket';

// Initial state
const initialState = {
  user: null,
  token: localStorage.getItem('token'),
  isAuthenticated: false,
  isLoading: true,
  error: null,
};

// Action types
const AUTH_TYPES = {
  AUTH_START: 'AUTH_START',
  AUTH_SUCCESS: 'AUTH_SUCCESS',
  AUTH_FAIL: 'AUTH_FAIL',
  LOGOUT: 'LOGOUT',
  CLEAR_ERROR: 'CLEAR_ERROR',
  UPDATE_USER: 'UPDATE_USER',
};

// Reducer
const authReducer = (state, action) => {
  switch (action.type) {
    case AUTH_TYPES.AUTH_START:
      return {
        ...state,
        isLoading: true,
        error: null,
      };
    case AUTH_TYPES.AUTH_SUCCESS:
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      };
    case AUTH_TYPES.AUTH_FAIL:
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
        error: action.payload,
      };
    case AUTH_TYPES.LOGOUT:
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      };
    case AUTH_TYPES.CLEAR_ERROR:
      return {
        ...state,
        error: null,
      };
    case AUTH_TYPES.UPDATE_USER:
      return {
        ...state,
        user: action.payload,
      };
    default:
      return state;
  }
};

// Create context
const AuthContext = createContext();

// Provider component
export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Load user from token on app start
  useEffect(() => {
    const loadUser = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const response = await authAPI.verifyToken();
          dispatch({
            type: AUTH_TYPES.AUTH_SUCCESS,
            payload: {
              user: response.data.user,
              token,
            },
          });
          
          // Connect to socket
          socketService.connect(token);
        } catch (error) {
          console.error('Token verification failed:', error);
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          dispatch({
            type: AUTH_TYPES.AUTH_FAIL,
            payload: 'Session expired',
          });
        }
      } else {
        dispatch({
          type: AUTH_TYPES.AUTH_FAIL,
          payload: null,
        });
      }
    };

    loadUser();
  }, []);

  // Register
  const register = async (userData) => {
    try {
      dispatch({ type: AUTH_TYPES.AUTH_START });
      
      const response = await authAPI.register(userData);
      const { user, token } = response.data;
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      
      dispatch({
        type: AUTH_TYPES.AUTH_SUCCESS,
        payload: { user, token },
      });

      // Connect to socket
      socketService.connect(token);
      
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed';
      dispatch({
        type: AUTH_TYPES.AUTH_FAIL,
        payload: message,
      });
      return { success: false, error: message };
    }
  };

  // Login
  const login = async (credentials) => {
    try {
      dispatch({ type: AUTH_TYPES.AUTH_START });
      
      const response = await authAPI.login(credentials);
      const { user, token } = response.data;
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      
      dispatch({
        type: AUTH_TYPES.AUTH_SUCCESS,
        payload: { user, token },
      });

      // Connect to socket
      socketService.connect(token);
      
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Login failed';
      dispatch({
        type: AUTH_TYPES.AUTH_FAIL,
        payload: message,
      });
      return { success: false, error: message };
    }
  };

  // Logout
  const logout = async () => {
    try {
      await authAPI.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      socketService.disconnect();
      dispatch({ type: AUTH_TYPES.LOGOUT });
    }
  };

  // Clear error
  const clearError = () => {
    dispatch({ type: AUTH_TYPES.CLEAR_ERROR });
  };

  // Update user
  const updateUser = (userData) => {
    dispatch({
      type: AUTH_TYPES.UPDATE_USER,
      payload: userData,
    });
  };

  const value = {
    ...state,
    register,
    login,
    logout,
    clearError,
    updateUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Hook to use auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
