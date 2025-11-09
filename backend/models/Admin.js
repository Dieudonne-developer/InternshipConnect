const mongoose = require('mongoose');

const adminSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  adminType: {
    type: String,
    enum: ['SuperAdmin', 'Moderator', 'SupportStaff'],
    required: true
  },
  permissions: [{
    type: String,
    trim: true
  }],
  // Example permissions: 'user:approve', 'posting:approve', 'report:generate', 'admin:manage'
  department: {
    type: String,
    enum: ['User Management', 'Content Moderation', 'Technical Support', 'Analytics', 'General'],
    default: 'General'
  },
  lastLogin: {
    type: Date
  },
  twoFactorEnabled: {
    type: Boolean,
    default: true
  },
  twoFactorSecret: {
    type: String
  },
  loginAttempts: {
    type: Number,
    default: 0
  },
  lockUntil: {
    type: Date
  },
  createdBy: {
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

// Indexes for performance
adminSchema.index({ userId: 1 });
adminSchema.index({ adminType: 1 });
adminSchema.index({ department: 1 });

// Update updatedAt on save
adminSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Check if admin has specific permission
adminSchema.methods.hasPermission = function(permission) {
  // SuperAdmin has all permissions
  if (this.adminType === 'SuperAdmin') return true;
  
  // Check specific permissions
  return this.permissions.includes(permission) || 
         this.permissions.includes('*') ||
         this.permissions.some(p => p.endsWith('*') && permission.startsWith(p.slice(0, -1)));
};

// Check if account is locked
adminSchema.virtual('isLocked').get(function() {
  return !!(this.lockUntil && this.lockUntil > Date.now());
});

// Increment login attempts
adminSchema.methods.incLoginAttempts = function() {
  // If we have a previous lock that has expired, restart at 1
  if (this.lockUntil && this.lockUntil < Date.now()) {
    return this.updateOne({
      $unset: { lockUntil: 1 },
      $set: { loginAttempts: 1 }
    });
  }
  
  const updates = { $inc: { loginAttempts: 1 } };
  
  // Lock account after 5 failed attempts for 2 hours
  if (this.loginAttempts + 1 >= 5 && !this.isLocked) {
    updates.$set = { lockUntil: Date.now() + 2 * 60 * 60 * 1000 }; // 2 hours
  }
  
  return this.updateOne(updates);
};

// Reset login attempts
adminSchema.methods.resetLoginAttempts = function() {
  return this.updateOne({
    $unset: { loginAttempts: 1, lockUntil: 1 }
  });
};

// Ensure virtual fields are serialized
adminSchema.set('toJSON', {
  virtuals: true,
  transform: function(doc, ret) {
    delete ret.twoFactorSecret;
    delete ret.loginAttempts;
    delete ret.lockUntil;
    return ret;
  }
});

module.exports = mongoose.model('Admin', adminSchema);

