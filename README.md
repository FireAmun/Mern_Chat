# MERN Real-Time Chat App ✨

A modern, full-stack real-time chat application built with the MERN stack (MongoDB, Express.js, React.js, Node.js) and Socket.IO for real-time messaging. Features a beautiful glass morphism UI design with smooth animations and a modern green color scheme.

## 🚀 Features

- **Real-time messaging** with Socket.IO WebSocket connections
- **Modern UI/UX** with glass morphism design and smooth animations
- **Green color theme** with gradient backgrounds and micro-interactions
- **User authentication** with JWT and secure password hashing
- **1-on-1 and group chats** with real-time updates
- **File and image uploads** with drag-and-drop support
- **Typing indicators** and real-time status updates
- **Online/offline status** with visual indicators
- **Read receipts** for message tracking
- **Emoji support** with interactive emoji picker
- **Responsive design** optimized for mobile, tablet, and desktop
- **Message history pagination** for performance
- **Search functionality** for users and conversations
- **Password strength indicator** for secure registration
- **Toast notifications** for user feedback
- **Network connectivity testing** with WebSocket debugging

## 🛠 Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **Socket.IO** - Real-time communication
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Multer** - File uploads

### Frontend
- **React.js 18** - Modern UI library with hooks
- **Tailwind CSS** - Utility-first styling with custom design system
- **Socket.IO Client** - Real-time WebSocket communication
- **Axios** - HTTP client for API requests
- **React Router v6** - Modern navigation and routing
- **React Hot Toast** - Beautiful toast notifications
- **Emoji Picker React** - Interactive emoji picker component
- **Headless UI** - Accessible UI components
- **Heroicons** - Beautiful SVG icons
- **Glass Morphism Design** - Modern translucent UI elements
- **Custom Animations** - Smooth transitions and micro-interactions
- **Green Color Palette** - Cohesive success-themed design system

## 🎨 Design Features

### Modern UI/UX
- **Glass Morphism Effects** - Translucent backgrounds with backdrop blur
- **Gradient Backgrounds** - Multi-layered animated gradients
- **Smooth Animations** - Entrance animations, hover effects, and transitions
- **Micro-interactions** - Button scaling, icon animations, and status indicators
- **Green Color Scheme** - Success-themed palette with various shades
- **Custom Scrollbars** - Styled scrollbars matching the design theme
- **Responsive Layout** - Mobile-first design with collapsible sidebar

### Interactive Elements
- **Animated Logo** - Bouncing chat bubble with decorative elements
- **Hover States** - Scale effects and color transitions
- **Focus Indicators** - Enhanced focus rings with theme colors
- **Loading States** - Beautiful spinners and progress indicators
- **Status Badges** - Online/offline indicators with animations
- **Message Bubbles** - Different styles for sent/received messages

## 📋 Prerequisites

Before running this application, make sure you have the following installed:

- **Node.js** (v14 or higher)
- **MongoDB** (running locally on default port 27017)
- **npm** or **yarn**

## 🚀 Installation & Setup

### 1. Clone the repository
```bash
git clone <repository-url>
cd mern-realtime-chat
```

### 2. Install backend dependencies
```bash
npm install
```

### 3. Install frontend dependencies
```bash
cd client
npm install
cd ..
```

### 4. Set up environment variables

Create a `.env` file in the root directory:
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/chatapp
JWT_SECRET=your_jwt_secret_key_here_change_in_production
```

Create a `.env` file in the `client` directory:
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_SERVER_URL=http://localhost:5000
HOST=0.0.0.0
PORT=3000
```

**Note:** For network testing (accessing from other devices on same WiFi), replace `localhost` with your computer's IP address (e.g., `192.168.1.100`).

### 5. Start MongoDB
Make sure MongoDB is running on your system:
```bash
# Windows
mongod

# macOS/Linux
sudo systemctl start mongod
```

### 6. Run the application

#### Option 1: Run both servers simultaneously
```bash
npm run dev:full
```

#### Option 2: Run servers separately

**Backend (Terminal 1):**
```bash
npm run dev
```

**Frontend (Terminal 2):**
```bash
cd client
npm start
```

