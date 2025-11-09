const mongoose = require('mongoose');

const companySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  companyName: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  companyRegistrationNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  industrySector: {
    type: String,
    required: true,
    trim: true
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
    city: {
      type: String,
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
    country: {
      type: String,
      trim: true
    },
    postalCode: {
      type: String,
      trim: true
    }
  },
  socialMedia: [{
    platform: {
      type: String,
      enum: ['LinkedIn', 'Twitter', 'Facebook', 'Instagram', 'YouTube', 'Other'],
      required: true
    },
    url: {
      type: String,
      required: true,
      trim: true
    }
  }],
  companySize: {
    type: String,
    enum: ['1-10', '11-50', '51-200', '201-500', '501-1000', '1000+'],
    required: true
  },
  foundedYear: {
    type: Number,
    min: 1900,
    max: new Date().getFullYear()
  },
  establishmentType: {
    type: String,
    enum: ['Private', 'Public', 'NGO', 'Government', 'Other'],
    default: 'Private'
  },
  taxId: {
    type: String,
    trim: true
  },
  teamMembers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  postedInternships: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Internship'
  }],
  verificationDocuments: [{
    type: {
      type: String,
      enum: ['Business License', 'Tax Certificate', 'Registration Certificate', 'Other'],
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
  preferences: {
    preferredSkills: [{ type: String }],
    preferredInstitutions: [{ type: String }],
    internshipTypes: [{
      type: String,
      enum: ['Full-time', 'Part-time', 'Remote', 'Hybrid']
    }],
    typicalDuration: {
      min: { type: Number }, // in months
      max: { type: Number }  // in months
    }
  },
  statistics: {
    totalInternshipsPosted: {
      type: Number,
      default: 0
    },
    totalApplicationsReceived: {
      type: Number,
      default: 0
    },
    totalHires: {
      type: Number,
      default: 0
    },
    averageRating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0
    },
    totalReviews: {
      type: Number,
      default: 0
    }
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
companySchema.index({ 'contact.email': 1 });
companySchema.index({ industrySector: 1 });
companySchema.index({ accountStatus: 1 });
companySchema.index({ 'address.province': 1 });
companySchema.index({ 'address.district': 1 });

// Update updatedAt on save
companySchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Calculate profile completeness
companySchema.methods.calculateProfileCompleteness = function() {
  let score = 0;
  const maxScore = 100;
  
  // Basic company info (40 points)
  if (this.companyName) score += 10;
  if (this.companyRegistrationNumber) score += 10;
  if (this.industrySector) score += 5;
  if (this.description) score += 10;
  if (this.companySize) score += 5;
  
  // Contact info (20 points)
  if (this.contact.primaryContactName) score += 5;
  if (this.contact.email) score += 5;
  if (this.contact.phoneNumber) score += 5;
  if (this.website) score += 5;
  
  // Address (15 points)
  if (this.address.province && this.address.district) score += 10;
  if (this.address.physicalAddress) score += 5;
  
  // Additional info (25 points)
  if (this.logoUrl) score += 10;
  if (this.foundedYear) score += 5;
  if (this.socialMedia.length > 0) score += 5;
  if (this.verificationDocuments.length > 0) score += 5;
  
  this.profileCompleteness = Math.min(score, maxScore);
  return this.profileCompleteness;
};

// Calculate hiring success rate
companySchema.virtual('hiringSuccessRate').get(function() {
  if (this.statistics.totalApplicationsReceived === 0) return 0;
  return (this.statistics.totalHires / this.statistics.totalApplicationsReceived) * 100;
});

// Get company display name
companySchema.virtual('displayName').get(function() {
  return this.companyName;
});

// Ensure virtual fields are serialized
companySchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Company', companySchema);

