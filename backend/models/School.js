const mongoose = require('mongoose');

const schoolSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  officialName: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  registrationNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  institutionType: {
    type: String,
    enum: ['University', 'Polytechnic', 'TVET', 'High School', 'Other'],
    required: true
  },
  accreditationStatus: {
    type: String,
    enum: ['Accredited', 'Provisional', 'Under Review', 'Not Accredited'],
    default: 'Under Review'
  },
  description: {
    type: String,
    trim: true,
    maxlength: 2000
  },
  website: {
    type: String,
    trim: true
  },
  // Year the school was established (shown/edited in School Profile UI)
  establishedYear: {
    type: Number,
    min: 1800,
    max: new Date().getFullYear()
  },
  logoUrl: {
    type: String,
    trim: true
  },
  contact: {
    primaryContactName: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true
    },
    phoneNumber: {
      type: String,
      required: true,
      trim: true
    },
    alternativeEmail: {
      type: String,
      lowercase: true,
      trim: true
    },
    alternativePhone: {
      type: String,
      trim: true
    }
  },
  // Simple lists maintained from School Profile UI
  programs: [{
    type: String,
    trim: true
  }],
  facilities: [{
    type: String,
    trim: true
  }],
  partnerships: [{
    type: String,
    trim: true
  }],
  // Social links section from School Profile UI
  socialMedia: {
    facebook: { type: String, trim: true },
    twitter: { type: String, trim: true },
    linkedin: { type: String, trim: true },
    instagram: { type: String, trim: true }
  },
  address: {
    province: {
      type: String,
      required: true,
      trim: true
    },
    district: {
      type: String,
      required: true,
      trim: true
    },
    sector: {
      type: String,
      trim: true
    },
    physicalAddress: {
      type: String,
      trim: true
    },
    postalCode: {
      type: String,
      trim: true
    }
  },
  staffMembers: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    role: {
      type: String,
      enum: ['Dean', 'Career Officer', 'Academic Coordinator', 'Admin Staff', 'Other'],
      required: true
    },
    department: {
      type: String,
      trim: true
    },
    permissions: [{
      type: String,
      enum: [
        'student:verify',
        'application:endorse',
        'internship:approve',
        'staff:manage',
        'reports:view',
        'settings:manage'
      ]
    }],
    addedAt: {
      type: Date,
      default: Date.now
    }
  }],
  departments: [{
    name: {
      type: String,
      required: true,
      trim: true
    },
    code: {
      type: String,
      trim: true
    },
    head: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    programs: [{
      name: {
        type: String,
        required: true,
        trim: true
      },
      level: {
        type: String,
        enum: ['Certificate', 'Diploma', 'Bachelor', 'Master', 'PhD'],
        required: true
      },
      duration: {
        type: Number, // in years
        required: true
      }
    }]
  }],
  enrolledStudents: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student'
  }],
  verificationDocuments: [{
    type: {
      type: String,
      enum: ['Accreditation Certificate', 'Registration Certificate', 'License', 'Other'],
      required: true
    },
    fileName: {
      type: String,
      required: true
    },
    fileUrl: {
      type: String,
      required: true
    },
    uploadDate: {
      type: Date,
      default: Date.now
    },
    verified: {
      type: Boolean,
      default: false
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }],
  internshipPolicies: {
    requiresApproval: {
      type: Boolean,
      default: true
    },
    minimumGPA: {
      type: Number,
      min: 0,
      max: 4.0
    },
    minimumCredits: {
      type: Number,
      min: 0
    },
    allowedSemesters: [{
      type: String,
      enum: ['1', '2', '3', '4', '5', '6', '7', '8', 'Summer']
    }],
    maxDuration: {
      type: Number, // in months
      default: 6
    },
    requiresSupervisor: {
      type: Boolean,
      default: true
    }
  },
  statistics: {
    totalStudents: {
      type: Number,
      default: 0
    },
    totalApplications: {
      type: Number,
      default: 0
    },
    totalEndorsements: {
      type: Number,
      default: 0
    },
    totalPlacements: {
      type: Number,
      default: 0
    },
    placementRate: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    }
  },
  // Top-level counts edited from School Profile UI
  totalStudents: {
    type: Number,
    default: 0,
    min: 0
  },
  facultyCount: {
    type: Number,
    default: 0,
    min: 0
  },
  accountStatus: {
    type: String,
    enum: ['Pending Approval', 'Approved', 'Rejected', 'Suspended'],
    default: 'Pending Approval'
  },
  adminNotes: {
    type: String,
    trim: true
  },
  profileCompleteness: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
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

// Indexes for performance (avoid duplicating unique fields)
// Removed redundant userId index because field already has unique: true
schoolSchema.index({ 'contact.email': 1 });
schoolSchema.index({ institutionType: 1 });
schoolSchema.index({ accountStatus: 1 });
schoolSchema.index({ 'address.province': 1 });
schoolSchema.index({ 'address.district': 1 });
schoolSchema.index({ 'staffMembers.userId': 1 });

// Update updatedAt on save
schoolSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Calculate profile completeness
schoolSchema.methods.calculateProfileCompleteness = function() {
  let score = 0;
  const maxScore = 100;
  
  // Basic school info (40 points)
  if (this.officialName) score += 10;
  if (this.registrationNumber) score += 10;
  if (this.institutionType) score += 5;
  if (this.description) score += 10;
  if (this.accreditationStatus) score += 5;
  
  // Contact info (20 points)
  if (this.contact.primaryContactName) score += 5;
  if (this.contact.email) score += 5;
  if (this.contact.phoneNumber) score += 5;
  if (this.website) score += 5;
  
  // Address (15 points)
  if (this.address.province && this.address.district) score += 10;
  if (this.address.physicalAddress) score += 5;
  
  // Additional info (25 points)
  if (this.logoUrl) score += 5;
  if (this.departments.length > 0) score += 10;
  if (this.staffMembers.length > 0) score += 5;
  if (this.verificationDocuments.length > 0) score += 5;
  
  this.profileCompleteness = Math.min(score, maxScore);
  return this.profileCompleteness;
};

// Calculate placement rate
schoolSchema.methods.calculatePlacementRate = function() {
  if (this.statistics.totalApplications === 0) {
    this.statistics.placementRate = 0;
  } else {
    this.statistics.placementRate = (this.statistics.totalPlacements / this.statistics.totalApplications) * 100;
  }
  return this.statistics.placementRate;
};

// Check if user is staff member
schoolSchema.methods.isStaffMember = function(userId) {
  return this.staffMembers.some(staff => staff.userId.equals(userId));
};

// Get staff member permissions
schoolSchema.methods.getStaffPermissions = function(userId) {
  const staff = this.staffMembers.find(staff => staff.userId.equals(userId));
  return staff ? staff.permissions : [];
};

// Check if staff has specific permission
schoolSchema.methods.staffHasPermission = function(userId, permission) {
  const permissions = this.getStaffPermissions(userId);
  return permissions.includes(permission);
};

// Get school display name
schoolSchema.virtual('displayName').get(function() {
  return this.officialName;
});

// Get total programs count
schoolSchema.virtual('totalPrograms').get(function() {
  return this.departments && this.departments.length > 0 
    ? this.departments.reduce((total, dept) => total + (dept.programs ? dept.programs.length : 0), 0)
    : 0;
});

// Ensure virtual fields are serialized
schoolSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('School', schoolSchema);

