const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Student = require('../models/Student');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { studentRegistrationValidation } = require('../utils/validation');

// @route   POST /api/students/register
// @desc    Register a new student
// @access  Public
router.post('/register', studentRegistrationValidation, async (req, res) => {
  try {
    const {
      email,
      password,
      firstName,
      lastName,
      phoneNumber,
      nationalId,
      dateOfBirth,
      gender,
      address,
      academic
    } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    // Check if national ID already exists
    const existingStudent = await Student.findOne({ nationalId });
    if (existingStudent) {
      return res.status(400).json({ message: 'Student with this National ID already exists' });
    }

    // Create user account
    const user = new User({
      email,
      password,
      firstName,
      lastName,
      phoneNumber,
      role: 'Student'
    });

    await user.save();

    // Create student profile
    const student = new Student({
      userId: user._id,
      nationalId,
      dateOfBirth: new Date(dateOfBirth),
      gender,
      address,
      academic,
      languages: [{ name: 'Kinyarwanda', proficiency: 'Native' }] // Default for Rwanda
    });

    // Calculate initial profile completeness
    student.calculateProfileCompleteness();
    await student.save();

    res.status(201).json({
      message: 'Student registration successful. Please wait for admin approval.',
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName,
        accountStatus: user.accountStatus
      },
      student: {
        id: student._id,
        profileCompleteness: student.profileCompleteness
      }
    });
  } catch (error) {
    console.error('Student registration error:', error);
    res.status(500).json({ message: 'Server error during registration' });
  }
});