## 🌐 Usage

### Getting Started
1. Open your browser and navigate to `http://localhost:3000`
2. Register a new account with username, email, and password
3. Experience the modern registration form with password strength indicator
4. Login and explore the beautiful glass morphism interface
5. Start chatting with other users in real-time!

### Network Testing
- **Same WiFi Access:** Use `http://YOUR_IP:3000` (e.g., `http://192.168.1.100:3000`)
- **Test from Phone:** Access the app from mobile devices on same network
- **WebSocket Testing:** Open multiple browser tabs to test real-time messaging

### Using the Chat Interface
- Click the "+" button in the modern sidebar
- Search for users with the enhanced search interface
- Select "Direct" for 1-on-1 chat or "Group" for group chat
- For group chats, enter a group name and select multiple users
- Enjoy the smooth animations and transitions

### Sending Messages
- Type your message in the glass morphism input field
- Press Enter or click the gradient send button
- Use the attachment buttons for files and images
- Click the emoji button for the interactive emoji picker
- Watch real-time typing indicators and message status

### UI Features
- **Collapsible Sidebar** - Toggle sidebar on mobile devices
- **Animated Transitions** - Smooth page and component transitions
- **Hover Effects** - Interactive elements with scale and color changes
- **Status Indicators** - Visual online/offline status with animations
- **Message Bubbles** - Different styles for sent/received messages
- **Scroll Animations** - Smooth scrolling with custom scrollbars

## 📁 Project Structure

```
mern-realtime-chat/
├── client/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── context/        # Context providers
│   │   ├── pages/          # Page components
│   │   ├── services/       # API and Socket services
│   │   └── ...
│   └── package.json
├── models/                 # MongoDB models
├── routes/                 # Express routes
├── middleware/             # Custom middleware
├── uploads/                # File uploads directory
├── server.js              # Main server file
├── package.json
└── README.md
```

## 🧪 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user
- `GET /api/auth/verify` - Verify JWT token

### Chat
- `GET /api/chat` - Get user's chats
- `POST /api/chat` - Create new chat
- `GET /api/chat/:chatId/messages` - Get chat messages
- `POST /api/chat/:chatId/messages` - Send message
- `POST /api/chat/:chatId/upload` - Upload file
- `PATCH /api/chat/:chatId/messages/:messageId/read` - Mark message as read
- `DELETE /api/chat/:chatId` - Delete chat

### Users
- `GET /api/users/search` - Search users
- `GET /api/users` - Get all users
- `GET /api/users/:userId` - Get user by ID
- `PATCH /api/users/profile` - Update profile
- `POST /api/users/contacts/:userId` - Add contact
- `DELETE /api/users/contacts/:userId` - Remove contact
- `GET /api/users/contacts/list` - Get contacts

## 🔌 Socket.IO Events

### Client to Server
- `joinRooms` - Join multiple rooms
- `joinRoom` - Join specific room
- `sendMessage` - Send message
- `typing` - Send typing indicator
- `messageRead` - Send read receipt

### Server to Client
- `newMessage` - Receive new message
- `userTyping` - Receive typing indicator
- `messageReadReceipt` - Receive read receipt
- `userOnline` - User comes online
- `userOffline` - User goes offline

## 🧪 Testing

### WebSocket Connection Testing
1. **Browser Developer Tools:**
   - Open F12 → Network tab → WS filter
   - Look for Socket.IO connections
   - Check for "101 Switching Protocols" status

2. **Multi-Device Testing:**
   - Computer: `http://localhost:3000`
   - Phone (same WiFi): `http://192.168.1.100:3000`
   - Send messages between devices
   - Verify real-time delivery

3. **Console Logging:**
   - Check browser console for Socket.IO logs
   - Look for connection/disconnection messages
   - Monitor real-time event logs

### Backend API Testing
Use Postman or Thunder Client to test the API endpoints. Import the provided collection if available.

### Frontend Testing
1. Open multiple browser windows/tabs
2. Login with different accounts
3. Test real-time messaging between users

## 📱 Mobile Responsiveness

