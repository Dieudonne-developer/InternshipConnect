const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  conversationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Conversation',
    required: true,
    index: true
  },
  senderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  receiverId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  subject: {
    type: String,
    trim: true,
    maxlength: 200
  },
  content: {
    type: String,
    required: true,
    trim: true,
    maxlength: 5000
  },
  messageType: {
    type: String,
    enum: ['text', 'file', 'image', 'system'],
    default: 'text'
  },
  attachments: [{
    fileName: {
      type: String,
      required: true
    },
    fileUrl: {
      type: String,
      required: true
    },
    fileSize: {
      type: Number,
      required: true
    },
    mimeType: {
      type: String,
      required: true
    }
  }],
  status: {
    type: String,
    enum: ['sent', 'delivered', 'read', 'Read', 'Unread', 'Archived'],
    default: 'sent'
  },
  readAt: {
    type: Date,
    default: null
  },
  deliveredAt: {
    type: Date,
    default: null
  },
  editedAt: {
    type: Date,
    default: null
  },
  isDeleted: {
    type: Boolean,
    default: false
  },
  deletedAt: {
    type: Date,
    default: null
  },
  replyTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message',
    default: null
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
    priority: {
      type: String,
      enum: ['low', 'normal', 'high', 'urgent'],
      default: 'normal'
    },
    tags: [String]
  },
  // Legacy fields for backward compatibility
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for performance
messageSchema.index({ conversationId: 1, createdAt: -1 });
messageSchema.index({ senderId: 1, createdAt: -1 });
messageSchema.index({ receiverId: 1, status: 1 });
messageSchema.index({ sender: 1, createdAt: -1 }); // Legacy support
messageSchema.index({ recipient: 1, status: 1 }); // Legacy support
messageSchema.index({ 'metadata.internshipId': 1 });
messageSchema.index({ 'metadata.applicationId': 1 });

// Virtual for formatted timestamp
messageSchema.virtual('formattedTimestamp').get(function() {
  return this.createdAt.toLocaleString();
});

// Virtual for time ago
messageSchema.virtual('timeAgo').get(function() {
  const now = new Date();
  const diffInMinutes = Math.floor((now - this.createdAt) / (1000 * 60));
  
  if (diffInMinutes < 1) return 'Just now';
  if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
  
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours}h ago`;
  
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) return `${diffInDays}d ago`;
  
  return this.createdAt.toLocaleDateString();
});

// Pre-save middleware for backward compatibility
messageSchema.pre('save', function(next) {
  // Sync legacy fields with new fields
  if (this.senderId && !this.sender) {
    this.sender = this.senderId;
  }
  if (this.receiverId && !this.recipient) {
    this.recipient = this.receiverId;
  }
  if (this.sender && !this.senderId) {
    this.senderId = this.sender;
  }
  if (this.recipient && !this.receiverId) {
    this.receiverId = this.recipient;
  }

  // Auto-set deliveredAt if status is delivered and not set
  if (this.status === 'delivered' && !this.deliveredAt) {
    this.deliveredAt = new Date();
  }
  
  // Auto-set readAt if status is read and not set
  if ((this.status === 'read' || this.status === 'Read') && !this.readAt) {
    this.readAt = new Date();
  }
  
  next();
});

// Method to mark message as read
messageSchema.methods.markAsRead = function() {
  if (this.status !== 'read' && this.status !== 'Read') {
    this.status = 'read';
    this.readAt = new Date();
    return this.save();
  }
  return Promise.resolve(this);
};

// Method to mark message as delivered
messageSchema.methods.markAsDelivered = function() {
  if (this.status === 'sent') {
    this.status = 'delivered';
    this.deliveredAt = new Date();
    return this.save();
  }
  return Promise.resolve(this);
};

// Method to soft delete message
messageSchema.methods.softDelete = function() {
  this.isDeleted = true;
  this.deletedAt = new Date();
  return this.save();
};

// Static method to get conversation messages with pagination
messageSchema.statics.getConversationMessages = function(conversationId, page = 1, limit = 50) {
  const skip = (page - 1) * limit;
  
  return this.find({ 
    conversationId, 
    isDeleted: false 
  })
  .populate('senderId', 'firstName lastName email role')
  .populate('receiverId', 'firstName lastName email role')
  .populate('sender', 'firstName lastName email role') // Legacy support
  .populate('recipient', 'firstName lastName email role') // Legacy support
  .populate('replyTo', 'content senderId createdAt')
  .sort({ createdAt: -1 })
  .skip(skip)
  .limit(limit)
  .lean();
};

// Static method to get unread message count
messageSchema.statics.getUnreadCount = function(userId) {
  return this.countDocuments({
    $or: [
      { receiverId: userId, status: { $in: ['sent', 'delivered'] } },
      { recipient: userId, status: 'Unread' } // Legacy support
    ],
    isDeleted: false
  });
};

// Static method to mark conversation messages as read
messageSchema.statics.markConversationAsRead = function(conversationId, userId) {
  return this.updateMany(
    {
      conversationId,
      $or: [
        { receiverId: userId },
        { recipient: userId } // Legacy support
      ],
      status: { $in: ['sent', 'delivered', 'Unread'] },
      isDeleted: false
    },
    {
      $set: {
        status: 'read',
        readAt: new Date()
      }
    }
  );
};

module.exports = mongoose.model('Message', messageSchema);


