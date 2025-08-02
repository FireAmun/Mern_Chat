const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const chatRoutes = require('./routes/chat');
const userRoutes = require('./routes/user');
const { authenticateSocket } = require('./middleware/auth');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// MongoDB connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/chatapp')
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.log('MongoDB connection error:', err));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/users', userRoutes);

// Socket.IO connection handling
const connectedUsers = new Map(); // Store user sessions

io.use(authenticateSocket);

io.on('connection', (socket) => {
  console.log('User connected:', socket.userId);
  
  // Store user connection
  connectedUsers.set(socket.userId, {
    socketId: socket.id,
    status: 'online',
    lastSeen: new Date()
  });

  // Broadcast user online status
  socket.broadcast.emit('userOnline', {
    userId: socket.userId,
    status: 'online'
  });

  // Join user to their rooms
  socket.on('joinRooms', (rooms) => {
    rooms.forEach(room => {
      socket.join(room);
    });
  });

  // Handle joining a specific chat room
  socket.on('joinRoom', (roomId) => {
    socket.join(roomId);
    console.log(`User ${socket.userId} joined room ${roomId}`);
  });

  // Handle sending messages
  socket.on('sendMessage', (messageData) => {
    // Broadcast to room members
    socket.to(messageData.chatId).emit('newMessage', {
      ...messageData,
      timestamp: new Date()
    });
  });

  // Handle typing indicators
  socket.on('typing', (data) => {
    socket.to(data.chatId).emit('userTyping', {
      userId: socket.userId,
      username: data.username,
      isTyping: data.isTyping
    });
  });

  // Handle message read receipts
  socket.on('messageRead', (data) => {
    socket.to(data.chatId).emit('messageReadReceipt', {
      messageId: data.messageId,
      readBy: socket.userId
    });
  });

  // Handle disconnect
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.userId);
    
    // Update user status
    if (connectedUsers.has(socket.userId)) {
      connectedUsers.set(socket.userId, {
        ...connectedUsers.get(socket.userId),
        status: 'offline',
        lastSeen: new Date()
      });
    }

    // Broadcast user offline status
    socket.broadcast.emit('userOffline', {
      userId: socket.userId,
      status: 'offline',
      lastSeen: new Date()
    });
  });
});

// API endpoint to get user online status
app.get('/api/users/online-status', (req, res) => {
  const onlineUsers = Array.from(connectedUsers.entries()).map(([userId, data]) => ({
    userId,
    status: data.status,
    lastSeen: data.lastSeen
  }));
  res.json(onlineUsers);
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
