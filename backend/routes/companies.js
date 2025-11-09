const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Company = require('../models/Company');
const Internship = require('../models/Internship');
const Application = require('../models/Application');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { companyRegistrationValidation } = require('../utils/validation');

// @route   GET /api/companies/profile
// @desc    Get company profile
// @access  Private (Company)
router.get('/profile', authenticateToken, requireRole('Company'), async (req, res) => {
  try {
    const company = await Company.findOne({ userId: req.user._id })
      .populate('userId', 'firstName lastName email phoneNumber accountStatus createdAt')
      .populate('postedInternships', 'title status createdAt applicationCount')
      .lean();

    if (!company) {
      return res.status(404).json({ 
        message: 'Company profile not found',
        details: 'No company profile associated with this user account'
      });
    }

    // Calculate profile completeness
    const completenessFields = [
      'companyName', 'description', 'industrySector', 'companySize', 
      'foundedYear', 'website', 'contact.email', 'contact.phone',
      'address.street', 'address.city', 'address.province'
    ];
    
    let completedFields = 0;
    completenessFields.forEach(field => {
      const fieldValue = field.includes('.') 
        ? field.split('.').reduce((obj, key) => obj?.[key], company)
        : company[field];
      if (fieldValue && fieldValue.toString().trim()) {
        completedFields++;
      }
    });
    
    const profileCompleteness = Math.round((completedFields / completenessFields.length) * 100);

    // Get company statistics
    const totalInternships = await Internship.countDocuments({ companyId: company._id });
    const activeInternships = await Internship.countDocuments({ 
      companyId: company._id, 
      status: 'Active' 
    });
    const totalApplications = await Application.countDocuments({ 
      internshipId: { $in: company.postedInternships } 
    });

    const responseData = {
      ...company,
      profileCompleteness,
      statistics: {
        totalInternships,
        activeInternships,
        totalApplications,
        totalInternshipsPosted: company.statistics?.totalInternshipsPosted || totalInternships,
        totalApplicationsReceived: company.statistics?.totalApplicationsReceived || totalApplications,
        totalHires: company.statistics?.totalHires || 0
      }
    };

    res.json({
      message: 'Company profile retrieved successfully',
      company: responseData
    });
  } catch (error) {
    console.error('Get company profile error:', error);
    res.status(500).json({ 
      message: 'Server error while retrieving company profile',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   PUT /api/companies/profile
// @desc    Update company profile
// @access  Private (Company)
router.put('/profile', authenticateToken, requireRole('Company'), async (req, res) => {
  try {
    const company = await Company.findOne({ userId: req.user._id });
    
    if (!company) {
      return res.status(404).json({ 
        message: 'Company profile not found',
        details: 'No company profile associated with this user account'
      });
    }

    // Validate and sanitize input data
    const allowedFields = [
      'companyName', 'description', 'industrySector', 'companySize', 
      'foundedYear', 'website', 'logoUrl', 'establishmentType', 
      'registrationNumber', 'taxId', 'contact', 'address', 'socialMedia'
    ];

    const updateData = {};
    
    // Process each allowed field
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    // Validate specific fields
    const validationErrors = [];

    // Company name validation
    if (updateData.companyName) {
      updateData.companyName = updateData.companyName.trim();
      if (updateData.companyName.length < 2 || updateData.companyName.length > 100) {
        validationErrors.push({ field: 'companyName', message: 'Company name must be between 2 and 100 characters' });
      }
    }

    // Description validation
    if (updateData.description) {
      updateData.description = updateData.description.trim();
      if (updateData.description.length > 5000) {
        validationErrors.push({ field: 'description', message: 'Description cannot exceed 5000 characters' });
      }
    }

    // Founded year validation
    if (updateData.foundedYear) {
      const currentYear = new Date().getFullYear();
      const foundedYear = parseInt(updateData.foundedYear);
      if (foundedYear < 1800 || foundedYear > currentYear) {
        validationErrors.push({ field: 'foundedYear', message: `Founded year must be between 1800 and ${currentYear}` });
      }
    }

    // Website validation
    if (updateData.website) {
      updateData.website = updateData.website.trim();
      const urlPattern = /^https?:\/\/.+/;
      if (!urlPattern.test(updateData.website)) {
        validationErrors.push({ field: 'website', message: 'Website must be a valid URL starting with http:// or https://' });
      }
    }

    // Email validation in contact
    if (updateData.contact?.email) {
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(updateData.contact.email)) {
        validationErrors.push({ field: 'contact.email', message: 'Invalid email format' });
      }
    }

    // Phone validation in contact
    if (updateData.contact?.phone) {
      const phonePattern = /^\+?[\d\s\-\(\)]{10,}$/;
      if (!phonePattern.test(updateData.contact.phone)) {
        validationErrors.push({ field: 'contact.phone', message: 'Invalid phone number format' });
      }
    }

    // Return validation errors if any
    if (validationErrors.length > 0) {
      return res.status(400).json({
        message: 'Validation failed',
        details: validationErrors
      });
    }

    // Check for duplicate company name (excluding current company)
    if (updateData.companyName && updateData.companyName !== company.companyName) {
      const existingCompany = await Company.findOne({
        companyName: updateData.companyName,
        _id: { $ne: company._id }
      });
      
      if (existingCompany) {
        return res.status(400).json({
          message: 'Company name already exists',
          details: [{ field: 'companyName', message: 'A company with this name already exists' }]
        });
      }
    }

    // Update the company profile
    Object.keys(updateData).forEach(key => {
      if (typeof updateData[key] === 'object' && updateData[key] !== null && !Array.isArray(updateData[key])) {
        // Handle nested objects (contact, address, socialMedia)
        company[key] = { ...company[key], ...updateData[key] };
      } else {
        company[key] = updateData[key];
      }
    });

    // Update last modified timestamp
    company.lastModified = new Date();

    // Recalculate profile completeness
    const completenessFields = [
      'companyName', 'description', 'industrySector', 'companySize', 
      'foundedYear', 'website', 'contact.email', 'contact.phone',
      'address.street', 'address.city', 'address.province'
    ];
    
    let completedFields = 0;
    completenessFields.forEach(field => {
      const fieldValue = field.includes('.') 
        ? field.split('.').reduce((obj, key) => obj?.[key], company)
        : company[field];
      if (fieldValue && fieldValue.toString().trim()) {
        completedFields++;
      }
    });
    
    company.profileCompleteness = Math.round((completedFields / completenessFields.length) * 100);

    await company.save();

    // Return updated company profile
    const updatedCompany = await Company.findById(company._id)
      .populate('userId', 'firstName lastName email phoneNumber accountStatus')
      .lean();

    res.json({
      message: 'Company profile updated successfully',
      company: updatedCompany
    });

  } catch (error) {
    console.error('Update company profile error:', error);
    
    if (error.name === 'ValidationError') {
      const validationErrors = Object.keys(error.errors).map(key => ({
        field: key,
        message: error.errors[key].message
      }));
      
      return res.status(400).json({
        message: 'Validation failed',
        details: validationErrors
      });
    }
    
    res.status(500).json({ 
      message: 'Server error while updating company profile',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   POST /api/companies/register
// @desc    Register a new company
// @access  Public
router.post('/register', companyRegistrationValidation, async (req, res) => {
  try {
    const {
      email,
      password,
      firstName,
      lastName,
      phoneNumber,
      companyName,
      companyRegistrationNumber,
      industrySector,
      description,
      website,
      contact,
      address,
      companySize,
      foundedYear
    } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    // Check if company already exists
    const existingCompany = await Company.findOne({
      $or: [
        { companyName },
        { companyRegistrationNumber }
      ]
    });
    if (existingCompany) {
      return res.status(400).json({ message: 'Company with this name or registration number already exists' });
    }

    // Create user account
    const user = new User({
      email,
      password,
      firstName,
      lastName,
      phoneNumber,
      role: 'Company'
    });

    await user.save();

    // Create company profile
    const company = new Company({
      userId: user._id,
      companyName,
      companyRegistrationNumber,
      industrySector,
      description,
      website,
      contact: contact || {
        primaryContactName: `${firstName} ${lastName}`,
        email,
        phoneNumber
      },
      address,
      companySize,
      foundedYear
    });

    // Calculate initial profile completeness
    company.calculateProfileCompleteness();
    await company.save();

    res.status(201).json({
      message: 'Company registration successful. Please wait for admin approval.',
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName,
        accountStatus: user.accountStatus
      },
      company: {
        id: company._id,
        companyName: company.companyName,
        profileCompleteness: company.profileCompleteness
      }
    });
  } catch (error) {
    console.error('Company registration error:', error);
    res.status(500).json({ message: 'Server error during registration' });
  }
});

// @route   GET /api/companies/dashboard
// @desc    Get company dashboard data
// @access  Private (Company)
router.get('/dashboard', authenticateToken, requireRole('Company'), async (req, res) => {
  try {
    const company = await Company.findOne({ userId: req.user._id });
    if (!company) {
      return res.status(404).json({ 
        message: 'Company profile not found',
        details: 'Please complete your company profile setup first.',
        redirectTo: '/company/profile'
      });
    }

    // Get internships posted by this company
    const internships = await Internship.find({ companyId: company._id });
    const internshipIds = internships.map(i => i._id);

    // Get applications for company's internships
    const applications = await Application.find({ internshipId: { $in: internshipIds } })
      .populate('studentId', 'firstName lastName email')
      .populate('internshipId', 'title')
      .sort({ createdAt: -1 });

    // Calculate statistics
    const stats = {
      activeInternships: internships.filter(i => i.status === 'Active').length,
      totalApplications: applications.length,
      interviewsScheduled: applications.filter(a => a.status === 'Interview Scheduled').length,
      hiredInterns: applications.filter(a => a.status === 'Accepted').length
    };

    // Get recent applications (last 5)
    const recentApplications = applications.slice(0, 5).map(app => ({
      id: app._id,
      student: `${app.studentId?.firstName || 'Unknown'} ${app.studentId?.lastName || 'Student'}`,
      position: app.internshipId?.title || 'Unknown Position',
      appliedDate: app.createdAt,
      status: app.status,
      school: app.studentId?.school || 'N/A',
      gpa: app.studentId?.gpa || 'N/A'
    }));

    // Get active internships with application counts
    const activeInternships = await Promise.all(
      internships
        .filter(i => i.status === 'Active')
        .slice(0, 5)
        .map(async (internship) => {
          const applicationCount = await Application.countDocuments({ internshipId: internship._id });
          return {
            id: internship._id,
            title: internship.title,
            applications: applicationCount,
            posted: internship.createdAt,
            deadline: internship.applicationDeadline,
            status: internship.status
          };
        })
    );

    res.json({
      data: {
        stats,
        recentApplications,
        activeInternships
      },
      company: {
        name: company.companyName,
        profileCompleteness: company.profileCompleteness
      }
    });
  } catch (error) {
    console.error('Get company dashboard error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/companies/profile
// @desc    Get company profile
// @access  Private (Company)
router.get('/profile', authenticateToken, requireRole('Company'), async (req, res) => {
  try {
    const company = await Company.findOne({ userId: req.user._id })
      .populate('userId', 'firstName lastName email phoneNumber profilePicture')
      .populate('teamMembers', 'firstName lastName email role');

    if (!company) {
      return res.status(404).json({ message: 'Company profile not found' });
    }

    res.json(company);
  } catch (error) {
    console.error('Get company profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/companies/profile
// @desc    Update company profile
// @access  Private (Company)
router.put('/profile', authenticateToken, requireRole('Company'), async (req, res) => {
  try {
    const updates = req.body;
    delete updates.userId; // Prevent changing userId
    delete updates.companyRegistrationNumber; // Prevent changing registration number

    const company = await Company.findOneAndUpdate(
      { userId: req.user._id },
      { ...updates, updatedAt: new Date() },
      { new: true, runValidators: true }
    ).populate('userId', 'firstName lastName email phoneNumber');

    if (!company) {
      return res.status(404).json({ message: 'Company profile not found' });
    }

    // Recalculate profile completeness
    company.calculateProfileCompleteness();
    await company.save();

    res.json({
      message: 'Profile updated successfully',
      company
    });
  } catch (error) {
    console.error('Update company profile error:', error);
    res.status(500).json({ message: 'Server error during profile update' });
  }
});

// @route   POST /api/companies/team-members
// @desc    Add team member to company
// @access  Private (Company)
router.post('/team-members', authenticateToken, requireRole('Company'), async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    const company = await Company.findOne({ userId: req.user._id });
    if (!company) {
      return res.status(404).json({ message: 'Company profile not found' });
    }

    // Find user by email
    const user = await User.findOne({ email, role: 'Company' });
    if (!user) {
      return res.status(404).json({ message: 'User not found or not a company user' });
    }

    // Check if user is already a team member
    if (company.teamMembers.includes(user._id)) {
      return res.status(400).json({ message: 'User is already a team member' });
    }

    company.teamMembers.push(user._id);
    await company.save();

    const updatedCompany = await Company.findById(company._id)
      .populate('teamMembers', 'firstName lastName email');

    res.json({
      message: 'Team member added successfully',
      teamMembers: updatedCompany.teamMembers
    });
  } catch (error) {
    console.error('Add team member error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/companies/team-members/:userId
// @desc    Remove team member from company
// @access  Private (Company)
router.delete('/team-members/:userId', authenticateToken, requireRole('Company'), async (req, res) => {
  try {
    const { userId } = req.params;

    const company = await Company.findOne({ userId: req.user._id });
    if (!company) {
      return res.status(404).json({ message: 'Company profile not found' });
    }

    // Remove team member
    company.teamMembers = company.teamMembers.filter(
      memberId => !memberId.equals(userId)
    );
    await company.save();

    const updatedCompany = await Company.findById(company._id)
      .populate('teamMembers', 'firstName lastName email');

    res.json({
      message: 'Team member removed successfully',
      teamMembers: updatedCompany.teamMembers
    });
  } catch (error) {
    console.error('Remove team member error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/companies
// @desc    Get all companies (Admin only)
// @access  Private (Admin)
router.get('/', authenticateToken, requireRole('Admin'), async (req, res) => {
  try {
    const { page = 1, limit = 10, search, industry, status } = req.query;
    
    const query = {};
    if (industry) query.industrySector = { $regex: industry, $options: 'i' };
    if (status) query.accountStatus = status;
    if (search) {
      query.$or = [
        { companyName: { $regex: search, $options: 'i' } },
        { companyRegistrationNumber: { $regex: search, $options: 'i' } },
        { 'contact.email': { $regex: search, $options: 'i' } }
      ];
    }

    const companies = await Company.find(query)
      .populate('userId', 'firstName lastName email accountStatus')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const total = await Company.countDocuments(query);

    res.json({
      companies,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get companies error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/companies/public
// @desc    Get public company listings
// @access  Public
router.get('/public', async (req, res) => {
  try {
    const { page = 1, limit = 12, industry, location } = req.query;
    
    const query = { accountStatus: 'Approved' };
    if (industry) query.industrySector = { $regex: industry, $options: 'i' };
    if (location) {
      query.$or = [
        { 'address.province': { $regex: location, $options: 'i' } },
        { 'address.district': { $regex: location, $options: 'i' } }
      ];
    }

    const companies = await Company.find(query)
      .select('companyName industrySector logoUrl address description companySize statistics')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ 'statistics.totalInternshipsPosted': -1 });

    const total = await Company.countDocuments(query);

    res.json({
      companies,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get public companies error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/companies/:id
// @desc    Get company by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const company = await Company.findById(req.params.id)
      .populate('userId', 'firstName lastName')
      .select('-verificationDocuments -adminNotes');

    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }

    // Only show approved companies to public
    if (company.accountStatus !== 'Approved') {
      return res.status(404).json({ message: 'Company not found' });
    }

    res.json(company);
  } catch (error) {
    console.error('Get company error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/companies/:id/status
// @desc    Update company status (Admin only)
// @access  Private (Admin)
router.put('/:id/status', authenticateToken, requireRole('Admin'), async (req, res) => {
  try {
    const { status, adminNotes } = req.body;
    
    if (!['Pending Approval', 'Approved', 'Rejected', 'Suspended'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const company = await Company.findByIdAndUpdate(
      req.params.id,
      { 
        accountStatus: status,
        adminNotes,
        updatedAt: new Date()
      },
      { new: true }
    );

    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }

    // Also update the user's account status
    await User.findByIdAndUpdate(company.userId, { accountStatus: status });

    // Log the action
    console.log(`Admin ${req.user._id} changed company ${company._id} status to ${status}`);

    res.json({
      message: 'Company status updated successfully',
      company
    });
  } catch (error) {
    console.error('Update company status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

// Team Member Management Routes

const TeamMember = require('../models/TeamMember');

// @route   GET /api/companies/team-members
// @desc    Get company team members
// @access  Private (Company)
router.get('/team-members', authenticateToken, requireRole('Company'), async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      department = null,
      role = null,
      status = null,
      search = '',
      includeDeleted = false
    } = req.query;

    // Get company ID from authenticated user
    const company = await Company.findOne({ userId: req.user._id });
    
    if (!company) {
      return res.status(404).json({
        message: 'Company profile not found',
        details: 'No company profile associated with this user account'
      });
    }

    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      department,
      role,
      status,
      search,
      includeDeleted: includeDeleted === 'true'
    };

    // Get team members
    const teamMembers = await TeamMember.getByCompany(company._id, options);
    
    // Get team statistics
    const teamStats = await TeamMember.getTeamStats(company._id);

    // Format team members for response
    const formattedMembers = teamMembers.map(member => ({
      id: member._id,
      firstName: member.firstName,
      lastName: member.lastName,
      fullName: member.fullName,
      email: member.email,
      phone: member.phone,
      position: member.position,
      department: member.department,
      role: member.role,
      permissions: member.permissions,
      permissionLabels: member.permissionLabels,
      status: member.status,
      avatar: member.avatar,
      joinedDate: member.joinedDate,
      formattedJoinDate: member.formattedJoinDate,
      lastActive: member.lastActive,
      lastActiveAgo: member.lastActiveAgo,
      employeeId: member.employeeId,
      workLocation: member.workLocation,
      reportingTo: member.reportingTo ? {
        id: member.reportingTo._id,
        name: member.reportingTo.fullName,
        position: member.reportingTo.position
      } : null,
      emergencyContact: member.emergencyContact,
      notes: member.notes,
      invitationStatus: member.invitationStatus,
      addedBy: member.addedBy ? {
        id: member.addedBy._id,
        name: `${member.addedBy.firstName} ${member.addedBy.lastName}`,
        email: member.addedBy.email
      } : null,
      user: member.userId ? {
        id: member.userId._id,
        firstName: member.userId.firstName,
        lastName: member.userId.lastName,
        email: member.userId.email,
        role: member.userId.role,
        accountStatus: member.userId.accountStatus
      } : null,
      createdAt: member.createdAt,
      updatedAt: member.updatedAt
    }));

    res.json({
      message: 'Team members retrieved successfully',
      teamMembers: formattedMembers,
      statistics: teamStats,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(teamStats.totalMembers / parseInt(limit)),
        totalMembers: teamStats.totalMembers,
        hasNextPage: parseInt(page) * parseInt(limit) < teamStats.totalMembers,
        hasPrevPage: parseInt(page) > 1
      }
    });

  } catch (error) {
    console.error('Get team members error:', error);
    res.status(500).json({
      message: 'Server error while retrieving team members',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   POST /api/companies/team-members
// @desc    Add new team member
// @access  Private (Company)
router.post('/team-members', authenticateToken, requireRole('Company'), async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      phone,
      position,
      department,
      role = 'Member',
      permissions = [],
      workLocation = 'Office',
      reportingTo = null,
      emergencyContact = {},
      notes = ''
    } = req.body;

    // Get company ID from authenticated user
    const company = await Company.findOne({ userId: req.user._id });
    
    if (!company) {
      return res.status(404).json({
        message: 'Company profile not found',
        details: 'No company profile associated with this user account'
      });
    }

    // Validation
    const validationErrors = [];

    if (!firstName || firstName.trim().length < 2) {
      validationErrors.push({ field: 'firstName', message: 'First name must be at least 2 characters long' });
    }

    if (!lastName || lastName.trim().length < 2) {
      validationErrors.push({ field: 'lastName', message: 'Last name must be at least 2 characters long' });
    }

    if (!email || !/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(email)) {
      validationErrors.push({ field: 'email', message: 'Valid email address is required' });
    }

    if (!position || position.trim().length < 2) {
      validationErrors.push({ field: 'position', message: 'Position is required' });
    }

    if (!department) {
      validationErrors.push({ field: 'department', message: 'Department is required' });
    }

    if (phone && !/^\+?[\d\s\-\(\)]{10,}$/.test(phone)) {
      validationErrors.push({ field: 'phone', message: 'Invalid phone number format' });
    }

    if (validationErrors.length > 0) {
      return res.status(400).json({
        message: 'Validation failed',
        details: validationErrors
      });
    }

    // Check if team member with same email already exists in company
    const existingMember = await TeamMember.findOne({
      companyId: company._id,
      email: email.toLowerCase(),
      isDeleted: false
    });

    if (existingMember) {
      return res.status(400).json({
        message: 'Team member with this email already exists in your company'
      });
    }

    // Check if user with this email exists
    let existingUser = await User.findOne({ email: email.toLowerCase() });

    // Create team member
    const teamMemberData = {
      companyId: company._id,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.toLowerCase(),
      phone: phone ? phone.trim() : undefined,
      position: position.trim(),
      department,
      role,
      permissions: permissions.length > 0 ? permissions : undefined, // Let pre-save middleware set defaults
      workLocation,
      reportingTo: reportingTo || undefined,
      emergencyContact: Object.keys(emergencyContact).length > 0 ? emergencyContact : undefined,
      notes: notes.trim() || undefined,
      addedBy: req.user._id,
      status: existingUser ? 'Active' : 'Pending'
    };

    // If user exists, link to user account
    if (existingUser) {
      teamMemberData.userId = existingUser._id;
      teamMemberData.invitationStatus = 'Accepted';
    }

    const teamMember = new TeamMember(teamMemberData);

    // Generate invitation token if user doesn't exist
    if (!existingUser) {
      await teamMember.generateInvitationToken();
    }

    await teamMember.save();

    // Populate the saved team member for response
    const populatedMember = await TeamMember.findById(teamMember._id)
      .populate('userId', 'firstName lastName email role accountStatus')
      .populate('reportingTo', 'firstName lastName position')
      .populate('addedBy', 'firstName lastName email')
      .lean();

    // Format response
    const formattedMember = {
      id: populatedMember._id,
      firstName: populatedMember.firstName,
      lastName: populatedMember.lastName,
      fullName: `${populatedMember.firstName} ${populatedMember.lastName}`,
      email: populatedMember.email,
      phone: populatedMember.phone,
      position: populatedMember.position,
      department: populatedMember.department,
      role: populatedMember.role,
      permissions: populatedMember.permissions,
      status: populatedMember.status,
      employeeId: populatedMember.employeeId,
      workLocation: populatedMember.workLocation,
      invitationStatus: populatedMember.invitationStatus,
      joinedDate: populatedMember.joinedDate,
      createdAt: populatedMember.createdAt
    };

    res.status(201).json({
      message: existingUser 
        ? 'Team member added successfully' 
        : 'Team member added successfully. Invitation email will be sent.',
      teamMember: formattedMember,
      invitationRequired: !existingUser
    });

    // TODO: Send invitation email if user doesn't exist
    // if (!existingUser) {
    //   await sendInvitationEmail(teamMember);
    // }

  } catch (error) {
    console.error('Add team member error:', error);
    
    if (error.name === 'ValidationError') {
      const validationErrors = Object.keys(error.errors).map(key => ({
        field: key,
        message: error.errors[key].message
      }));
      
      return res.status(400).json({
        message: 'Validation failed',
        details: validationErrors
      });
    }
    
    res.status(500).json({
      message: 'Server error while adding team member',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   PUT /api/companies/team-members/:memberId
// @desc    Update team member
// @access  Private (Company)
router.put('/team-members/:memberId', authenticateToken, requireRole('Company'), async (req, res) => {
  try {
    const { memberId } = req.params;
    const {
      firstName,
      lastName,
      email,
      phone,
      position,
      department,
      role,
      permissions,
      status,
      workLocation,
      reportingTo,
      emergencyContact,
      notes
    } = req.body;

    // Get company ID from authenticated user
    const company = await Company.findOne({ userId: req.user._id });
    
    if (!company) {
      return res.status(404).json({
        message: 'Company profile not found',
        details: 'No company profile associated with this user account'
      });
    }

    // Find team member
    const teamMember = await TeamMember.findOne({
      _id: memberId,
      companyId: company._id,
      isDeleted: false
    });

    if (!teamMember) {
      return res.status(404).json({
        message: 'Team member not found'
      });
    }

    // Validation
    const validationErrors = [];

    if (firstName && firstName.trim().length < 2) {
      validationErrors.push({ field: 'firstName', message: 'First name must be at least 2 characters long' });
    }

    if (lastName && lastName.trim().length < 2) {
      validationErrors.push({ field: 'lastName', message: 'Last name must be at least 2 characters long' });
    }

    if (email && !/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(email)) {
      validationErrors.push({ field: 'email', message: 'Valid email address is required' });
    }

    if (position && position.trim().length < 2) {
      validationErrors.push({ field: 'position', message: 'Position is required' });
    }

    if (phone && !/^\+?[\d\s\-\(\)]{10,}$/.test(phone)) {
      validationErrors.push({ field: 'phone', message: 'Invalid phone number format' });
    }

    if (validationErrors.length > 0) {
      return res.status(400).json({
        message: 'Validation failed',
        details: validationErrors
      });
    }

    // Check if email is being changed and if it conflicts with another member
    if (email && email.toLowerCase() !== teamMember.email) {
      const existingMember = await TeamMember.findOne({
        companyId: company._id,
        email: email.toLowerCase(),
        _id: { $ne: memberId },
        isDeleted: false
      });

      if (existingMember) {
        return res.status(400).json({
          message: 'Another team member with this email already exists in your company'
        });
      }
    }

    // Update fields
    const updateData = {};
    
    if (firstName !== undefined) updateData.firstName = firstName.trim();
    if (lastName !== undefined) updateData.lastName = lastName.trim();
    if (email !== undefined) updateData.email = email.toLowerCase();
    if (phone !== undefined) updateData.phone = phone ? phone.trim() : null;
    if (position !== undefined) updateData.position = position.trim();
    if (department !== undefined) updateData.department = department;
    if (role !== undefined) updateData.role = role;
    if (permissions !== undefined) updateData.permissions = permissions;
    if (status !== undefined) updateData.status = status;
    if (workLocation !== undefined) updateData.workLocation = workLocation;
    if (reportingTo !== undefined) updateData.reportingTo = reportingTo || null;
    if (emergencyContact !== undefined) updateData.emergencyContact = emergencyContact;
    if (notes !== undefined) updateData.notes = notes.trim() || null;

    // Update team member
    Object.keys(updateData).forEach(key => {
      teamMember[key] = updateData[key];
    });

    await teamMember.save();

    // Populate updated team member for response
    const updatedMember = await TeamMember.findById(teamMember._id)
      .populate('userId', 'firstName lastName email role accountStatus')
      .populate('reportingTo', 'firstName lastName position')
      .populate('addedBy', 'firstName lastName email')
      .lean();

    // Format response
    const formattedMember = {
      id: updatedMember._id,
      firstName: updatedMember.firstName,
      lastName: updatedMember.lastName,
      fullName: `${updatedMember.firstName} ${updatedMember.lastName}`,
      email: updatedMember.email,
      phone: updatedMember.phone,
      position: updatedMember.position,
      department: updatedMember.department,
      role: updatedMember.role,
      permissions: updatedMember.permissions,
      status: updatedMember.status,
      workLocation: updatedMember.workLocation,
      reportingTo: updatedMember.reportingTo ? {
        id: updatedMember.reportingTo._id,
        name: `${updatedMember.reportingTo.firstName} ${updatedMember.reportingTo.lastName}`,
        position: updatedMember.reportingTo.position
      } : null,
      emergencyContact: updatedMember.emergencyContact,
      notes: updatedMember.notes,
      employeeId: updatedMember.employeeId,
      invitationStatus: updatedMember.invitationStatus,
      joinedDate: updatedMember.joinedDate,
      lastActive: updatedMember.lastActive,
      createdAt: updatedMember.createdAt,
      updatedAt: updatedMember.updatedAt
    };

    res.json({
      message: 'Team member updated successfully',
      teamMember: formattedMember
    });

  } catch (error) {
    console.error('Update team member error:', error);
    
    if (error.name === 'ValidationError') {
      const validationErrors = Object.keys(error.errors).map(key => ({
        field: key,
        message: error.errors[key].message
      }));
      
      return res.status(400).json({
        message: 'Validation failed',
        details: validationErrors
      });
    }
    
    res.status(500).json({
      message: 'Server error while updating team member',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   DELETE /api/companies/team-members/:memberId
// @desc    Remove team member
// @access  Private (Company)
router.delete('/team-members/:memberId', authenticateToken, requireRole('Company'), async (req, res) => {
  try {
    const { memberId } = req.params;

    // Get company ID from authenticated user
    const company = await Company.findOne({ userId: req.user._id });
    
    if (!company) {
      return res.status(404).json({
        message: 'Company profile not found',
        details: 'No company profile associated with this user account'
      });
    }

    // Find team member
    const teamMember = await TeamMember.findOne({
      _id: memberId,
      companyId: company._id,
      isDeleted: false
    });

    if (!teamMember) {
      return res.status(404).json({
        message: 'Team member not found'
      });
    }

    // Prevent self-deletion if the team member is linked to the current user
    if (teamMember.userId && teamMember.userId.toString() === req.user._id.toString()) {
      return res.status(400).json({
        message: 'You cannot remove yourself from the team'
      });
    }

    // Soft delete the team member
    await teamMember.softDelete();

    res.json({
      message: 'Team member removed successfully',
      teamMemberId: teamMember._id
    });

  } catch (error) {
    console.error('Remove team member error:', error);
    res.status(500).json({
      message: 'Server error while removing team member',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   POST /api/companies/team-members/:memberId/restore
// @desc    Restore deleted team member
// @access  Private (Company)
router.post('/team-members/:memberId/restore', authenticateToken, requireRole('Company'), async (req, res) => {
  try {
    const { memberId } = req.params;

    // Get company ID from authenticated user
    const company = await Company.findOne({ userId: req.user._id });
    
    if (!company) {
      return res.status(404).json({
        message: 'Company profile not found',
        details: 'No company profile associated with this user account'
      });
    }

    // Find deleted team member
    const teamMember = await TeamMember.findOne({
      _id: memberId,
      companyId: company._id,
      isDeleted: true
    });

    if (!teamMember) {
      return res.status(404).json({
        message: 'Deleted team member not found'
      });
    }

    // Restore the team member
    await teamMember.restore();

    res.json({
      message: 'Team member restored successfully',
      teamMemberId: teamMember._id
    });

  } catch (error) {
    console.error('Restore team member error:', error);
    res.status(500).json({
      message: 'Server error while restoring team member',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   GET /api/companies/team-members/stats
// @desc    Get team statistics
// @access  Private (Company)
router.get('/team-members/stats', authenticateToken, requireRole('Company'), async (req, res) => {
  try {
    // Get company ID from authenticated user
    const company = await Company.findOne({ userId: req.user._id });
    
    if (!company) {
      return res.status(404).json({
        message: 'Company profile not found',
        details: 'No company profile associated with this user account'
      });
    }

    // Get team statistics
    const teamStats = await TeamMember.getTeamStats(company._id);

    res.json({
      message: 'Team statistics retrieved successfully',
      statistics: teamStats
    });

  } catch (error) {
    console.error('Get team statistics error:', error);
    res.status(500).json({
      message: 'Server error while retrieving team statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});



// Analytics Routes

// @route   GET /api/companies/analytics
// @desc    Get company analytics data
// @access  Private (Company)
router.get('/analytics', authenticateToken, requireRole('Company'), async (req, res) => {
  try {
    const { 
      period = '30d',
      startDate = null,
      endDate = null,
      metrics = 'all'
    } = req.query;

    // Get company ID from authenticated user
    const company = await Company.findOne({ userId: req.user._id });
    
    if (!company) {
      return res.status(404).json({
        message: 'Company profile not found',
        details: 'No company profile associated with this user account'
      });
    }

    // Calculate date range
    let dateFilter = {};
    const now = new Date();
    
    if (startDate && endDate) {
      dateFilter = {
        createdAt: {
          $gte: new Date(startDate),
          $lte: new Date(endDate)
        }
      };
    } else {
      let daysBack;
      switch (period) {
        case '7d':
          daysBack = 7;
          break;
        case '30d':
          daysBack = 30;
          break;
        case '90d':
          daysBack = 90;
          break;
        case '1y':
          daysBack = 365;
          break;
        default:
          daysBack = 30;
      }
      
      const startOfPeriod = new Date(now.getTime() - (daysBack * 24 * 60 * 60 * 1000));
      dateFilter = {
        createdAt: { $gte: startOfPeriod }
      };
    }

    // Prepare analytics data
    const analyticsData = {};

    // Internship Analytics
    if (metrics === 'all' || metrics.includes('internships')) {
      const internshipStats = await Promise.all([
        // Total internships
        Internship.countDocuments({ companyId: company._id }),
        
        // Active internships
        Internship.countDocuments({ 
          companyId: company._id, 
          status: 'Active',
          'applicationProcess.deadline': { $gte: now }
        }),
        
        // Internships created in period
        Internship.countDocuments({ 
          companyId: company._id,
          ...dateFilter
        }),
        
        // Internships by status
        Internship.aggregate([
          { $match: { companyId: company._id } },
          { $group: { _id: '$status', count: { $sum: 1 } } }
        ]),
        
        // Internships by type
        Internship.aggregate([
          { $match: { companyId: company._id } },
          { $group: { _id: '$type', count: { $sum: 1 } } }
        ]),
        
        // Internships by location
        Internship.aggregate([
          { $match: { companyId: company._id } },
          { $group: { _id: '$location.type', count: { $sum: 1 } } }
        ]),
        
        // Monthly internship creation trend
        Internship.aggregate([
          { 
            $match: { 
              companyId: company._id,
              createdAt: { $gte: new Date(now.getTime() - (365 * 24 * 60 * 60 * 1000)) }
            }
          },
          {
            $group: {
              _id: {
                year: { $year: '$createdAt' },
                month: { $month: '$createdAt' }
              },
              count: { $sum: 1 }
            }
          },
          { $sort: { '_id.year': 1, '_id.month': 1 } }
        ])
      ]);

      analyticsData.internships = {
        total: internshipStats[0],
        active: internshipStats[1],
        createdInPeriod: internshipStats[2],
        byStatus: internshipStats[3].reduce((acc, item) => {
          acc[item._id] = item.count;
          return acc;
        }, {}),
        byType: internshipStats[4].reduce((acc, item) => {
          acc[item._id] = item.count;
          return acc;
        }, {}),
        byLocation: internshipStats[5].reduce((acc, item) => {
          acc[item._id || 'Not specified'] = item.count;
          return acc;
        }, {}),
        monthlyTrend: internshipStats[6].map(item => ({
          month: `${item._id.year}-${String(item._id.month).padStart(2, '0')}`,
          count: item.count
        }))
      };
    }

    // Application Analytics
    if (metrics === 'all' || metrics.includes('applications')) {
      const applicationStats = await Promise.all([
        // Total applications
        Application.countDocuments({ companyId: company._id }),
        
        // Applications in period
        Application.countDocuments({ 
          companyId: company._id,
          ...dateFilter
        }),
        
        // Applications by status
        Application.aggregate([
          { $match: { companyId: company._id } },
          { $group: { _id: '$status', count: { $sum: 1 } } }
        ]),
        
        // Application conversion rates
        Application.aggregate([
          { $match: { companyId: company._id } },
          {
            $group: {
              _id: null,
              total: { $sum: 1 },
              reviewed: { $sum: { $cond: [{ $ne: ['$status', 'Pending'] }, 1, 0] } },
              accepted: { $sum: { $cond: [{ $eq: ['$status', 'Accepted'] }, 1, 0] } },
              rejected: { $sum: { $cond: [{ $eq: ['$status', 'Rejected'] }, 1, 0] } }
            }
          }
        ]),
        
        // Applications per internship
        Application.aggregate([
          { $match: { companyId: company._id } },
          { $group: { _id: '$internshipId', count: { $sum: 1 } } },
          { $group: { _id: null, avgApplications: { $avg: '$count' } } }
        ]),
        
        // Monthly application trend
        Application.aggregate([
          { 
            $match: { 
              companyId: company._id,
              createdAt: { $gte: new Date(now.getTime() - (365 * 24 * 60 * 60 * 1000)) }
            }
          },
          {
            $group: {
              _id: {
                year: { $year: '$createdAt' },
                month: { $month: '$createdAt' }
              },
              count: { $sum: 1 }
            }
          },
          { $sort: { '_id.year': 1, '_id.month': 1 } }
        ])
      ]);

      const conversionData = applicationStats[3][0] || { total: 0, reviewed: 0, accepted: 0, rejected: 0 };
      const avgApplications = applicationStats[4][0]?.avgApplications || 0;

      analyticsData.applications = {
        total: applicationStats[0],
        inPeriod: applicationStats[1],
        byStatus: applicationStats[2].reduce((acc, item) => {
          acc[item._id] = item.count;
          return acc;
        }, {}),
        conversionRates: {
          reviewRate: conversionData.total > 0 ? (conversionData.reviewed / conversionData.total * 100).toFixed(2) : 0,
          acceptanceRate: conversionData.total > 0 ? (conversionData.accepted / conversionData.total * 100).toFixed(2) : 0,
          rejectionRate: conversionData.total > 0 ? (conversionData.rejected / conversionData.total * 100).toFixed(2) : 0
        },
        averagePerInternship: Math.round(avgApplications * 100) / 100,
        monthlyTrend: applicationStats[5].map(item => ({
          month: `${item._id.year}-${String(item._id.month).padStart(2, '0')}`,
          count: item.count
        }))
      };
    }

    // Team Analytics
    if (metrics === 'all' || metrics.includes('team')) {
      const teamStats = await TeamMember.getTeamStats(company._id);
      analyticsData.team = teamStats;
    }

    // Performance Metrics
    if (metrics === 'all' || metrics.includes('performance')) {
      const performanceStats = await Promise.all([
        // Average time to fill positions (mock calculation)
        Application.aggregate([
          { 
            $match: { 
              companyId: company._id,
              status: 'Accepted',
              ...dateFilter
            }
          },
          {
            $lookup: {
              from: 'internships',
              localField: 'internshipId',
              foreignField: '_id',
              as: 'internship'
            }
          },
          { $unwind: '$internship' },
          {
            $project: {
              daysToFill: {
                $divide: [
                  { $subtract: ['$updatedAt', '$internship.createdAt'] },
                  1000 * 60 * 60 * 24
                ]
              }
            }
          },
          {
            $group: {
              _id: null,
              avgDaysToFill: { $avg: '$daysToFill' }
            }
          }
        ]),
        
        // Application response time
        Application.aggregate([
          { 
            $match: { 
              companyId: company._id,
              status: { $ne: 'Pending' },
              ...dateFilter
            }
          },
          {
            $project: {
              responseTime: {
                $divide: [
                  { $subtract: ['$updatedAt', '$createdAt'] },
                  1000 * 60 * 60 * 24
                ]
              }
            }
          },
          {
            $group: {
              _id: null,
              avgResponseTime: { $avg: '$responseTime' }
            }
          }
        ])
      ]);

      analyticsData.performance = {
        averageDaysToFill: Math.round((performanceStats[0][0]?.avgDaysToFill || 0) * 100) / 100,
        averageResponseTime: Math.round((performanceStats[1][0]?.avgResponseTime || 0) * 100) / 100
      };
    }

    // Top Performing Internships
    if (metrics === 'all' || metrics.includes('top-internships')) {
      const topInternships = await Application.aggregate([
        { $match: { companyId: company._id } },
        { $group: { _id: '$internshipId', applicationCount: { $sum: 1 } } },
        { $sort: { applicationCount: -1 } },
        { $limit: 5 },
        {
          $lookup: {
            from: 'internships',
            localField: '_id',
            foreignField: '_id',
            as: 'internship'
          }
        },
        { $unwind: '$internship' },
        {
          $project: {
            title: '$internship.title',
            applicationCount: 1,
            status: '$internship.status'
          }
        }
      ]);

      analyticsData.topInternships = topInternships;
    }

    // Summary metrics for dashboard
    const summaryMetrics = {
      totalInternships: analyticsData.internships?.total || 0,
      activeInternships: analyticsData.internships?.active || 0,
      totalApplications: analyticsData.applications?.total || 0,
      pendingApplications: analyticsData.applications?.byStatus?.Pending || 0,
      teamMembers: analyticsData.team?.totalMembers || 0,
      activeTeamMembers: analyticsData.team?.activeMembers || 0
    };

    res.json({
      message: 'Analytics data retrieved successfully',
      period,
      dateRange: {
        start: dateFilter.createdAt?.$gte || null,
        end: dateFilter.createdAt?.$lte || now
      },
      summary: summaryMetrics,
      analytics: analyticsData,
      generatedAt: new Date()
    });

  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({
      message: 'Server error while retrieving analytics data',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   GET /api/companies/analytics/export
// @desc    Export analytics data
// @access  Private (Company)
router.get('/analytics/export', authenticateToken, requireRole('Company'), async (req, res) => {
  try {
    const { 
      format = 'json',
      period = '30d',
      startDate = null,
      endDate = null,
      metrics = 'all'
    } = req.query;

    // Get company ID from authenticated user
    const company = await Company.findOne({ userId: req.user._id });
    
    if (!company) {
      return res.status(404).json({
        message: 'Company profile not found',
        details: 'No company profile associated with this user account'
      });
    }

    // Get analytics data (reuse the analytics endpoint logic)
    const analyticsReq = {
      ...req,
      query: { period, startDate, endDate, metrics }
    };

    // Calculate date range
    let dateFilter = {};
    const now = new Date();
    
    if (startDate && endDate) {
      dateFilter = {
        createdAt: {
          $gte: new Date(startDate),
          $lte: new Date(endDate)
        }
      };
    } else {
      let daysBack;
      switch (period) {
        case '7d':
          daysBack = 7;
          break;
        case '30d':
          daysBack = 30;
          break;
        case '90d':
          daysBack = 90;
          break;
        case '1y':
          daysBack = 365;
          break;
        default:
          daysBack = 30;
      }
      
      const startOfPeriod = new Date(now.getTime() - (daysBack * 24 * 60 * 60 * 1000));
      dateFilter = {
        createdAt: { $gte: startOfPeriod }
      };
    }

    // Get detailed export data
    const exportData = {
      company: {
        name: company.companyName,
        id: company._id,
        exportDate: new Date(),
        period,
        dateRange: {
          start: dateFilter.createdAt?.$gte || null,
          end: dateFilter.createdAt?.$lte || now
        }
      },
      internships: [],
      applications: [],
      teamMembers: []
    };

    // Get internships data
    if (metrics === 'all' || metrics.includes('internships')) {
      exportData.internships = await Internship.find({
        companyId: company._id,
        ...dateFilter
      }).select('title type status location duration compensation requirements applicationProcess createdAt updatedAt').lean();
    }

    // Get applications data
    if (metrics === 'all' || metrics.includes('applications')) {
      exportData.applications = await Application.find({
        companyId: company._id,
        ...dateFilter
      })
      .populate('internshipId', 'title')
      .populate('studentId', 'firstName lastName email')
      .select('status appliedAt reviewedAt notes createdAt updatedAt')
      .lean();
    }

    // Get team members data
    if (metrics === 'all' || metrics.includes('team')) {
      exportData.teamMembers = await TeamMember.find({
        companyId: company._id,
        isDeleted: false
      }).select('firstName lastName email position department role status joinedDate lastActive').lean();
    }

    // Format based on requested format
    if (format === 'csv') {
      // For CSV, we'll return a simplified flat structure
      const csvData = {
        internships: exportData.internships.map(internship => ({
          title: internship.title,
          type: internship.type,
          status: internship.status,
          location: internship.location?.city || 'Not specified',
          duration: internship.duration?.months || 'Not specified',
          compensation: internship.compensation?.amount || 'Not specified',
          createdAt: internship.createdAt,
          updatedAt: internship.updatedAt
        })),
        applications: exportData.applications.map(app => ({
          internshipTitle: app.internshipId?.title || 'Unknown',
          studentName: app.studentId ? `${app.studentId.firstName} ${app.studentId.lastName}` : 'Unknown',
          studentEmail: app.studentId?.email || 'Unknown',
          status: app.status,
          appliedAt: app.appliedAt,
          reviewedAt: app.reviewedAt,
          createdAt: app.createdAt
        })),
        teamMembers: exportData.teamMembers.map(member => ({
          name: `${member.firstName} ${member.lastName}`,
          email: member.email,
          position: member.position,
          department: member.department,
          role: member.role,
          status: member.status,
          joinedDate: member.joinedDate,
          lastActive: member.lastActive
        }))
      };

      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename="analytics-${company.companyName}-${period}.json"`);
      return res.json(csvData);
    }

    // Default JSON format
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="analytics-${company.companyName}-${period}.json"`);
    res.json({
      message: 'Analytics data exported successfully',
      data: exportData
    });

  } catch (error) {
    console.error('Export analytics error:', error);
    res.status(500).json({
      message: 'Server error while exporting analytics data',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});


// Settings Routes

// @route   GET /api/companies/settings
// @desc    Get company settings
// @access  Private (Company)
router.get('/settings', authenticateToken, requireRole('Company'), async (req, res) => {
  try {
    // Get company ID from authenticated user
    const company = await Company.findOne({ userId: req.user._id });
    
    if (!company) {
      return res.status(404).json({
        message: 'Company profile not found',
        details: 'No company profile associated with this user account'
      });
    }

    // Get user account settings
    const user = await User.findById(req.user._id).select('-password');

    if (!user) {
      return res.status(404).json({
        message: 'User account not found'
      });
    }

    // Prepare settings data
    const settings = {
      // Account Settings
      account: {
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        accountStatus: user.accountStatus,
        emailVerified: user.emailVerified,
        phoneVerified: user.phoneVerified,
        twoFactorEnabled: user.twoFactorEnabled || false,
        lastLogin: user.lastLogin,
        createdAt: user.createdAt
      },
      
      // Company Profile Settings
      profile: {
        companyName: company.companyName,
        description: company.description,
        industry: company.industry,
        companySize: company.companySize,
        foundedYear: company.foundedYear,
        website: company.website,
        logo: company.logo,
        contactEmail: company.contactEmail,
        contactPhone: company.contactPhone,
        address: company.address,
        socialMedia: company.socialMedia,
        registrationNumber: company.registrationNumber,
        taxId: company.taxId
      },
      
      // Notification Settings
      notifications: {
        emailNotifications: {
          newApplications: company.settings?.notifications?.newApplications !== false,
          applicationUpdates: company.settings?.notifications?.applicationUpdates !== false,
          internshipExpiry: company.settings?.notifications?.internshipExpiry !== false,
          teamUpdates: company.settings?.notifications?.teamUpdates !== false,
          systemUpdates: company.settings?.notifications?.systemUpdates !== false,
          marketingEmails: company.settings?.notifications?.marketingEmails !== false
        },
        pushNotifications: {
          enabled: company.settings?.pushNotifications?.enabled !== false,
          newApplications: company.settings?.pushNotifications?.newApplications !== false,
          urgentUpdates: company.settings?.pushNotifications?.urgentUpdates !== false
        },
        smsNotifications: {
          enabled: company.settings?.smsNotifications?.enabled || false,
          urgentOnly: company.settings?.smsNotifications?.urgentOnly !== false
        }
      },
      
      // Privacy Settings
      privacy: {
        profileVisibility: company.settings?.privacy?.profileVisibility || 'public',
        showContactInfo: company.settings?.privacy?.showContactInfo !== false,
        allowDirectMessages: company.settings?.privacy?.allowDirectMessages !== false,
        dataRetention: company.settings?.privacy?.dataRetention || '2years'
      },
      
      // Application Settings
      application: {
        autoRejectAfterDays: company.settings?.application?.autoRejectAfterDays || null,
        requireCoverLetter: company.settings?.application?.requireCoverLetter !== false,
        allowWithdrawal: company.settings?.application?.allowWithdrawal !== false,
        sendConfirmationEmail: company.settings?.application?.sendConfirmationEmail !== false
      },
      
      // Integration Settings
      integrations: {
        calendar: {
          enabled: company.settings?.integrations?.calendar?.enabled || false,
          provider: company.settings?.integrations?.calendar?.provider || null,
          syncInterviews: company.settings?.integrations?.calendar?.syncInterviews || false
        },
        ats: {
          enabled: company.settings?.integrations?.ats?.enabled || false,
          provider: company.settings?.integrations?.ats?.provider || null,
          syncApplications: company.settings?.integrations?.ats?.syncApplications || false
        }
      },
      
      // Security Settings
      security: {
        sessionTimeout: company.settings?.security?.sessionTimeout || 30,
        ipWhitelist: company.settings?.security?.ipWhitelist || [],
        requireTwoFactor: company.settings?.security?.requireTwoFactor || false,
        passwordPolicy: {
          minLength: 8,
          requireUppercase: true,
          requireNumbers: true,
          requireSymbols: true
        }
      }
    };

    res.json({
      message: 'Settings retrieved successfully',
      settings
    });

  } catch (error) {
    console.error('Get settings error:', error);
    res.status(500).json({
      message: 'Server error while retrieving settings',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   PUT /api/companies/settings
// @desc    Update company settings
// @access  Private (Company)
router.put('/settings', authenticateToken, requireRole('Company'), async (req, res) => {
  try {
    const {
      notifications = {},
      privacy = {},
      application = {},
      integrations = {},
      security = {}
    } = req.body;

    // Get company ID from authenticated user
    const company = await Company.findOne({ userId: req.user._id });
    
    if (!company) {
      return res.status(404).json({
        message: 'Company profile not found',
        details: 'No company profile associated with this user account'
      });
    }

    // Initialize settings object if it doesn't exist
    if (!company.settings) {
      company.settings = {};
    }

    // Update notification settings
    if (Object.keys(notifications).length > 0) {
      company.settings.notifications = {
        ...company.settings.notifications,
        ...notifications
      };
    }

    // Update privacy settings
    if (Object.keys(privacy).length > 0) {
      // Validate privacy settings
      if (privacy.profileVisibility && !['public', 'private', 'verified-only'].includes(privacy.profileVisibility)) {
        return res.status(400).json({
          message: 'Invalid profile visibility setting'
        });
      }

      if (privacy.dataRetention && !['1year', '2years', '5years', 'indefinite'].includes(privacy.dataRetention)) {
        return res.status(400).json({
          message: 'Invalid data retention setting'
        });
      }

      company.settings.privacy = {
        ...company.settings.privacy,
        ...privacy
      };
    }

    // Update application settings
    if (Object.keys(application).length > 0) {
      // Validate application settings
      if (application.autoRejectAfterDays && (application.autoRejectAfterDays < 1 || application.autoRejectAfterDays > 365)) {
        return res.status(400).json({
          message: 'Auto reject days must be between 1 and 365'
        });
      }

      company.settings.application = {
        ...company.settings.application,
        ...application
      };
    }

    // Update integration settings
    if (Object.keys(integrations).length > 0) {
      company.settings.integrations = {
        ...company.settings.integrations,
        ...integrations
      };
    }

    // Update security settings
    if (Object.keys(security).length > 0) {
      // Validate security settings
      if (security.sessionTimeout && (security.sessionTimeout < 5 || security.sessionTimeout > 480)) {
        return res.status(400).json({
          message: 'Session timeout must be between 5 and 480 minutes'
        });
      }

      if (security.ipWhitelist && !Array.isArray(security.ipWhitelist)) {
        return res.status(400).json({
          message: 'IP whitelist must be an array'
        });
      }

      company.settings.security = {
        ...company.settings.security,
        ...security
      };
    }

    // Save updated settings
    await company.save();

    res.json({
      message: 'Settings updated successfully',
      settings: company.settings
    });

  } catch (error) {
    console.error('Update settings error:', error);
    
    if (error.name === 'ValidationError') {
      const validationErrors = Object.keys(error.errors).map(key => ({
        field: key,
        message: error.errors[key].message
      }));
      
      return res.status(400).json({
        message: 'Validation failed',
        details: validationErrors
      });
    }
    
    res.status(500).json({
      message: 'Server error while updating settings',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   PUT /api/companies/settings/password
// @desc    Change password
// @access  Private (Company)
router.put('/settings/password', authenticateToken, requireRole('Company'), async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    // Validation
    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        message: 'Current password, new password, and confirmation are required'
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        message: 'New password and confirmation do not match'
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        message: 'New password must be at least 8 characters long'
      });
    }

    // Password strength validation
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/;
    if (!passwordRegex.test(newPassword)) {
      return res.status(400).json({
        message: 'New password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'
      });
    }

    // Get user
    const user = await User.findById(req.user._id);
    
    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    // Verify current password
    const bcrypt = require('bcryptjs');
    const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
    
    if (!isCurrentPasswordValid) {
      return res.status(400).json({
        message: 'Current password is incorrect'
      });
    }

    // Check if new password is different from current
    const isSamePassword = await bcrypt.compare(newPassword, user.password);
    if (isSamePassword) {
      return res.status(400).json({
        message: 'New password must be different from current password'
      });
    }

    // Hash new password
    const saltRounds = 12;
    const hashedNewPassword = await bcrypt.hash(newPassword, saltRounds);

    // Update password
    user.password = hashedNewPassword;
    user.passwordChangedAt = new Date();
    await user.save();

    res.json({
      message: 'Password changed successfully',
      passwordChangedAt: user.passwordChangedAt
    });

  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      message: 'Server error while changing password',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   POST /api/companies/settings/2fa/enable
// @desc    Enable two-factor authentication
// @access  Private (Company)
router.post('/settings/2fa/enable', authenticateToken, requireRole('Company'), async (req, res) => {
  try {
    const { password, backupCodes = [] } = req.body;

    // Validation
    if (!password) {
      return res.status(400).json({
        message: 'Password is required to enable two-factor authentication'
      });
    }

    // Get user
    const user = await User.findById(req.user._id);
    
    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    // Verify password
    const bcrypt = require('bcryptjs');
    const isPasswordValid = await bcrypt.compare(password, user.password);
    
    if (!isPasswordValid) {
      return res.status(400).json({
        message: 'Password is incorrect'
      });
    }

    // Check if 2FA is already enabled
    if (user.twoFactorEnabled) {
      return res.status(400).json({
        message: 'Two-factor authentication is already enabled'
      });
    }

    // Generate backup codes if not provided
    let generatedBackupCodes = backupCodes;
    if (generatedBackupCodes.length === 0) {
      const crypto = require('crypto');
      for (let i = 0; i < 10; i++) {
        generatedBackupCodes.push(crypto.randomBytes(4).toString('hex').toUpperCase());
      }
    }

    // Enable 2FA
    user.twoFactorEnabled = true;
    user.twoFactorBackupCodes = generatedBackupCodes;
    user.twoFactorEnabledAt = new Date();
    await user.save();

    res.json({
      message: 'Two-factor authentication enabled successfully',
      backupCodes: generatedBackupCodes,
      enabledAt: user.twoFactorEnabledAt
    });

  } catch (error) {
    console.error('Enable 2FA error:', error);
    res.status(500).json({
      message: 'Server error while enabling two-factor authentication',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   POST /api/companies/settings/2fa/disable
// @desc    Disable two-factor authentication
// @access  Private (Company)
router.post('/settings/2fa/disable', authenticateToken, requireRole('Company'), async (req, res) => {
  try {
    const { password } = req.body;

    // Validation
    if (!password) {
      return res.status(400).json({
        message: 'Password is required to disable two-factor authentication'
      });
    }

    // Get user
    const user = await User.findById(req.user._id);
    
    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    // Verify password
    const bcrypt = require('bcryptjs');
    const isPasswordValid = await bcrypt.compare(password, user.password);
    
    if (!isPasswordValid) {
      return res.status(400).json({
        message: 'Password is incorrect'
      });
    }

    // Check if 2FA is enabled
    if (!user.twoFactorEnabled) {
      return res.status(400).json({
        message: 'Two-factor authentication is not enabled'
      });
    }

    // Disable 2FA
    user.twoFactorEnabled = false;
    user.twoFactorBackupCodes = [];
    user.twoFactorDisabledAt = new Date();
    await user.save();

    res.json({
      message: 'Two-factor authentication disabled successfully',
      disabledAt: user.twoFactorDisabledAt
    });

  } catch (error) {
    console.error('Disable 2FA error:', error);
    res.status(500).json({
      message: 'Server error while disabling two-factor authentication',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   POST /api/companies/settings/2fa/regenerate-codes
// @desc    Regenerate two-factor authentication backup codes
// @access  Private (Company)
router.post('/settings/2fa/regenerate-codes', authenticateToken, requireRole('Company'), async (req, res) => {
  try {
    const { password } = req.body;

    // Validation
    if (!password) {
      return res.status(400).json({
        message: 'Password is required to regenerate backup codes'
      });
    }

    // Get user
    const user = await User.findById(req.user._id);
    
    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    // Verify password
    const bcrypt = require('bcryptjs');
    const isPasswordValid = await bcrypt.compare(password, user.password);
    
    if (!isPasswordValid) {
      return res.status(400).json({
        message: 'Password is incorrect'
      });
    }

    // Check if 2FA is enabled
    if (!user.twoFactorEnabled) {
      return res.status(400).json({
        message: 'Two-factor authentication is not enabled'
      });
    }

    // Generate new backup codes
    const crypto = require('crypto');
    const newBackupCodes = [];
    for (let i = 0; i < 10; i++) {
      newBackupCodes.push(crypto.randomBytes(4).toString('hex').toUpperCase());
    }

    // Update backup codes
    user.twoFactorBackupCodes = newBackupCodes;
    user.backupCodesRegeneratedAt = new Date();
    await user.save();

    res.json({
      message: 'Backup codes regenerated successfully',
      backupCodes: newBackupCodes,
      regeneratedAt: user.backupCodesRegeneratedAt
    });

  } catch (error) {
    console.error('Regenerate backup codes error:', error);
    res.status(500).json({
      message: 'Server error while regenerating backup codes',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

