// Add this to your server's socket event handlers (usually in server.js or socket handlers)

// Test event handler - Add this to your existing socket.io setup
io.on('connection', (socket) => {
  console.log('🔗 Client connected:', socket.id);
  
  // Test event for debugging
  socket.on('test', (data) => {
    console.log('📥 Received test message from client:', data);
    
    // Send response back to client
    socket.emit('testResponse', {
      message: 'Hello from server!',
      clientMessage: data.message,
      serverTime: new Date().toISOString(),
      socketId: socket.id
    });
  });

  // Enhanced disconnect logging
  socket.on('disconnect', (reason) => {
    console.log('❌ Client disconnected:', socket.id, 'Reason:', reason);
  });

  // Error handling
  socket.on('error', (error) => {
    console.error('🚫 Socket error:', error);
  });
});

// Add this middleware to log all socket events (helpful for debugging)
io.use((socket, next) => {
  console.log('🔍 Socket middleware - ID:', socket.id, 'Auth:', socket.handshake.auth);
  next();
});
