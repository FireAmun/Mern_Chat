import React, { useState, useEffect } from 'react';
import socketService from '../services/socket';

const WebSocketDebugger = () => {
  const [connectionStatus, setConnectionStatus] = useState('Disconnected');
  const [socketInfo, setSocketInfo] = useState({});
  const [messages, setMessages] = useState([]);
  const [testMessage, setTestMessage] = useState('');

  useEffect(() => {
    const updateStatus = () => {
      const isConnected = socketService.isSocketConnected();
      setConnectionStatus(isConnected ? 'Connected' : 'Disconnected');
      setSocketInfo(socketService.testConnection());
    };

    // Check status every second
    const interval = setInterval(updateStatus, 1000);
    updateStatus(); // Initial check

    return () => clearInterval(interval);
  }, []);

  const handleTestConnection = () => {
    const info = socketService.testConnection();
    setSocketInfo(info);
    addMessage('Connection test completed - check console for details');
  };

  const handleSendTestMessage = () => {
    if (testMessage.trim()) {
      socketService.testMessage();
      addMessage(`Sent test message: ${testMessage}`);
      setTestMessage('');
    }
  };

  const addMessage = (message) => {
    setMessages(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const getStatusColor = () => {
    switch (connectionStatus) {
      case 'Connected': return 'text-success-600 bg-success-50';
      case 'Connecting': return 'text-warning-600 bg-warning-50';
      default: return 'text-error-600 bg-error-50';
    }
  };

  return (
    <div className="fixed top-4 right-4 w-80 bg-white rounded-2xl shadow-soft-lg border border-secondary-200 p-4 z-50">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-secondary-800">WebSocket Debug</h3>
        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor()}`}>
          {connectionStatus}
        </span>
      </div>

      {/* Connection Info */}
      <div className="mb-4 space-y-2">
        <div className="text-sm">
          <span className="font-medium text-secondary-700">Socket ID:</span>
          <span className="ml-2 text-secondary-600 font-mono text-xs">
            {socketInfo.socketId || 'Not connected'}
          </span>
        </div>
        <div className="text-sm">
          <span className="font-medium text-secondary-700">Transport:</span>
          <span className="ml-2 text-secondary-600">
            {socketInfo.transport || 'Unknown'}
          </span>
        </div>
        <div className="text-sm">
          <span className="font-medium text-secondary-700">Events:</span>
          <span className="ml-2 text-secondary-600">
            {socketInfo.events?.length || 0} registered
          </span>
        </div>
      </div>

      {/* Test Controls */}
      <div className="space-y-3 mb-4">
        <button
          onClick={handleTestConnection}
          className="w-full px-3 py-2 bg-success-100 text-success-700 rounded-xl text-sm font-medium hover:bg-success-200 transition-colors duration-200"
        >
          Test Connection
        </button>

        <div className="flex space-x-2">
          <input
            type="text"
            value={testMessage}
            onChange={(e) => setTestMessage(e.target.value)}
            placeholder="Test message..."
            className="flex-1 px-3 py-2 border border-secondary-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-success-500"
            onKeyPress={(e) => e.key === 'Enter' && handleSendTestMessage()}
          />
          <button
            onClick={handleSendTestMessage}
            className="px-3 py-2 bg-success-500 text-white rounded-xl text-sm font-medium hover:bg-success-600 transition-colors duration-200"
          >
            Send
          </button>
        </div>
      </div>

      {/* Message Log */}
      <div className="border-t border-secondary-200 pt-3">
        <h4 className="text-sm font-medium text-secondary-700 mb-2">Recent Activity:</h4>
        <div className="max-h-32 overflow-y-auto space-y-1">
          {messages.slice(-5).map((message, index) => (
            <div key={index} className="text-xs text-secondary-600 bg-secondary-50 rounded px-2 py-1">
              {message}
            </div>
          ))}
          {messages.length === 0 && (
            <div className="text-xs text-secondary-400 italic">No activity yet...</div>
          )}
        </div>
      </div>

      {/* Instructions */}
      <div className="mt-3 p-2 bg-success-50 rounded-xl">
        <p className="text-xs text-success-700">
          💡 <strong>Check Browser Console</strong> for detailed WebSocket logs and connection info.
        </p>
      </div>
    </div>
  );
};

export default WebSocketDebugger;
