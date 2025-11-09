const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Company = require("../models/Company");
const Student = require("../models/Student");
const School = require("../models/School");
const { generateToken, generateRefreshToken } = require("../utils/jwt");
const { loginValidation, userRegistrationValidation, studentRegistrationValidation, companyRegistrationValidation, schoolRegistrationValidation } = require("../utils/validation");
const { validationResult } = require("express-validator");
const { authenticateToken } = require("../middleware/auth");
const { sendEmail } = require("../utils/mailer");

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post("/login", loginValidation, async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // Check if account is approved
    if (user.accountStatus !== "Approved") {
      return res.status(403).json({
        message: "Account pending approval",
        accountStatus: user.accountStatus
      });
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Generate tokens
    const token = generateToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    res.json({
      message: "Login successful",
      token,
      refreshToken,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName,
        accountStatus: user.accountStatus
      }
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Server error during login" });
  }
});

// ...existing code...

// ...existing code...

// @route   GET /api/auth/me
// @desc    Get current user
// @access  Private
router.get("/me", authenticateToken, async (req, res) => {
  try {
    res.json({
      user: {
        id: req.user._id,
        email: req.user.email,
        role: req.user.role,
        firstName: req.user.firstName,
        lastName: req.user.lastName,
        phoneNumber: req.user.phoneNumber,
        accountStatus: req.user.accountStatus,
        emailVerified: req.user.emailVerified,
        profilePicture: req.user.profilePicture,
        createdAt: req.user.createdAt
      }
    });
  } catch (error) {
    console.error("Get user error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   POST /api/auth/logout
// @desc    Logout user (client-side token removal)
// @access  Private
router.post("/logout", authenticateToken, async (req, res) => {
  try {
    // In a production app, you might want to blacklist the token
    // For now, we'll just send a success response
    res.json({ message: "Logout successful" });
  } catch (error) {
    console.error("Logout error:", error);
    res.status(500).json({ message: "Server error during logout" });
  }
});

// @route   POST /api/auth/change-password
// @desc    Change user password
// @access  Private
router.post("/change-password", authenticateToken, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: "Current password and new password are required" });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: "New password must be at least 6 characters long" });
    }

    const user = await User.findById(req.user._id);
    
    // Verify current password
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({ message: "Current password is incorrect" });
    }

    // Update password
    user.password = newPassword;
    await user.save();

    res.json({ message: "Password changed successfully" });
  } catch (error) {
    console.error("Change password error:", error);
    res.status(500).json({ message: "Server error during password change" });
  }
});

module.exports = router;



