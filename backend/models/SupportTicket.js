const mongoose = require('mongoose');

const supportTicketSchema = new mongoose.Schema({
  submittedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  userRole: {
    type: String,
    enum: ['Student', 'Company', 'School', 'Admin'],
    required: true
  },
  ticketNumber: {
    type: String,
    unique: true,
    required: true
  },
  subject: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  description: {
    type: String,
    required: true,
    maxlength: 2000
  },
  category: {
    type: String,
    enum: [
      'Technical Issue',
      'Account Problem',
      'Application Issue',
      'Payment Issue',
      'Feature Request',
      'Bug Report',
      'General Inquiry',
      'Other'
    ],
    required: true
  },
  status: {
    type: String,
    enum: ['Open', 'In Progress', 'Waiting for User', 'Resolved', 'Closed'],
    default: 'Open'
  },
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Urgent'],
    default: 'Medium'
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  assignedDepartment: {
    type: String,
    enum: ['Technical Support', 'User Management', 'Content Moderation', 'General'],
    default: 'General'
  },
  messages: [{
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    senderRole: {
      type: String,
      enum: ['User', 'Support', 'Admin'],
      required: true
    },
    message: {
      type: String,
      required: true,
      maxlength: 2000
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
      fileType: {
        type: String,
        required: true
      }
    }],
    timestamp: {
      type: Date,
      default: Date.now
    },
    isInternal: {
      type: Boolean,
      default: false
    }
  }],
  attachments: [{
    fileName: {
      type: String,
      required: true
    },
    fileUrl: {
      type: String,
      required: true
    },
    fileType: {
      type: String,
      required: true
    },
    uploadDate: {
      type: Date,
      default: Date.now
    }
  }],
  tags: [{
    type: String,
    trim: true
  }],
  resolutionNotes: {
    type: String,
    trim: true,
    maxlength: 1000
  },
  satisfactionRating: {
    type: Number,
    min: 1,
    max: 5
  },
  satisfactionFeedback: {
    type: String,
    trim: true,
    maxlength: 500
  },
  escalated: {
    type: Boolean,
    default: false
  },
  escalatedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  escalationReason: {
    type: String,
    trim: true
  },
  firstResponseTime: {
    type: Date
  },
  resolutionTime: {
    type: Date
  },
  lastActivity: {
    type: Date,
    default: Date.now
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Indexes for performance (avoid duplicating unique field indexes)
supportTicketSchema.index({ submittedBy: 1 });
supportTicketSchema.index({ status: 1 });
supportTicketSchema.index({ assignedTo: 1 });
supportTicketSchema.index({ priority: 1, createdAt: -1 });
supportTicketSchema.index({ category: 1 });
supportTicketSchema.index({ assignedDepartment: 1 });

// Generate ticket number before saving
supportTicketSchema.pre('save', async function(next) {
  if (this.isNew) {
    const count = await this.constructor.countDocuments();
    this.ticketNumber = `IC-${String(count + 1).padStart(6, '0')}`;
  }
  
  this.updatedAt = Date.now();
  this.lastActivity = Date.now();
  next();
});

// Calculate response time metrics
supportTicketSchema.virtual('responseTimeHours').get(function() {
  if (!this.firstResponseTime) return null;
  const diffTime = this.firstResponseTime - this.createdAt;
  return Math.round(diffTime / (1000 * 60 * 60) * 100) / 100; // Hours with 2 decimal places
});

supportTicketSchema.virtual('resolutionTimeHours').get(function() {
  if (!this.resolutionTime) return null;
  const diffTime = this.resolutionTime - this.createdAt;
  return Math.round(diffTime / (1000 * 60 * 60) * 100) / 100; // Hours with 2 decimal places
});

// Check if ticket is overdue
supportTicketSchema.virtual('isOverdue').get(function() {
  if (this.status === 'Resolved' || this.status === 'Closed') return false;
  
  const now = new Date();
  const hoursOpen = (now - this.createdAt) / (1000 * 60 * 60);
  
  // SLA thresholds based on priority
  const slaHours = {
    'Urgent': 2,
    'High': 8,
    'Medium': 24,
    'Low': 72
  };
  
  return hoursOpen > (slaHours[this.priority] || 24);
});

// Method to add message
supportTicketSchema.methods.addMessage = function(senderId, senderRole, message, attachments = [], isInternal = false) {
  this.messages.push({
    sender: senderId,
    senderRole,
    message,
    attachments,
    isInternal,
    timestamp: new Date()
  });
  
  // Set first response time if this is the first support response
  if (!this.firstResponseTime && senderRole !== 'User') {
    this.firstResponseTime = new Date();
  }
  
  return this.save();
};

// Method to assign ticket
supportTicketSchema.methods.assignTo = function(adminId, department) {
  this.assignedTo = adminId;
  if (department) this.assignedDepartment = department;
  this.status = 'In Progress';
  return this.save();
};

// Method to resolve ticket
supportTicketSchema.methods.resolve = function(resolutionNotes) {
  this.status = 'Resolved';
  this.resolutionNotes = resolutionNotes;
  this.resolutionTime = new Date();
  return this.save();
};

// Method to close ticket
supportTicketSchema.methods.close = function() {
  this.status = 'Closed';
  return this.save();
};

// Method to escalate ticket
supportTicketSchema.methods.escalate = function(escalatedTo, reason) {
  this.escalated = true;
  this.escalatedTo = escalatedTo;
  this.escalationReason = reason;
  this.priority = this.priority === 'Low' ? 'Medium' : 
                  this.priority === 'Medium' ? 'High' : 'Urgent';
  return this.save();
};

// Ensure virtual fields are serialized
supportTicketSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('SupportTicket', supportTicketSchema);

