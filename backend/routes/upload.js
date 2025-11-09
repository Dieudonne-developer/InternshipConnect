const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Configure multer for memory storage
const storage = multer.memoryStorage();

// File filter to only allow images
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  }
});

// @route   POST /api/upload/profile-picture
// @desc    Upload profile picture for any user type
// @access  Private
router.post('/profile-picture', authenticateToken, upload.single('profilePicture'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No image file provided' });
    }

    // Convert buffer to base64
    const base64Image = req.file.buffer.toString('base64');
    const imageDataUrl = `data:${req.file.mimetype};base64,${base64Image}`;

    // Update user's profile picture in database
    const User = require('../models/User');
    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { profilePicture: imageDataUrl },
      { new: true }
    ).select('-password -resetPasswordCode -resetPasswordExpires -twoFactorSecret -emailVerificationToken -passwordResetToken');

    if (!updatedUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      message: 'Profile picture uploaded successfully',
      profilePicture: imageDataUrl,
      user: updatedUser
    });
  } catch (error) {
    console.error('Profile picture upload error:', error);
    res.status(500).json({ message: 'Server error during image upload' });
  }
});

// @route   DELETE /api/upload/profile-picture
// @desc    Remove profile picture
// @access  Private
router.delete('/profile-picture', authenticateToken, async (req, res) => {
  try {
    const User = require('../models/User');
    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $unset: { profilePicture: 1 } },
      { new: true }
    ).select('-password -resetPasswordCode -resetPasswordExpires -twoFactorSecret -emailVerificationToken -passwordResetToken');

    if (!updatedUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      message: 'Profile picture removed successfully',
      user: updatedUser
    });
  } catch (error) {
    console.error('Profile picture removal error:', error);
    res.status(500).json({ message: 'Server error during image removal' });
  }
});

// @route   GET /api/upload/profile-picture/:userId
// @desc    Get user's profile picture
// @access  Private
router.get('/profile-picture/:userId', authenticateToken, async (req, res) => {
  try {
    const User = require('../models/User');
    const user = await User.findById(req.params.userId).select('profilePicture firstName lastName role');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      profilePicture: user.profilePicture,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role
    });
  } catch (error) {
    console.error('Get profile picture error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

// ------------------ Student Recommendation Letter Upload ------------------

// Allow only PDF files for recommendation letter
const docFileFilter = (req, file, cb) => {
  if (file.mimetype === 'application/pdf') return cb(null, true);
  cb(new Error('Only PDF files are allowed for recommendation letter'), false);
};

const uploadDoc = multer({
  storage: multer.memoryStorage(),
  fileFilter: docFileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
});

// @route   POST /api/upload/students/recommendation
// @desc    Upload/replace student's recommendation letter
// @access  Private (Student)
router.post('/students/recommendation', authenticateToken, uploadDoc.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file provided' });
    }

    const Student = require('../models/Student');

    // Convert to base64 data URL for quick storage (alternatively save to disk)
    const base64 = req.file.buffer.toString('base64');
    const dataUrl = `data:${req.file.mimetype};base64,${base64}`;

    const student = await Student.findOne({ userId: req.user._id });
    if (!student) {
      return res.status(404).json({ message: 'Student profile not found' });
    }

    // Remove previous recommendation letter entries
    student.documents = (student.documents || []).filter(d => d.type !== 'Recommendation Letter');
    // Add new one
    student.documents.push({
      type: 'Recommendation Letter',
      fileName: req.file.originalname,
      fileUrl: dataUrl,
      uploadDate: new Date(),
      verified: false,
      isActive: true
    });

    await student.save();

    res.json({
      message: 'Recommendation letter uploaded successfully',
      document: {
        type: 'Recommendation Letter',
        fileName: req.file.originalname,
        fileUrl: dataUrl,
      }
    });
  } catch (error) {
    console.error('Recommendation upload error:', error);
    res.status(500).json({ message: 'Server error during recommendation upload' });
  }
});