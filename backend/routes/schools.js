const express = require('express');
const bcrypt = require('bcryptjs');
const router = express.Router();
const User = require('../models/User');
const School = require('../models/School');
const Student = require('../models/Student');
const Application = require('../models/Application');
const Company = require('../models/Company');
const Internship = require('../models/Internship');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { schoolRegistrationValidation } = require('../utils/validation');
const { sendEmail } = require('../utils/mailer');
const multer = require('multer');
const XLSX = require('xlsx');

// @route   POST /api/schools/register
// @desc    Register a new school
// @access  Public
router.post('/register', schoolRegistrationValidation, async (req, res) => {
  try {
    const {
      email,
      password,
      firstName,
      lastName,
      phoneNumber,
      officialName,
      registrationNumber,
      institutionType,
      description,
      website,
      contact,
      address,
      departments
    } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    // Check if school already exists
    const existingSchool = await School.findOne({
      $or: [
        { officialName },
        { registrationNumber }
      ]
    });
    if (existingSchool) {
      return res.status(400).json({ message: 'School with this name or registration number already exists' });
    }

    // Create user account
    const user = new User({
      email,
      password,
      firstName,
      lastName,
      phoneNumber,
      role: 'School'
    });

    await user.save();

    // Create school profile
    const school = new School({
      userId: user._id,
      officialName,
      registrationNumber,
      institutionType,
      description,
      website,
      contact: contact || {
        primaryContactName: `${firstName} ${lastName}`,
        email,
        phoneNumber
      },
      address,
      departments: departments || []
    });

    // Calculate initial profile completeness
    school.calculateProfileCompleteness();
    await school.save();

    res.status(201).json({
      message: 'School registration successful. Please wait for admin approval.',
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName,
        accountStatus: user.accountStatus
      },
      school: {
        id: school._id,
        officialName: school.officialName,
        profileCompleteness: school.profileCompleteness
      }
    });
  } catch (error) {
    console.error('School registration error:', error);
    res.status(500).json({ message: 'Server error during registration' });
  }
});

// ---------------------- Bulk student registration (CSV/XLSX) ----------------------
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

// @route   POST /api/schools/register-students-bulk
// @desc    Bulk register students from CSV or XLSX (School only)
// @access  Private (School)
router.post('/register-students-bulk', authenticateToken, requireRole('School'), upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    // Identify the school performing this upload
    const school = await School.findOne({ userId: req.user._id });
    if (!school) {
      return res.status(404).json({ message: 'School profile not found' });
    }

    const buffer = req.file.buffer;
    const workbook = XLSX.read(buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' });

    // Validate required headers (case-insensitive) for better feedback
    const requiredHeaders = ['firstname', 'lastname', 'email', 'studentid', 'program', 'graduationyear'];
    const headerRow = (XLSX.utils.sheet_to_json(sheet, { header: 1 }) || [])[0] || [];
    const headerSet = new Set(headerRow.map(h => String(h).toLowerCase().trim()))
    const missingHeaders = requiredHeaders.filter(h => !headerSet.has(h));
    if (missingHeaders.length > 0) {
      return res.status(400).json({ message: `Missing required columns: ${missingHeaders.join(', ')}` });
    }

    // Expected columns (case-insensitive): firstName, lastName, email, phoneNumber, studentId, registrationNumber, nationalId, dateOfBirth, school, program, graduationYear
    const toLowerKeys = (obj) => Object.fromEntries(Object.entries(obj).map(([k, v]) => [k.toLowerCase(), v]));

    const User = require('../models/User');
    const Student = require('../models/Student');

    const results = { created: 0, skipped: 0, errors: [] };

    for (let i = 0; i < rows.length; i++) {
      try {
        const r = toLowerKeys(rows[i]);
        const email = String(r.email || '').trim().toLowerCase();
        if (!email) { results.skipped++; results.errors.push(`Row ${i + 2}: missing email`); continue; }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/i.test(email)) { results.skipped++; results.errors.push(`Row ${i + 2}: invalid email format '${email}'`); continue; }
        const exists = await User.findOne({ email });
        if (exists) { results.skipped++; results.errors.push(`Row ${i + 2}: user with email '${email}' already exists`); continue; }

        // Validate other required fields
        const firstName = String(r.firstname || r.first_name || '').trim();
        const lastName = String(r.lastname || r.last_name || '').trim();
        const studentId = String(r.studentid || '').trim();
        const program = String(r.program || '').trim();
        const gradYearStr = String(r.graduationyear || r.gradyear || '').trim();
        const missing = [];
        if (!firstName) missing.push('firstName');
        if (!lastName) missing.push('lastName');
        if (!studentId) missing.push('studentId');
        if (!program) missing.push('program');
        if (!gradYearStr) missing.push('graduationYear');
        if (missing.length > 0) { results.skipped++; results.errors.push(`Row ${i + 2}: missing ${missing.join(', ')}`); continue; }

        // Ensure studentId is unique within this school
        const studentIdTaken = await Student.findOne({ 'academic.studentId': studentId, 'academic.institutionId': school._id });
        if (studentIdTaken) {
          results.skipped++; results.errors.push(`Row ${i + 2}: studentId '${studentId}' already exists at your institution`); continue;
        }

        const tempPassword = Math.random().toString(36).slice(-12) + 'A1!';
        const newUser = new User({
          email,
          password: tempPassword,
          role: 'Student',
          firstName: firstName || 'Student',
          lastName: lastName || 'User',
          phoneNumber: String(r.phonenumber || r.phone || '').trim() || '000000000',
          accountStatus: 'Approved',
          emailVerified: true
        });
        await newUser.save();

        const parsedGradYear = parseInt(gradYearStr, 10);
        const expectedGradDate = !isNaN(parsedGradYear) ? new Date(`${parsedGradYear}-06-30`) : undefined;
        const dobRaw = String(r.dateofbirth || r.dob || '').trim();
        const parsedDob = dobRaw ? new Date(dobRaw) : undefined;
        if (dobRaw && isNaN(parsedDob?.getTime?.())) {
          results.errors.push(`Row ${i + 2}: invalid dateOfBirth '${dobRaw}', skipping DOB`);
        }

        const studentProfile = new Student({
          userId: newUser._id,
          nationalId: String(r.nationalid || '').trim() || undefined,
          dateOfBirth: isNaN(parsedDob?.getTime?.()) ? undefined : parsedDob,
          academic: {
            institutionId: school._id,
            institutionName: school.officialName,
            programOfStudy: program || undefined,
            yearOfStudy: 1,
            expectedGraduation: expectedGradDate,
            studentId: studentId || undefined,
            registrationNumber: String(r.registrationnumber || '').trim() || undefined
          },
          verificationStatus: {
            profileVerified: true,
            documentsVerified: false,
            schoolVerified: true,
            verifiedBy: req.user._id,
            verificationDate: new Date()
          }
        });
        await studentProfile.save();

        // Optionally link in School.enrolledStudents
        await School.updateOne({ _id: school._id }, { $addToSet: { enrolledStudents: studentProfile._id } });

        results.created++;

        // Send password setup email for bulk row (best-effort)
        try {
          const jwt = require('jsonwebtoken');
          const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
          const setupToken = jwt.sign(
            { email, type: 'password_setup' },
            process.env.JWT_SECRET || 'fallback-secret',
            { expiresIn: '24h' }
          );
          const setupUrl = `${frontendUrl}/auth/set-password?token=${setupToken}&email=${encodeURIComponent(email)}`;
          await sendEmail({
            to: email,
            subject: 'Set your password – Internship Connect Rwanda',
            html: `
              <h2>Welcome to Internship Connect Rwanda</h2>
              <p>Hello ${firstName} ${lastName},</p>
              <p>Your account has been created by your school: <strong>${school.officialName}</strong>.</p>
              <p>Please set your password securely using the link below (valid for 24 hours):</p>
              <p><a href="${setupUrl}">Set Password</a></p>
              <p>If the button does not work, copy and paste this URL into your browser:</p>
              <p>${setupUrl}</p>
            `
          });
        } catch (bulkEmailErr) {
          console.error('Bulk student setup email failed:', bulkEmailErr?.message || bulkEmailErr);
        }
      } catch (rowErr) {
        results.errors.push(`Row ${i + 2}: ${rowErr.message}`);
        results.skipped++;
      }
    }

    return res.json({ message: 'Bulk registration processed', results });
  } catch (error) {
    console.error('Bulk register students error:', error);
    res.status(500).json({ message: 'Server error during bulk registration' });
  }
});

