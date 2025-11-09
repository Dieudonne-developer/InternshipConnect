const express = require('express');
const router = express.Router();
const Student = require('../models/Student');
const Internship = require('../models/Internship');
const Company = require('../models/Company');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { 
  recommendInternshipsForStudent, 
  rankStudentsForInternship,
  calculateOverallMatch 
} = require('../utils/aiMatching');

// @route   GET /api/matching/recommendations
// @desc    Get AI-powered internship recommendations for student
// @access  Private (Student)
router.get('/recommendations', authenticateToken, requireRole('Student'), async (req, res) => {
  try {
    const { limit = 10, minScore = 50 } = req.query;

    // Get student profile
    const student = await Student.findOne({ userId: req.user._id });
    if (!student) {
      return res.status(404).json({ message: 'Student profile not found' });
    }

    // Get active internships
    const internships = await Internship.find({
      status: 'Active',
      'adminApproval.approved': true,
      'applicationProcess.deadline': { $gt: new Date() }
    }).populate('companyId', 'companyName logoUrl industrySector address');

    // Get AI recommendations
    const recommendations = recommendInternshipsForStudent(student, internships, parseInt(limit));

    // Filter by minimum score
    const filteredRecommendations = recommendations.filter(rec => rec.matchScore >= parseInt(minScore));

    res.json({
      recommendations: filteredRecommendations,
      total: filteredRecommendations.length,
      studentProfile: {
        skills: student.skills,
        education: student.academic,
        preferences: student.preferences
      }
    });
  } catch (error) {
    console.error('Get recommendations error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/matching/internship/:internshipId/candidates
// @desc    Get AI-ranked candidates for an internship
// @access  Private (Company)
router.get('/internship/:internshipId/candidates', authenticateToken, requireRole('Company'), async (req, res) => {
  try {
    const { internshipId } = req.params;
    const { limit = 20, minScore = 60 } = req.query;

    // Verify company owns this internship
    const company = await Company.findOne({ userId: req.user._id });
    if (!company) {
      return res.status(404).json({ message: 'Company profile not found' });
    }

    const internship = await Internship.findOne({
      _id: internshipId,
      companyId: company._id
    });

    if (!internship) {
      return res.status(404).json({ message: 'Internship not found' });
    }

    // Get eligible students (approved and verified)
    const students = await Student.find({
      'verificationStatus.profileVerified': true,
      'verificationStatus.schoolVerified': true
    }).populate('userId', 'firstName lastName email profilePicture');

    // Get AI rankings
    const rankedCandidates = rankStudentsForInternship(students, internship);

    // Filter by minimum score
    const filteredCandidates = rankedCandidates
      .filter(candidate => candidate.matchScore >= parseInt(minScore))
      .slice(0, parseInt(limit));

    res.json({
      candidates: filteredCandidates,
      total: filteredCandidates.length,
      internshipRequirements: internship.requirements
    });
  } catch (error) {
    console.error('Get candidates error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/matching/calculate
// @desc    Calculate match score between student and internship
// @access  Private
router.post('/calculate', authenticateToken, async (req, res) => {
  try {
    const { studentId, internshipId } = req.body;

    if (!studentId || !internshipId) {
      return res.status(400).json({ message: 'Student ID and Internship ID are required' });
    }

    // Get student and internship
    const [student, internship] = await Promise.all([
      Student.findById(studentId).populate('userId', 'firstName lastName'),
      Internship.findById(internshipId).populate('companyId', 'companyName')
    ]);

    if (!student || !internship) {
      return res.status(404).json({ message: 'Student or internship not found' });
    }

    // Calculate match
    const matchResult = calculateOverallMatch(student, internship);

    res.json({
      matchScore: matchResult.overallScore,
      breakdown: matchResult.breakdown,
      reasons: matchResult.reasons,
      student: {
        id: student._id,
        name: `${student.userId.firstName} ${student.userId.lastName}`,
        skills: student.skills,
        education: student.academic
      },
      internship: {
        id: internship._id,
        title: internship.title,
        company: internship.companyId.companyName,
        requirements: internship.requirements
      }
    });
  } catch (error) {
    console.error('Calculate match error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/matching/similar-students/:studentId
// @desc    Find students with similar profiles
// @access  Private (School/Admin)
router.get('/similar-students/:studentId', authenticateToken, requireRole(['School', 'Admin']), async (req, res) => {
  try {
    const { studentId } = req.params;
    const { limit = 10 } = req.query;

    const targetStudent = await Student.findById(studentId);
    if (!targetStudent) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Get all other students
    const allStudents = await Student.find({
      _id: { $ne: studentId },
      'verificationStatus.profileVerified': true
    }).populate('userId', 'firstName lastName email');

    // Create a dummy internship based on target student's profile for comparison
    const dummyInternship = {
      requirements: {
        education: {
          level: targetStudent.academic.level,
          fieldOfStudy: [targetStudent.academic.programOfStudy]
        },
        skills: targetStudent.skills.map(skill => ({
          name: skill.name,
          level: skill.level,
          required: true
        })),
        languages: targetStudent.languages
      },
      location: {
        province: targetStudent.preferences.preferredLocations[0] || 'Any'
      }
    };

    // Calculate similarity scores
    const similarStudents = allStudents.map(student => {
      const matchResult = calculateOverallMatch(student, dummyInternship);
      return {
        student,
        similarityScore: matchResult.overallScore,
        commonSkills: student.skills.filter(skill => 
          targetStudent.skills.some(ts => ts.name.toLowerCase() === skill.name.toLowerCase())
        ).length
      };
    });

    // Sort by similarity score
    similarStudents.sort((a, b) => b.similarityScore - a.similarityScore);

    res.json({
      similarStudents: similarStudents.slice(0, parseInt(limit)),
      targetStudent: {
        id: targetStudent._id,
        skills: targetStudent.skills,
        education: targetStudent.academic
      }
    });
  } catch (error) {
    console.error('Find similar students error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/matching/analytics/company
// @desc    Get matching analytics for company
// @access  Private (Company)
router.get('/analytics/company', authenticateToken, requireRole('Company'), async (req, res) => {
  try {
    const company = await Company.findOne({ userId: req.user._id });
    if (!company) {
      return res.status(404).json({ message: 'Company profile not found' });
    }

    // Get company's internships
    const internships = await Internship.find({ companyId: company._id });

    // Get all students for analysis
    const students = await Student.find({
      'verificationStatus.profileVerified': true
    });

    const analytics = {
      totalInternships: internships.length,
      totalStudents: students.length,
      averageMatchScores: [],
      skillDemand: {},
      educationDemand: {},
      locationDemand: {}
    };

    // Analyze each internship
    for (const internship of internships) {
      const rankedCandidates = rankStudentsForInternship(students, internship);
      
      if (rankedCandidates.length > 0) {
        const avgScore = rankedCandidates.reduce((sum, candidate) => sum + candidate.matchScore, 0) / rankedCandidates.length;
        analytics.averageMatchScores.push({
          internshipId: internship._id,
          title: internship.title,
          averageMatchScore: Math.round(avgScore),
          topCandidates: rankedCandidates.slice(0, 5).length
        });
      }

      // Analyze skill demand
      if (internship.requirements.skills) {
        internship.requirements.skills.forEach(skill => {
          analytics.skillDemand[skill.name] = (analytics.skillDemand[skill.name] || 0) + 1;
        });
      }

      // Analyze education demand
      if (internship.requirements.education) {
        const level = internship.requirements.education.level;
        analytics.educationDemand[level] = (analytics.educationDemand[level] || 0) + 1;
      }

      // Analyze location demand
      if (internship.location) {
        const location = `${internship.location.province}, ${internship.location.district}`;
        analytics.locationDemand[location] = (analytics.locationDemand[location] || 0) + 1;
      }
    }

    res.json(analytics);
  } catch (error) {
    console.error('Get company analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