// @route   POST /api/auth/register
// @desc    Register user
// @access  Public
router.post("/register", 
  async (req, res, next) => {
    const { role } = req.body;
    let validationMiddleware = studentRegistrationValidation; // Only Student registration allowed

    // Apply the selected validation middleware
    for (const validation of validationMiddleware) {
      await validation.run(req);
    }
    
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: "Validation failed", errors: errors.array() });
    }
    next(); // Only call next if validation passes
  },
  async (req, res) => {
    try {
      const {
        email,
        // password intentionally not required for student self-registration
        firstName,
        lastName,
        phoneNumber,
        role,
        // Student specific
        studentId,
        registrationNumber,
        nationalId,
        school,
        program,
        graduationYear,
        // password setup will be done later via email link
      } = req.body;

      // Check if user already exists
      let user = await User.findOne({ email });
      if (user) {
        return res.status(400).json({ message: "User already exists" });
      }

      // Create new user
      if (role !== "Student") {
        return res.status(400).json({ message: "Only Student registration is allowed" });
      }

      // Create Student user without password; set a temporary random password to satisfy schema
      const tempPassword = Math.random().toString(36).slice(-12) + "A1!";
      const newUser = new User({
        email,
        password: tempPassword,
        role,
        firstName,
        lastName,
        phoneNumber,
      });

      await newUser.save();

      // Create role-specific profile records
      // Create Student profile
      const parsedGradYear = parseInt(graduationYear, 10);
      const expectedGradDate = !isNaN(parsedGradYear) ? new Date(`${parsedGradYear}-06-30`) : undefined;
      const validNid = typeof nationalId === 'string' && /^\d{16}$/.test(nationalId);
      const studentProfile = new Student({
        userId: newUser._id,
        nationalId: validNid ? nationalId : undefined,
        academic: {
          institutionName: school,
          programOfStudy: program,
          yearOfStudy: 1,
          expectedGraduation: expectedGradDate,
          studentId: studentId || undefined,
          registrationNumber: registrationNumber || undefined
        }
      });
      await studentProfile.save();

      // Generate initial password setup token (user can set password before approval; login still requires approval)
      const crypto = require('crypto');
      const setupToken = crypto.randomBytes(32).toString('hex');
      newUser.passwordResetToken = setupToken;
      newUser.passwordResetExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
      await newUser.save();

      // Send registration confirmation email with setup link
      try {
        const { sendEmail } = require('../utils/mailer');
        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
        const setupUrl = `${frontendUrl}/auth/set-password?token=${setupToken}&email=${encodeURIComponent(email)}`;
        await sendEmail({
          to: email,
          subject: 'Registration received – Internship Connect Rwanda',
          html: `
            <h2>Thank you for registering</h2>
            <p>Hello ${firstName},</p>
            <p>We have received your registration. Your account is currently pending admin approval.</p>
            <p>You can already set your password securely using the link below (valid for 24 hours). You will be able to log in once an admin approves your account:</p>
            <p><a href="${setupUrl}">Set Password</a></p>
            <p>If the link does not work, copy and paste this URL into your browser:</p>
            <p>${setupUrl}</p>
            <p>In the meantime, you can learn more here: <a href="${frontendUrl}/public/how-it-works">How it works</a></p>
          `
        });
      } catch (emailErr) {
        console.error('Registration confirmation email failed:', emailErr);
      }

      res.status(201).json({
        message: 'Student registered. You will receive a password setup email after admin approval.',
      });
    } catch (error) {
      console.error("Registration error:", error);
      if (error && error.code === 11000) {
        const dupFields = Object.keys(error.keyPattern || {});
        let message = "Duplicate value for unique field";
        if (dupFields.includes("email")) message = "Email already registered";
        if (dupFields.includes("companyName")) message = "Company name already exists";
        if (dupFields.includes("officialName")) message = "School name already exists";
        if (dupFields.includes("companyRegistrationNumber")) message = "Company registration number already exists";
        if (dupFields.includes("registrationNumber")) message = "School registration number already exists";
        return res.status(400).json({ message });
      }
      if (error.name === "ValidationError") {
        const errors = Object.values(error.errors).map((e) => ({ param: e.path, msg: e.message }));
        return res.status(400).json({ message: "Validation failed", errors });
      }
      res.status(500).json({ message: "Server error during registration" });
    }
  }
);

