const mongoose = require('mongoose');

const teamMemberSchema = new mongoose.Schema({
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true,
    index: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  firstName: {
    type: String,
    required: true,
    trim: true,
    maxlength: 50
  },
  lastName: {
    type: String,
    required: true,
    trim: true,
    maxlength: 50
  },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  phone: {
    type: String,
    trim: true,
    match: [/^\+?[\d\s\-\(\)]{10,}$/, 'Please enter a valid phone number']
  },
  position: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  department: {
    type: String,
    required: true,
    enum: [
      'Human Resources',
      'Engineering',
      'Marketing',
      'Sales',
      'Finance',
      'Operations',
      'Product',
      'Design',
      'Customer Support',
      'Legal',
      'Other'
    ]
  },
  role: {
    type: String,
    required: true,
    enum: ['Admin', 'Manager', 'HR', 'Member'],
    default: 'Member'
  },
  permissions: [{
    type: String,
    enum: [
      'manage_internships',
      'view_applications',
      'manage_applications',
      'manage_team',
      'view_analytics',
      'manage_settings'
    ]
  }],
  status: {
    type: String,
    enum: ['Active', 'Inactive', 'Pending', 'Suspended'],
    default: 'Active'
  },
  avatar: {
    type: String,
    default: null
  },
  joinedDate: {
    type: Date,
    default: Date.now
  },
  lastActive: {
    type: Date,
    default: Date.now
  },
  employeeId: {
    type: String,
    trim: true,
    unique: true,
    sparse: true
  },
  workLocation: {
    type: String,
    enum: ['Office', 'Remote', 'Hybrid'],
    default: 'Office'
  },
  reportingTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'TeamMember',
    default: null
  },
  emergencyContact: {
    name: {
      type: String,
      trim: true,
      maxlength: 100
    },
    relationship: {
      type: String,
      trim: true,
      maxlength: 50
    },
    phone: {
      type: String,
      trim: true,
      match: [/^\+?[\d\s\-\(\)]{10,}$/, 'Please enter a valid phone number']
    }
  },
  notes: {
    type: String,
    maxlength: 1000
  },
  isDeleted: {
    type: Boolean,
    default: false
  },
  deletedAt: {
    type: Date,
    default: null
  },
  invitationStatus: {
    type: String,
    enum: ['Pending', 'Accepted', 'Declined', 'Expired'],
    default: 'Pending'
  },
  invitationToken: {
    type: String,
    default: null
  },
  invitationExpiry: {
    type: Date,
    default: null
  },
  addedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for performance
teamMemberSchema.index({ companyId: 1, status: 1 });
teamMemberSchema.index({ companyId: 1, department: 1 });
teamMemberSchema.index({ companyId: 1, role: 1 });
teamMemberSchema.index({ email: 1, companyId: 1 }, { unique: true });
teamMemberSchema.index({ userId: 1, companyId: 1 }, { unique: true, sparse: true });

// Virtual for full name
teamMemberSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

// Virtual for formatted join date
teamMemberSchema.virtual('formattedJoinDate').get(function() {
  return this.joinedDate.toLocaleDateString();
});

// Virtual for time since last active
teamMemberSchema.virtual('lastActiveAgo').get(function() {
  if (!this.lastActive) return 'Never';
  
  const now = new Date();
  const diffInMinutes = Math.floor((now - this.lastActive) / (1000 * 60));
  
  if (diffInMinutes < 1) return 'Just now';
  if (diffInMinutes < 60) return `${diffInMinutes} minutes ago`;
  
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours} hours ago`;
  
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) return `${diffInDays} days ago`;
  
  return this.lastActive.toLocaleDateString();
});

// Virtual for permission labels
teamMemberSchema.virtual('permissionLabels').get(function() {
  const permissionMap = {
    'manage_internships': 'Manage Internships',
    'view_applications': 'View Applications',
    'manage_applications': 'Manage Applications',
    'manage_team': 'Manage Team',
    'view_analytics': 'View Analytics',
    'manage_settings': 'Manage Settings'
  };
  
  return this.permissions.map(perm => permissionMap[perm] || perm);
});

// Method to check if member has specific permission
teamMemberSchema.methods.hasPermission = function(permission) {
  return this.permissions.includes(permission);
};

// Method to add permission
teamMemberSchema.methods.addPermission = function(permission) {
  if (!this.permissions.includes(permission)) {
    this.permissions.push(permission);
  }
  return this.save();
};

// Method to remove permission
teamMemberSchema.methods.removePermission = function(permission) {
  this.permissions = this.permissions.filter(p => p !== permission);
  return this.save();
};

// Method to update last active timestamp
teamMemberSchema.methods.updateLastActive = function() {
  this.lastActive = new Date();
  return this.save();
};

// Method to soft delete team member
teamMemberSchema.methods.softDelete = function() {
  this.isDeleted = true;
  this.deletedAt = new Date();
  this.status = 'Inactive';
  return this.save();
};

// Method to restore team member
teamMemberSchema.methods.restore = function() {
  this.isDeleted = false;
  this.deletedAt = null;
  this.status = 'Active';
  return this.save();
};

// Method to generate invitation token
teamMemberSchema.methods.generateInvitationToken = function() {
  const crypto = require('crypto');
  this.invitationToken = crypto.randomBytes(32).toString('hex');
  this.invitationExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
  this.invitationStatus = 'Pending';
  return this.save();
};

// Method to accept invitation
teamMemberSchema.methods.acceptInvitation = function(userId) {
  this.userId = userId;
  this.invitationStatus = 'Accepted';
  this.invitationToken = null;
  this.invitationExpiry = null;
  this.status = 'Active';
  return this.save();
};

// Static method to get team members by company
teamMemberSchema.statics.getByCompany = function(companyId, options = {}) {
  const {
    page = 1,
    limit = 20,
    department = null,
    role = null,
    status = 'Active',
    search = '',
    includeDeleted = false
  } = options;
  
  const skip = (page - 1) * limit;
  
  const query = { companyId };
  
  if (!includeDeleted) {
    query.isDeleted = false;
  }
  
  if (department) {
    query.department = department;
  }
  
  if (role) {
    query.role = role;
  }
  
  if (status) {
    query.status = status;
  }
  
  if (search && search.trim()) {
    const searchRegex = new RegExp(search.trim(), 'i');
    query.$or = [
      { firstName: searchRegex },
      { lastName: searchRegex },
      { email: searchRegex },
      { position: searchRegex }
    ];
  }
  
  return this.find(query)
    .populate('userId', 'firstName lastName email role accountStatus')
    .populate('reportingTo', 'firstName lastName position')
    .populate('addedBy', 'firstName lastName email')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean();
};

// Static method to get team statistics
teamMemberSchema.statics.getTeamStats = function(companyId) {
  return Promise.all([
    this.countDocuments({ companyId, isDeleted: false }),
    this.countDocuments({ companyId, status: 'Active', isDeleted: false }),
    this.countDocuments({ companyId, status: 'Inactive', isDeleted: false }),
    this.countDocuments({ companyId, status: 'Pending', isDeleted: false }),
    this.aggregate([
      { $match: { companyId: mongoose.Types.ObjectId(companyId), isDeleted: false } },
      { $group: { _id: '$department', count: { $sum: 1 } } }
    ]),
    this.aggregate([
      { $match: { companyId: mongoose.Types.ObjectId(companyId), isDeleted: false } },
      { $group: { _id: '$role', count: { $sum: 1 } } }
    ])
  ]).then(([
    totalMembers,
    activeMembers,
    inactiveMembers,
    pendingMembers,
    departmentStats,
    roleStats
  ]) => ({
    totalMembers,
    activeMembers,
    inactiveMembers,
    pendingMembers,
    departmentBreakdown: departmentStats.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {}),
    roleBreakdown: roleStats.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {})
  }));
};

// Pre-save middleware
teamMemberSchema.pre('save', function(next) {
  // Auto-generate employee ID if not provided
  if (!this.employeeId && this.isNew) {
    const crypto = require('crypto');
    this.employeeId = `EMP-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  }
  
  // Set default permissions based on role
  if (this.isModified('role') || this.isNew) {
    switch (this.role) {
      case 'Admin':
        this.permissions = [
          'manage_internships',
          'view_applications',
          'manage_applications',
          'manage_team',
          'view_analytics',
          'manage_settings'
        ];
        break;
      case 'Manager':
        this.permissions = [
          'manage_internships',
          'view_applications',
          'manage_applications',
          'view_analytics'
        ];
        break;
      case 'HR':
        this.permissions = [
          'view_applications',
          'manage_applications',
          'manage_team'
        ];
        break;
      case 'Member':
        this.permissions = ['view_applications'];
        break;
    }
  }
  
  next();
});

// Pre-find middleware to exclude deleted members by default
teamMemberSchema.pre(/^find/, function(next) {
  if (!this.getQuery().includeDeleted) {
    this.find({ isDeleted: { $ne: true } });
  }
  next();
});

module.exports = mongoose.model('TeamMember', teamMemberSchema);

