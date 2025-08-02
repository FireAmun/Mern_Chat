const express = require('express');
const User = require('../models/User');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Search users by username or email
router.get('/search', authenticate, async (req, res) => {
  try {
    const { query } = req.query;

    if (!query || query.length < 2) {
      return res.status(400).json({ message: 'Search query must be at least 2 characters' });
    }

    const users = await User.find({
      $and: [
        { _id: { $ne: req.user._id } }, // Exclude current user
        {
          $or: [
            { username: { $regex: query, $options: 'i' } },
            { email: { $regex: query, $options: 'i' } }
          ]
        }
      ]
    })
    .select('username email avatar isOnline lastSeen')
    .limit(10);

    res.json(users);
  } catch (error) {
    console.error('Search users error:', error);
    res.status(500).json({ message: 'Server error while searching users' });
  }
});

// Get all users (excluding current user)
router.get('/', authenticate, async (req, res) => {
  try {
    const users = await User.find({ _id: { $ne: req.user._id } })
      .select('username email avatar isOnline lastSeen')
      .sort({ username: 1 });

    res.json(users);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Server error while fetching users' });
  }
});

// Get user by ID
router.get('/:userId', authenticate, async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId)
      .select('username email avatar isOnline lastSeen');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ message: 'Server error while fetching user' });
  }
});

// Update user profile
router.patch('/profile', authenticate, async (req, res) => {
  try {
    const { username, email } = req.body;
    const updates = {};

    if (username) {
      // Check if username is already taken
      const existingUser = await User.findOne({
        username,
        _id: { $ne: req.user._id }
      });

      if (existingUser) {
        return res.status(400).json({ message: 'Username already taken' });
      }

      updates.username = username;
    }

    if (email) {
      // Check if email is already taken
      const existingUser = await User.findOne({
        email,
        _id: { $ne: req.user._id }
      });

      if (existingUser) {
        return res.status(400).json({ message: 'Email already taken' });
      }

      updates.email = email;
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      updates,
      { new: true }
    ).select('-password');

    res.json({
      message: 'Profile updated successfully',
      user: updatedUser
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Server error while updating profile' });
  }
});

// Add contact
router.post('/contacts/:userId', authenticate, async (req, res) => {
  try {
    const { userId } = req.params;

    if (userId === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot add yourself as contact' });
    }

    const contactUser = await User.findById(userId);
    if (!contactUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if already in contacts
    if (req.user.contacts.includes(userId)) {
      return res.status(400).json({ message: 'User already in contacts' });
    }

    req.user.contacts.push(userId);
    await req.user.save();

    // Also add current user to the other user's contacts
    contactUser.contacts.push(req.user._id);
    await contactUser.save();

    res.json({ message: 'Contact added successfully' });
  } catch (error) {
    console.error('Add contact error:', error);
    res.status(500).json({ message: 'Server error while adding contact' });
  }
});

// Remove contact
router.delete('/contacts/:userId', authenticate, async (req, res) => {
  try {
    const { userId } = req.params;

    req.user.contacts = req.user.contacts.filter(
      contact => contact.toString() !== userId
    );
    await req.user.save();

    // Also remove current user from the other user's contacts
    await User.findByIdAndUpdate(userId, {
      $pull: { contacts: req.user._id }
    });

    res.json({ message: 'Contact removed successfully' });
  } catch (error) {
    console.error('Remove contact error:', error);
    res.status(500).json({ message: 'Server error while removing contact' });
  }
});

// Get user contacts
router.get('/contacts/list', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('contacts', 'username email avatar isOnline lastSeen');

    res.json(user.contacts);
  } catch (error) {
    console.error('Get contacts error:', error);
    res.status(500).json({ message: 'Server error while fetching contacts' });
  }
});

module.exports = router;
