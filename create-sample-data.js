const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import models
const User = require('./models/User');
const Chat = require('./models/Chat');
const Message = require('./models/Message');

async function createSampleData() {
  try {
    console.log('🔗 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/chatapp');
    
    console.log('🧹 Clearing existing data...');
    await User.deleteMany({});
    await Chat.deleteMany({});
    await Message.deleteMany({});
    
    console.log('👥 Creating sample users...');
    
    // Create sample users
    const users = await User.create([
      {
        username: 'alice',
        email: 'alice@example.com',
        password: 'password123'
      },
      {
        username: 'bob',
        email: 'bob@example.com',
        password: 'password123'
      },
      {
        username: 'charlie',
        email: 'charlie@example.com',
        password: 'password123'
      }
    ]);
    
    console.log('💬 Creating sample chats...');
    
    // Create a direct chat between Alice and Bob
    const directChat = await Chat.create({
      type: 'direct',
      participants: [users[0]._id, users[1]._id]
    });
    
    // Create a group chat
    const groupChat = await Chat.create({
      type: 'group',
      name: 'Team Chat',
      participants: [users[0]._id, users[1]._id, users[2]._id],
      admin: users[0]._id
    });
    
    console.log('📝 Creating sample messages...');
    
    // Create sample messages for direct chat
    await Message.create([
      {
        chat: directChat._id,
        sender: users[0]._id,
        content: 'Hey Bob! How are you doing?',
        type: 'text'
      },
      {
        chat: directChat._id,
        sender: users[1]._id,
        content: 'Hi Alice! I\'m doing great, thanks for asking!',
        type: 'text'
      }
    ]);
    
    // Create sample messages for group chat
    await Message.create([
      {
        chat: groupChat._id,
        sender: users[0]._id,
        content: 'Welcome to our team chat everyone!',
        type: 'text'
      },
      {
        chat: groupChat._id,
        sender: users[1]._id,
        content: 'Thanks Alice! Excited to be here.',
        type: 'text'
      },
      {
        chat: groupChat._id,
        sender: users[2]._id,
        content: 'Hello team! 👋',
        type: 'text'
      }
    ]);
    
    console.log('✅ Sample data created successfully!');
    console.log('\n📊 Database Summary:');
    console.log(`Users created: ${users.length}`);
    console.log(`Chats created: 2 (1 direct, 1 group)`);
    console.log(`Messages created: 5`);
    
    console.log('\n🔐 Sample Login Credentials:');
    console.log('Alice: alice@example.com / password123');
    console.log('Bob: bob@example.com / password123');
    console.log('Charlie: charlie@example.com / password123');
    
    console.log('\n🧭 MongoDB Compass:');
    console.log('Connection: mongodb://localhost:27017/chatapp');
    console.log('Database: chatapp');
    console.log('Collections: users, chats, messages');
    
    await mongoose.disconnect();
    console.log('\n🔌 Disconnected from MongoDB');
    
  } catch (error) {
    console.error('❌ Error creating sample data:', error);
    await mongoose.disconnect();
    process.exit(1);
  }
}

createSampleData();