// @route   POST /api/auth/forgot-password
// @desc    Send password reset email
// @access  Public
router.post("/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    // Find user by email
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Generate reset token (simple 6-digit code for now)
    const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
    const resetExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Store reset code in user document
    user.resetPasswordCode = resetCode;
    user.resetPasswordExpires = resetExpires;
    await user.save();

    // Send reset email
    try {
      await sendEmail({
        to: user.email,
        subject: "Password Reset - Internship Connect Rwanda",
        text: `Your password reset code is: ${resetCode}. This code will expire in 10 minutes.`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #2563eb;">Password Reset Request</h2>
            <p>Hello ${user.firstName},</p>
            <p>You have requested to reset your password for your Internship Connect Rwanda account.</p>
            <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h3 style="margin: 0; color: #1f2937;">Your Reset Code:</h3>
              <p style="font-size: 24px; font-weight: bold; color: #2563eb; margin: 10px 0;">${resetCode}</p>
            </div>
            <p>This code will expire in 10 minutes. If you didn't request this reset, please ignore this email.</p>
            <p>Best regards,<br>Internship Connect Rwanda Team</p>
          </div>
        `
      });
    } catch (emailError) {
      // Detailed error logging
      console.error("Failed to send reset email:", emailError);
      if (emailError && emailError.response) {
        console.error("SMTP response:", emailError.response);
      }
      if (emailError && emailError.code) {
        console.error("SMTP error code:", emailError.code);
      }
      if (emailError && emailError.command) {
        console.error("SMTP command:", emailError.command);
      }
      if (emailError && emailError.message) {
        console.error("SMTP error message:", emailError.message);
      }
      return res.status(500).json({ message: "Failed to send reset email", error: emailError.message || emailError.toString() });
    }

    res.json({
      message: "Password reset code sent to your email",
      expiresIn: "10 minutes"
    });
  } catch (error) {
    console.error("Forgot password error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   POST /api/auth/reset-password
// @desc    Reset password with code
// @access  Public
router.post("/reset-password", async (req, res) => {
  try {
    const { email, code, newPassword, totp } = req.body;
    const normalizedEmail = (email || "").toLowerCase().trim();
    const providedCode = (code || "").trim();

    if (!providedCode || !newPassword) {
      return res.status(400).json({ message: "Code and new password are required" });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({ message: "Password must be at least 8 characters long" });
    }

    // Find user by code (email optional to reduce friction)
    let user = await User.findOne({ resetPasswordCode: providedCode });
    if (!user && normalizedEmail) {
      user = await User.findOne({ email: normalizedEmail, resetPasswordCode: providedCode });
    }
    if (!user) {
      return res.status(404).json({ message: "Invalid or expired reset code" });
    }

    // Check if reset code exists and is valid
    if (!user.resetPasswordCode || !user.resetPasswordExpires) {
      return res.status(400).json({ message: "No password reset request found" });
    }

    if (user.resetPasswordCode !== providedCode) {
      return res.status(400).json({ message: "Invalid reset code" });
    }

    if (new Date() > user.resetPasswordExpires) {
      return res.status(400).json({ message: "Reset code has expired" });
    }

    // If user has 2FA enabled, verify TOTP code
    if (user.twoFactorEnabled) {
      if (!totp) {
        return res.status(400).json({ message: "TOTP code required for 2FA users" });
      }
      const speakeasy = require('speakeasy');
      const verified = speakeasy.totp.verify({
        secret: user.totpTempSecretEnc || user.totpSecretEnc,
        encoding: 'base32',
        token: totp,
        window: 2
      });
      if (!verified) {
        return res.status(400).json({ message: "Invalid TOTP code" });
      }
    }

    // Update password (pre-save hook will hash) and clear reset fields
    user.password = newPassword;
    user.resetPasswordCode = undefined;
    user.resetPasswordExpires = undefined;
    user.passwordChangedAt = new Date();
    await user.save();

    res.json({
      message: "Password reset successfully. You can now login with your new password."
    });
  } catch (error) {
    console.error("Reset password error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Removed duplicate change-password route (see earlier definition above)

// @route   POST /api/auth/set-password
// @desc    Set initial password using one-time token sent via email
// @access  Public
router.post("/set-password", async (req, res) => {
  try {
    const { token, email, password } = req.body;
    if (!token || !email || !password) {
      return res.status(400).json({ message: "Token, email and password are required" });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters long" });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim(), passwordResetToken: token });
    if (!user) {
      return res.status(404).json({ message: "Invalid or expired token" });
    }

    if (!user.passwordResetExpires || new Date() > user.passwordResetExpires) {
      return res.status(400).json({ message: "Token has expired" });
    }

    user.password = password;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    user.passwordChangedAt = new Date();
    await user.save();

    return res.json({ message: "Password set successfully. You can now log in." });
  } catch (error) {
    console.error("Set password error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   POST /api/auth/request-setup-link
// @desc    Request a fresh password setup link via email
// @access  Public
router.post("/request-setup-link", async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: "Email is required" });

    const user = await User.findOne({ email: (email || '').toLowerCase().trim() });
    if (!user) return res.status(404).json({ message: "User not found" });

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
        <h2>Password Setup Link</h2>
        <p>Hello ${user.firstName || ''},</p>
        <p>Please set your password using the link below (valid for 24 hours):</p>
        <p><a href="${setupUrl}">Set Password</a></p>
        <p>If the link doesn't work, copy and paste this URL:</p>
        <p>${setupUrl}</p>
      `
    });

    return res.json({ message: 'Password setup link sent' });
  } catch (error) {
    console.error('Request setup link error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

