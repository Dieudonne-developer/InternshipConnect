const express = require('express');
const router = express.Router();
const Message = require('../models/Message');
const Conversation = require('../models/Conversation');
const User = require('../models/User');
const Company = require('../models/Company');
const Internship = require('../models/Internship');
const Application = require('../models/Application');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { sendEmail } = require('../utils/mailer');

// @route   GET /api/messages/admin-user
// @desc    Retrieve an available Admin user to route support messages
// @access  Private (any authenticated user)
router.get('/admin-user', authenticateToken, async (req, res) => {
  try {
    const adminUser = await User.findOne({ role: 'Admin' }).select('_id email firstName lastName role');
    if (!adminUser) {
      return res.status(404).json({ message: 'No system admin available' });
    }
    res.json({
      message: 'Admin user retrieved',
      admin: {
        id: adminUser._id,
        email: adminUser.email,
        firstName: adminUser.firstName,
        lastName: adminUser.lastName,
        role: adminUser.role
      }
    });
  } catch (error) {
    console.error('Get admin user error:', error);
    res.status(500).json({ message: 'Server error while retrieving admin user' });
  }
});

// @route   GET /api/messages/conversations
// @desc    Get user's conversations
// @access  Private
router.get('/conversations', authenticateToken, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      type = null,
      status = 'active',
      includeArchived = false,
      search = ''
    } = req.query;

    const userId = req.user._id;
    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      type,
      status,
      includeArchived: includeArchived === 'true'
    };

    let conversations = await Conversation.getUserConversations(userId, options);

    // Apply search filter if provided
    if (search && search.trim()) {
      const searchTerm = search.trim().toLowerCase();
      conversations = conversations.filter(conv => {
        // Search in conversation title
        if (conv.title && conv.title.toLowerCase().includes(searchTerm)) {
          return true;
        }
        
        // Search in participant names
        const participantMatch = conv.participants.some(p => {
          if (p.userId && p.userId._id.toString() !== userId.toString()) {
            const fullName = `${p.userId.firstName} ${p.userId.lastName}`.toLowerCase();
            return fullName.includes(searchTerm);
          }
          return false;
        });
        
        if (participantMatch) return true;
        
        // Search in last message content
        if (conv.lastMessage && conv.lastMessage.content && 
            conv.lastMessage.content.toLowerCase().includes(searchTerm)) {
          return true;
        }
        
        return false;
      });
    }

    // Format conversations for frontend
    const formattedConversations = conversations.map(conv => {
      const otherParticipants = conv.participants.filter(p => 
        p.userId && p.userId._id.toString() !== userId.toString() && p.isActive
      );
      
      return {
        id: conv._id,
        title: conv.title,
        type: conv.type,
        status: conv.status,
        participants: otherParticipants.map(p => ({
          id: p.userId._id,
          firstName: p.userId.firstName,
          lastName: p.userId.lastName,
          email: p.userId.email,
          role: p.userId.role,
          isOnline: false // This would be updated via WebSocket in real implementation
        })),
        lastMessage: conv.lastMessage ? {
          id: conv.lastMessage.messageId,
          content: conv.lastMessage.content,
          senderId: conv.lastMessage.senderId,
          timestamp: conv.lastMessage.timestamp,
          messageType: conv.lastMessage.messageType,
          timeAgo: conv.lastMessageTime
        } : null,
        unreadCount: conv.getUnreadCountForUser ? conv.getUnreadCountForUser(userId) : 0,
        messageCount: conv.messageCount,
        isArchived: conv.isArchivedForUser ? conv.isArchivedForUser(userId) : false,
        metadata: conv.metadata,
        createdAt: conv.createdAt,
        updatedAt: conv.updatedAt
      };
    });

    // Get total unread count across all conversations
    const totalUnreadCount = await Message.getUnreadCount(userId);

    res.json({
      message: 'Conversations retrieved successfully',
      conversations: formattedConversations,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(conversations.length / parseInt(limit)),
        totalConversations: conversations.length,
        hasNextPage: parseInt(page) * parseInt(limit) < conversations.length,
        hasPrevPage: parseInt(page) > 1
      },
      totalUnreadCount
    });

  } catch (error) {
    console.error('Get conversations error:', error);
    res.status(500).json({
      message: 'Server error while retrieving conversations',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   GET /api/messages/conversations/:conversationId
// @desc    Get messages in a conversation
// @access  Private
router.get('/conversations/:conversationId', authenticateToken, async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { page = 1, limit = 50 } = req.query;
    const userId = req.user._id;

    // Verify user is participant in conversation
    const conversation = await Conversation.findById(conversationId);
    
    if (!conversation) {
      return res.status(404).json({
        message: 'Conversation not found'
      });
    }

    const isParticipant = conversation.participants.some(p => 
      p.userId.toString() === userId.toString() && p.isActive
    );

    if (!isParticipant) {
      return res.status(403).json({
        message: 'Access denied. You are not a participant in this conversation.'
      });
    }

    // Get messages with pagination
    const messages = await Message.getConversationMessages(
      conversationId, 
      parseInt(page), 
      parseInt(limit)
    );

    // Mark messages as read for current user
    await Message.markConversationAsRead(conversationId, userId);
    await conversation.markAsReadForUser(userId);

    // Format messages for frontend
    const formattedMessages = messages.reverse().map(msg => {
      const senderUserId = (msg.senderId && (msg.senderId._id || msg.senderId)) || (msg.sender && (msg.sender._id || msg.sender));
      const isOwn = senderUserId && senderUserId.toString() === userId.toString();
      return ({
      id: msg._id,
      conversationId: msg.conversationId,
      senderId: msg.senderId || msg.sender,
      receiverId: msg.receiverId || msg.recipient,
      sender: msg.senderId ? {
        id: msg.senderId._id,
        firstName: msg.senderId.firstName,
        lastName: msg.senderId.lastName,
        email: msg.senderId.email,
        role: msg.senderId.role
      } : (msg.sender ? {
        id: msg.sender._id,
        firstName: msg.sender.firstName,
        lastName: msg.sender.lastName,
        email: msg.sender.email,
        role: msg.sender.role
      } : null),
      subject: msg.subject,
      content: msg.content,
      messageType: msg.messageType,
      attachments: msg.attachments || [],
      status: msg.status,
      readAt: msg.readAt,
      deliveredAt: msg.deliveredAt,
      replyTo: msg.replyTo,
      metadata: msg.metadata,
      createdAt: msg.createdAt,
      updatedAt: msg.updatedAt,
      timeAgo: msg.timeAgo,
      isOwn
    });
    });

    // Get conversation details
    const conversationDetails = {
      id: conversation._id,
      title: conversation.title,
      type: conversation.type,
      status: conversation.status,
      participants: conversation.participants
        .filter(p => p.isActive)
        .map(p => ({
          id: p.userId,
          role: p.role,
          joinedAt: p.joinedAt,
          lastReadAt: p.lastReadAt
        })),
      metadata: conversation.metadata,
      messageCount: conversation.messageCount
    };

    res.json({
      message: 'Messages retrieved successfully',
      conversation: conversationDetails,
      messages: formattedMessages,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(conversation.messageCount / parseInt(limit)),
        totalMessages: conversation.messageCount,
        hasNextPage: parseInt(page) * parseInt(limit) < conversation.messageCount,
        hasPrevPage: parseInt(page) > 1
      }
    });

  } catch (error) {
    console.error('Get conversation messages error:', error);
    res.status(500).json({
      message: 'Server error while retrieving messages',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   POST /api/messages/send
// @desc    Send a message
// @access  Private
router.post('/send', authenticateToken, async (req, res) => {
  try {
    const {
      receiverId: rawReceiverId,
      receiverEmail,
      conversationId,
      subject,
      content,
      messageType = 'text',
      attachments = [],
      replyTo = null,
      metadata = {}
    } = req.body;

    const senderId = req.user._id;

    // Validation
    if (!content || content.trim().length === 0) {
      return res.status(400).json({
        message: 'Message content is required'
      });
    }

    if (content.length > 5000) {
      return res.status(400).json({
        message: 'Message content cannot exceed 5000 characters'
      });
    }

    // Normalize receiver: resolve email to userId if provided
    let receiverId = rawReceiverId;
    if (!receiverId && receiverEmail) {
      const byEmail = await User.findOne({ email: receiverEmail.toLowerCase().trim() });
      if (!byEmail) {
        return res.status(404).json({ message: 'Receiver not found' });
      }
      receiverId = byEmail._id.toString();
    }

    let conversation;
    let targetReceiverId = receiverId;

    // Handle conversation logic
    if (conversationId) {
      // Use existing conversation
      conversation = await Conversation.findById(conversationId);
      
      if (!conversation) {
        return res.status(404).json({
          message: 'Conversation not found'
        });
      }

      // Verify sender is participant
      const isParticipant = conversation.participants.some(p => 
        p.userId.toString() === senderId.toString() && p.isActive
      );

      if (!isParticipant) {
        return res.status(403).json({
          message: 'Access denied. You are not a participant in this conversation.'
        });
      }

      // If receiverId not provided, get other participants
      if (!targetReceiverId) {
        const otherParticipants = conversation.participants.filter(p => 
          p.userId.toString() !== senderId.toString() && p.isActive
        );
        
        if (otherParticipants.length === 1) {
          targetReceiverId = otherParticipants[0].userId;
        } else {
          return res.status(400).json({
            message: 'Receiver ID is required for group conversations'
          });
        }
      }

    } else if (receiverId) {
      // Create or find direct conversation
      let receiver = await User.findById(receiverId);
      
      if (!receiver) {
        return res.status(404).json({
          message: 'Receiver not found'
        });
      }

      // Find or create conversation
      conversation = await Conversation.findOrCreateConversation([
        { userId: senderId, role: req.user.role },
        { userId: receiver._id, role: receiver.role }
      ], 'direct', metadata);
      
      targetReceiverId = receiver._id;

    } else {
      return res.status(400).json({
        message: 'Either conversationId or receiverId is required'
      });
    }

    // Validate receiver exists and is active participant
    const receiverParticipant = conversation.participants.find(p => 
      p.userId.toString() === targetReceiverId.toString() && p.isActive
    );

    if (!receiverParticipant) {
      return res.status(400).json({
        message: 'Receiver is not an active participant in this conversation'
      });
    }

    // Create message
    const messageData = {
      conversationId: conversation._id,
      senderId,
      receiverId: targetReceiverId,
      content: content.trim(),
      messageType,
      attachments,
      replyTo,
      metadata: {
        ...metadata,
        priority: metadata.priority || 'normal'
      },
      status: 'sent'
    };

    // Add subject if provided
    if (subject && subject.trim()) {
      messageData.subject = subject.trim();
    }

    // Handle legacy fields for backward compatibility
    messageData.sender = senderId;
    messageData.recipient = targetReceiverId;

    const message = new Message(messageData);
    await message.save();

    // Update conversation with last message
    await conversation.updateLastMessage(message);

    // Populate message for response
    const populatedMessage = await Message.findById(message._id)
      .populate('senderId', 'firstName lastName email role')
      .populate('receiverId', 'firstName lastName email role')
      .populate('replyTo', 'content senderId createdAt')
      .lean();

    // Format response
    const formattedMessage = {
      id: populatedMessage._id,
      conversationId: populatedMessage.conversationId,
      sender: {
        id: populatedMessage.senderId._id,
        firstName: populatedMessage.senderId.firstName,
        lastName: populatedMessage.senderId.lastName,
        email: populatedMessage.senderId.email,
        role: populatedMessage.senderId.role
      },
      receiver: {
        id: populatedMessage.receiverId._id,
        firstName: populatedMessage.receiverId.firstName,
        lastName: populatedMessage.receiverId.lastName,
        email: populatedMessage.receiverId.email,
        role: populatedMessage.receiverId.role
      },
      subject: populatedMessage.subject,
      content: populatedMessage.content,
      messageType: populatedMessage.messageType,
      attachments: populatedMessage.attachments,
      status: populatedMessage.status,
      replyTo: populatedMessage.replyTo,
      metadata: populatedMessage.metadata,
      createdAt: populatedMessage.createdAt,
      timeAgo: populatedMessage.timeAgo,
      isOwn: populatedMessage.senderId && populatedMessage.senderId._id && populatedMessage.senderId._id.toString() === senderId.toString()
    };

    res.status(201).json({
      message: 'Message sent successfully',
      messageData: formattedMessage,
      conversationId: conversation._id
    });

    // TODO: Emit real-time event via WebSocket
    // socketIO.to(conversation._id).emit('newMessage', formattedMessage);

  } catch (error) {
    console.error('Send message error:', error);
    
    if (error.name === 'ValidationError') {
      const validationErrors = Object.keys(error.errors).map(key => ({
        field: key,
        message: error.errors[key].message
      }));
      
      return res.status(400).json({
        message: 'Validation failed',
        details: validationErrors
      });
    }
    
    res.status(500).json({
      message: 'Server error while sending message',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Legacy routes for backward compatibility

// @route   POST /api/messages
// @desc    Send a new message (Legacy)
// @access  Private (Authenticated User)
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { recipientId, subject, content } = req.body;

    if (!recipientId || !subject || !content) {
      return res.status(400).json({ message: 'Recipient, subject, and content are required.' });
    }

    const recipient = await User.findById(recipientId);
    if (!recipient) {
      return res.status(404).json({ message: 'Recipient not found.' });
    }

    // Use new messaging system
    const messageData = {
      receiverId: recipientId,
      subject,
      content
    };

    // Forward to new send endpoint
    req.body = messageData;
    return router.handle(req, res, () => {});

  } catch (error) {
    console.error('Error sending message:', error);
    res.status(500).json({ message: 'Server error while sending message.' });
  }
});

// @route   GET /api/messages/admin
// @desc    Get all messages for admin (inbox)
// @access  Private (Admin)
router.get('/admin', authenticateToken, requireRole('Admin'), async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status } = req.query;

    const query = {};
    if (search) {
      query.$or = [
        { subject: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } },
      ];
    }
    if (status) {
      query.status = status;
    }

    const messages = await Message.find(query)
      .populate('sender', 'firstName lastName email role')
      .populate('recipient', 'firstName lastName email role')
      .populate('senderId', 'firstName lastName email role')
      .populate('receiverId', 'firstName lastName email role')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const total = await Message.countDocuments(query);

    res.json({
      messages,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total,
    });
  } catch (error) {
    console.error('Error fetching admin messages:', error);
    res.status(500).json({ message: 'Server error while fetching messages.' });
  }
});

// @route   PUT /api/messages/:id/status
// @desc    Update message status (e.g., Read, Unread, Archived)
// @access  Private (Admin)
router.put('/:id/status', authenticateToken, requireRole('Admin'), async (req, res) => {
  try {
    const { status } = req.body;
    const { id } = req.params;

    if (!status) {
      return res.status(400).json({ message: 'Status is required.' });
    }

    const message = await Message.findByIdAndUpdate(id, { status }, { new: true });

    if (!message) {
      return res.status(404).json({ message: 'Message not found.' });
    }

    res.json({ message: 'Message status updated successfully.', message });
  } catch (error) {
    console.error('Error updating message status:', error);
    res.status(500).json({ message: 'Server error while updating message status.' });
  }
});

// @route   DELETE /api/messages/:id
// @desc    Delete a message
// @access  Private (Admin)
router.delete('/:id', authenticateToken, requireRole('Admin'), async (req, res) => {
  try {
    const { id } = req.params;

    const message = await Message.findByIdAndDelete(id);

    if (!message) {
      return res.status(404).json({ message: 'Message not found.' });
    }

    res.json({ message: 'Message deleted successfully.' });
  } catch (error) {
    console.error('Error deleting message:', error);
    res.status(500).json({ message: 'Server error while deleting message.' });
  }
});

// @route   PUT /api/messages/:messageId/read
// @desc    Mark message as read
// @access  Private
router.put('/:messageId/read', authenticateToken, async (req, res) => {
  try {
    const { messageId } = req.params;
    const userId = req.user._id;

    const message = await Message.findById(messageId);
    
    if (!message) {
      return res.status(404).json({
        message: 'Message not found'
      });
    }

    // Check if user is the receiver
    const isReceiver = (message.receiverId && message.receiverId.toString() === userId.toString()) ||
                      (message.recipient && message.recipient.toString() === userId.toString());

    if (!isReceiver) {
      return res.status(403).json({
        message: 'Access denied. You can only mark messages sent to you as read.'
      });
    }

    await message.markAsRead();

    res.json({
      message: 'Message marked as read',
      messageId: message._id,
      readAt: message.readAt
    });

  } catch (error) {
    console.error('Mark message as read error:', error);
    res.status(500).json({
      message: 'Server error while marking message as read',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   GET /api/messages/unread-count
// @desc    Get unread message count for user
// @access  Private
router.get('/unread-count', authenticateToken, async (req, res) => {
  try {
    const userId = req.user._id;
    const unreadCount = await Message.getUnreadCount(userId);

    res.json({
      message: 'Unread count retrieved successfully',
      unreadCount
    });

  } catch (error) {
    console.error('Get unread count error:', error);
    res.status(500).json({
      message: 'Server error while retrieving unread count',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   POST /api/messages/support/start
// @desc    Start or retrieve a support conversation with an Admin
// @access  Private (any authenticated user)
router.post('/support/start', authenticateToken, async (req, res) => {
  try {
    const senderId = req.user._id;

    // Find an admin user to route support requests to
    const adminUser = await User.findOne({ role: 'Admin' });
    if (!adminUser) {
      return res.status(404).json({ message: 'No system admin available' });
    }

    // Create or find a direct conversation between current user and admin
    const conversation = await Conversation.findOrCreateConversation([
      { userId: senderId, role: req.user.role },
      { userId: adminUser._id, role: adminUser.role }
    ], 'direct', { category: 'support' });

    // Optionally send a system message when conversation is created the first time
    if (conversation.messageCount === 0) {
      const welcomeMessage = new Message({
        conversationId: conversation._id,
        senderId: adminUser._id,
        receiverId: senderId,
        content: 'Hello! How can I help you today?',
        messageType: 'text',
        status: 'sent',
      });
      await welcomeMessage.save();
      await conversation.updateLastMessage(welcomeMessage);
    }

    res.json({
      message: 'Support conversation ready',
      conversationId: conversation._id
    });
  } catch (error) {
    console.error('Start support conversation error:', error);
    res.status(500).json({ message: 'Server error while starting support conversation' });
  }
});

module.exports = router;


