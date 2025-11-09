const mongoose = require('mongoose');

const verificationQueueSchema = new mongoose.Schema({
  entityType: {
    type: String,
    enum: ['Student', 'Company', 'School', 'InternshipPosting'],
    required: true
  },
  entityId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  submittedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  status: {
    type: String,
    enum: ['Pending', 'Approved', 'Rejected'],
    default: 'Pending'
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
  reviewNotes: {
    type: String,
    trim: true
  },
  rejectionReason: {
    type: String,
    trim: true
  },
  submissionDate: {
    type: Date,
    default: Date.now
  },
  reviewDate: {
    type: Date
  },
  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  automatedChecks: {
    fraudDetected: {
      type: Boolean,
      default: false
    },
    policyViolations: [{
      type: String
    }],
    missingInfo: [{
      type: String
    }],
    riskScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    }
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
    },
    uploadDate: {
      type: Date,
      default: Date.now
    }
  }],
  history: [{
    action: {
      type: String,
      required: true
    },
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    notes: {
      type: String
    }
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Indexes for performance
verificationQueueSchema.index({ entityType: 1 });
verificationQueueSchema.index({ status: 1 });
verificationQueueSchema.index({ assignedTo: 1 });
verificationQueueSchema.index({ submissionDate: 1 });
verificationQueueSchema.index({ priority: 1, submissionDate: 1 });
verificationQueueSchema.index({ 'automatedChecks.fraudDetected': 1 });
verificationQueueSchema.index({ 'automatedChecks.riskScore': -1 });

// Update updatedAt on save
verificationQueueSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  
  // Add to history if status changed
  if (this.isModified('status')) {
    this.history.push({
      action: `Status changed to ${this.status}`,
      performedBy: this.reviewedBy || this.submittedBy,
      timestamp: new Date(),
      notes: this.reviewNotes
    });
  }
  
  next();
});

// Calculate days pending
verificationQueueSchema.virtual('daysPending').get(function() {
  const now = new Date();
  const diffTime = Math.abs(now - this.submissionDate);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Check if item is overdue (more than 3 days for normal, 1 day for high priority)
verificationQueueSchema.virtual('isOverdue').get(function() {
  if (this.status !== 'Pending') return false;
  
  const maxDays = this.priority === 'High' || this.priority === 'Urgent' ? 1 : 3;
  return this.daysPending > maxDays;
});

// Method to assign to admin
verificationQueueSchema.methods.assignTo = function(adminId, notes) {
  this.assignedTo = adminId;
  this.history.push({
    action: 'Assigned for review',
    performedBy: adminId,
    timestamp: new Date(),
    notes
  });
  return this.save();
};

// Method to approve
verificationQueueSchema.methods.approve = function(adminId, notes) {
  this.status = 'Approved';
  this.reviewedBy = adminId;
  this.reviewDate = new Date();
  this.reviewNotes = notes;
  return this.save();
};

// Method to reject
verificationQueueSchema.methods.reject = function(adminId, reason, notes) {
  this.status = 'Rejected';
  this.reviewedBy = adminId;
  this.reviewDate = new Date();
  this.rejectionReason = reason;
  this.reviewNotes = notes;
  return this.save();
};

// Ensure virtual fields are serialized
verificationQueueSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('VerificationQueue', verificationQueueSchema);

