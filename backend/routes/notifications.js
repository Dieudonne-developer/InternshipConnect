const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');

// Simple notification system (in a real app, you'd use a proper notification service)
const notifications = new Map(); // userId -> notifications array

// @route   GET /api/notifications
// @desc    Get user notifications
// @access  Private
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { page = 1, limit = 20, unreadOnly } = req.query;
    
    const userNotifications = notifications.get(req.user._id.toString()) || [];
    
    let filteredNotifications = userNotifications;
    if (unreadOnly === 'true') {
      filteredNotifications = userNotifications.filter(n => !n.read);
    }
    
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedNotifications = filteredNotifications.slice(startIndex, endIndex);
    
    res.json({
      notifications: paginatedNotifications,
      totalPages: Math.ceil(filteredNotifications.length / limit),
      currentPage: parseInt(page),
      total: filteredNotifications.length,
      unreadCount: userNotifications.filter(n => !n.read).length
    });
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/notifications/:id/read
// @desc    Mark notification as read
// @access  Private
router.put('/:id/read', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userNotifications = notifications.get(req.user._id.toString()) || [];
    
    const notification = userNotifications.find(n => n.id === id);
    if (notification) {
      notification.read = true;
      notification.readAt = new Date();
    }
    
    res.json({ message: 'Notification marked as read' });
  } catch (error) {
    console.error('Mark notification read error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/notifications/mark-all-read
// @desc    Mark all notifications as read
// @access  Private
router.put('/mark-all-read', authenticateToken, async (req, res) => {
  try {
    const userNotifications = notifications.get(req.user._id.toString()) || [];
    
    userNotifications.forEach(notification => {
      notification.read = true;
      notification.readAt = new Date();
    });
    
    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    console.error('Mark all notifications read error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/notifications/:id
// @desc    Delete notification
// @access  Private
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userNotifications = notifications.get(req.user._id.toString()) || [];
    
    const index = userNotifications.findIndex(n => n.id === id);
    if (index > -1) {
      userNotifications.splice(index, 1);
    }
    
    res.json({ message: 'Notification deleted' });
  } catch (error) {
    console.error('Delete notification error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Helper function to create notification
const createNotification = (userId, type, title, message, data = {}) => {
  const userNotifications = notifications.get(userId.toString()) || [];
  
  const notification = {
    id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
    type,
    title,
    message,
    data,
    read: false,
    createdAt: new Date()
  };
  
  userNotifications.unshift(notification);
  
  // Keep only last 100 notifications per user
  if (userNotifications.length > 100) {
    userNotifications.splice(100);
  }
  
  notifications.set(userId.toString(), userNotifications);
  
  // In a real app, you'd also emit via WebSocket here
  const io = require('../server').io;
  if (io) {
    io.to(`user_${userId}`).emit('notification', notification);
  }
  
  return notification;
};

// Helper function to send notification to multiple users
const sendBulkNotification = (userIds, type, title, message, data = {}) => {
  return userIds.map(userId => createNotification(userId, type, title, message, data));
};

module.exports = {
  router,
  createNotification,
  sendBulkNotification
};

