const express = require("express");
const router = express.Router();
const User = require("../models/User");
const Admin = require("../models/Admin");
const Student = require("../models/Student");
const Company = require("../models/Company");
const School = require("../models/School");
const Internship = require("../models/Internship");
const Application = require("../models/Application");
const VerificationQueue = require("../models/VerificationQueue");
const SupportTicket = require("../models/SupportTicket");
const { authenticateToken, requireRole, requirePermission } = require("../middleware/auth");
const { sendEmail } = require('../utils/mailer');
const crypto = require('crypto');

// @route   GET /api/admin/dashboard
// @desc    Get admin dashboard statistics
// @access  Private (Admin)
router.get("/dashboard", authenticateToken, requireRole("Admin"), async (req, res) => {
  try {
    // Get total counts
    const totalUsers = await User.countDocuments();
    const totalStudents = await User.countDocuments({ role: "Student" });
    const totalCompanies = await User.countDocuments({ role: "Company" });
    const totalSchools = await User.countDocuments({ role: "School" });
    const totalInternships = await Internship.countDocuments();
    const totalApplications = await Application.countDocuments();
    const pendingApprovals = await User.countDocuments({ accountStatus: "Pending Approval" });

    // Get growth statistics (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const newUsersLast30Days = await User.countDocuments({ createdAt: { $gte: thirtyDaysAgo } });
    const newInternshipsLast30Days = await Internship.countDocuments({ createdAt: { $gte: thirtyDaysAgo } });
    const newApplicationsLast30Days = await Application.countDocuments({ createdAt: { $gte: thirtyDaysAgo } });

    // Get user growth over time (last 12 months)
    const twelveMonthsAgo = new Date();
    twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);
    twelveMonthsAgo.setDate(1); // Start of month

    // Generate monthly data for the last 12 months
    const userGrowthData = [];
    const currentDate = new Date();
    
    for (let i = 11; i >= 0; i--) {
      const monthStart = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
      const monthEnd = new Date(currentDate.getFullYear(), currentDate.getMonth() - i + 1, 0, 23, 59, 59, 999);
      
      const [
        totalUsers,
        totalStudents,
        totalCompanies,
        totalSchools,
        newUsers,
        newStudents,
        newCompanies,
        newSchools
      ] = await Promise.all([
        // Total users up to this month
        User.countDocuments({ createdAt: { $lte: monthEnd } }),
        User.countDocuments({ role: "Student", createdAt: { $lte: monthEnd } }),
        User.countDocuments({ role: "Company", createdAt: { $lte: monthEnd } }),
        User.countDocuments({ role: "School", createdAt: { $lte: monthEnd } }),
        // New users in this month
        User.countDocuments({ 
          createdAt: { $gte: monthStart, $lte: monthEnd } 
        }),
        User.countDocuments({ 
          role: "Student", 
          createdAt: { $gte: monthStart, $lte: monthEnd } 
        }),
        User.countDocuments({ 
          role: "Company", 
          createdAt: { $gte: monthStart, $lte: monthEnd } 
        }),
        User.countDocuments({ 
          role: "School", 
          createdAt: { $gte: monthStart, $lte: monthEnd } 
        })
      ]);

      userGrowthData.push({
        month: monthStart.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        monthKey: `${monthStart.getFullYear()}-${String(monthStart.getMonth() + 1).padStart(2, '0')}`,
        totalUsers,
        totalStudents,
        totalCompanies,
        totalSchools,
        newUsers,
        newStudents,
        newCompanies,
        newSchools
      });
    }

    // Get daily data for the last 30 days
    const dailyGrowthData = [];
    for (let i = 29; i >= 0; i--) {
      const dayStart = new Date();
      dayStart.setDate(dayStart.getDate() - i);
      dayStart.setHours(0, 0, 0, 0);
      
      const dayEnd = new Date(dayStart);
      dayEnd.setHours(23, 59, 59, 999);

      const [
        newUsers,
        newStudents,
        newCompanies,
        newSchools
      ] = await Promise.all([
        User.countDocuments({ 
          createdAt: { $gte: dayStart, $lte: dayEnd } 
        }),
        User.countDocuments({ 
          role: "Student", 
          createdAt: { $gte: dayStart, $lte: dayEnd } 
        }),
        User.countDocuments({ 
          role: "Company", 
          createdAt: { $gte: dayStart, $lte: dayEnd } 
        }),
        User.countDocuments({ 
          role: "School", 
          createdAt: { $gte: dayStart, $lte: dayEnd } 
        })
      ]);

      dailyGrowthData.push({
        date: dayStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        dateKey: dayStart.toISOString().split('T')[0],
        newUsers,
        newStudents,
        newCompanies,
        newSchools
      });
    }

    // Get weekly data for the last 12 weeks
    const weeklyGrowthData = [];
    for (let i = 11; i >= 0; i--) {
      const weekStart = new Date();
      weekStart.setDate(weekStart.getDate() - (i * 7));
      const dayOfWeek = weekStart.getDay();
      const diff = weekStart.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1); // Monday
      weekStart.setDate(diff);
      weekStart.setHours(0, 0, 0, 0);
      
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 6);
      weekEnd.setHours(23, 59, 59, 999);

      const [
        newUsers,
        newStudents,
        newCompanies,
        newSchools
      ] = await Promise.all([
        User.countDocuments({ 
          createdAt: { $gte: weekStart, $lte: weekEnd } 
        }),
        User.countDocuments({ 
          role: "Student", 
          createdAt: { $gte: weekStart, $lte: weekEnd } 
        }),
        User.countDocuments({ 
          role: "Company", 
          createdAt: { $gte: weekStart, $lte: weekEnd } 
        }),
        User.countDocuments({ 
          role: "School", 
          createdAt: { $gte: weekStart, $lte: weekEnd } 
        })
      ]);

      weeklyGrowthData.push({
        week: `Week ${12 - i}`,
        weekKey: `${weekStart.getFullYear()}-W${String(Math.ceil((weekStart.getDate() - weekStart.getDay() + 1) / 7)).padStart(2, '0')}`,
        startDate: weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        endDate: weekEnd.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        newUsers,
        newStudents,
        newCompanies,
        newSchools
      });
    }

    res.json({
      totalUsers,
      totalStudents,
      totalCompanies,
      totalSchools,
      totalInternships,
      totalApplications,
      pendingApprovals,
      growth: {
        newUsersLast30Days,
        newInternshipsLast30Days,
        newApplicationsLast30Days
      },
      userGrowth: {
        monthly: userGrowthData,
        weekly: weeklyGrowthData,
        daily: dailyGrowthData
      }
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   GET /api/admin/users
// @desc    Get all users for management
// @access  Private (Admin)
router.get("/users", authenticateToken, requireRole("Admin"), async (req, res) => {
  try {
    const { page = 1, limit = 10, role, status, search } = req.query;
    
    const query = {};
    if (role) query.role = role;
    if (status) query.accountStatus = status;
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: "i" } },
        { lastName: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } }
      ];
    }

    const users = await User.find(query)
      .select("-password")
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const total = await User.countDocuments(query);

    res.json({
      users,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total
    });
  } catch (error) {
    console.error("Get users error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   PUT /api/admin/users/:id/status
// @desc    Update user status
// @access  Private (Admin)
router.put("/users/:id/status", authenticateToken, requireRole("Admin"), async (req, res) => {
  try {
    const { status } = req.body;
    const { id } = req.params;

    if (!["Pending Approval", "Approved", "Rejected", "Suspended"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const user = await User.findByIdAndUpdate(
      id,
      { accountStatus: status },
      { new: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // If approved here, also sync related profile status and send password setup link
    if (status === 'Approved') {
      try {
        const { sendEmail } = require('../utils/mailer');
        const crypto = require('crypto');
        const setupToken = crypto.randomBytes(32).toString('hex');
        const u = await User.findById(id);
        if (u) {
          // Sync related profile status based on role
          if (u.role === 'Company') {
            await Company.findOneAndUpdate({ userId: u._id }, { accountStatus: 'Approved' });
          }
          if (u.role === 'School') {
            await School.findOneAndUpdate({ userId: u._id }, { accountStatus: 'Approved' });
          }
          u.passwordResetToken = setupToken;
          u.passwordResetExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
          // Optional: also issue a code fallback
          const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
          u.resetPasswordCode = resetCode;
          u.resetPasswordExpires = new Date(Date.now() + 10 * 60 * 1000);
          await u.save();

          const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
          const setupUrl = `${frontendUrl}/auth/set-password?token=${setupToken}&email=${encodeURIComponent(u.email)}`;

          await sendEmail({
            to: u.email,
            subject: 'Account Approved – Set Your Password',
            html: `
              <h2>Your Account Has Been Approved</h2>
              <p>Welcome, ${u.firstName || ''}!</p>
              <p>Please set your password using the link below (valid for 24 hours):</p>
              <p><a href="${setupUrl}">Set Password</a></p>
              <p>If the button doesn't work, copy and paste this URL into your browser:</p>
              <p>${setupUrl}</p>
              <hr />
              <p>If you prefer using a verification code instead of the link, enter this code on the password reset page within 10 minutes:</p>
              <div style="background:#f3f4f6;padding:16px;border-radius:8px;font-size:24px;font-weight:700;letter-spacing:2px;color:#2563eb;width:max-content;">${resetCode}</div>
              <p>Password reset page: <a href="${frontendUrl}/auth/forgot-password">${frontendUrl}/auth/forgot-password</a></p>
            `
          });
        }
      } catch (emailErr) {
        console.error('Error sending approval setup email (status route):', emailErr);
      }
    }

    res.json({
      message: "User status updated successfully",
      user
    });
  } catch (error) {
    console.error("Update user status error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   POST /api/admin/bulk-approve
// @desc    Bulk approve users
// @access  Private (Admin)
router.post("/bulk-approve", authenticateToken, requireRole("Admin"), async (req, res) => {
  try {
    const { userIds, action } = req.body;

    if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
      return res.status(400).json({ message: "User IDs are required" });
    }

    if (!["approve", "reject", "suspend", "activate"].includes(action)) {
      return res.status(400).json({ message: "Invalid action" });
    }

    const statusMap = {
      approve: "Approved",
      reject: "Rejected",
      suspend: "Suspended",
      activate: "Approved"
    };

    const result = await User.updateMany(
      { _id: { $in: userIds } },
      { accountStatus: statusMap[action] }
    );

    res.json({
      message: `Successfully ${action}d ${result.modifiedCount} users`,
      modifiedCount: result.modifiedCount
    });
  } catch (error) {
    console.error("Bulk approve error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   GET /api/admin/reports/overview
// @desc    Get system reports overview
// @access  Private (Admin)
router.get("/reports/overview", authenticateToken, requireRole("Admin"), async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    // Set default date range if not provided (last 6 months)
    const defaultEndDate = new Date();
    const defaultStartDate = new Date();
    defaultStartDate.setMonth(defaultStartDate.getMonth() - 6);

    const start = startDate ? new Date(startDate) : defaultStartDate;
    const end = endDate ? new Date(endDate) : defaultEndDate;

    // User registrations over time
    const userRegistrations = await User.aggregate([
      {
        $match: {
          createdAt: { $gte: start, $lte: end }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } }
    ]);

    // Application trends
    const applicationTrends = await Application.aggregate([
      {
        $match: {
          createdAt: { $gte: start, $lte: end }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
            status: "$status"
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } }
    ]);

    // Top companies by applications
    const topCompanies = await Application.aggregate([
      {
        $match: {
          createdAt: { $gte: start, $lte: end }
        }
      },
      {
        $lookup: {
          from: "internships",
          localField: "internship",
          foreignField: "_id",
          as: "internshipData"
        }
      },
      { $unwind: "$internshipData" },
      {
        $lookup: {
          from: "users",
          localField: "internshipData.company",
          foreignField: "_id",
          as: "company"
        }
      },
      { $unwind: "$company" },
      {
        $group: {
          _id: "$company._id",
          company: { $first: "$company" },
          applicationCount: { $sum: 1 },
          hiredCount: { $sum: { $cond: [{ $eq: ["$status", "Hired"] }, 1, 0] } }
        }
      },
      { $sort: { applicationCount: -1 } },
      { $limit: 10 }
    ]);

    // Top schools by placements
    const topSchools = await Application.aggregate([
      {
        $match: {
          status: "Hired",
          createdAt: { $gte: start, $lte: end }
        }
      },
      {
        $lookup: {
          from: "users",
          localField: "student",
          foreignField: "_id",
          as: "studentData"
        }
      },
      { $unwind: "$studentData" },
      {
        $group: {
          _id: "$studentData.academic.institutionName",
          placementCount: { $sum: 1 }
        }
      },
      {
        $project: {
          school: { officialName: "$_id" },
          placementCount: 1
        }
      },
      { $sort: { placementCount: -1 } },
      { $limit: 10 }
    ]);

    res.json({
      userRegistrations,
      applicationTrends,
      topCompanies,
      topSchools,
      dateRange: { start, end }
    });
  } catch (error) {
    console.error("Reports overview error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   GET /api/admin/reports/export
// @desc    Export system report as CSV or PDF
// @access  Private (Admin)
router.get('/reports/export', authenticateToken, requireRole('Admin'), async (req, res) => {
  try {
    const { startDate, endDate, format = 'csv' } = req.query;

    const defaultEndDate = new Date();
    const defaultStartDate = new Date();
    defaultStartDate.setMonth(defaultStartDate.getMonth() - 6);

    const start = startDate ? new Date(startDate) : defaultStartDate;
    const end = endDate ? new Date(endDate) : defaultEndDate;

    // Prepare datasets similar to overview
    const userRegistrations = await User.aggregate([
      { $match: { createdAt: { $gte: start, $lte: end } } },
      { $group: { _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } }, count: { $sum: 1 } } },
      { $sort: { "_id.year": 1, "_id.month": 1 } }
    ]);

    const applicationTrends = await Application.aggregate([
      { $match: { createdAt: { $gte: start, $lte: end } } },
      { $group: { _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" }, status: "$status" }, count: { $sum: 1 } } },
      { $sort: { "_id.year": 1, "_id.month": 1 } }
    ]);

    // Flatten into CSV rows
    if (format.toLowerCase() === 'csv') {
      const lines = [];
      lines.push('Section,Key,Value');
      userRegistrations.forEach(row => {
        const key = `${row._id.month}/${row._id.year}`;
        lines.push(`UserRegistrations,${key},${row.count}`);
      });
      applicationTrends.forEach(row => {
        const key = `${row._id.month}/${row._id.year} ${row._id.status}`;
        lines.push(`ApplicationTrends,${key},${row.count}`);
      });

      const csv = lines.join('\n');
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="system-report-${Date.now()}.csv"`);
      return res.status(200).send(csv);
    }

    // PDF export
    if (format.toLowerCase() === 'pdf') {
      let PDFDocument;
      try {
        PDFDocument = require('pdfkit');
      } catch (e) {
        return res.status(500).json({ message: 'PDF export requires pdfkit. Please install it: npm install pdfkit' });
      }

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="system-report-${Date.now()}.pdf"`);

      const doc = new PDFDocument({ margin: 40 });
      doc.pipe(res);

      doc.fontSize(18).text('System Report', { underline: true });
      doc.moveDown();
      doc.fontSize(10).text(`Date range: ${start.toDateString()} - ${end.toDateString()}`);
      doc.moveDown();

      doc.fontSize(14).text('User Registrations');
      doc.moveDown(0.5);
      userRegistrations.forEach(row => {
        const key = `${row._id.month}/${row._id.year}`;
        doc.fontSize(10).text(`${key}: ${row.count}`);
      });
      doc.moveDown();

      doc.fontSize(14).text('Application Trends');
      doc.moveDown(0.5);
      applicationTrends.forEach(row => {
        const key = `${row._id.month}/${row._id.year} ${row._id.status}`;
        doc.fontSize(10).text(`${key}: ${row.count}`);
      });

      doc.end();
      return; // response is streamed
    }

    return res.status(400).json({ message: 'Unsupported format. Use csv or pdf' });
  } catch (error) {
    console.error('Export report error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/settings
// @desc    Get admin settings
// @access  Private (Admin)
router.get("/settings", authenticateToken, requireRole("Admin"), async (req, res) => {
  try {
    // In a real application, you would fetch settings from a Settings model
    // For now, return default settings
    const settings = {
      theme: "light",
      notifications: {
        email: true,
        push: true,
        sms: false
      },
      security: {
        twoFactorEnabled: false,
        sessionTimeout: 30
      },
      system: {
        maintenanceMode: false,
        registrationEnabled: true,
        autoApproveUsers: false,
        systemName: "Internship Connect Rwanda",
        systemEmail: "admin@internshipconnect.rw",
        maxFileSize: 5,
        allowedFileTypes: ["jpg", "jpeg", "png", "pdf", "doc", "docx"]
      }
    };

    res.json(settings);
  } catch (error) {
    console.error("Get settings error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   PUT /api/admin/settings
// @desc    Update admin settings
// @access  Private (Admin)
router.put("/settings", authenticateToken, requireRole("Admin"), async (req, res) => {
  try {
    const settings = req.body;
    
    // Validate required fields
    if (!settings.theme || !settings.notifications || !settings.security || !settings.system) {
      return res.status(400).json({ 
        message: "Invalid settings format. Missing required sections." 
      });
    }

    // Validate theme
    if (!['light', 'dark', 'auto'].includes(settings.theme)) {
      return res.status(400).json({ 
        message: "Invalid theme. Must be 'light', 'dark', or 'auto'." 
      });
    }

    // Validate session timeout
    if (settings.security.sessionTimeout && (settings.security.sessionTimeout < 5 || settings.security.sessionTimeout > 480)) {
      return res.status(400).json({ 
        message: "Session timeout must be between 5 and 480 minutes." 
      });
    }

    // Validate file size
    if (settings.system.maxFileSize && (settings.system.maxFileSize < 1 || settings.system.maxFileSize > 50)) {
      return res.status(400).json({ 
        message: "Max file size must be between 1 and 50 MB." 
      });
    }

    // In a real application, you would save settings to a Settings model
    // For now, just return the updated settings
    
    res.json({
      message: "Settings updated successfully",
      settings
    });
  } catch (error) {
    console.error("Update settings error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   GET /api/admin/support-tickets
// @desc    Get support tickets
// @access  Private (Admin)
router.get("/support-tickets", authenticateToken, requireRole("Admin"), async (req, res) => {
  try {
    const { page = 1, limit = 10, status, priority, category, assignedTo, search } = req.query;
    
    const query = {};
    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (category) query.category = category;
    if (assignedTo) query.assignedTo = assignedTo;
    if (search) {
      query.$or = [
        { subject: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    const tickets = await SupportTicket.find(query)
      .populate("submittedBy", "firstName lastName email role")
      .populate("assignedTo", "firstName lastName email")
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ priority: -1, createdAt: -1 });

    const total = await SupportTicket.countDocuments(query);

    res.json({
      tickets,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total
    });
  } catch (error) {
    console.error("Get support tickets error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   GET /api/admin/support-tickets/:id
// @desc    Get a single support ticket by ID
// @access  Private (Admin)
router.get("/support-tickets/:id", authenticateToken, requireRole("Admin"), async (req, res) => {
  try {
    const ticket = await SupportTicket.findById(req.params.id)
      .populate("submittedBy", "firstName lastName email role")
      .populate("assignedTo", "firstName lastName email")
      .populate("messages.sender", "firstName lastName email role");

    if (!ticket) {
      return res.status(404).json({ message: "Support ticket not found" });
    }
    res.json(ticket);
  } catch (error) {
    console.error("Get single support ticket error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   PUT /api/admin/support-tickets/:id/assign
// @desc    Assign support ticket
// @access  Private (Admin)
router.put("/support-tickets/:id/assign", authenticateToken, requireRole("Admin"), async (req, res) => {
  try {
    const { assignedTo, department } = req.body;
    const { id } = req.params;

    const ticket = await SupportTicket.findById(id);
    if (!ticket) {
      return res.status(404).json({ message: "Support ticket not found" });
    }

    await ticket.assignTo(assignedTo, department);

    res.json({
      message: "Ticket assigned successfully",
      ticket
    });
  } catch (error) {
    console.error("Assign ticket error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   POST /api/admin/support-tickets/:id/messages
// @desc    Add message to support ticket
// @access  Private (Admin)
router.post("/support-tickets/:id/messages", authenticateToken, requireRole("Admin"), async (req, res) => {
  try {
    const { message, isInternal } = req.body;
    const { id } = req.params;

    const ticket = await SupportTicket.findById(id);
    if (!ticket) {
      return res.status(404).json({ message: "Support ticket not found" });
    }

    await ticket.addMessage(req.user._id, "Support", message, [], isInternal);

    res.status(201).json({
      message: "Message added successfully",
      ticket
    });
  } catch (error) {
    console.error("Add ticket message error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   DELETE /api/admin/support-tickets/:id
// @desc    Delete a support ticket
// @access  Private (Admin)
router.delete("/support-tickets/:id", authenticateToken, requireRole("Admin"), async (req, res) => {
  try {
    const ticket = await SupportTicket.findById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ message: "Support ticket not found" });
    }

    await ticket.deleteOne(); // Use deleteOne() for Mongoose 6+

    res.json({ message: "Support ticket deleted successfully" });
  } catch (error) {
    console.error("Delete support ticket error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   GET /api/admin/user-registrations
// @desc    Get recent user registrations with analytics and filtering
// @access  Private (Admin)
router.get("/user-registrations", authenticateToken, requireRole("Admin"), async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 20,
      role = '',
      status = '',
      dateRange = '',
      search = '',
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build filter object
    const filter = {};
    
    if (role) {
      filter.role = role;
    }
    
    if (status) {
      filter.accountStatus = status;
    }
    
    if (search) {
      filter.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (dateRange) {
      const now = new Date();
      switch (dateRange) {
        case 'today':
          const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          filter.createdAt = { $gte: today };
          break;
        case 'week':
          const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          filter.createdAt = { $gte: weekAgo };
          break;
        case 'month':
          const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          filter.createdAt = { $gte: monthAgo };
          break;
        case 'quarter':
          const quarterAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
          filter.createdAt = { $gte: quarterAgo };
          break;
      }
    }

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Get users with pagination
    const users = await User.find(filter)
      .select('-password -resetPasswordCode -resetPasswordExpires')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    // Get total count for pagination
    const totalUsers = await User.countDocuments(filter);

    // Get registration analytics
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const quarterAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);

    const [
      todayRegistrations,
      weekRegistrations,
      monthRegistrations,
      quarterRegistrations,
      roleDistribution,
      statusDistribution,
      recentActivity
    ] = await Promise.all([
      // Today's registrations
      User.countDocuments({ 
        createdAt: { $gte: today },
        ...(role ? { role } : {})
      }),
      
      // This week's registrations
      User.countDocuments({ 
        createdAt: { $gte: weekAgo },
        ...(role ? { role } : {})
      }),
      
      // This month's registrations
      User.countDocuments({ 
        createdAt: { $gte: monthAgo },
        ...(role ? { role } : {})
      }),
      
      // This quarter's registrations
      User.countDocuments({ 
        createdAt: { $gte: quarterAgo },
        ...(role ? { role } : {})
      }),
      
      // Role distribution
      User.aggregate([
        { $match: filter },
        { $group: { _id: '$role', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]),
      
      // Status distribution
      User.aggregate([
        { $match: filter },
        { $group: { _id: '$accountStatus', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]),
      
      // Recent activity (last 10 users)
      User.find({})
        .select('firstName lastName email role accountStatus createdAt')
        .sort({ createdAt: -1 })
        .limit(10)
        .lean()
    ]);

    // Get detailed user information with profile data
    const detailedUsers = await Promise.all(
      users.map(async (user) => {
        let profileData = null;
        
        try {
          switch (user.role) {
            case 'Student':
              const student = await Student.findOne({ userId: user._id }).lean();
              if (student) {
                profileData = {
                  school: student.school,
                  fieldOfStudy: student.fieldOfStudy,
                  yearOfStudy: student.yearOfStudy,
                  skills: student.skills,
                  location: student.location
                };
              }
              break;
            case 'Company':
              const company = await Company.findOne({ userId: user._id }).lean();
              if (company) {
                profileData = {
                  companyName: company.companyName,
                  industrySector: company.industrySector,
                  companySize: company.companySize,
                  location: company.location,
                  website: company.website
                };
              }
              break;
            case 'School':
              const school = await School.findOne({ userId: user._id }).lean();
              if (school) {
                profileData = {
                  schoolName: school.schoolName,
                  schoolType: school.schoolType,
                  location: school.location,
                  website: school.website,
                  accreditation: school.accreditation
                };
              }
              break;
          }
        } catch (error) {
          console.error('Error fetching profile data for user:', user._id, error);
        }

        return {
          ...user,
          profileData,
          registrationDate: user.createdAt,
          lastLogin: user.lastLogin || 'Never',
          isVerified: user.isVerified || false,
          emailVerified: user.emailVerified || false
        };
      })
    );

    // Calculate growth rates
    const weekGrowth = weekRegistrations > 0 ? 
      ((todayRegistrations / weekRegistrations) * 100 - 100).toFixed(1) : 0;
    const monthGrowth = monthRegistrations > 0 ? 
      ((weekRegistrations / monthRegistrations) * 100 - 100).toFixed(1) : 0;

    res.json({
      message: 'User registrations retrieved successfully',
      users: detailedUsers,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalUsers / limit),
        totalUsers,
        usersPerPage: parseInt(limit)
      },
      analytics: {
        counts: {
          today: todayRegistrations,
          thisWeek: weekRegistrations,
          thisMonth: monthRegistrations,
          thisQuarter: quarterRegistrations
        },
        growth: {
          weekGrowth: parseFloat(weekGrowth),
          monthGrowth: parseFloat(monthGrowth)
        },
        distribution: {
          roles: roleDistribution,
          statuses: statusDistribution
        }
      },
      recentActivity,
      filters: {
        role,
        status,
        dateRange,
        search,
        sortBy,
        sortOrder
      }
    });

  } catch (error) {
    console.error('Get user registrations error:', error);
    res.status(500).json({
      message: 'Server error while retrieving user registrations',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   PUT /api/admin/user-registrations/:id/approve
// @desc    Approve a user registration
// @access  Private (Admin)
router.put("/user-registrations/:id/approve", authenticateToken, requireRole("Admin"), async (req, res) => {
  try {
    const userId = req.params.id;
    const { notes } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    // Update user status
    user.accountStatus = 'Approved';
    user.approvedAt = new Date();
    user.approvedBy = req.user._id;
    if (notes) {
      user.adminNotes = notes;
    }
    
    await user.save();

    // Send approval email with password setup link (token, valid for 24h)
    try {
      const { sendEmail } = require('../utils/mailer');
      const crypto = require('crypto');
      const setupToken = crypto.randomBytes(32).toString('hex');
      user.passwordResetToken = setupToken;
      user.passwordResetExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
      // Also create a 6-digit backup code (mirrors the working reset flow)
      const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
      user.resetPasswordCode = resetCode;
      user.resetPasswordExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
      await user.save();

      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
      const setupUrl = `${frontendUrl}/auth/set-password?token=${setupToken}&email=${encodeURIComponent(user.email)}`;

      await sendEmail({
        to: user.email,
        subject: '🎉 Account Approved – Welcome to Internship Connect!',
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Account Approved</title>
            <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
              .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px; }
              .button { display: inline-block; background: #28a745; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; margin: 20px 0; }
              .button:hover { background: #218838; }
              .code-box { background: #e9ecef; padding: 20px; border-radius: 8px; font-size: 24px; font-weight: bold; letter-spacing: 3px; color: #495057; text-align: center; margin: 20px 0; border: 2px dashed #6c757d; }
              .footer { text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #dee2e6; color: #6c757d; font-size: 14px; }
              .highlight { background: #fff3cd; padding: 15px; border-radius: 5px; border-left: 4px solid #ffc107; margin: 20px 0; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>🎉 Congratulations!</h1>
              <h2>Your Account Has Been Approved</h2>
            </div>
            
            <div class="content">
              <h3>Welcome to Internship Connect, ${user.firstName}!</h3>
              
              <p>Great news! Your account has been reviewed and approved by our admin team. You can now access all the features of our platform.</p>
              
              <div class="highlight">
                <strong>Next Step:</strong> Set up your password to complete your account setup.
              </div>
              
              <h4>Option 1: Use the Setup Link (Recommended)</h4>
              <p>Click the button below to set your password (link valid for 24 hours):</p>
              <a href="${setupUrl}" class="button">🔐 Set My Password</a>
              
              <h4>Option 2: Use Verification Code</h4>
              <p>If you prefer using a verification code, enter this code on the password reset page within 10 minutes:</p>
              <div class="code-box">${resetCode}</div>
              <p><a href="${frontendUrl}/auth/forgot-password">Go to Password Reset Page</a></p>
              
              <h4>What's Next?</h4>
              <ul>
                <li>✅ Set your password using one of the methods above</li>
                <li>✅ Complete your profile</li>
                <li>✅ Start exploring internships (if you're a student)</li>
                <li>✅ Post internships (if you're a company)</li>
                <li>✅ Manage students (if you're a school)</li>
              </ul>
              
              <p><strong>Need Help?</strong> If you have any questions or need assistance, don't hesitate to contact our support team.</p>
            </div>
            
            <div class="footer">
              <p>This email was sent from Internship Connect</p>
              <p>If you didn't request this, please ignore this email.</p>
            </div>
          </body>
          </html>
        `,
        text: `
          Congratulations! Your Account Has Been Approved
          
          Welcome to Internship Connect, ${user.firstName}!
          
          Your account has been reviewed and approved by our admin team. You can now access all the features of our platform.
          
          Next Step: Set up your password to complete your account setup.
          
          Option 1: Use the Setup Link (Recommended)
          Click this link to set your password (valid for 24 hours):
          ${setupUrl}
          
          Option 2: Use Verification Code
          Enter this code on the password reset page within 10 minutes:
          ${resetCode}
          Password reset page: ${frontendUrl}/auth/forgot-password
          
          What's Next?
          - Set your password using one of the methods above
          - Complete your profile
          - Start exploring internships (if you're a student)
          - Post internships (if you're a company)
          - Manage students (if you're a school)
          
          Need Help? If you have any questions or need assistance, don't hesitate to contact our support team.
          
          This email was sent from Internship Connect
          If you didn't request this, please ignore this email.
        `
      });
    } catch (emailError) {
      console.error('Error sending approval email:', emailError);
      console.error('Email configuration check:');
      console.error('- EMAIL_HOST:', process.env.EMAIL_HOST ? 'Set' : 'Not set');
      console.error('- EMAIL_USER:', process.env.EMAIL_USER ? 'Set' : 'Not set');
      console.error('- EMAIL_PASS:', process.env.EMAIL_PASS ? 'Set' : 'Not set');
      console.error('- FRONTEND_URL:', process.env.FRONTEND_URL || 'Using default');
      // Don't fail the request if email fails, but log the issue
    }

    res.json({
      message: 'User approved successfully',
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        accountStatus: user.accountStatus,
        approvedAt: user.approvedAt
      }
    });

  } catch (error) {
    console.error('Approve user error:', error);
    res.status(500).json({
      message: 'Server error while approving user',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   POST /api/admin/test-email
// @desc    Test email configuration (Admin)
// @access  Private (Admin)
router.post("/test-email", authenticateToken, requireRole("Admin"), async (req, res) => {
  try {
    const { sendEmail } = require('../utils/mailer');
    const testEmail = req.body.email || req.user.email;
    
    await sendEmail({
      to: testEmail,
      subject: '🧪 Email Configuration Test - Internship Connect',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <title>Email Test</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #28a745; color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f8f9fa; padding: 20px; border-radius: 0 0 10px 10px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>✅ Email Test Successful!</h1>
          </div>
          <div class="content">
            <p>Hello ${req.user.firstName}!</p>
            <p>This is a test email to verify that the email configuration is working correctly.</p>
            <p><strong>Email Configuration Status:</strong> ✅ Working</p>
            <p><strong>Test Time:</strong> ${new Date().toLocaleString()}</p>
            <p>If you received this email, the email notification system is properly configured and ready to send approval emails to users.</p>
          </div>
        </body>
        </html>
      `,
      text: `
        Email Test Successful!
        
        Hello ${req.user.firstName}!
        
        This is a test email to verify that the email configuration is working correctly.
        
        Email Configuration Status: Working
        Test Time: ${new Date().toLocaleString()}
        
        If you received this email, the email notification system is properly configured and ready to send approval emails to users.
      `
    });

    res.json({
      message: 'Test email sent successfully',
      email: testEmail,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Test email error:', error);
    res.status(500).json({
      message: 'Failed to send test email',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Email configuration error',
      emailConfig: {
        EMAIL_HOST: process.env.EMAIL_HOST ? 'Set' : 'Not set',
        EMAIL_USER: process.env.EMAIL_USER ? 'Set' : 'Not set',
        EMAIL_PASS: process.env.EMAIL_PASS ? 'Set' : 'Not set',
        FRONTEND_URL: process.env.FRONTEND_URL || 'Using default'
      }
    });
  }
});

// @route   POST /api/admin/users/:id/send-setup
// @desc    Re-send password setup email to a user (Admin)
// @access  Private (Admin)
router.post("/users/:id/send-setup", authenticateToken, requireRole("Admin"), async (req, res) => {
  try {
    const userId = req.params.id;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const { sendEmail } = require('../utils/mailer');
    const crypto = require('crypto');
    const setupToken = crypto.randomBytes(32).toString('hex');
    user.passwordResetToken = setupToken;
    user.passwordResetExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await user.save();

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    const setupUrl = `${frontendUrl}/auth/set-password?token=${setupToken}&email=${encodeURIComponent(user.email)}`;

    await sendEmail({
      to: user.email,
      subject: 'Set Your Password – Internship Connect Rwanda',
      html: `
        <h2>Password Setup</h2>
        <p>Hello ${user.firstName || ''},</p>
        <p>Please set your password using the link below (valid for 24 hours):</p>
        <p><a href="${setupUrl}">Set Password</a></p>
        <p>If the link doesn't work, copy and paste this URL:</p>
        <p>${setupUrl}</p>
      `
    });

    res.json({ message: 'Setup email sent' });
  } catch (error) {
    console.error('Resend setup email error:', error);
    res.status(500).json({ message: 'Failed to send setup email' });
  }
});

// Admin creates a Company/School user and emails setup link
router.post('/register-user', authenticateToken, requireRole('Admin'), async (req, res) => {
  try {
    const { role, email, firstName, lastName, phoneNumber, companyName, industry, companySize, website, officialName, schoolType, location } = req.body;
    if (!['Company', 'School'].includes(role)) return res.status(400).json({ message: 'Role must be Company or School' });
    if (!email || !firstName || !lastName || !phoneNumber) return res.status(400).json({ message: 'Missing required fields' });
    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) return res.status(400).json({ message: 'User already exists' });

    const tempPassword = Math.random().toString(36).slice(-12) + 'A1!';
    const user = new User({ email: email.toLowerCase(), password: tempPassword, role, firstName, lastName, phoneNumber, accountStatus: 'Approved' });
    await user.save();

    if (role === 'Company') {
      const profile = new Company({
        userId: user._id,
        companyName: companyName || `${firstName} ${lastName} Company`,
        companyRegistrationNumber: `REG-${Date.now()}`,
        industrySector: industry || 'Other',
        companySize: companySize || '1-10',
        website: website || undefined,
        contact: { primaryContactName: `${firstName} ${lastName}`, email: user.email, phoneNumber },
      address: { province: 'Kigali', district: 'Gasabo' },
      accountStatus: 'Approved'
      });
      await profile.save();
    } else {
      const profile = new School({
        userId: user._id,
        officialName: officialName || `${firstName} ${lastName} School`,
        registrationNumber: `SCH-${Date.now()}`,
        institutionType: schoolType || 'Other',
        contact: { primaryContactName: `${firstName} ${lastName}`, email: user.email, phoneNumber },
      address: { province: 'Kigali', district: 'Gasabo' },
      location: location || 'Rwanda',
      accountStatus: 'Approved'
      });
      await profile.save();
    }

    const setupToken = crypto.randomBytes(32).toString('hex');
    user.passwordResetToken = setupToken;
    user.passwordResetExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await user.save();

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    const setupUrl = `${frontendUrl}/auth/set-password?token=${setupToken}&email=${encodeURIComponent(user.email)}`;
    await sendEmail({
      to: user.email,
      subject: 'Your Admin-Created Account – Set Your Password',
      html: `
        <h2>Welcome to Internship Connect Rwanda</h2>
        <p>Hello ${firstName}, an administrator created an account for you.</p>
        <p>Please set your password using the link below (valid for 24 hours):</p>
        <p><a href="${setupUrl}">Set Password</a></p>
        <p>If the link doesn't work, copy and paste this URL:</p>
        <p>${setupUrl}</p>
      `
    });

    return res.status(201).json({ message: 'User created and setup email sent', user: { id: user._id, email: user.email, role: user.role } });
  } catch (error) {
    console.error('Admin register user error:', error);
    res.status(500).json({ message: 'Server error while creating user' });
  }
});

// @route   PUT /api/admin/user-registrations/:id/reject
// @desc    Reject a user registration
// @access  Private (Admin)
router.put("/user-registrations/:id/reject", authenticateToken, requireRole("Admin"), async (req, res) => {
  try {
    const userId = req.params.id;
    const { reason, notes } = req.body;

    if (!reason) {
      return res.status(400).json({
        message: 'Rejection reason is required'
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    // Update user status
    user.accountStatus = 'Rejected';
    user.rejectedAt = new Date();
    user.rejectedBy = req.user._id;
    user.rejectionReason = reason;
    if (notes) {
      user.adminNotes = notes;
    }
    
    await user.save();

    // Send rejection email notification
    try {
      const { sendEmail } = require('../utils/mailer');
      await sendEmail({
        to: user.email,
        subject: 'Account Registration Update - Internship Connect Rwanda',
        html: `
          <h2>Registration Update</h2>
          <p>Unfortunately, your account registration has been rejected.</p>
          <p><strong>Reason:</strong> ${reason}</p>
          ${notes ? `<p><strong>Additional Notes:</strong> ${notes}</p>` : ''}
          <p>If you believe this is an error or have questions, please contact our support team.</p>
        `
      });
    } catch (emailError) {
      console.error('Error sending rejection email:', emailError);
      // Don't fail the request if email fails
    }

    res.json({
      message: 'User rejected successfully',
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        accountStatus: user.accountStatus,
        rejectedAt: user.rejectedAt,
        rejectionReason: user.rejectionReason
      }
    });

  } catch (error) {
    console.error('Reject user error:', error);
    res.status(500).json({
      message: 'Server error while rejecting user',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// ... (existing reports and other routes)

module.exports = router;