The application is fully responsive and works on:
- Desktop browsers
- Tablets
- Mobile devices

## 🔒 Security Features

- **JWT Authentication** - Secure token-based authentication
- **Password Hashing** - bcrypt for secure password storage
- **Input Validation** - Server-side validation for all inputs
- **File Upload Limits** - 10MB file size limit
- **CORS Protection** - Configured CORS for security

## 🚀 Deployment & Sharing

### Local Network Sharing
1. **Same WiFi Testing:**
   - Update `client/.env` with your IP: `REACT_APP_SERVER_URL=http://192.168.1.100:5000`
   - Access from any device: `http://192.168.1.100:3000`
   - Perfect for testing WebSocket connections between devices

### Cloud Deployment Options

#### **Recommended: Railway (Free Tier)**
- **Full-stack support** - Backend + Frontend + Database
- **WebSocket compatible** - Perfect for real-time chat
- **Free $5 monthly credit** - Usually sufficient for hobby projects
- **Easy deployment** from GitHub

#### **Alternative: Render (Free)**
- **Completely free tier** - No credit card required
- **Full Node.js support** - WebSockets work perfectly
- **PostgreSQL included** - Free database tier
- **Auto-sleep** after 15min inactivity (restarts automatically)

#### **Split Deployment:**
- **Vercel** - React frontend (free, fast CDN)
- **Railway/Render** - Node.js backend (free tier)
- **MongoDB Atlas** - Database (free 512MB)

### Quick Sharing with ngrok
```bash
# Install ngrok
npm install -g ngrok

# Run your app locally
npm run dev:full

# In another terminal, expose to internet
ngrok http 3000  # For frontend
ngrok http 5000  # For backend (separate tunnel)
```

### Production Deployment Steps
1. **Environment Variables:**
   - Set `NODE_ENV=production`
   - Use production MongoDB URI
   - Generate secure JWT_SECRET
   - Update CORS origins

2. **Build React App:**
   ```bash
   cd client
   npm run build
   ```

3. **Deploy Backend:**
   - Upload to Railway/Render/Heroku
   - Set environment variables
   - Connect to MongoDB Atlas

4. **Deploy Frontend:**
   - Upload build folder to Vercel/Netlify
   - Update API URLs to production backend

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🐛 Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Ensure MongoDB is running: `mongod` or `brew services start mongodb`
   - Check the MONGODB_URI in .env file
   - Verify MongoDB is listening on port 27017

2. **Socket.IO Connection Issues (Infinite Reconnection Loop)**
   - Check that backend server is running on port 5000
   - Verify REACT_APP_SERVER_URL in client/.env
   - Clear browser cache and localStorage
   - Restart both frontend and backend servers

3. **Network Access Issues (Can't access from phone)**
   - Update client/.env with your computer's IP address
   - Set HOST=0.0.0.0 in client/.env
   - Check Windows Firewall settings
   - Ensure both devices are on same WiFi network

4. **Authentication Issues**
   - Clear browser localStorage: `localStorage.clear()`
   - Check JWT_SECRET in .env file
   - Verify token expiration settings

5. **File Upload Issues**
   - Ensure the uploads/ directory exists and has write permissions
   - Check file size limits (10MB max)
   - Verify multer configuration

6. **UI/Styling Issues**
   - Clear browser cache (Ctrl+F5)
   - Check if Tailwind CSS is properly configured
   - Verify custom.css is imported in index.js

7. **WebSocket Testing Fails**
   - Open browser developer tools → Network → WS
   - Look for Socket.IO connection attempts
   - Check for CORS errors in console
   - Verify server allows client origin

### Debug Mode

Enable debug logging by setting:
```env
DEBUG=socket.io*
```

## 🔧 Development Tips

1. **Hot Reloading**: Use `npm run dev:full` for automatic restart on changes
2. **Database Visualization**: Use MongoDB Compass to view database contents
3. **API Testing**: Use Postman collections for testing endpoints
4. **Real-time Testing**: Open multiple browser windows to test real-time features

## 📞 Support

If you encounter any issues or have questions, please create an issue in the repository or contact the development team.

---

**Happy Chatting! 💬**
