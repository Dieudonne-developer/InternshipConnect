const express = require('express');
const router = express.Router();
const Application = require('../models/Application');
const Student = require('../models/Student');
const Company = require('../models/Company');
const Internship = require('../models/Internship');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { sendEmail } = require('../utils/mailer');

// @route   POST /api/applications
// @desc    Create a new application
// @access  Private (Student)
router.post('/', authenticateToken, requireRole('Student'), async (req, res) => {
  try {
    const { internshipId, coverLetter, attachedDocuments, responses, contactEmail, contactPhone } = req.body;

    if (!internshipId) {
      return res.status(400).json({ message: 'Internship ID is required' });
    }

    // Get student profile
    const student = await Student.findOne({ userId: req.user._id });
    if (!student) {
      return res.status(404).json({ message: 'Student profile not found' });
    }

    // Check if internship exists
    const internship = await Internship.findById(internshipId);
    if (!internship) {
      return res.status(404).json({ message: 'Internship not found' });
    }

    // Check if application already exists
    const existingApplication = await Application.findOne({
      studentId: student._id,
      internshipId
    });

    if (existingApplication) {
      return res.status(400).json({ message: 'Application already exists for this internship' });
    }

    // Check if internship requires recommendation letter
    const requiresRecommendationLetter = internship.applicationProcess.requiredDocuments.includes('Recommendation Letter');
    console.log('Internship requires recommendation letter:', requiresRecommendationLetter);
    console.log('Required documents:', internship.applicationProcess.requiredDocuments);
    
    // Start with user-provided documents, but never accept externally provided Recommendation Letters
    // Recommendation Letter must only come from the applying student's profile to ensure uniqueness
    let autoAttachedDocuments = (attachedDocuments || []).filter(d => {
      try {
        return (d && d.type !== 'Recommendation Letter');
      } catch(_) {
        return true;
      }
    });

    // Get student's active recommendation letter if required
    if (requiresRecommendationLetter) {
      console.log('Student documents:', student.documents);
      const recommendationLetter = student.documents.find(doc => 
        doc.type === 'Recommendation Letter' && doc.isActive
      );
      
      console.log('Found recommendation letter:', recommendationLetter ? 'Yes' : 'No');
      
      if (recommendationLetter) {
        autoAttachedDocuments.push({
          type: 'Recommendation Letter',
          fileName: recommendationLetter.fileName,
          fileUrl: recommendationLetter.fileUrl,
          uploadDate: recommendationLetter.uploadDate,
          isAutoAttached: true
        });
        console.log('Auto-attached recommendation letter to application');
      } else {
        console.log('No active recommendation letter found for student');
      }
    }

    // Create application
    const application = new Application({
      studentId: student._id,
      internshipId,
      companyId: internship.companyId,
      contactEmail: contactEmail || req.user.email || undefined,
      contactPhone: contactPhone || req.user.phoneNumber || undefined,
      coverLetter,
      attachedDocuments: autoAttachedDocuments,
      responses: responses || [],
      status: 'Submitted',
      submittedAt: new Date()
    });

    await application.save();

    // Add application to student's applications array
    student.applications.push(application._id);
    await student.save();

    // Prepare response message
    let responseMessage = 'Application submitted successfully';
    if (requiresRecommendationLetter && autoAttachedDocuments.some(doc => doc.isAutoAttached)) {
      responseMessage += '. Your recommendation letter was automatically attached.';
    } else if (requiresRecommendationLetter) {
      responseMessage += '. Note: This internship requires a recommendation letter, but none was found in your profile.';
    }

    // Increment application count on internship
    await Internship.findByIdAndUpdate(internshipId, {
      $inc: { applicationCount: 1 }
    });

    // Notify company via email if possible
    try {
      const company = await Company.findById(internship.companyId).populate('userId');
      const companyEmail = company?.userId?.email || internship.contactEmail;
      if (companyEmail) {
        const studentName = `${student.firstName || ''} ${student.lastName || ''}`.trim();
        await sendEmail({
          to: companyEmail,
          subject: `New application for ${internship.title}`,
          text: `${studentName} has applied to ${internship.title}.` ,
          html: `<p><strong>${studentName}</strong> has applied to <strong>${internship.title}</strong>.</p>`
        });
      }
    } catch (e) {
      console.warn('Failed to send new application email:', e?.message || e);
    }

    res.status(201).json({
      message: responseMessage,
      application,
      autoAttachedDocuments: autoAttachedDocuments.filter(doc => doc.isAutoAttached)
    });
  } catch (error) {
    console.error('Create application error:', error);
    res.status(500).json({ message: 'Server error during application submission' });
  }
});

