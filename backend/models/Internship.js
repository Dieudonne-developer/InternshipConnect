const mongoose = require('mongoose');

const internshipSchema = new mongoose.Schema({
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  description: {
    type: String,
    required: true,
    maxlength: 5000
  },
  requirements: {
    education: {
      level: {
        type: String,
        enum: ['High School', 'Certificate', 'Diploma', 'Bachelor', 'Master', 'PhD'],
        required: true
      },
      fieldOfStudy: [{ type: String }],
      minimumGPA: { type: Number, min: 0, max: 4.0 }
    },
    skills: [{
      name: { type: String, required: true },
      level: {
        type: String,
        enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'],
        default: 'Beginner'
      },
      required: { type: Boolean, default: false }
    }],
    languages: [{
      name: { type: String, required: true },
      proficiency: {
        type: String,
        enum: ['Basic', 'Conversational', 'Fluent', 'Native'],
        required: true
      }
    }],
    experience: {
      required: { type: Boolean, default: false },
      minimumYears: { type: Number, min: 0, default: 0 }
    },
    other: [{ type: String }]
  },
  location: {
    type: {
      type: String,
      enum: ['On-site', 'Remote', 'Hybrid'],
      required: true
    },
    province: { type: String },
    district: { type: String },
    specificLocation: { type: String },
    remotePolicy: { type: String } // For remote/hybrid positions
  },
  duration: {
    months: {
      type: Number,
      required: true,
      min: 1,
      max: 12
    },
    startDate: {
      type: Date,
      required: true
    },
    endDate: {
      type: Date,
      required: true
    },
    flexible: {
      type: Boolean,
      default: false
    }
  },
  compensation: {
    type: {
      type: String,
      enum: ['Paid', 'Unpaid', 'Stipend', 'Commission'],
      required: true
    },
    amount: { type: Number, min: 0 },
    currency: { type: String, default: 'RWF' },
    frequency: {
      type: String,
      enum: ['Hourly', 'Daily', 'Weekly', 'Monthly', 'One-time'],
      default: 'Monthly'
    },
    benefits: [{ type: String }]
  },
  applicationProcess: {
    deadline: {
      type: Date,
      required: true
    },
    questions: [{
      question: { type: String, required: true },
      type: {
        type: String,
        enum: ['Text', 'Multiple Choice', 'File Upload'],
        default: 'Text'
      },
      required: { type: Boolean, default: false },
      options: [{ type: String }] // For multiple choice questions
    }],
    requiredDocuments: [{
      type: String,
      enum: ['CV', 'Cover Letter', 'Transcript', 'Portfolio', 'References', 'Recommendation Letter', 'Other']
    }],
    instructions: { type: String }
  },
  status: {
    type: String,
    enum: ['Draft', 'Pending Approval', 'Active', 'Paused', 'Closed', 'Cancelled'],
    default: 'Draft'
  },
  visibility: {
    type: String,
    enum: ['Public', 'School Specific', 'Invitation Only'],
    default: 'Public'
  },
  targetSchools: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'School'
  }],
  statistics: {
    views: {
      type: Number,
      default: 0
    },
    applicationCount: {
      type: Number,
      default: 0
    },
    shortlistedCount: {
      type: Number,
      default: 0
    },
    hiredCount: {
      type: Number,
      default: 0
    }
  },
  tags: [{ type: String }],
  featured: {
    type: Boolean,
    default: false
  },
  adminApproval: {
    approved: {
      type: Boolean,
      default: false
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    approvalDate: { type: Date },
    rejectionReason: { type: String },
    adminNotes: { type: String }
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  lastModifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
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

// Compound indexes for performance
internshipSchema.index({ companyId: 1, status: 1 });
internshipSchema.index({ status: 1, 'applicationProcess.deadline': 1 });
internshipSchema.index({ 'location.province': 1, 'location.district': 1 });
internshipSchema.index({ 'requirements.education.level': 1 });
internshipSchema.index({ 'requirements.skills.name': 1 });
internshipSchema.index({ tags: 1 });
internshipSchema.index({ featured: 1, status: 1 });
internshipSchema.index({ createdAt: -1 });

// Text index for search
internshipSchema.index({
  title: 'text',
  description: 'text',
  'requirements.skills.name': 'text',
  tags: 'text'
});

// Update updatedAt on save
internshipSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Check if internship is active and accepting applications
internshipSchema.virtual('isActive').get(function() {
  const now = new Date();
  return this.status === 'Active' && 
         this.applicationProcess.deadline > now &&
         this.adminApproval.approved;
});

// Check if application deadline has passed
internshipSchema.virtual('isExpired').get(function() {
  return new Date() > this.applicationProcess.deadline;
});

// Calculate days until deadline
internshipSchema.virtual('daysUntilDeadline').get(function() {
  const now = new Date();
  const deadline = this.applicationProcess.deadline;
  if (deadline <= now) return 0;
  
  const diffTime = deadline - now;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Get application success rate
internshipSchema.virtual('applicationSuccessRate').get(function() {
  if (this.statistics.applicationCount === 0) return 0;
  return (this.statistics.hiredCount / this.statistics.applicationCount) * 100;
});

// Method to increment view count
internshipSchema.methods.incrementViews = function() {
  this.statistics.views += 1;
  return this.save();
};

// Method to check if user can apply
internshipSchema.methods.canUserApply = function(student) {
  // Check if internship is active
  if (!this.isActive) return { canApply: false, reason: 'Internship is not active' };
  
  // Check deadline
  if (this.isExpired) return { canApply: false, reason: 'Application deadline has passed' };
  
  // Check education requirements
  if (this.requirements.education.minimumGPA && 
      student.academic.gpa < this.requirements.education.minimumGPA) {
    return { canApply: false, reason: 'GPA requirement not met' };
  }
  
  // Check if field of study matches (if specified)
  if (this.requirements.education.fieldOfStudy.length > 0) {
    const studentField = student.academic.programOfStudy.toLowerCase();
    const matchesField = this.requirements.education.fieldOfStudy.some(field => 
      studentField.includes(field.toLowerCase())
    );
    if (!matchesField) {
      return { canApply: false, reason: 'Field of study requirement not met' };
    }
  }
  
  return { canApply: true };
};

// Ensure virtual fields are serialized
internshipSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Internship', internshipSchema);

