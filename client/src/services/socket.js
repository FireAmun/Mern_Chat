import { io } from 'socket.io-client';

class SocketService {
  constructor() {
    this.socket = null;
    this.isConnected = false;
  }

  connect(token) {
    // Prevent multiple connections
    if (this.socket?.connected) {
      console.log('🔄 Socket already connected, skipping...');
      return this.socket;
    }

    // Disconnect existing socket if it exists but not connected
    if (this.socket) {
      console.log('🧹 Cleaning up existing socket...');
      this.socket.disconnect();
      this.socket = null;
    }

    console.log('🚀 Attempting to connect to WebSocket...');
    this.socket = io(process.env.REACT_APP_SERVER_URL || 'http://localhost:5000', {
      auth: {
        token: token
      },
      transports: ['websocket', 'polling'],
      // Add these options to prevent reconnection loops
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      timeout: 20000
    });

    this.socket.on('connect', () => {
      console.log('✅ WebSocket Connected to server');
      console.log('🔗 Socket ID:', this.socket.id);
      console.log('🌐 Server URL:', process.env.REACT_APP_SERVER_URL || 'http://localhost:5000');
      this.isConnected = true;
    });

    this.socket.on('disconnect', (reason) => {
      console.log('❌ WebSocket Disconnected from server. Reason:', reason);
      this.isConnected = false;
      
      // Don't auto-reconnect for certain reasons
      if (reason === 'io server disconnect' || reason === 'io client disconnect') {
        console.log('🛑 Not auto-reconnecting due to intentional disconnect');
      }
    });

    this.socket.on('connect_error', (error) => {
      console.error('🚫 WebSocket Connection error:', error.message);
      console.error('🔧 Check if server is running on:', process.env.REACT_APP_SERVER_URL || 'http://localhost:5000');
      this.isConnected = false;
    });

    this.socket.on('reconnect', (attemptNumber) => {
      console.log('🔄 WebSocket Reconnected after', attemptNumber, 'attempts');
      this.isConnected = true;
    });

    this.socket.on('reconnect_error', (error) => {
      console.error('🔄❌ WebSocket Reconnection failed:', error.message);
    });

    this.socket.on('reconnect_failed', () => {
      console.error('🔄💀 WebSocket Reconnection failed permanently');
      this.isConnected = false;
    });

    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      console.log('🔌 Disconnecting WebSocket...');
      this.socket.disconnect();
      this.socket.removeAllListeners(); // Clean up all event listeners
      this.socket = null;
      this.isConnected = false;
      console.log('✅ WebSocket disconnected and cleaned up');
    }
  }

  // Join user's chat rooms
  joinRooms(rooms) {
    if (this.socket && this.isConnected) {
      this.socket.emit('joinRooms', rooms);
    }
  }

  // Join a specific chat room
  joinRoom(roomId) {
    if (this.socket && this.isConnected) {
      this.socket.emit('joinRoom', roomId);
    }
  }

  // Send a message
  sendMessage(messageData) {
    if (this.socket && this.isConnected) {
      this.socket.emit('sendMessage', messageData);
    }
  }

  // Send typing indicator
  sendTyping(chatId, username, isTyping) {
    if (this.socket && this.isConnected) {
      this.socket.emit('typing', {
        chatId,
        username,
        isTyping
      });
    }
  }

  // Send read receipt
  sendMessageRead(chatId, messageId) {
    if (this.socket && this.isConnected) {
      this.socket.emit('messageRead', {
        chatId,
        messageId
      });
    }
  }

  // Event listeners
  onNewMessage(callback) {
    if (this.socket) {
      this.socket.on('newMessage', callback);
    }
  }

  onUserTyping(callback) {
    if (this.socket) {
      this.socket.on('userTyping', callback);
    }
  }

  onMessageRead(callback) {
    if (this.socket) {
      this.socket.on('messageReadReceipt', callback);
    }
  }

  onUserOnline(callback) {
    if (this.socket) {
      this.socket.on('userOnline', callback);
    }
  }

  onUserOffline(callback) {
    if (this.socket) {
      this.socket.on('userOffline', callback);
    }
  }

  // Remove event listeners
  off(event, callback) {
    if (this.socket) {
      this.socket.off(event, callback);
    }
  }

  // Get socket instance
  getSocket() {
    return this.socket;
  }

  // Check connection status
  isSocketConnected() {
    return this.socket?.connected || false;
  }

  // Debug methods for testing WebSocket connectivity
  testConnection() {
    console.log('🧪 Testing WebSocket Connection...');
    console.log('📊 Connection Status:', this.isSocketConnected());
    console.log('🆔 Socket ID:', this.socket?.id || 'Not connected');
    console.log('🚀 Socket Instance:', this.socket ? 'Created' : 'Not created');
    console.log('🔄 Transport:', this.socket?.io?.engine?.transport?.name || 'Unknown');
    
    if (this.socket) {
      console.log('📡 Available Events:', Object.keys(this.socket._callbacks || {}));
    }
    
    return {
      connected: this.isSocketConnected(),
      socketId: this.socket?.id,
      transport: this.socket?.io?.engine?.transport?.name,
      events: Object.keys(this.socket?._callbacks || {})
    };
  }

  // Send a test message to verify two-way communication
  testMessage() {
    if (this.socket && this.isConnected) {
      console.log('📤 Sending test message...');
      this.socket.emit('test', { message: 'Hello from client!', timestamp: Date.now() });
      
      // Listen for test response
      this.socket.once('testResponse', (data) => {
        console.log('📥 Received test response:', data);
      });
    } else {
      console.warn('⚠️ Cannot send test message - socket not connected');
    }
  }
}

const socketService = new SocketService();
export default socketService;