// @route   GET /api/schools/profile
// @desc    Get school profile
// @access  Private (School)
router.get('/profile', authenticateToken, requireRole('School'), async (req, res) => {
  try {
    const school = await School.findOne({ userId: req.user._id })
      .populate('userId', 'firstName lastName email phoneNumber profilePicture')
      .populate('staffMembers.userId', 'firstName lastName email')
      .populate('departments.head', 'firstName lastName');

    if (!school) {
      return res.status(404).json({ message: 'School profile not found' });
    }

    res.json(school);
  } catch (error) {
    console.error('Get school profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/schools/profile
// @desc    Update school profile
// @access  Private (School)
router.put('/profile', authenticateToken, requireRole('School'), async (req, res) => {
  try {
    const updates = req.body;
    delete updates.userId; // Prevent changing userId
    delete updates.registrationNumber; // Prevent changing registration number

    // Separate user updates from school updates
    const userUpdates = {};
    const schoolUpdates = {};

    // Fields that belong to User model
    const userFields = ['firstName', 'lastName', 'phoneNumber', 'profilePicture'];
    
    // Fields that belong to School model
    const schoolFields = [
      'officialName', 'institutionType', 'description', 'website', 
      'contact', 'address', 'departments', 'accreditationStatus',
      'establishedYear', 'totalStudents', 'facultyCount', 'facilities',
      'programs', 'partnerships', 'socialMedia'
    ];

    // Separate the updates
    Object.keys(updates).forEach(key => {
      if (userFields.includes(key)) {
        userUpdates[key] = updates[key];
      } else if (schoolFields.includes(key)) {
        schoolUpdates[key] = updates[key];
      }
    });

    // Update user information if there are user updates
    if (Object.keys(userUpdates).length > 0) {
      await User.findByIdAndUpdate(
        req.user._id,
        { ...userUpdates, updatedAt: new Date() },
        { new: true, runValidators: true }
      );
    }

    // Update school information
    const school = await School.findOneAndUpdate(
      { userId: req.user._id },
      { ...schoolUpdates, updatedAt: new Date() },
      { new: true, runValidators: true }
    ).populate('userId', 'firstName lastName email phoneNumber profilePicture');

    if (!school) {
      return res.status(404).json({ message: 'School profile not found' });
    }

    // Recalculate profile completeness
    school.calculateProfileCompleteness();
    await school.save();

    res.json({
      message: 'Profile updated successfully',
      school
    });
  } catch (error) {
    console.error('Update school profile error:', error);
    res.status(500).json({ message: 'Server error during profile update' });
  }
});

// @route   GET /api/schools/dashboard
// @desc    Get school dashboard data
// @access  Private (School)
router.get("/dashboard", authenticateToken, requireRole("School"), async (req, res) => {
  try {
    const school = await School.findOne({ userId: req.user._id });
    if (!school) {
      return res.status(404).json({ message: "School profile not found" });
    }

    // Get all students from this school
    const schoolStudents = await Student.find({ "academic.institutionId": school._id }).select("_id");
    const studentIds = schoolStudents.map(s => s._id);

    // Calculate statistics
    const totalStudents = await Student.countDocuments({ "academic.institutionId": school._id });
    
    // Count currently active internships accessible to this school
    const now = new Date();
    const activeInternships = await Internship.countDocuments({
      status: 'Active',
      'adminApproval.approved': true,
      'applicationProcess.deadline': { $gt: now },
      $or: [
        { visibility: 'Public' },
        { visibility: 'School Specific', targetSchools: school._id }
      ]
    });
    
    const placedStudents = await Application.countDocuments({
      studentId: { $in: studentIds },
      status: "Accepted"
    });

    // Get partner companies (companies that have accepted students from this school)
    const partnerCompaniesData = await Application.distinct("companyId", {
      studentId: { $in: studentIds },
      status: "Accepted"
    });
    const partnerCompanies = partnerCompaniesData.length;

    // Get recent placements
    const recentPlacements = await Application.find({
      studentId: { $in: studentIds },
      status: "Accepted",
    })
      .sort({ submittedAt: -1 })
      .limit(5)
      .populate({
        path: "studentId",
        populate: {
          path: "userId",
          select: "firstName lastName"
        },
        select: "academic.programOfStudy"
      })
      .populate("internshipId", "title")
      .populate("companyId", "companyName");

    // Get top companies by student count
    const topCompanies = await Application.aggregate([
      {
        $match: {
          studentId: { $in: studentIds },
          status: "Accepted",
        },
      },
      {
        $group: {
          _id: "$companyId",
          count: { $sum: 1 },
        },
      },
      {
        $sort: { count: -1 },
      },
      {
        $limit: 5,
      },
      {
        $lookup: {
          from: "companies",
          localField: "_id",
          foreignField: "_id",
          as: "companyInfo",
        },
      },
      {
        $unwind: "$companyInfo",
      },
      {
        $project: {
          _id: 0,
          companyName: "$companyInfo.companyName",
          count: 1,
        },
      },
    ]);

    // Get students by program statistics
    const studentsByProgram = await Student.aggregate([
      {
        $match: {
          "academic.institutionId": school._id,
        },
      },
      {
        $group: {
          _id: "$academic.programOfStudy",
          count: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: "applications",
          let: { programStudents: "$_id" },
          pipeline: [
            {
              $lookup: {
                from: "students",
                localField: "studentId",
                foreignField: "_id",
                as: "student"
              }
            },
            {
              $unwind: "$student"
            },
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ["$student.academic.programOfStudy", "$$programStudents"] },
                    { $eq: ["$student.academic.institutionId", school._id] },
                    { $eq: ["$status", "Accepted"] }
                  ]
                }
              }
            }
          ],
          as: "placements"
        }
      },
      {
        $project: {
          _id: 1,
          count: 1,
          placed: { $size: "$placements" },
          percentage: {
            $cond: [
              { $eq: ["$count", 0] },
              0,
              { $multiply: [{ $divide: [{ $size: "$placements" }, "$count"] }, 100] }
            ]
          },
        },
      },
    ]);

    res.json({
      message: 'Dashboard data retrieved successfully',
      data: {
        totalStudents,
        activeInternships,
        placedStudents,
        partnerCompanies,
        recentPlacements,
        topCompanies,
        studentsByProgram,
      }
    });
  } catch (error) {
    console.error("Get school dashboard data error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   GET /api/schools/students
// @desc    Get all students from this school
// @access  Private (School)
router.get("/students", authenticateToken, requireRole("School"), async (req, res) => {
  try {
    const school = await School.findOne({ userId: req.user._id });
    if (!school) {
      return res.status(404).json({ message: "School profile not found" });
    }

    // Get all students from this school
    const students = await Student.find({ "academic.institutionId": school._id })
      .populate('userId', 'firstName lastName email phoneNumber profilePicture')
      .sort({ createdAt: -1 });

    res.json({
      message: 'Students retrieved successfully',
      data: {
        students
      }
    });
  } catch (error) {
    console.error("Get school students error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   GET /api/schools/programs
// @desc    Get all programs offered by this school
// @access  Private (School)
router.get("/programs", authenticateToken, requireRole("School"), async (req, res) => {
  try {
    const school = await School.findOne({ userId: req.user._id });
    if (!school) {
      return res.status(404).json({ message: "School profile not found" });
    }

    // Get unique programs from students
    const programs = await Student.distinct("academic.programOfStudy", {
      "academic.institutionId": school._id
    });

    res.json({
      message: 'Programs retrieved successfully',
      data: {
        programs: programs.filter(program => program) // Remove null/undefined values
      }
    });
  } catch (error) {
    console.error("Get school programs error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   GET /api/schools/students/stats
// @desc    Get student statistics for this school
// @access  Private (School)
router.get("/students/stats", authenticateToken, requireRole("School"), async (req, res) => {
  try {
    const school = await School.findOne({ userId: req.user._id });
    if (!school) {
      return res.status(404).json({ message: "School profile not found" });
    }

    // Get all students from this school
    const schoolStudents = await Student.find({ "academic.institutionId": school._id }).select("_id verificationStatus academic");
    const studentIds = schoolStudents.map(s => s._id);

    // Calculate statistics
    const totalStudents = schoolStudents.length;
    const activeStudents = schoolStudents.filter(s => s?.verificationStatus?.schoolVerified === true).length;
    
    // Get graduating students (current year)
    const currentYear = new Date().getFullYear();
    const graduatingStudents = schoolStudents.filter(s => {
      if (!s.academic?.expectedGraduation) return false;
      const gradYear = new Date(s.academic.expectedGraduation).getFullYear();
      return gradYear === currentYear;
    }).length;
    
    // Get placed students (students with accepted applications)
    const placedStudents = await Application.countDocuments({
      studentId: { $in: studentIds },
      status: "Accepted"
    });

    res.json({
      message: 'Student statistics retrieved successfully',
      data: {
        stats: {
          totalStudents,
          activeStudents,
          graduatingStudents,
          placedStudents
        }
      }
    });
  } catch (error) {
    console.error("Get school student stats error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   GET /api/schools/applications
// @desc    Get applications for this school's students
// @access  Private (School)
router.get("/applications", authenticateToken, requireRole("School"), async (req, res) => {
  try {
    const { page = 1, limit = 10, status, search, internshipId } = req.query;

    const school = await School.findOne({ userId: req.user._id });
    if (!school) {
      return res.status(404).json({ message: "School profile not found" });
    }

    // Get all student ids of the school
    const students = await Student.find({ "academic.institutionId": school._id }).select("_id userId academic");
    const studentIds = students.map(s => s._id);

    // Build query
    const query = { studentId: { $in: studentIds } };
    if (status) {
      query.status = status;
    }
    if (internshipId) {
      query.internshipId = internshipId;
    }

    if (search) {
      // Support searching by student name or internship title via populate + post-filter not efficient; do simple regex on cover letter for now
      query.coverLetter = { $regex: search, $options: 'i' };
    }

    const applications = await Application.find(query)
      .populate({
        path: 'studentId',
        populate: { path: 'userId', select: 'firstName lastName email' },
        select: 'academic userId'
      })
      .populate({
        path: 'internshipId',
        select: 'title companyId',
        populate: { path: 'companyId', select: 'companyName logo industry' }
      })
      .sort({ submittedAt: -1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    const total = await Application.countDocuments(query);

    res.json({
      message: 'Applications retrieved successfully',
      data: {
        applications,
        total,
        totalPages: Math.ceil(total / Number(limit)),
        currentPage: Number(page)
      }
    });
  } catch (error) {
    console.error("Get school applications error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   GET /api/schools/applications/:id
// @desc    Get a single application detail if the student belongs to this school
// @access  Private (School)
router.get("/applications/:id", authenticateToken, requireRole("School"), async (req, res) => {
  try {
    const school = await School.findOne({ userId: req.user._id });
    if (!school) {
      return res.status(404).json({ message: "School profile not found" });
    }

    const application = await Application.findById(req.params.id)
      .populate({
        path: 'studentId',
        populate: { path: 'userId', select: 'firstName lastName email phoneNumber' },
        select: 'academic userId'
      })
      .populate({ path: 'internshipId' })
      .populate({ path: 'companyId', select: 'companyName logoUrl' });

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    // Ensure the student belongs to this school
    const student = await Student.findById(application.studentId._id);
    if (!student || String(student.academic?.institutionId) !== String(school._id)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Return detailed application including timeline with notes
    return res.json({
      message: 'Application details retrieved successfully',
      data: application
    });
  } catch (error) {
    console.error('Get school application details error:', error);
    return res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/schools/analytics
// @desc    Get analytics data for charts and insights
// @access  Private (School)
router.get("/analytics", authenticateToken, requireRole("School"), async (req, res) => {
  try {
    const school = await School.findOne({ userId: req.user._id });
    if (!school) {
      return res.status(404).json({ message: "School profile not found" });
    }

    // Students by program
    const studentsByProgram = await Student.aggregate([
      { $match: { "academic.institutionId": school._id } },
      { $group: { _id: "$academic.programOfStudy", count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    // Applications over last 12 weeks
    const twelveWeeksAgo = new Date(Date.now() - 1000 * 60 * 60 * 24 * 7 * 12);
    const schoolStudents = await Student.find({ "academic.institutionId": school._id }).select("_id");
    const studentIds = schoolStudents.map(s => s._id);
    const applicationsTimeline = await Application.aggregate([
      { $match: { studentId: { $in: studentIds }, submittedAt: { $gte: twelveWeeksAgo } } },
      { $group: { _id: { $isoWeek: "$submittedAt" }, count: { $sum: 1 } } },
      { $sort: { "_id": 1 } }
    ]);

    // Offer outcomes
    const offerStats = await Application.aggregate([
      { $match: { studentId: { $in: studentIds }, status: { $in: ["Offer Extended", "Offer Accepted", "Offer Declined", "Hired", "Rejected"] } } },
      { $group: { _id: "$status", count: { $sum: 1 } } }
    ]);

    // Verification breakdown
    const verificationBreakdown = await Student.aggregate([
      { $match: { "academic.institutionId": school._id } },
      { $group: { _id: "$verificationStatus.schoolVerified", count: { $sum: 1 } } }
    ]);

    res.json({
      message: 'Analytics retrieved successfully',
      data: {
        studentsByProgram,
        applicationsTimeline,
        offerStats,
        verificationBreakdown
      }
    });
  } catch (error) {
    console.error("Get school analytics error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   GET /api/schools/reports
// @desc    Get detailed report datasets (export-friendly)
// @access  Private (School)
router.get("/reports", authenticateToken, requireRole("School"), async (req, res) => {
  try {
    const school = await School.findOne({ userId: req.user._id });
    if (!school) {
      return res.status(404).json({ message: "School profile not found" });
    }

    // Students dataset
    const students = await Student.find({ "academic.institutionId": school._id })
      .populate('userId', 'firstName lastName email')
      .select('academic verificationStatus createdAt');

    // Applications dataset (latest 500 for practicality)
    const schoolStudentIds = students.map(s => s._id);
    const applications = await Application.find({ studentId: { $in: schoolStudentIds } })
      .populate({ path: 'studentId', populate: { path: 'userId', select: 'firstName lastName email' } })
      .populate({ path: 'internshipId', select: 'title companyId', populate: { path: 'companyId', select: 'companyName' } })
      .sort({ submittedAt: -1 })
      .limit(500);

    // Companies partnered (accepted or hired)
    const partners = await Application.aggregate([
      { $match: { studentId: { $in: schoolStudentIds }, status: { $in: ["Offer Accepted", "Hired"] } } },
      { $group: { _id: "$companyId", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 50 }
    ]);

    res.json({
      message: 'Reports data retrieved successfully',
      data: {
        students,
        applications,
        partners
      }
    });
  } catch (error) {
    console.error("Get school reports error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   GET /api/schools/settings
// @desc    Get school settings (subset of profile fields relevant to settings)
// @access  Private (School)
router.get('/settings', authenticateToken, requireRole('School'), async (req, res) => {
  try {
    const school = await School.findOne({ userId: req.user._id })
      .select('officialName website logoUrl contact address internshipPolicies');

    if (!school) {
      return res.status(404).json({ message: 'School profile not found' });
    }

    res.json({
      message: 'Settings retrieved successfully',
      data: school
    });
  } catch (error) {
    console.error('Get school settings error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/schools/settings
// @desc    Update school settings
// @access  Private (School)
router.put('/settings', authenticateToken, requireRole('School'), async (req, res) => {
  try {
    const allowed = ['website', 'logoUrl', 'contact', 'address', 'internshipPolicies'];
    const updates = {};
    Object.keys(req.body || {}).forEach((k) => {
      if (allowed.includes(k)) updates[k] = req.body[k];
    });

    const school = await School.findOneAndUpdate(
      { userId: req.user._id },
      { ...updates, updatedAt: new Date() },
      { new: true, runValidators: true }
    ).select('officialName website logoUrl contact address internshipPolicies');

    if (!school) {
      return res.status(404).json({ message: 'School profile not found' });
    }

    res.json({
      message: 'Settings updated successfully',
      data: school
    });
  } catch (error) {
    console.error('Update school settings error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/schools/applications
// @desc    Create an application on behalf of a student (must belong to this school)
// @access  Private (School)
router.post("/applications", authenticateToken, requireRole("School"), async (req, res) => {
  try {
    const { studentId, internshipId, coverLetter, attachedDocuments, responses, contactEmail, contactPhone } = req.body;

    if (!studentId || !internshipId) {
      return res.status(400).json({ message: 'studentId and internshipId are required' });
    }

    const school = await School.findOne({ userId: req.user._id });
    if (!school) {
      return res.status(404).json({ message: "School profile not found" });
    }

    // Verify student belongs to this school
    const student = await Student.findOne({ _id: studentId, "academic.institutionId": school._id });
    if (!student) {
      return res.status(403).json({ message: 'Student does not belong to your institution' });
    }

    // Verify internship exists
    const internship = await Internship.findById(internshipId);
    if (!internship) {
      return res.status(404).json({ message: 'Internship not found' });
    }

    // Prevent duplicate application
    const existing = await Application.findOne({ studentId: student._id, internshipId });
    if (existing) {
      return res.status(400).json({ message: 'An application already exists for this student and internship' });
    }

    // Create application
    const application = new Application({
      studentId: student._id,
      internshipId,
      companyId: internship.companyId,
      contactEmail: contactEmail || undefined,
      contactPhone: contactPhone || undefined,
      coverLetter: coverLetter || undefined,
      attachedDocuments: attachedDocuments || [],
      responses: responses || [],
      status: 'Submitted',
      submittedAt: new Date()
    });

    await application.save();

    res.status(201).json({
      message: 'Application created successfully',
      data: { application }
    });
  } catch (error) {
    console.error("Create school application error:", error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/schools/internships/:id/apply
// @desc    Apply for an internship on behalf of a student
// @access  Private (School)
router.post("/internships/:id/apply", authenticateToken, requireRole("School"), async (req, res) => {
  try {
    const { id: internshipId } = req.params;
    const { studentId, coverLetter, attachedDocuments, responses, contactEmail, contactPhone } = req.body;

    if (!studentId) {
      return res.status(400).json({ message: 'studentId is required' });
    }

    const school = await School.findOne({ userId: req.user._id });
    if (!school) {
      return res.status(404).json({ message: "School profile not found" });
    }

    // Verify student belongs to this school
    const student = await Student.findOne({ 
      _id: studentId, 
      "academic.institutionId": school._id 
    }).populate('userId', 'firstName lastName email phoneNumber');
    
    if (!student) {
      return res.status(403).json({ message: 'Student does not belong to your institution' });
    }

    // Verify internship exists and is active
    const internship = await Internship.findById(internshipId)
      .populate('companyId', 'companyName industrySector');
    
    if (!internship) {
      return res.status(404).json({ message: 'Internship not found' });
    }

    if (internship.status !== 'Active') {
      return res.status(400).json({ message: 'This internship is no longer accepting applications' });
    }

    // Check if deadline has passed
    if (internship.applicationProcess?.deadline && new Date(internship.applicationProcess.deadline) < new Date()) {
      return res.status(400).json({ message: 'Application deadline has passed' });
    }

    // Prevent duplicate application
    const existingApplication = await Application.findOne({ 
      studentId: student._id, 
      internshipId 
    });
    
    if (existingApplication) {
      return res.status(400).json({ 
        message: 'An application already exists for this student and internship',
        applicationId: existingApplication._id
      });
    }

    // Create application
    const application = new Application({
      studentId: student._id,
      internshipId,
      companyId: internship.companyId,
      contactEmail: contactEmail || student.userId?.email || undefined,
      contactPhone: contactPhone || student.userId?.phoneNumber || undefined,
      coverLetter: coverLetter || undefined,
      attachedDocuments: attachedDocuments || [],
      responses: responses || [],
      status: 'Submitted',
      submittedAt: new Date(),
      appliedBy: 'School', // Track that this was applied by school
      appliedByUserId: req.user._id
    });

    await application.save();

    // Add application to student's applications array
    student.applications.push(application._id);
    await student.save();

    // Increment application count on internship
    await Internship.findByIdAndUpdate(internshipId, {
      $inc: { applicationCount: 1 }
    });

    // Notify company via email if possible
    try {
      const company = await Company.findById(internship.companyId).populate('userId');
      const companyEmail = company?.userId?.email || internship.contactEmail;
      if (companyEmail) {
        const studentName = `${student.userId?.firstName || ''} ${student.userId?.lastName || ''}`.trim();
        const schoolName = school.officialName;
        await sendEmail({
          to: companyEmail,
          subject: `New application for ${internship.title} - Applied by ${schoolName}`,
          text: `${studentName} from ${schoolName} has applied to ${internship.title}.`,
          html: `<p><strong>${studentName}</strong> from <strong>${schoolName}</strong> has applied to <strong>${internship.title}</strong>.</p>`
        });
      }
    } catch (e) {
      console.warn('Failed to send new application email:', e?.message || e);
    }

    res.status(201).json({
      message: 'Application submitted successfully on behalf of student',
      data: { 
        application,
        student: {
          id: student._id,
          name: `${student.userId?.firstName} ${student.userId?.lastName}`,
          email: student.userId?.email
        },
        internship: {
          id: internship._id,
          title: internship.title,
          company: internship.companyId?.companyName
        }
      }
    });
  } catch (error) {
    console.error("School apply for internship error:", error);
    res.status(500).json({ message: 'Server error during application submission' });
  }
});

// @route   PUT /api/schools/students/:studentId/verify
// @desc    Verify a student
// @access  Private (School)
router.put("/students/:studentId/verify", authenticateToken, requireRole("School"), async (req, res) => {
  try {
    const school = await School.findOne({ userId: req.user._id });
    if (!school) {
      return res.status(404).json({ message: "School profile not found" });
    }

    // Find the student and verify they belong to this school
    const student = await Student.findOne({
      _id: req.params.studentId,
      "academic.institutionId": school._id
    });

    if (!student) {
      return res.status(404).json({ message: "Student not found or doesn't belong to your institution" });
    }

    // Update verification status (structured)
    student.verificationStatus = {
      ...(student.verificationStatus || {}),
      profileVerified: true,
      documentsVerified: student.verificationStatus?.documentsVerified || false,
      schoolVerified: true,
      verifiedBy: req.user._id,
      verificationDate: new Date()
    };
    await student.save();

    res.json({
      message: 'Student verified successfully',
      data: {
        student
      }
    });
  } catch (error) {
    console.error("Verify student error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   PUT /api/schools/students/:studentId/reject
// @desc    Reject a student verification
// @access  Private (School)
router.put("/students/:studentId/reject", authenticateToken, requireRole("School"), async (req, res) => {
  try {
    const school = await School.findOne({ userId: req.user._id });
    if (!school) {
      return res.status(404).json({ message: "School profile not found" });
    }

    // Find the student and verify they belong to this school
    const student = await Student.findOne({
      _id: req.params.studentId,
      "academic.institutionId": school._id
    });

    if (!student) {
      return res.status(404).json({ message: "Student not found or doesn't belong to your institution" });
    }

    // Update verification status (structured)
    student.verificationStatus = {
      ...(student.verificationStatus || {}),
      profileVerified: false,
      documentsVerified: student.verificationStatus?.documentsVerified || false,
      schoolVerified: false,
      verifiedBy: req.user._id,
      verificationDate: new Date()
    };
    await student.save();

    res.json({
      message: 'Student verification rejected',
      data: {
        student
      }
    });
  } catch (error) {
    console.error("Reject student error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   GET /api/schools/students/:studentId
// @desc    Get detailed information about a specific student
// @access  Private (School)
router.get("/students/:studentId", authenticateToken, requireRole("School"), async (req, res) => {
  try {
    const school = await School.findOne({ userId: req.user._id });
    if (!school) {
      return res.status(404).json({ message: "School profile not found" });
    }

    // Find the student and verify they belong to this school
    const student = await Student.findOne({
      _id: req.params.studentId,
      "academic.institutionId": school._id
    })
    .populate('userId', 'firstName lastName email phoneNumber profilePicture')
    .populate('academic.institutionId', 'officialName');

    if (!student) {
      return res.status(404).json({ message: "Student not found or doesn't belong to your institution" });
    }

    // Get student's applications
    const applications = await Application.find({ studentId: student._id })
      .populate('internshipId', 'title')
      .populate('companyId', 'companyName')
      .sort({ createdAt: -1 });

    res.json({
      message: 'Student details retrieved successfully',
      data: {
        student,
        applications
      }
    });
  } catch (error) {
    console.error("Get student details error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   GET /api/schools/internships
// @desc    Get internships for school's students with filtering and pagination
// @access  Private (School)
router.get("/internships", authenticateToken, requireRole("School"), async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      search,
      location,
      industry,
      type,
      compensation,
      duration,
      education,
      featured,
      sortBy = "createdAt",
      sortOrder = "desc"
    } = req.query;

    const school = await School.findOne({ userId: req.user._id });
    if (!school) {
      return res.status(404).json({ message: "School profile not found" });
    }

    // Get all students from this school
    const schoolStudents = await Student.find({ "academic.institutionId": school._id }).select("_id");
    const studentIds = schoolStudents.map(s => s._id);

    // Build query - show internships that are Active and either approved or don't have approval field set
    const query = {
      status: "Active",
      "applicationProcess.deadline": { $gt: new Date() },
      $or: [
        { "adminApproval.approved": true },
        { "adminApproval.approved": { $exists: false } },
        { "adminApproval": { $exists: false } }
      ]
    };

    // Search in title, description, and skills
    if (search) {
      query.$text = { $search: search };
    }

    // Location filter
    if (location) {
      query.$or = [
        { "location.province": { $regex: location, $options: "i" } },
        { "location.district": { $regex: location, $options: "i" } },
        { "location.specificLocation": { $regex: location, $options: "i" } }
      ];
    }

    // Industry filter (via company)
    if (industry) {
      const companies = await Company.find({
        industrySector: { $regex: industry, $options: "i" }
      }).select("_id");
      query.companyId = { $in: companies.map(c => c._id) };
    }

    // Type filter
    if (type) {
      query["location.type"] = type;
    }

    // Compensation filter
    if (compensation) {
      query["compensation.type"] = compensation;
    }

    // Duration filter
    if (duration) {
      const durationNum = parseInt(duration);
      query["duration.months"] = durationNum;
    }

    // Education level filter
    if (education) {
      query["requirements.education.level"] = education;
    }

    // Featured filter
    if (featured === "true") {
      query.featured = true;
    }

    // Sort options
    const sortOptions = {};
    if (sortBy === "title") {
      sortOptions.title = sortOrder === "asc" ? 1 : -1;
    } else if (sortBy === "deadline") {
      sortOptions["applicationProcess.deadline"] = sortOrder === "asc" ? 1 : -1;
    } else if (sortBy === "createdAt") {
      sortOptions.createdAt = sortOrder === "asc" ? 1 : -1;
    } else {
      sortOptions.createdAt = -1;
    }

    const internships = await Internship.find(query)
      .populate("companyId", "companyName logoUrl industrySector address description website contact")
      .populate("targetSchools", "officialName")
      .sort(sortOptions)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Internship.countDocuments(query);

    // Add application counts and student application status for each internship
    const internshipsWithCounts = await Promise.all(
      internships.map(async (internship) => {
        const applicationCount = await Application.countDocuments({ 
          internshipId: internship._id 
        });
        
        // Check if any students from this school have applied
        const schoolApplications = await Application.find({
          internshipId: internship._id,
          studentId: { $in: studentIds }
        }).populate('studentId', 'userId academic').populate('studentId.userId', 'firstName lastName');
        
        return {
          ...internship.toObject(),
          applicationCount,
          schoolApplications: schoolApplications.length,
          schoolStudents: schoolStudents.length,
          applications: schoolApplications
        };
      })
    );

    res.json({
      message: 'Internships retrieved successfully',
      data: {
        internships: internshipsWithCounts,
        totalPages: Math.ceil(total / limit),
        currentPage: parseInt(page),
        total,
        schoolStats: {
          totalStudents: schoolStudents.length,
          totalApplications: internshipsWithCounts.reduce((sum, internship) => sum + internship.schoolApplications, 0)
        }
      }
    });
  } catch (error) {
    console.error("Get school internships error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   GET /api/schools/internships/:id
// @desc    Get internship details for school view
// @access  Private (School)
router.get("/internships/:id", authenticateToken, requireRole("School"), async (req, res) => {
  try {
    const school = await School.findOne({ userId: req.user._id });
    if (!school) {
      return res.status(404).json({ message: "School profile not found" });
    }

    const internship = await Internship.findById(req.params.id)
      .populate("companyId", "companyName logoUrl industrySector address description website contact")
      .populate("targetSchools", "officialName");

    if (!internship) {
      return res.status(404).json({ message: "Internship not found" });
    }

    // Get all students from this school
    const schoolStudents = await Student.find({ "academic.institutionId": school._id }).select("_id");
    const studentIds = schoolStudents.map(s => s._id);

    // Get applications from this school's students
    const schoolApplications = await Application.find({
      internshipId: internship._id,
      studentId: { $in: studentIds }
    })
    .populate('studentId', 'userId academic')
    .populate('studentId.userId', 'firstName lastName email')
    .sort({ submittedAt: -1 });

    // Get total application count
    const totalApplications = await Application.countDocuments({ 
      internshipId: internship._id 
    });

    res.json({
      message: 'Internship details retrieved successfully',
      data: {
        internship,
        schoolApplications,
        totalApplications,
        schoolStats: {
          totalStudents: schoolStudents.length,
          appliedStudents: schoolApplications.length,
          applicationRate: schoolStudents.length > 0 ? Math.round((schoolApplications.length / schoolStudents.length) * 100) : 0
        }
      }
    });
  } catch (error) {
    console.error("Get school internship details error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   POST /api/schools/register-student
// @desc    Register a new student for this school
// @access  Private (School)
router.post("/register-student", authenticateToken, requireRole("School"), async (req, res) => {
  try {
    const school = await School.findOne({ userId: req.user._id });
    if (!school) {
      return res.status(404).json({ message: "School profile not found" });
    }

    const {
      // Personal Information
      firstName,
      lastName,
      email,
      phoneNumber,
      dateOfBirth,
      gender,
      
      // Academic Information
      studentId,
      programOfStudy,
      yearOfStudy,
      expectedGraduation,
      gpa,
      
      // Address Information
      address,
      
      // Skills and Interests
      skills,
      interests,
      careerGoals
    } = req.body;

    // Validate required fields
    if (!firstName || !lastName || !email || !phoneNumber || !studentId || !programOfStudy || !yearOfStudy || !expectedGraduation) {
      return res.status(400).json({ 
        message: "Missing required fields: firstName, lastName, email, phoneNumber, studentId, programOfStudy, yearOfStudy, expectedGraduation" 
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: "Invalid email format" });
    }

    // Check if user with this email already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ message: "A user with this email already exists" });
    }

    // Check if student ID is already taken at this school
    const existingStudent = await Student.findOne({ 
      "academic.studentId": studentId,
      "academic.institutionId": school._id 
    });
    if (existingStudent) {
      return res.status(400).json({ message: "Student ID already exists at your institution" });
    }

    // Validate year of study
    const yearNum = parseInt(yearOfStudy);
    if (isNaN(yearNum) || yearNum < 1 || yearNum > 7) {
      return res.status(400).json({ message: "Year of study must be between 1 and 7" });
    }

    // Validate GPA if provided
    let gpaNum = null;
    if (gpa && gpa !== '') {
      gpaNum = parseFloat(gpa);
      if (isNaN(gpaNum) || gpaNum < 0 || gpaNum > 4) {
        return res.status(400).json({ message: "GPA must be between 0 and 4" });
      }
    }

    // Validate expected graduation year
    const currentYear = new Date().getFullYear();
    const gradYear = parseInt(expectedGraduation);
    if (isNaN(gradYear) || gradYear < currentYear || gradYear > currentYear + 10) {
      return res.status(400).json({ message: "Invalid graduation year" });
    }

    // Generate a secure temporary password or use provided password
    const tempPassword = req.body.password || (Math.random().toString(36).slice(-8) + Math.random().toString(36).slice(-4).toUpperCase());
    const hashedPassword = await bcrypt.hash(tempPassword, 12);

    // Prepare address data
    const addressData = {
      street: address?.street || '',
      city: address?.city || '',
      state: address?.state || '',
      country: address?.country || 'Rwanda',
      postalCode: address?.postalCode || ''
    };

    // Create user account
    const newUser = new User({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.toLowerCase().trim(),
      phoneNumber: phoneNumber.trim(),
      password: hashedPassword,
      role: "Student",
      dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : undefined,
      gender: gender || undefined,
      accountStatus: "Approved", // Auto-approve since registered by school
      emailVerified: true, // Auto-verify since registered by school
      profilePicture: null,
      createdAt: new Date(),
      updatedAt: new Date()
    });

    const savedUser = await newUser.save();

    // Process skills array
    const processedSkills = [];
    if (Array.isArray(skills) && skills.length > 0) {
      skills.forEach(skill => {
        if (skill && skill.trim()) {
          processedSkills.push({
            name: skill.trim(),
            level: 'Beginner',
            verified: false
          });
        }
      });
    }

    // Process interests as preferred industries
    const preferredIndustries = [];
    if (Array.isArray(interests) && interests.length > 0) {
      interests.forEach(interest => {
        if (interest && interest.trim()) {
          preferredIndustries.push(interest.trim());
        }
      });
    }

    // Create expected graduation date
    const expectedGradDate = new Date(gradYear, 5, 30); // June 30th of graduation year

    // Create student profile
    const newStudent = new Student({
      userId: savedUser._id,
      nationalId: null, // Can be added later
      dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : undefined,
      gender: gender || undefined,
      address: {
        province: addressData.state || undefined,
        district: addressData.city || undefined,
        sector: addressData.street || undefined,
        cell: undefined,
        village: undefined
      },
      academic: {
        institutionId: school._id,
        institutionName: school.officialName,
        programOfStudy: programOfStudy.trim(),
        yearOfStudy: yearNum,
        gpa: gpaNum,
        expectedGraduation: expectedGradDate,
        studentId: studentId.trim(),
        enrollmentStatus: 'Active'
      },
      skills: processedSkills,
      languages: [
        { name: 'English', proficiency: 'Conversational' },
        { name: 'Kinyarwanda', proficiency: 'Native' }
      ],
      workExperience: [],
      documents: [],
      preferences: {
        preferredIndustries: preferredIndustries,
        preferredLocations: ['Rwanda'],
        internshipType: 'Full-time',
        availableStartDate: new Date(),
        minimumDuration: 3,
        maximumDuration: 12,
        willingToRelocate: false
      },
      savedInternships: [],
      applications: [],
      verificationStatus: {
        profileVerified: true, // Auto-verify since registered by school
        documentsVerified: false,
        schoolVerified: true, // Auto-verify since registered by school
        verifiedBy: req.user._id,
        verificationDate: new Date()
      },
      profileCompleteness: 0,
      createdAt: new Date(),
      updatedAt: new Date()
    });

    // Calculate initial profile completeness
    newStudent.calculateProfileCompleteness();
    
    const savedStudent = await newStudent.save();

    // Populate the response with user data
    const populatedStudent = await Student.findById(savedStudent._id)
      .populate('userId', 'firstName lastName email phoneNumber profilePicture accountStatus emailVerified')
      .populate('academic.institutionId', 'officialName institutionType location');

    // Log the registration for audit purposes
    console.log(`Student registered by school: ${school.officialName} (${req.user.email}) registered ${firstName} ${lastName} (${email})`);

    // Send password setup email to student (best-effort)
    try {
      const jwt = require('jsonwebtoken');
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
      const setupToken = jwt.sign(
        { email: email.toLowerCase(), type: 'password_setup' },
        process.env.JWT_SECRET || 'fallback-secret',
        { expiresIn: '24h' }
      );
      const setupUrl = `${frontendUrl}/auth/set-password?token=${setupToken}&email=${encodeURIComponent(email.toLowerCase())}`;
      await sendEmail({
        to: email.toLowerCase(),
        subject: 'Set your password – Internship Connect Rwanda',
        html: `
          <h2>Welcome to Internship Connect Rwanda</h2>
          <p>Hello ${firstName} ${lastName},</p>
          <p>Your account has been created by your school: <strong>${school.officialName}</strong>.</p>
          <p>Please set your password securely using the link below (valid for 24 hours):</p>
          <p><a href="${setupUrl}">Set Password</a></p>
          <p>If the button does not work, copy and paste this URL into your browser:</p>
          <p>${setupUrl}</p>
        `
      });
    } catch (emailErr) {
      console.error('Failed to send student setup email:', emailErr?.message || emailErr);
    }

    res.status(201).json({
      message: 'Student registered successfully',
      data: {
        student: populatedStudent,
        tempPassword: tempPassword, // Include temp password for school admin
        loginInstructions: `Please share these credentials with the student: Email: ${email}, Password: ${tempPassword}. The student should change their password on first login.`
      }
    });

  } catch (error) {
    console.error("Register student error:", error);
    
    // Handle specific MongoDB errors
    if (error.code === 11000) {
      const field = Object.keys(error.keyValue)[0];
      return res.status(400).json({ 
        message: `A student with this ${field} already exists` 
      });
    }
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ 
        message: `Validation error: ${validationErrors.join(', ')}` 
      });
    }
    
    res.status(500).json({ message: "Server error occurred while registering student" });
  }
});

module.exports = router;

