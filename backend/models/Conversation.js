const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema({
  participants: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    role: {
      type: String,
      enum: ['Student', 'Company', 'School', 'Admin'],
      required: true
    },
    joinedAt: {
      type: Date,
      default: Date.now
    },
    lastReadAt: {
      type: Date,
      default: Date.now
    },
    isActive: {
      type: Boolean,
      default: true
    }
  }],
  title: {
    type: String,
    trim: true,
    maxlength: 200
  },
  type: {
    type: String,
    enum: ['direct', 'group', 'internship', 'application', 'support'],
    default: 'direct'
  },
  status: {
    type: String,
    enum: ['active', 'archived', 'closed', 'blocked'],
    default: 'active'
  },
  lastMessage: {
    messageId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Message'
    },
    content: {
      type: String,
      maxlength: 200
    },
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    timestamp: {
      type: Date
    },
    messageType: {
      type: String,
      enum: ['text', 'file', 'image', 'system'],
      default: 'text'
    }
  },
  metadata: {
    internshipId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Internship',
      default: null
    },
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application',
      default: null
    },
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      default: null
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    priority: {
      type: String,
      enum: ['low', 'normal', 'high', 'urgent'],
      default: 'normal'
    },
    tags: [String],
    category: {
      type: String,
      enum: ['general', 'application', 'interview', 'offer', 'support', 'feedback'],
      default: 'general'
    }
  },
  messageCount: {
    type: Number,
    default: 0
  },
  unreadCount: {
    type: Map,
    of: Number,
    default: new Map()
  },
  isDeleted: {
    type: Boolean,
    default: false
  },
  deletedAt: {
    type: Date,
    default: null
  },
  archivedBy: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    archivedAt: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for performance
conversationSchema.index({ 'participants.userId': 1, status: 1 });
conversationSchema.index({ 'metadata.internshipId': 1 });
conversationSchema.index({ 'metadata.applicationId': 1 });
conversationSchema.index({ 'metadata.companyId': 1 });
conversationSchema.index({ 'metadata.studentId': 1 });
conversationSchema.index({ type: 1, status: 1 });
conversationSchema.index({ updatedAt: -1 });

// Virtual for participant count
conversationSchema.virtual('participantCount').get(function() {
  return this.participants.filter(p => p.isActive).length;
});

// Virtual for formatted last message time
conversationSchema.virtual('lastMessageTime').get(function() {
  if (!this.lastMessage?.timestamp) return null;
  
  const now = new Date();
  const diffInMinutes = Math.floor((now - this.lastMessage.timestamp) / (1000 * 60));
  
  if (diffInMinutes < 1) return 'Just now';
  if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
  
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours}h ago`;
  
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) return `${diffInDays}d ago`;
  
  return this.lastMessage.timestamp.toLocaleDateString();
});

// Method to add participant
conversationSchema.methods.addParticipant = function(userId, role) {
  const existingParticipant = this.participants.find(p => p.userId.toString() === userId.toString());
  
  if (existingParticipant) {
    existingParticipant.isActive = true;
    existingParticipant.joinedAt = new Date();
  } else {
    this.participants.push({
      userId,
      role,
      joinedAt: new Date(),
      lastReadAt: new Date(),
      isActive: true
    });
  }
  
  return this.save();
};

// Method to remove participant
conversationSchema.methods.removeParticipant = function(userId) {
  const participant = this.participants.find(p => p.userId.toString() === userId.toString());
  
  if (participant) {
    participant.isActive = false;
  }
  
  return this.save();
};

// Method to update last message
conversationSchema.methods.updateLastMessage = function(message) {
  this.lastMessage = {
    messageId: message._id,
    content: message.content.substring(0, 200),
    senderId: message.senderId,
    timestamp: message.createdAt,
    messageType: message.messageType
  };
  
  this.messageCount += 1;
  
  // Update unread count for all participants except sender
  this.participants.forEach(participant => {
    if (participant.userId.toString() !== message.senderId.toString() && participant.isActive) {
      const currentCount = this.unreadCount.get(participant.userId.toString()) || 0;
      this.unreadCount.set(participant.userId.toString(), currentCount + 1);
    }
  });
  
  return this.save();
};

// Method to mark as read for user
conversationSchema.methods.markAsReadForUser = function(userId) {
  const participant = this.participants.find(p => p.userId.toString() === userId.toString());
  
  if (participant) {
    participant.lastReadAt = new Date();
    this.unreadCount.set(userId.toString(), 0);
  }
  
  return this.save();
};

// Method to get unread count for user
conversationSchema.methods.getUnreadCountForUser = function(userId) {
  return this.unreadCount.get(userId.toString()) || 0;
};

// Method to archive conversation for user
conversationSchema.methods.archiveForUser = function(userId) {
  const existingArchive = this.archivedBy.find(a => a.userId.toString() === userId.toString());
  
  if (!existingArchive) {
    this.archivedBy.push({
      userId,
      archivedAt: new Date()
    });
  }
  
  return this.save();
};

// Method to unarchive conversation for user
conversationSchema.methods.unarchiveForUser = function(userId) {
  this.archivedBy = this.archivedBy.filter(a => a.userId.toString() !== userId.toString());
  return this.save();
};

// Method to check if conversation is archived for user
conversationSchema.methods.isArchivedForUser = function(userId) {
  return this.archivedBy.some(a => a.userId.toString() === userId.toString());
};

// Static method to find or create conversation
conversationSchema.statics.findOrCreateConversation = async function(participants, type = 'direct', metadata = {}) {
  // For direct conversations, check if conversation already exists
  if (type === 'direct' && participants.length === 2) {
    const existingConversation = await this.findOne({
      type: 'direct',
      'participants.userId': { $all: participants.map(p => p.userId) },
      'participants.2': { $exists: false }, // Ensure only 2 participants
      isDeleted: false
    });
    
    if (existingConversation) {
      return existingConversation;
    }
  }
  
  // Create new conversation
  const conversation = new this({
    participants: participants.map(p => ({
      userId: p.userId,
      role: p.role,
      joinedAt: new Date(),
      lastReadAt: new Date(),
      isActive: true
    })),
    type,
    metadata,
    status: 'active'
  });
  
  return conversation.save();
};

// Static method to get user conversations
conversationSchema.statics.getUserConversations = function(userId, options = {}) {
  const {
    page = 1,
    limit = 20,
    type = null,
    status = 'active',
    includeArchived = false
  } = options;
  
  const skip = (page - 1) * limit;
  
  const query = {
    'participants.userId': userId,
    'participants.isActive': true,
    isDeleted: false
  };
  
  if (type) {
    query.type = type;
  }
  
  if (status) {
    query.status = status;
  }
  
  if (!includeArchived) {
    query.archivedBy = { $not: { $elemMatch: { userId } } };
  }
  
  return this.find(query)
    .populate('participants.userId', 'firstName lastName email role')
    .populate('lastMessage.senderId', 'firstName lastName email role')
    .populate('metadata.internshipId', 'title companyId')
    .populate('metadata.applicationId', 'status internshipId')
    .sort({ updatedAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean();
};

// Pre-save middleware
conversationSchema.pre('save', function(next) {
  // Auto-generate title for certain conversation types
  if (!this.title) {
    if (this.type === 'internship' && this.metadata.internshipId) {
      this.title = 'Internship Discussion';
    } else if (this.type === 'application' && this.metadata.applicationId) {
      this.title = 'Application Discussion';
    } else if (this.type === 'direct') {
      this.title = 'Direct Message';
    }
  }
  
  next();
});

module.exports = mongoose.model('Conversation', conversationSchema);

