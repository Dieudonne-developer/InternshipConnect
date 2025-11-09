const express = require('express');
const router = express.Router();
const { sendEmail } = require('../utils/mailer');
const User = require('../models/User');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const crypto = require('crypto');

const School = require('../models/School');

// @route   GET /api/public/schools
// @desc    Public list of registered schools/universities (minimal fields)
// @access  Public
router.get('/schools', async (req, res) => {
  try {
    // Return ONLY schools from School collection, using officialName
    const schoolDocs = await School.find({}, 'officialName website')
      .sort({ officialName: 1 })
      .lean();

    const normalized = (schoolDocs || [])
      .filter(s => s && typeof s.officialName === 'string' && s.officialName.trim())
      .map(s => ({
        _id: s._id,
        officialName: s.officialName.trim(),
        website: s.website || null,
      }));

    res.json({
      message: 'Schools retrieved successfully',
      schools: normalized,
      data: { schools: normalized }
    });
  } catch (error) {
    console.error('Public schools list error:', error);
    res.status(500).json({ message: 'Server error while retrieving schools' });
  }
});

// Contact route
// @route   POST /api/public/contact
// @desc    Public contact form: always email admin and create/route a support message to admin inbox if possible
// @access  Public
router.post('/contact', async (req, res) => {
  try {
    const { name, email, subject, message } = req.body || {};
    if (!subject || !message) {
      return res.status(400).json({ message: 'Subject and message are required' });
    }

    const safeName = (name || '').toString().trim();
    const safeEmail = (email || '').toString().trim();
    const title = `[Support] ${subject.toString().trim()}`;
    const body = `From: ${safeName || 'Guest'} <${safeEmail || 'unknown@guest'}>\n\n${message}`;

    // Always send email to system admin
    try {
      await sendEmail({
        to: 'admin@internshipconnect.rw',
        subject: title,
        text: body
      });
    } catch (e) {
      console.error('Contact email send failed:', e.message);
    }

    // Persist a message into Admin's inbox
    try {
      // Find an admin receiver
      const adminUser = await User.findOne({ role: 'Admin' });
      if (adminUser) {
        // Determine sender: authenticated user if present; otherwise ensure a guest sender account exists
        let senderUserId = req.user && req.user._id ? req.user._id : null;
        if (!senderUserId) {
          const normalizedEmail = (safeEmail && /.+@.+\..+/.test(safeEmail)) ? safeEmail.toLowerCase() : null;
          let guest = null;
          if (normalizedEmail) {
            guest = await User.findOne({ email: normalizedEmail });
          }
          if (!guest) {
            // Ensure a stable guest account to hold the conversation; use provided email if valid, otherwise generate a unique alias
            const guestEmail = normalizedEmail || `guest+${Date.now()}@internshipconnect.rw`;
            const randomPassword = crypto.randomBytes(16).toString('hex');
            guest = new User({
              email: guestEmail,
              password: randomPassword,
              role: 'Student',
              firstName: safeName ? safeName.split(' ')[0] : 'Website',
              lastName: safeName && safeName.split(' ').length > 1 ? safeName.split(' ').slice(1).join(' ') : 'Visitor',
              phoneNumber: '0000000000',
              accountStatus: 'Approved'
            });
            await guest.save();
          }
          senderUserId = guest._id;
        }

        // Create/find direct support conversation
        const conversation = await Conversation.findOrCreateConversation([
          { userId: senderUserId, role: 'Student' },
          { userId: adminUser._id, role: 'Admin' }
        ], 'direct', { category: 'support' });

        const msg = new Message({
          conversationId: conversation._id,
          senderId: senderUserId,
          receiverId: adminUser._id,
          subject: title,
          content: body,
          messageType: 'text',
          metadata: { source: 'public_contact', priority: 'normal', tags: ['support','public-contact'] },
          status: 'sent',
          sender: senderUserId,
          recipient: adminUser._id
        });
        await msg.save();
        await conversation.updateLastMessage(msg);
      }
    } catch (e) {
      // Non-fatal: email already sent
      console.warn('Contact persistence warning:', e.message);
    }

    return res.json({ message: 'Your message has been submitted successfully.' });
  } catch (error) {
    console.error('Public contact error:', error);
    return res.status(500).json({ message: 'Server error while submitting contact message' });
  }
});

module.exports = router;