// @route   GET /api/students/profile
// @desc    Get student profile
// @access  Private (Student)
router.get('/profile', authenticateToken, requireRole('Student'), async (req, res) => {
  try {
    const student = await Student.findOne({ userId: req.user._id })
      .populate('userId', 'firstName lastName email phoneNumber profilePicture')
      .populate('academic.institutionId', 'officialName');

    if (!student) {
      return res.status(404).json({ message: 'Student profile not found' });
    }

    res.json(student);
  } catch (error) {
    console.error('Get student profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/students/profile
// @desc    Update student profile
// @access  Private (Student)
router.put('/profile', authenticateToken, requireRole('Student'), async (req, res) => {
  try {
    const incoming = req.body || {};

    // Prevent immutable fields updates
    delete incoming.userId;
    delete incoming.nationalId;

    // Split updates between User and Student models
    const userUpdates = {};
    const studentUpdates = {};

    // Fields that belong to User
    const userFields = ['firstName', 'lastName', 'phoneNumber', 'profilePicture'];

    // Map flat UI fields to Student schema
    // Address: UI uses address string, store in addressLine and keep nested address intact if provided
    if (incoming.address) {
      studentUpdates.addressLine = incoming.address;
    }
    if (incoming.dateOfBirth) {
      studentUpdates.dateOfBirth = new Date(incoming.dateOfBirth);
    }

    // Academic
    const academic = {};
    if (incoming.school) academic.institutionName = incoming.school;
    if (incoming.program) academic.programOfStudy = incoming.program;
    if (incoming.graduationYear) {
      // store as expectedGraduation date at end of year for better semantics
      const year = parseInt(incoming.graduationYear, 10);
      if (!Number.isNaN(year)) academic.expectedGraduation = new Date(year, 11, 31);
    }
    if (incoming.studentId) academic.studentId = incoming.studentId;
    if (Object.keys(academic).length > 0) studentUpdates.academic = academic;

    // GPA
    if (incoming.gpa !== undefined && incoming.gpa !== '') {
      studentUpdates['academic.gpa'] = Number(incoming.gpa);
    }

    // Skills (array of strings in UI → array of {name, level})
    if (Array.isArray(incoming.skills)) {
      studentUpdates.skills = incoming.skills.map((name) => ({ name, level: 'Beginner' }));
    }

    // Bio, resume, portfolio
    if (incoming.bio !== undefined) studentUpdates.bio = incoming.bio;
    if (incoming.resume !== undefined) studentUpdates.resume = incoming.resume;
    if (incoming.portfolio !== undefined) studentUpdates.portfolio = incoming.portfolio;

    // Social links
    const socialMedia = {};
    if (incoming.linkedIn !== undefined) socialMedia.linkedIn = incoming.linkedIn;
    if (incoming.github !== undefined) socialMedia.github = incoming.github;
    if (Object.keys(socialMedia).length > 0) studentUpdates.socialMedia = socialMedia;

    // Emergency contact
    const emergencyContact = {};
    if (incoming.emergencyContact !== undefined) emergencyContact.name = incoming.emergencyContact;
    if (incoming.emergencyPhone !== undefined) emergencyContact.phone = incoming.emergencyPhone;
    if (Object.keys(emergencyContact).length > 0) studentUpdates.emergencyContact = emergencyContact;

    // Extract user updates
    Object.keys(incoming).forEach((key) => {
      if (userFields.includes(key)) userUpdates[key] = incoming[key];
    });

    // Persist user updates first
    if (Object.keys(userUpdates).length > 0) {
      await User.findByIdAndUpdate(
        req.user._id,
        { ...userUpdates, updatedAt: new Date() },
        { new: true, runValidators: true }
      );
    }

    // Apply student updates
    const student = await Student.findOneAndUpdate(
      { userId: req.user._id },
      { $set: { ...studentUpdates }, updatedAt: new Date() },
      { new: true, runValidators: true }
    ).populate('userId', 'firstName lastName email phoneNumber profilePicture');

    if (!student) {
      return res.status(404).json({ message: 'Student profile not found' });
    }

    // Recalculate profile completeness
    student.calculateProfileCompleteness();
    await student.save();

    res.json({
      message: 'Profile updated successfully',
      student
    });
  } catch (error) {
    console.error('Update student profile error:', error);
    res.status(500).json({ message: 'Server error during profile update' });
  }
});

// @route   POST /api/students/skills
// @desc    Add skill to student profile
// @access  Private (Student)
router.post('/skills', authenticateToken, requireRole('Student'), async (req, res) => {
  try {
    const { name, level } = req.body;

    if (!name || !level) {
      return res.status(400).json({ message: 'Skill name and level are required' });
    }

    const student = await Student.findOne({ userId: req.user._id });
    if (!student) {
      return res.status(404).json({ message: 'Student profile not found' });
    }

    // Check if skill already exists
    const existingSkill = student.skills.find(skill => 
      skill.name.toLowerCase() === name.toLowerCase()
    );

    if (existingSkill) {
      return res.status(400).json({ message: 'Skill already exists' });
    }

    student.skills.push({ name, level });
    student.calculateProfileCompleteness();
    await student.save();

    res.json({
      message: 'Skill added successfully',
      skills: student.skills
    });
  } catch (error) {
    console.error('Add skill error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/students/skills/:skillId
// @desc    Update skill in student profile
// @access  Private (Student)
router.put('/skills/:skillId', authenticateToken, requireRole('Student'), async (req, res) => {
  try {
    const { name, level } = req.body;
    const { skillId } = req.params;

    const student = await Student.findOne({ userId: req.user._id });
    if (!student) {
      return res.status(404).json({ message: 'Student profile not found' });
    }

    const skill = student.skills.id(skillId);
    if (!skill) {
      return res.status(404).json({ message: 'Skill not found' });
    }

    if (name) skill.name = name;
    if (level) skill.level = level;

    await student.save();

    res.json({
      message: 'Skill updated successfully',
      skills: student.skills
    });
  } catch (error) {
    console.error('Update skill error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/students/skills/:skillId
// @desc    Remove skill from student profile
// @access  Private (Student)
router.delete('/skills/:skillId', authenticateToken, requireRole('Student'), async (req, res) => {
  try {
    const { skillId } = req.params;

    const student = await Student.findOne({ userId: req.user._id });
    if (!student) {
      return res.status(404).json({ message: 'Student profile not found' });
    }

    student.skills.id(skillId).remove();
    await student.save();

    res.json({
      message: 'Skill removed successfully',
      skills: student.skills
    });
  } catch (error) {
    console.error('Remove skill error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/students/work-experience
// @desc    Add work experience to student profile
// @access  Private (Student)
router.post('/work-experience', authenticateToken, requireRole('Student'), async (req, res) => {
  try {
    const { company, position, startDate, endDate, description, isCurrentJob } = req.body;

    if (!company || !position || !startDate) {
      return res.status(400).json({ message: 'Company, position, and start date are required' });
    }

    const student = await Student.findOne({ userId: req.user._id });
    if (!student) {
      return res.status(404).json({ message: 'Student profile not found' });
    }

    student.workExperience.push({
      company,
      position,
      startDate: new Date(startDate),
      endDate: endDate ? new Date(endDate) : null,
      description,
      isCurrentJob: isCurrentJob || false
    });

    student.calculateProfileCompleteness();
    await student.save();

    res.json({
      message: 'Work experience added successfully',
      workExperience: student.workExperience
    });
  } catch (error) {
    console.error('Add work experience error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/students
// @desc    Get all students (Admin/School only)
// @access  Private (Admin/School)
router.get('/', authenticateToken, requireRole(['Admin', 'School']), async (req, res) => {
  try {
    const { page = 1, limit = 10, search, program, year, verified } = req.query;
    
    const query = {};
    
    // If school user, only show their students
    if (req.user.role === 'School') {
      // In a real implementation, you'd get the school's ID and filter by institutionId
      // For now, we'll show all students
    }
    
    if (search) {
      // Search in user data
      const users = await User.find({
        role: 'Student',
        $or: [
          { firstName: { $regex: search, $options: 'i' } },
          { lastName: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } }
        ]
      }).select('_id');
      
      query.userId = { $in: users.map(u => u._id) };
    }
    
    if (program) {
      query['academic.programOfStudy'] = { $regex: program, $options: 'i' };
    }
    
    if (year) {
      query['academic.yearOfStudy'] = parseInt(year);
    }
    
    if (verified !== undefined) {
      query['verificationStatus.profileVerified'] = verified === 'true';
    }

    const students = await Student.find(query)
      .populate('userId', 'firstName lastName email phoneNumber accountStatus')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const total = await Student.countDocuments(query);

    res.json({
      students,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get students error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;


// @route   GET /api/students/dashboard
// @desc    Get student dashboard data
// @access  Private (Student)
router.get('/dashboard', authenticateToken, requireRole('Student'), async (req, res) => {
  try {
    // Get student profile
    const student = await Student.findOne({ userId: req.user._id });
    
    if (!student) {
      return res.status(404).json({
        message: 'Student profile not found',
        details: 'No student profile associated with this user account'
      });
    }

    // Get dashboard statistics
    const Application = require('../models/Application');
    const Internship = require('../models/Internship');
    const Company = require('../models/Company');

    const [
      totalApplications,
      interviewsCount,
      offersCount,
      savedInternshipsCount,
      recentApplications,
      recommendedInternships
    ] = await Promise.all([
      // Total applications count
      Application.countDocuments({ studentId: student._id }),
      
      // Interviews count (applications with interview status)
      Application.countDocuments({ 
        studentId: student._id, 
        status: { $in: ['Interview Scheduled', 'Interviewed'] }
      }),
      
      // Offers count (accepted applications)
      Application.countDocuments({ 
        studentId: student._id, 
        status: 'Accepted'
      }),
      
      // Saved internships count
      student.savedInternships ? student.savedInternships.length : 0,
      
      // Recent applications (last 5)
      Application.find({ studentId: student._id })
        .populate({
          path: 'internshipId',
          select: 'title companyId',
          populate: {
            path: 'companyId',
            select: 'companyName logo'
          }
        })
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
      
      // Recommended internships based on student profile
      getRecommendedInternships(student)
    ]);

    // Calculate weekly changes for stats
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    const [
      weeklyApplications,
      weeklyInterviews,
      weeklyOffers
    ] = await Promise.all([
      Application.countDocuments({ 
        studentId: student._id,
        createdAt: { $gte: oneWeekAgo }
      }),
      Application.countDocuments({ 
        studentId: student._id,
        status: { $in: ['Interview Scheduled', 'Interviewed'] },
        updatedAt: { $gte: oneWeekAgo }
      }),
      Application.countDocuments({ 
        studentId: student._id,
        status: 'Accepted',
        updatedAt: { $gte: oneWeekAgo }
      })
    ]);

    // Format recent applications
    const formattedRecentApplications = recentApplications.map(app => ({
      id: app._id,
      company: app.internshipId?.companyId?.companyName || 'Unknown Company',
      position: app.internshipId?.title || 'Unknown Position',
      status: app.status,
      appliedDate: app.createdAt,
      logo: app.internshipId?.companyId?.logo || null,
      internshipId: app.internshipId?._id
    }));

    // Dashboard data
    const dashboardData = {
      stats: {
        applications: totalApplications,
        interviews: interviewsCount,
        offers: offersCount,
        savedInternships: savedInternshipsCount,
        weeklyChanges: {
          applications: weeklyApplications,
          interviews: weeklyInterviews,
          offers: weeklyOffers
        }
      },
      recentApplications: formattedRecentApplications,
      recommendedInternships: recommendedInternships,
      profile: {
        firstName: req.user.firstName,
        lastName: req.user.lastName,
        email: req.user.email,
        profileCompletion: student.profileCompleteness || 0,
        university: student.academic?.institutionId || 'Not specified',
        fieldOfStudy: student.academic?.programOfStudy || 'Not specified',
        graduationYear: student.academic?.expectedGraduation || 'Not specified'
      }
    };

    res.json({
      message: 'Dashboard data retrieved successfully',
      data: dashboardData
    });

  } catch (error) {
    console.error('Get student dashboard error:', error);
    res.status(500).json({
      message: 'Server error while retrieving dashboard data',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   GET /api/students/applications
// @desc    Get student applications
// @access  Private (Student)
router.get('/applications', authenticateToken, requireRole('Student'), async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      status = 'all',
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const student = await Student.findOne({ userId: req.user._id });
    
    if (!student) {
      return res.status(404).json({
        message: 'Student profile not found'
      });
    }

    const Application = require('../models/Application');

    // Build filter
    const filter = { studentId: student._id };
    if (status !== 'all') {
      filter.status = status;
    }

    // Build sort
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Get applications with pagination
    const applications = await Application.find(filter)
      .populate({
        path: 'internshipId',
        select: 'title description companyId location type duration compensation requirements',
        populate: {
          path: 'companyId',
          select: 'companyName logo industry website'
        }
      })
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();

    // Get total count
    const total = await Application.countDocuments(filter);

    // Format applications
    const formattedApplications = applications.map(app => ({
      id: app._id,
      internship: {
        id: app.internshipId?._id,
        title: app.internshipId?.title,
        description: app.internshipId?.description,
        location: app.internshipId?.location,
        type: app.internshipId?.type,
        duration: app.internshipId?.duration,
        compensation: app.internshipId?.compensation
      },
      company: {
        id: app.internshipId?.companyId?._id,
        name: app.internshipId?.companyId?.companyName,
        logo: app.internshipId?.companyId?.logo,
        industry: app.internshipId?.companyId?.industry,
        website: app.internshipId?.companyId?.website
      },
      status: app.status,
      appliedAt: app.createdAt,
      reviewedAt: app.reviewedAt,
      notes: app.notes,
      documents: app.documents
    }));

    res.json({
      message: 'Applications retrieved successfully',
      applications: formattedApplications,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Get student applications error:', error);
    res.status(500).json({
      message: 'Server error while retrieving applications',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   POST /api/students/internships/:id/save
// @desc    Save/unsave an internship
// @access  Private (Student)
router.post('/internships/:id/save', authenticateToken, requireRole('Student'), async (req, res) => {
  try {
    const internshipId = req.params.id;
    
    const Internship = require('../models/Internship');
    
    // Verify internship exists
    const internship = await Internship.findById(internshipId);
    if (!internship) {
      return res.status(404).json({
        message: 'Internship not found'
      });
    }

    const student = await Student.findOne({ userId: req.user._id });
    if (!student) {
      return res.status(404).json({
        message: 'Student profile not found'
      });
    }

    // Initialize savedInternships array if it doesn't exist
    if (!student.savedInternships) {
      student.savedInternships = [];
    }

    // Check if internship is already saved
    const isAlreadySaved = student.savedInternships.some(
      savedId => savedId.toString() === internshipId
    );

    let action;
    if (isAlreadySaved) {
      // Remove from saved internships
      student.savedInternships = student.savedInternships.filter(
        savedId => savedId.toString() !== internshipId
      );
      action = 'removed';
    } else {
      // Add to saved internships
      student.savedInternships.push(internshipId);
      action = 'saved';
    }

    await student.save();

    res.json({
      message: `Internship ${action} successfully`,
      saved: action === 'saved',
      totalSaved: student.savedInternships.length
    });

  } catch (error) {
    console.error('Save internship error:', error);
    res.status(500).json({
      message: 'Server error while saving internship',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   GET /api/students/saved-internships
// @desc    Get saved internships
// @access  Private (Student)
router.get('/saved-internships', authenticateToken, requireRole('Student'), async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const student = await Student.findOne({ userId: req.user._id })
      .populate({
        path: 'savedInternships',
        populate: {
          path: 'companyId',
          select: 'companyName logo industry'
        }
      });
    
    if (!student) {
      return res.status(404).json({
        message: 'Student profile not found'
      });
    }

    // Get saved internships with pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const savedInternships = student.savedInternships ? student.savedInternships.slice(startIndex, endIndex) : [];

    res.json({
      message: 'Saved internships retrieved successfully',
      internships: savedInternships,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil((student.savedInternships?.length || 0) / limit),
        totalItems: student.savedInternships?.length || 0,
        itemsPerPage: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Get saved internships error:', error);
    res.status(500).json({
      message: 'Server error while retrieving saved internships',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Helper function to get recommended internships
async function getRecommendedInternships(student) {
  try {
    const Internship = require('../models/Internship');
    const Application = require('../models/Application');
    
    // Build recommendation query based on student profile
    const matchCriteria = {};
    
    // Match by field of study
    if (student.academic?.programOfStudy) {
      matchCriteria['requirements.education.fieldOfStudy'] = {
        $in: [student.academic.programOfStudy]
      };
    }

    // Match by skills
    if (student.skills && student.skills.length > 0) {
      const studentSkillNames = student.skills.map(skill => skill.name);
      matchCriteria["requirements.skills.name"] = {
        $in: studentSkillNames
      };
    }

    // Get active internships
    matchCriteria.status = 'Active';
    matchCriteria['applicationProcess.deadline'] = { $gte: new Date() };

    // Exclude already applied internships
    const appliedInternshipIds = await Application.find({ 
      studentId: student._id 
    }).distinct('internshipId');

    if (appliedInternshipIds.length > 0) {
      matchCriteria._id = { $nin: appliedInternshipIds };
    }

    const recommendedInternships = await Internship.find(matchCriteria)
      .populate('companyId', 'companyName logo industry')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    // Calculate match scores and format
    return recommendedInternships.map(internship => {
      let matchScore = 50; // Base score

      // Increase score for field of study match
      if (student.academic?.programOfStudy && 
          internship.requirements?.education?.fieldOfStudy?.includes(student.academic.programOfStudy)) {
        matchScore += 30;
      }

      // Increase score for skills match
      if (student.skills && internship.requirements?.skills) {
        const studentSkillNames = student.skills.map(skill => skill.name);
        const matchingSkills = studentSkillNames.filter(skill => 
          internship.requirements.skills.includes(skill)
        );
        matchScore += Math.min(matchingSkills.length * 5, 20);
      }

      // Check if internship is saved
      const isSaved = student.savedInternships && 
        student.savedInternships.some(savedId => 
          savedId.toString() === internship._id.toString()
        );

      return {
        id: internship._id,
        company: internship.companyId?.companyName || 'Unknown Company',
        position: internship.title,
        location: internship.location?.city || 'Remote',
        type: internship.type,
        duration: internship.duration?.months ? `${internship.duration.months} months` : 'Not specified',
        matchScore: Math.min(matchScore, 100),
        logo: internship.companyId?.logo || null,
        saved: isSaved,
        internshipId: internship._id
      };
    });

  } catch (error) {
    console.error('Error getting recommended internships:', error);
    return [];
  }
}

// @route   GET /api/students/recommendations
// @desc    Get personalized internship recommendations for student
// @access  Private (Student)
router.get('/recommendations', authenticateToken, requireRole('Student'), async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 12,
      industry = '',
      location = '',
      type = '',
      duration = ''
    } = req.query;

    const student = await Student.findOne({ userId: req.user._id });
    
    if (!student) {
      return res.status(404).json({
        message: 'Student profile not found'
      });
    }

    // Get recommended internships
    const recommendedInternships = await getRecommendedInternships(student);
    
    // Apply additional filters if provided
    let filteredInternships = recommendedInternships;
    
    if (industry) {
      filteredInternships = filteredInternships.filter(internship => 
        internship.industry?.toLowerCase().includes(industry.toLowerCase())
      );
    }
    
    if (location) {
      filteredInternships = filteredInternships.filter(internship => 
        internship.location?.toLowerCase().includes(location.toLowerCase())
      );
    }
    
    if (type) {
      filteredInternships = filteredInternships.filter(internship => 
        internship.type?.toLowerCase() === type.toLowerCase()
      );
    }
    
    if (duration) {
      const durationMonths = parseInt(duration);
      filteredInternships = filteredInternships.filter(internship => {
        const internshipDuration = parseInt(internship.duration?.split(' ')[0]) || 0;
        return Math.abs(internshipDuration - durationMonths) <= 1; // Allow 1 month tolerance
      });
    }

    // Apply pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedInternships = filteredInternships.slice(startIndex, endIndex);

    // Get additional internship details for each recommendation
    const Internship = require('../models/Internship');
    const detailedInternships = await Promise.all(
      paginatedInternships.map(async (rec) => {
        if (rec.internshipId) {
          const internship = await Internship.findById(rec.internshipId)
            .populate('companyId', 'companyName logo industrySector website')
            .lean();
          
          if (internship) {
            return {
              ...rec,
              id: internship._id,
              title: internship.title,
              description: internship.description,
              requirements: internship.requirements,
              responsibilities: internship.responsibilities,
              benefits: internship.benefits,
              applicationDeadline: internship.applicationProcess?.deadline,
              applicationProcess: internship.applicationProcess,
              company: {
                id: internship.companyId?._id,
                name: internship.companyId?.companyName,
                logo: internship.companyId?.logo,
                industry: internship.companyId?.industrySector,
                website: internship.companyId?.website
              },
              location: {
                type: internship.location?.type,
                city: internship.location?.city,
                province: internship.location?.province,
                address: internship.location?.address
              },
              compensation: internship.compensation,
              duration: internship.duration,
              type: internship.type,
              status: internship.status,
              applicationCount: internship.applicationCount,
              createdAt: internship.createdAt,
              updatedAt: internship.updatedAt
            };
          }
        }
        return rec;
      })
    );

    // Filter out any null results
    const validInternships = detailedInternships.filter(internship => internship);

    res.json({
      message: 'Recommendations retrieved successfully',
      internships: validInternships,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(filteredInternships.length / limit),
        totalItems: filteredInternships.length,
        itemsPerPage: parseInt(limit)
      },
      filters: {
        industry,
        location,
        type,
        duration
      },
      studentProfile: {
        skills: student.skills || [],
        preferredIndustries: student.preferences?.preferredIndustries || [],
        preferredLocations: student.preferences?.preferredLocations || [],
        internshipType: student.preferences?.internshipType || 'Full-time'
      }
    });

  } catch (error) {
    console.error('Get recommendations error:', error);
    res.status(500).json({
      message: 'Server error while retrieving recommendations',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