// @route   GET /api/applications/my
// @desc    Get student's applications
// @access  Private (Student)
router.get('/my', authenticateToken, requireRole('Student'), async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;

    const student = await Student.findOne({ userId: req.user._id });
    if (!student) {
      return res.status(404).json({ message: 'Student profile not found' });
    }

    const query = { studentId: student._id };
    if (status) {
      query.status = status;
    }

    const applications = await Application.find(query)
      .populate('internshipId', 'title description location applicationDeadline')
      .populate('companyId', 'companyName logoUrl')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ submittedAt: -1 });

    const total = await Application.countDocuments(query);

    res.json({
      applications,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get student applications error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// NOTE: Place static routes BEFORE parameterized routes to avoid collisions
// @route   GET /api/applications/company
// @desc    Get all applications for company's internships
// @access  Private (Company)
router.get('/company', authenticateToken, requireRole('Company'), async (req, res) => {
  try {
    const { page = 1, limit = 10, status, search } = req.query;
    
    const company = await Company.findOne({ userId: req.user._id });
    if (!company) {
      return res.status(404).json({ message: 'Company profile not found' });
    }

    const query = { companyId: company._id };
    
    if (status) {
      query.status = status;
    }
    
    if (search) {
      const students = await Student.find({
        $or: [
          { firstName: { $regex: search, $options: 'i' } },
          { lastName: { $regex: search, $options: 'i' } }
        ]
      }).select('_id');
      
      const studentUserIds = students.map(s => s.userId);
      const studentProfiles = await Student.find({ userId: { $in: studentUserIds } }).select('_id');
      if (studentProfiles.length > 0) {
        query.studentId = { $in: studentProfiles.map(s => s._id) };
      } else {
        return res.json({
          applications: [],
          totalPages: 0,
          currentPage: parseInt(page),
          total: 0
        });
      }
    }

    const applications = await Application.find(query)
      .populate({
        path: 'studentId',
        populate: {
          path: 'userId',
          select: 'firstName lastName email phoneNumber'
        }
      })
      .populate('internshipId', 'title')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const total = await Application.countDocuments(query);

    res.json({
      applications,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total
    });
  } catch (error) {
    console.error('Get company applications error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/applications/:id
// @desc    Update application (draft only)
// @access  Private (Student)
router.put('/:id', authenticateToken, requireRole('Student'), async (req, res) => {
  try {
    const { coverLetter, attachedDocuments, responses } = req.body;

    const student = await Student.findOne({ userId: req.user._id });
    if (!student) {
      return res.status(404).json({ message: 'Student profile not found' });
    }

    const application = await Application.findOne({
      _id: req.params.id,
      studentId: student._id
    });

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    if (!application.canBeEdited()) {
      return res.status(400).json({ message: 'Application cannot be edited after submission' });
    }

    // Update application
    if (coverLetter !== undefined) application.coverLetter = coverLetter;
    if (attachedDocuments) application.attachedDocuments = attachedDocuments;
    if (responses) application.responses = responses;

    await application.save();

    // Email student about status change
    try {
      const student = await Student.findById(application.studentId).populate('userId');
      const internship = await Internship.findById(application.internshipId);
      const to = student?.userId?.email || application.contactEmail;
      if (to) {
        await sendEmail({
          to,
          subject: `Your application status for ${internship?.title || 'an internship'} has changed`,
          text: `Your application status is now: ${status}.`,
          html: `<p>Your application status is now: <strong>${status}</strong>.</p>`
        });
      }
    } catch (e) {
      console.warn('Failed to send status change email:', e?.message || e);
    }

    res.json({
      message: 'Application updated successfully',
      application
    });
  } catch (error) {
    console.error('Update application error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/applications/:id
// @desc    Get application details
// @access  Private (Student/Company/Admin)
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate({
        path: 'studentId',
        populate: {
          path: 'userId',
          select: 'firstName lastName email phoneNumber'
        }
      })
      .populate('internshipId')
      .populate('companyId', 'companyName logoUrl');

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    // Check permissions
    const student = await Student.findOne({ userId: req.user._id });
    const isOwner = student && student._id.equals(application.studentId._id);
    const isCompany = req.user.role === 'Company';
    const isAdmin = req.user.role === 'Admin';

    if (!isOwner && !isCompany && !isAdmin) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(application);
  } catch (error) {
    console.error('Get application error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/applications/:id/status
// @desc    Update application status
// @access  Private (Company/Admin)
router.put('/:id/status', authenticateToken, requireRole(['Company', 'Admin']), async (req, res) => {
  try {
    const { status, notes } = req.body;

    const validStatuses = [
      'Under Review', 'Shortlisted', 'Interview Scheduled', 'Interview Completed',
      'Offer Extended', 'Hired', 'Rejected'
    ];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    // Update status
    application.status = status;
    
    // Add to timeline
    application.timeline.push({
      status,
      date: new Date(),
      notes,
      updatedBy: req.user._id
    });

    await application.save();

    // Send notifications: in-app message and email to student
    try {
      const student = await Student.findById(application.studentId).populate('userId');
      const internship = await Internship.findById(application.internshipId);
      const to = student?.userId?.email || application.contactEmail;

      // In-app message via conversation
      const Conversation = require('../models/Conversation');
      const Message = require('../models/Message');
      const senderUserId = req.user._id;
      const receiverUserId = student?.userId?._id;
      if (receiverUserId) {
        const conversation = await Conversation.findOrCreateConversation(
          [
            { userId: senderUserId, role: req.user.role },
            { userId: receiverUserId, role: 'Student' }
          ],
          'application',
          { applicationId: application._id, internshipId: application.internshipId, companyId: application.companyId }
        );

        const contentLines = [
          `Status updated to: ${status}`,
          notes ? `Comment: ${notes}` : null
        ].filter(Boolean);

        const msg = await new Message({
          conversationId: conversation._id,
          senderId: senderUserId,
          receiverId: receiverUserId,
          subject: `Application Update: ${internship?.title || 'Internship'}`,
          content: contentLines.join('\n'),
          messageType: 'system',
          metadata: { applicationId: application._id, internshipId: application.internshipId }
        }).save();

        await conversation.updateLastMessage(msg);
      }

      // Email
      if (to) {
        await sendEmail({
          to,
          subject: `Your application status for ${internship?.title || 'an internship'} has changed`,
          html: `
            <p>Your application status is now: <strong>${status}</strong>.</p>
            ${notes ? `<p><strong>Message from company:</strong><br/>${notes.replace(/\n/g, '<br/>')}</p>` : ''}
          `
        });
      }
    } catch (notifyErr) {
      console.warn('Notification error (status update):', notifyErr?.message || notifyErr);
    }

    res.json({
      message: 'Application status updated successfully',
      application
    });
  } catch (error) {
    console.error('Update application status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/applications/:id/withdraw
// @desc    Withdraw application
// @access  Private (Student)
router.post('/:id/withdraw', authenticateToken, requireRole('Student'), async (req, res) => {
  try {
    const student = await Student.findOne({ userId: req.user._id });
    if (!student) {
      return res.status(404).json({ message: 'Student profile not found' });
    }

    const application = await Application.findOne({
      _id: req.params.id,
      studentId: student._id
    });

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    if (!application.canBeWithdrawn()) {
      return res.status(400).json({ message: 'Application cannot be withdrawn at this stage' });
    }

    application.status = 'Withdrawn';
    await application.save();

    res.json({
      message: 'Application withdrawn successfully',
      application
    });
  } catch (error) {
    console.error('Withdraw application error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/applications/:id
// @desc    Delete student's own application
// @access  Private (Student)
router.delete('/:id', authenticateToken, requireRole('Student'), async (req, res) => {
  try {
    const student = await Student.findOne({ userId: req.user._id });
    if (!student) {
      return res.status(404).json({ message: 'Student profile not found' });
    }

    const application = await Application.findOne({ _id: req.params.id, studentId: student._id });
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    // Remove application reference from student
    await Student.updateOne(
      { _id: student._id },
      { $pull: { applications: application._id } }
    );

    // Decrement application count on internship if present
    if (application.internshipId) {
      await Internship.updateOne(
        { _id: application.internshipId },
        { $inc: { applicationCount: -1 } }
      );
    }

    await Application.deleteOne({ _id: application._id });

    return res.json({ message: 'Application deleted successfully' });
  } catch (error) {
    console.error('Delete application error:', error);
    return res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/applications/internship/:internshipId
// @desc    Get applications for an internship
// @access  Private (Company/Admin)
router.get('/internship/:internshipId', authenticateToken, requireRole(['Company', 'Admin']), async (req, res) => {
  try {
    const { page = 1, limit = 10, status, sortBy = 'submittedAt' } = req.query;

    const query = { internshipId: req.params.internshipId };
    if (status) {
      query.status = status;
    }

    const sortOptions = {};
    if (sortBy === 'matchingScore') {
      sortOptions.matchingScore = -1;
    } else {
      sortOptions[sortBy] = -1;
    }

    const applications = await Application.find(query)
      .populate('studentId')
      .populate({
        path: 'studentId',
        populate: {
          path: 'userId',
          select: 'firstName lastName email profilePicture'
        }
      })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort(sortOptions);

    const total = await Application.countDocuments(query);

    res.json({
      applications,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get internship applications error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/applications/:id/status
// @desc    Update application status
// @access  Private (Company - own applications only)
router.put('/:id/status', authenticateToken, requireRole('Company'), async (req, res) => {
  try {
    const { status } = req.body;
    
    const validStatuses = ['Pending', 'Reviewing', 'Interview Scheduled', 'Accepted', 'Rejected'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const company = await Company.findOne({ userId: req.user._id });
    if (!company) {
      return res.status(404).json({ message: 'Company profile not found' });
    }

    const application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    // Check if the company owns this application
    if (!application.companyId.equals(company._id)) {
      return res.status(403).json({ message: 'Not authorized to update this application' });
    }

    // Update application status
    application.status = status;
    application.lastModified = new Date();
    
    // Add status history entry
    application.statusHistory.push({
      status,
      changedBy: req.user._id,
      changedAt: new Date(),
      notes: `Status changed to ${status}`
    });

    await application.save();

    res.json({
      message: `Application status updated to ${status}`,
      application
    });
  } catch (error) {
    console.error('Update application status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/applications/test-recommendation/:studentId/:internshipId
// @desc    Test recommendation letter auto-attachment
// @access  Private (Admin/Student)
router.get('/test-recommendation/:studentId/:internshipId', authenticateToken, async (req, res) => {
  try {
    const { studentId, internshipId } = req.params;
    
    // Get student profile
    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    
    // Get internship
    const internship = await Internship.findById(internshipId);
    if (!internship) {
      return res.status(404).json({ message: 'Internship not found' });
    }
    
    // Check if internship requires recommendation letter
    const requiresRecommendationLetter = internship.applicationProcess.requiredDocuments.includes('Recommendation Letter');
    
    // Get student's active recommendation letter if required
    let recommendationLetter = null;
    if (requiresRecommendationLetter) {
      recommendationLetter = student.documents.find(doc => 
        doc.type === 'Recommendation Letter' && doc.isActive
      );
    }
    
    res.json({
      studentId,
      internshipId,
      internshipTitle: internship.title,
      requiresRecommendationLetter,
      requiredDocuments: internship.applicationProcess.requiredDocuments,
      studentDocuments: student.documents,
      recommendationLetter: recommendationLetter ? {
        fileName: recommendationLetter.fileName,
        isActive: recommendationLetter.isActive,
        verified: recommendationLetter.verified,
        uploadDate: recommendationLetter.uploadDate
      } : null,
      wouldAutoAttach: requiresRecommendationLetter && recommendationLetter ? true : false
    });
  } catch (error) {
    console.error('Test recommendation error:', error);
    res.status(500).json({ message: 'Server error during test' });
  }
});

module.exports = router;
