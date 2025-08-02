const express = require('express');
const Chat = require('../models/Chat');
const Message = require('../models/Message');
const User = require('../models/User');
const { authenticate } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx|txt/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image and document files are allowed'));
    }
  }
});

// Get all chats for the authenticated user
router.get('/', authenticate, async (req, res) => {
  try {
    const chats = await Chat.find({
      participants: req.user._id
    })
    .populate('participants', 'username email avatar isOnline lastSeen')
    .populate('lastMessage')
    .populate('admin', 'username email')
    .sort({ lastActivity: -1 });

    res.json(chats);
  } catch (error) {
    console.error('Get chats error:', error);
    res.status(500).json({ message: 'Server error while fetching chats' });
  }
});

// Create a new chat (direct or group)
router.post('/', authenticate, async (req, res) => {
  try {
    const { type, participants, name } = req.body;

    // Validate participants
    if (!participants || participants.length === 0) {
      return res.status(400).json({ message: 'Participants are required' });
    }

    // For direct messages, ensure only 2 participants
    if (type === 'direct' && participants.length !== 1) {
      return res.status(400).json({ message: 'Direct chat must have exactly one other participant' });
    }

    // Check if direct chat already exists
    if (type === 'direct') {
      const existingChat = await Chat.findOne({
        type: 'direct',
        participants: { $all: [req.user._id, participants[0]], $size: 2 }
      });

      if (existingChat) {
        return res.status(400).json({ message: 'Direct chat already exists' });
      }
    }

    // Add current user to participants
    const allParticipants = [req.user._id, ...participants];

    // Create new chat
    const chat = new Chat({
      type,
      participants: allParticipants,
      name: type === 'group' ? name : undefined,
      admin: type === 'group' ? req.user._id : undefined
    });

    await chat.save();

    // Populate the created chat
    const populatedChat = await Chat.findById(chat._id)
      .populate('participants', 'username email avatar isOnline lastSeen')
      .populate('admin', 'username email');

    res.status(201).json(populatedChat);
  } catch (error) {
    console.error('Create chat error:', error);
    res.status(500).json({ message: 'Server error while creating chat' });
  }
});

// Get messages for a specific chat
router.get('/:chatId/messages', authenticate, async (req, res) => {
  try {
    const { chatId } = req.params;
    const { page = 1, limit = 50 } = req.query;

    // Check if user is participant of the chat
    const chat = await Chat.findOne({
      _id: chatId,
      participants: req.user._id
    });

    if (!chat) {
      return res.status(404).json({ message: 'Chat not found or access denied' });
    }

    const messages = await Message.find({ chat: chatId })
      .populate('sender', 'username avatar')
      .populate('readBy.user', 'username')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    res.json(messages.reverse());
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ message: 'Server error while fetching messages' });
  }
});

// Send a message
router.post('/:chatId/messages', authenticate, async (req, res) => {
  try {
    const { chatId } = req.params;
    const { content, type = 'text' } = req.body;

    // Check if user is participant of the chat
    const chat = await Chat.findOne({
      _id: chatId,
      participants: req.user._id
    });

    if (!chat) {
      return res.status(404).json({ message: 'Chat not found or access denied' });
    }

    // Create new message
    const message = new Message({
      chat: chatId,
      sender: req.user._id,
      content,
      type
    });

    await message.save();

    // Populate the created message
    const populatedMessage = await Message.findById(message._id)
      .populate('sender', 'username avatar')
      .populate('readBy.user', 'username');

    res.status(201).json(populatedMessage);
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ message: 'Server error while sending message' });
  }
});

// Upload file and send as message
router.post('/:chatId/upload', authenticate, upload.single('file'), async (req, res) => {
  try {
    const { chatId } = req.params;

    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    // Check if user is participant of the chat
    const chat = await Chat.findOne({
      _id: chatId,
      participants: req.user._id
    });

    if (!chat) {
      return res.status(404).json({ message: 'Chat not found or access denied' });
    }

    // Determine message type based on file
    const fileType = req.file.mimetype.startsWith('image/') ? 'image' : 'file';

    // Create new message with file
    const message = new Message({
      chat: chatId,
      sender: req.user._id,
      content: req.file.originalname,
      type: fileType,
      fileUrl: `/uploads/${req.file.filename}`,
      fileName: req.file.originalname,
      fileSize: req.file.size
    });

    await message.save();

    // Populate the created message
    const populatedMessage = await Message.findById(message._id)
      .populate('sender', 'username avatar')
      .populate('readBy.user', 'username');

    res.status(201).json(populatedMessage);
  } catch (error) {
    console.error('File upload error:', error);
    res.status(500).json({ message: 'Server error while uploading file' });
  }
});

// Mark message as read
router.patch('/:chatId/messages/:messageId/read', authenticate, async (req, res) => {
  try {
    const { chatId, messageId } = req.params;

    // Check if user is participant of the chat
    const chat = await Chat.findOne({
      _id: chatId,
      participants: req.user._id
    });

    if (!chat) {
      return res.status(404).json({ message: 'Chat not found or access denied' });
    }

    // Update message read status
    const message = await Message.findByIdAndUpdate(
      messageId,
      {
        $addToSet: {
          readBy: {
            user: req.user._id,
            readAt: new Date()
          }
        }
      },
      { new: true }
    ).populate('readBy.user', 'username');

    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    res.json(message);
  } catch (error) {
    console.error('Mark read error:', error);
    res.status(500).json({ message: 'Server error while marking message as read' });
  }
});

// Delete a chat
router.delete('/:chatId', authenticate, async (req, res) => {
  try {
    const { chatId } = req.params;

    const chat = await Chat.findOne({
      _id: chatId,
      participants: req.user._id
    });

    if (!chat) {
      return res.status(404).json({ message: 'Chat not found or access denied' });
    }

    // Only allow admin to delete group chats, or any participant for direct chats
    if (chat.type === 'group' && chat.admin.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only admin can delete group chats' });
    }

    // Delete all messages in the chat
    await Message.deleteMany({ chat: chatId });

    // Delete the chat
    await Chat.findByIdAndDelete(chatId);

    res.json({ message: 'Chat deleted successfully' });
  } catch (error) {
    console.error('Delete chat error:', error);
    res.status(500).json({ message: 'Server error while deleting chat' });
  }
});

module.exports = router;
