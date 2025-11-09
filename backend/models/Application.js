const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true
  },
  internshipId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Internship',
    required: true
  },
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true
  },
  // Contact info snapshot at time of application
  contactEmail: {
    type: String,
    trim: true,
    lowercase: true
  },
  contactPhone: {
    type: String,
    trim: true
  },
  status: {
    type: String,
    enum: [
      'Draft',
      'Submitted',
      'Under Review',
      'Shortlisted',
      'Interview Scheduled',
      'Interview Completed',
      'Offer Extended',
      'Offer Accepted',
      'Offer Declined',
      'Hired',
      'Rejected',
      'Withdrawn'
    ],
    default: 'Draft'
  },
  coverLetter: {
    type: String,
    maxlength: 2000
  },
  attachedDocuments: [{
    type: {
      type: String,
      enum: ['CV', 'Transcript', 'Certificate', 'Portfolio', 'Recommendation Letter', 'Other'],
      required: true
    },
    fileName: { type: String, required: true },
    fileUrl: { type: String, required: true },
    uploadDate: { type: Date, default: Date.now },
    isAutoAttached: { type: Boolean, default: false } // For recommendation letters auto-attached from student profile
  }],
  responses: [{
    question: { type: String, required: true },
    answer: { type: String, required: true }
  }],
  schoolEndorsement: {
    endorsed: { type: Boolean, default: false },
    endorsedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    endorsementDate: { type: Date },
    endorsementNotes: { type: String },
    rejectionReason: { type: String }
  },
  companyFeedback: {
    rating: { type: Number, min: 1, max: 5 },
    comments: { type: String },
    strengths: [{ type: String }],
    areasForImprovement: [{ type: String }],
    wouldRecommend: { type: Boolean }
  },
  timeline: [{
    status: { type: String, required: true },
    date: { type: Date, default: Date.now },
    notes: { type: String },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }],
  interviews: [{
    type: {
      type: String,
      enum: ['Phone', 'Video', 'In-person', 'Technical', 'Panel'],
      required: true
    },
    scheduledDate: { type: Date, required: true },
    duration: { type: Number }, // in minutes
    location: { type: String },
    meetingLink: { type: String },
    interviewer: { type: String },
    status: {
      type: String,
      enum: ['Scheduled', 'Completed', 'Cancelled', 'Rescheduled'],
      default: 'Scheduled'
    },
    feedback: {
      rating: { type: Number, min: 1, max: 5 },
      notes: { type: String },
      recommendation: {
        type: String,
        enum: ['Strongly Recommend', 'Recommend', 'Maybe', 'Do Not Recommend']
      }
    }
  }],
  matchingScore: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  matchingReasons: [{ type: String }],
  submittedAt: { type: Date },
  lastUpdated: { type: Date, default: Date.now },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Compound indexes for performance
applicationSchema.index({ studentId: 1, internshipId: 1 }, { unique: true });
applicationSchema.index({ studentId: 1 });
applicationSchema.index({ internshipId: 1 });
applicationSchema.index({ companyId: 1 });
applicationSchema.index({ status: 1 });
applicationSchema.index({ submittedAt: 1 });
applicationSchema.index({ matchingScore: -1 });

// Update lastUpdated on save
applicationSchema.pre('save', function(next) {
  this.lastUpdated = Date.now();
  
  // Add to timeline if status changed
  if (this.isModified('status')) {
    this.timeline.push({
      status: this.status,
      date: new Date(),
      notes: `Status changed to ${this.status}`
    });
  }
  
  next();
});

// Method to check if application can be withdrawn
applicationSchema.methods.canBeWithdrawn = function() {
  const withdrawableStatuses = ['Submitted', 'Under Review', 'Shortlisted'];
  return withdrawableStatuses.includes(this.status);
};

// Method to check if application can be edited
applicationSchema.methods.canBeEdited = function() {
  return this.status === 'Draft';
};

// Method to calculate days since submission
applicationSchema.virtual('daysSinceSubmission').get(function() {
  if (!this.submittedAt) return null;
  const now = new Date();
  const diffTime = Math.abs(now - this.submittedAt);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Ensure virtual fields are serialized
applicationSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Application', applicationSchema);

