const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  nationalId: {
    type: String,
    required: false,
    unique: false,
    match: /^[0-9]+$/
  },
  dateOfBirth: {
    type: Date,
    required: false
  },
  gender: {
    type: String,
    enum: ['Male', 'Female', 'Other'],
    required: false
  },
  address: {
    province: { type: String, required: false },
    district: { type: String, required: false },
    sector: { type: String, required: false },
    cell: { type: String },
    village: { type: String }
  },
  // Free-form address line from student profile UI
  addressLine: { type: String },
  academic: {
    institutionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'School'
    },
    institutionName: { type: String, required: false },
    programOfStudy: { type: String, required: false },
    yearOfStudy: { type: Number, required: false, min: 1, max: 7, default: 1 },
    gpa: { type: Number, min: 0, max: 4.0 },
    expectedGraduation: { type: Date },
    studentId: { type: String }, // Institution's student ID (recommended)
    registrationNumber: { type: String }, // Student registration number
    enrollmentStatus: {
      type: String,
      enum: ['Active', 'Graduated', 'Suspended', 'Withdrawn'],
      default: 'Active'
    }
  },
  skills: [{
    name: { type: String, required: true },
    level: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'],
      default: 'Beginner'
    },
    verified: { type: Boolean, default: false }
  }],
  // Additional profile fields from UI
  bio: { type: String, trim: true, maxlength: 2000 },
  resume: { type: String, trim: true }, // URL
  portfolio: { type: String, trim: true }, // URL
  socialMedia: {
    linkedIn: { type: String, trim: true },
    github: { type: String, trim: true }
  },
  emergencyContact: {
    name: { type: String, trim: true },
    phone: { type: String, trim: true }
  },
  languages: [{
    name: { type: String, required: true },
    proficiency: {
      type: String,
      enum: ['Basic', 'Conversational', 'Fluent', 'Native'],
      required: true
    }
  }],
  workExperience: [{
    company: { type: String, required: true },
    position: { type: String, required: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date },
    description: { type: String },
    isCurrentJob: { type: Boolean, default: false }
  }],
  documents: [{
    type: {
      type: String,
      enum: ['CV', 'Transcript', 'Certificate', 'Recommendation Letter', 'Portfolio', 'Other'],
      required: true
    },
    fileName: { type: String, required: true },
    fileUrl: { type: String, required: true },
    uploadDate: { type: Date, default: Date.now },
    verified: { type: Boolean, default: false },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    isActive: { type: Boolean, default: true } // For recommendation letters - only one active at a time
  }],
  preferences: {
    preferredIndustries: [{ type: String }],
    preferredLocations: [{ type: String }],
    internshipType: {
      type: String,
      enum: ['Full-time', 'Part-time', 'Remote', 'Hybrid'],
      default: 'Full-time'
    },
    availableStartDate: { type: Date },
    minimumDuration: { type: Number }, // in months
    maximumDuration: { type: Number }, // in months
    willingToRelocate: { type: Boolean, default: false }
  },
  savedInternships: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Internship'
  }],
  applications: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Application'
  }],
  verificationStatus: {
    profileVerified: { type: Boolean, default: false },
    documentsVerified: { type: Boolean, default: false },
    schoolVerified: { type: Boolean, default: false },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    verificationDate: { type: Date }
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
studentSchema.index({ nationalId: 1 });
studentSchema.index({ 'academic.institutionId': 1 });
studentSchema.index({ 'academic.programOfStudy': 1 });
studentSchema.index({ 'academic.yearOfStudy': 1 });
studentSchema.index({ 'skills.name': 1 });
studentSchema.index({ 'preferences.preferredIndustries': 1 });
studentSchema.index({ 'preferences.preferredLocations': 1 });
studentSchema.index({ 'verificationStatus.profileVerified': 1 });

// Update updatedAt on save
studentSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Calculate profile completeness
studentSchema.methods.calculateProfileCompleteness = function() {
  let score = 0;
  const maxScore = 100;
  
  // Basic info (30 points)
  if (this.nationalId) score += 5;
  if (this.dateOfBirth) score += 5;
  if (this.gender) score += 5;
  if (this.address.province && this.address.district) score += 10;
  if (this.address.sector) score += 5;
  
  // Academic info (25 points)
  if (this.academic.institutionName) score += 5;
  if (this.academic.programOfStudy) score += 5;
  if (this.academic.yearOfStudy) score += 5;
  if (this.academic.gpa) score += 5;
  if (this.academic.expectedGraduation) score += 5;
  
  // Skills (15 points)
  if (this.skills.length > 0) score += 10;
  if (this.skills.length >= 5) score += 5;
  
  // Languages (10 points)
  if (this.languages.length > 0) score += 5;
  if (this.languages.length >= 2) score += 5;
  
  // Documents (15 points)
  if (this.documents.some(doc => doc.type === 'CV')) score += 10;
  if (this.documents.some(doc => doc.type === 'Transcript')) score += 5;
  
  // Preferences (5 points)
  if (this.preferences.preferredIndustries.length > 0) score += 3;
  if (this.preferences.availableStartDate) score += 2;
  
  this.profileCompleteness = Math.min(score, maxScore);
  return this.profileCompleteness;
};

// Virtual for full academic info
studentSchema.virtual('academicInfo').get(function() {
  return `${this.academic.programOfStudy} - Year ${this.academic.yearOfStudy} at ${this.academic.institutionName}`;
});

// Ensure virtual fields are serialized
studentSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Student', studentSchema);

