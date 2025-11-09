const express = require("express");
const router = express.Router();
const Internship = require("../models/Internship");
const Company = require("../models/Company");
const Student = require("../models/Student");
const Application = require("../models/Application");
const { authenticateToken, requireRole, optionalAuth } = require("../middleware/auth");

// @route   POST /api/internships
// @desc    Create a new internship posting
// @access  Private (Company)
router.post("/", authenticateToken, requireRole("Company"), async (req, res) => {
  try {
    console.log("Received internship data:", JSON.stringify(req.body, null, 2));
    
    const company = await Company.findOne({ userId: req.user._id });
    if (!company) {
      return res.status(404).json({ message: "Company profile not found" });
    }

    if (company.accountStatus !== "Approved") {
      return res.status(403).json({ message: "Company must be approved to post internships" });
    }

    // Enhanced helper function to convert comma-separated strings to arrays
    const stringToArray = (value) => {
      if (Array.isArray(value)) {
        return value.filter(item => item && typeof item === 'string' && item.trim());
      }
      if (typeof value === 'string' && value.trim()) {
        return value.split(',').map(item => item.trim()).filter(item => item);
      }
      return [];
    };

    // Enhanced helper function to ensure array format
    const ensureArray = (value) => {
      if (Array.isArray(value)) return value;
      if (value && typeof value === 'object') return [value];
      if (value) return [value];
      return [];
    };

    // Enhanced helper function to safely parse dates
    const parseDate = (dateValue, fallback = null) => {
      if (!dateValue) return fallback;
      const parsed = new Date(dateValue);
      return isNaN(parsed.getTime()) ? fallback : parsed;
    };

    // Clean and validate the data before creating internship
    const internshipData = {
      title: req.body.title?.trim() || "",
      description: req.body.description?.trim() || "",
      requirements: {
        education: {
          level: req.body.requirements?.education?.level || "Bachelor",
          fieldOfStudy: stringToArray(req.body.requirements?.education?.fieldOfStudy),
          minimumGPA: parseFloat(req.body.requirements?.education?.minimumGPA) || 0
        },
        skills: ensureArray(req.body.requirements?.skills),
        languages: ensureArray(req.body.requirements?.languages),
        experience: {
          required: Boolean(req.body.requirements?.experience?.required),
          minimumYears: parseInt(req.body.requirements?.experience?.minimumYears) || 0
        },
        other: stringToArray(req.body.requirements?.other)
      },
      location: {
        type: req.body.location?.type || "On-site",
        province: req.body.location?.province?.trim() || "",
        district: req.body.location?.district?.trim() || "",
        specificLocation: req.body.location?.specificLocation?.trim() || "",
        remotePolicy: req.body.location?.remotePolicy?.trim() || ""
      },
      duration: {
        months: parseInt(req.body.duration?.months) || 3,
        startDate: parseDate(req.body.duration?.startDate, new Date()),
        endDate: parseDate(req.body.duration?.endDate, new Date(Date.now() + (3 * 30 * 24 * 60 * 60 * 1000))),
        flexible: Boolean(req.body.duration?.flexible)
      },
      compensation: {
        type: req.body.compensation?.type || "Stipend",
        amount: parseFloat(req.body.compensation?.amount) || 0,
        currency: req.body.compensation?.currency || "RWF",
        frequency: req.body.compensation?.frequency || "Monthly",
        benefits: stringToArray(req.body.compensation?.benefits)
      },
      applicationProcess: {
        deadline: parseDate(req.body.applicationProcess?.deadline, new Date(Date.now() + (30 * 24 * 60 * 60 * 1000))),
        instructions: req.body.applicationProcess?.instructions?.trim() || "",
        requiredDocuments: stringToArray(req.body.applicationProcess?.requiredDocuments) || ["CV", "Cover Letter"],
        questions: ensureArray(req.body.applicationProcess?.questions)
      },
      status: "Pending Approval",
      visibility: req.body.visibility || "Public",
      featured: Boolean(req.body.featured),
      tags: stringToArray(req.body.tags),
      targetSchools: ensureArray(req.body.targetSchools),
      companyId: company._id,
      createdBy: req.user._id,
      lastModifiedBy: req.user._id
    };

    // Enhanced validation
    const validationErrors = [];

    // Required fields validation
    if (!internshipData.title) {
      validationErrors.push({ field: "title", message: "Title is required" });
    }

    if (!internshipData.description) {
      validationErrors.push({ field: "description", message: "Description is required" });
    }

    // Date validation
    if (internshipData.duration.startDate >= internshipData.duration.endDate) {
      validationErrors.push({ field: "duration", message: "End date must be after start date" });
    }

    if (internshipData.applicationProcess.deadline <= new Date()) {
      validationErrors.push({ field: "applicationProcess.deadline", message: "Application deadline must be in the future" });
    }

    // GPA validation
    if (internshipData.requirements.education.minimumGPA < 0 || internshipData.requirements.education.minimumGPA > 4) {
      validationErrors.push({ field: "requirements.education.minimumGPA", message: "Minimum GPA must be between 0 and 4.0" });
    }

    // Duration validation
    if (internshipData.duration.months < 1 || internshipData.duration.months > 12) {
      validationErrors.push({ field: "duration.months", message: "Duration must be between 1 and 12 months" });
    }

    // Experience validation
    if (internshipData.requirements.experience.minimumYears < 0) {
      validationErrors.push({ field: "requirements.experience.minimumYears", message: "Minimum years of experience cannot be negative" });
    }

    // Compensation validation
    if (internshipData.compensation.type !== 'Unpaid' && internshipData.compensation.amount < 0) {
      validationErrors.push({ field: "compensation.amount", message: "Compensation amount cannot be negative" });
    }

    // Return validation errors if any
    if (validationErrors.length > 0) {
      return res.status(400).json({ 
        message: "Validation failed. Please check your input.",
        details: validationErrors
      });
    }

    console.log("Processed internship data:", JSON.stringify(internshipData, null, 2));

    // Create and save the internship
    const internship = new Internship(internshipData);
    
    try {
      await internship.save();
    } catch (saveError) {
      console.error("Mongoose validation error:", saveError);
      
      if (saveError.name === 'ValidationError') {
        const mongooseErrors = Object.keys(saveError.errors).map(key => ({
          field: key,
          message: saveError.errors[key].message
        }));
        
        return res.status(400).json({ 
          message: "Database validation failed. Please check your input.",
          details: mongooseErrors
        });
      }
      
      throw saveError; // Re-throw if not a validation error
    }

    // Add to company's posted internships
    company.postedInternships.push(internship._id);
    company.statistics.totalInternshipsPosted += 1;
    await company.save();

    res.status(201).json({
      message: "Internship created successfully. Pending admin approval.",
      internship: {
        _id: internship._id,
        title: internship.title,
        status: internship.status,
        createdAt: internship.createdAt
      }
    });
  } catch (error) {
    console.error("Create internship error:", error);
    console.error("Error details:", error.message);
    console.error("Error stack:", error.stack);
    
    // Enhanced error response
    if (error.name === 'ValidationError') {
      const validationErrors = Object.keys(error.errors).map(key => ({
        field: key,
        message: error.errors[key].message
      }));
      
      return res.status(400).json({ 
        message: "Validation failed. Please check your input.",
        details: validationErrors
      });
    }
    
    if (error.name === 'CastError') {
      return res.status(400).json({ 
        message: "Invalid data format provided.",
        details: [{ field: error.path, message: `Invalid ${error.kind} format` }]
      });
    }
    
    // Generic server error
    res.status(500).json({ 
      message: "Server error during internship creation. Please try again.",
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   GET /api/internships
// @desc    Get internships with filtering and pagination
// @access  Public
router.get("/", optionalAuth, async (req, res) => {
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
    if (sortBy === "deadline") {
      sortOptions["applicationProcess.deadline"] = sortOrder === "desc" ? -1 : 1;
    } else if (sortBy === "views") {
      sortOptions["statistics.views"] = sortOrder === "desc" ? -1 : 1;
    } else if (sortBy === "applications") {
      sortOptions["statistics.applicationCount"] = sortOrder === "desc" ? -1 : 1;
    } else {
      sortOptions[sortBy] = sortOrder === "desc" ? -1 : 1;
    }

    const internships = await Internship.find(query)
      .populate("companyId", "companyName logoUrl industrySector address")
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort(sortOptions);

    const total = await Internship.countDocuments(query);

    res.json({
      internships,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total
    });
  } catch (error) {
    console.error("Get internships error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   GET /api/internships/my
// @desc    Get company's internships
// @access  Private (Company)
router.get("/my", authenticateToken, requireRole("Company"), async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;

    const company = await Company.findOne({ userId: req.user._id });
    if (!company) {
      return res.status(404).json({ message: "Company profile not found" });
    }

    const query = { companyId: company._id };
    if (status) {
      query.status = status;
    }

    const internships = await Internship.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const total = await Internship.countDocuments(query);

    res.json({
      internships,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total
    });
  } catch (error) {
    console.error("Get company internships error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   GET /api/internships/:id
// @desc    Get internship by ID
// @access  Public
router.get("/:id", optionalAuth, async (req, res) => {
  try {
    const internship = await Internship.findById(req.params.id)
      .populate("companyId", "companyName logoUrl industrySector address description website contact")
      .populate("targetSchools", "officialName");

    if (!internship) {
      return res.status(404).json({ message: "Internship not found" });
    }

    // Increment view count (but not for company owners or admins)
    if (!req.user || (req.user.role !== "Company" && req.user.role !== "Admin")) {
      await internship.incrementViews();
    }

    // Check if current user can apply (if student)
    let canApply = null;
    if (req.user && req.user.role === "Student") {
      const student = await Student.findOne({ userId: req.user._id });
      if (student) {
        canApply = internship.canUserApply(student);
        
        // Check if already applied
        const existingApplication = await Application.findOne({
          studentId: student._id,
          internshipId: internship._id
        });
        if (existingApplication) {
          canApply = { canApply: false, reason: "Already applied", applicationId: existingApplication._id };
        }
      }
    }

    res.json({
      internship,
      canApply
    });
  } catch (error) {
    console.error("Get internship error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   PUT /api/internships/:id
// @desc    Update internship
// @access  Private (Company)
router.put("/:id", authenticateToken, requireRole("Company"), async (req, res) => {
  try {
    const company = await Company.findOne({ userId: req.user._id });
    if (!company) {
      return res.status(404).json({ message: "Company profile not found" });
    }

    const internship = await Internship.findOne({
      _id: req.params.id,
      companyId: company._id
    });

    if (!internship) {
      return res.status(404).json({ message: "Internship not found" });
    }

    // Prevent editing if internship has applications (unless admin)
    if (internship.statistics.applicationCount > 0 && req.user.role !== "Admin") {
      return res.status(400).json({ 
        message: "Cannot edit internship with existing applications. Please contact admin." 
      });
    }

    const updates = {
      ...req.body,
      lastModifiedBy: req.user._id,
      updatedAt: new Date()
    };

    // If significant changes, require re-approval
    const significantFields = ["title", "description", "requirements", "compensation"];
    const hasSignificantChanges = significantFields.some(field => 
      req.body[field] !== undefined
    );

    if (hasSignificantChanges && internship.adminApproval.approved) {
      updates.status = "Pending Approval";
      updates["adminApproval.approved"] = false;
      updates["adminApproval.approvalDate"] = null;
    }

    const updatedInternship = await Internship.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    res.json({
      message: "Internship updated successfully",
      internship: updatedInternship
    });
  } catch (error) {
    console.error("Update internship error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   PUT /api/internships/:id/status
// @desc    Update internship status
// @access  Private (Company/Admin)
router.put("/:id/status", authenticateToken, requireRole(["Company", "Admin"]), async (req, res) => {
  try {
    const { status } = req.body;

    const validStatuses = ["Draft", "Pending Approval", "Active", "Paused", "Closed", "Cancelled"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    let query = { _id: req.params.id };
    
    // If company user, ensure they own the internship
    if (req.user.role === "Company") {
      const company = await Company.findOne({ userId: req.user._id });
      if (!company) {
        return res.status(404).json({ message: "Company profile not found" });
      }
      query.companyId = company._id;
    }

    const internship = await Internship.findOneAndUpdate(
      query,
      { status, lastModifiedBy: req.user._id },
      { new: true }
    );

    if (!internship) {
      return res.status(404).json({ message: "Internship not found" });
    }

    res.json({
      message: "Internship status updated successfully",
      internship
    });
  } catch (error) {
    console.error("Update internship status error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   DELETE /api/internships/:id
// @desc    Delete internship
// @access  Private (Company/Admin)
router.delete("/:id", authenticateToken, requireRole(["Company", "Admin"]), async (req, res) => {
  try {
    let query = { _id: req.params.id };
    
    // If company user, ensure they own the internship
    if (req.user.role === "Company") {
      const company = await Company.findOne({ userId: req.user._id });
      if (!company) {
        return res.status(404).json({ message: "Company profile not found" });
      }
      query.companyId = company._id;
    }

    const internship = await Internship.findOne(query);
    if (!internship) {
      return res.status(404).json({ message: "Internship not found" });
    }

    // Check if internship has applications
    const applicationCount = await Application.countDocuments({ internshipId: internship._id });
    if (applicationCount > 0 && req.user.role !== "Admin") {
      return res.status(400).json({ 
        message: "Cannot delete internship with existing applications. Please contact admin." 
      });
    }

    await Internship.findByIdAndDelete(req.params.id);

    // Remove from company's posted internships
    await Company.findByIdAndUpdate(internship.companyId, {
      $pull: { postedInternships: internship._id },
      $inc: { "statistics.totalInternshipsPosted": -1 }
    });

    res.json({ message: "Internship deleted successfully" });
  } catch (error) {
    console.error("Delete internship error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   GET /api/internships/admin/pending
// @desc    Get internships pending approval
// @access  Private (Admin)
router.get("/admin/pending", authenticateToken, requireRole("Admin"), async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const internships = await Internship.find({
      status: "Pending Approval",
      "adminApproval.approved": false
    })
      .populate("companyId", "companyName industrySector")
      .populate("createdBy", "firstName lastName email")
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const total = await Internship.countDocuments({
      status: "Pending Approval",
      "adminApproval.approved": false
    });

    res.json({
      internships,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total
    });
  } catch (error) {
    console.error("Get pending internships error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   GET /api/internships/admin/all
// @desc    Get all internships for admin with filtering and pagination
// @access  Private (Admin)
router.get("/admin/all", authenticateToken, requireRole("Admin"), async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status, category, location } = req.query;

    const query = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }
    if (status) {
      query.status = status;
    }
    if (category) {
      query.category = { $regex: category, $options: "i" };
    }
    if (location) {
      query.$or = [
        { "location.province": { $regex: location, $options: "i" } },
        { "location.district": { $regex: location, $options: "i" } },
        { "location.specificLocation": { $regex: location, $options: "i" } },
      ];
    }

    const internships = await Internship.find(query)
      .populate("companyId", "companyName")
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const total = await Internship.countDocuments(query);

    res.json({
      internships,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total,
    });
  } catch (error) {
    console.error("Get all internships for admin error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   PUT /api/internships/:id/approve
// @desc    Approve/reject internship
// @access  Private (Admin)
router.put("/:id/approve", authenticateToken, requireRole("Admin"), async (req, res) => {
  try {
    const { approved, rejectionReason, adminNotes } = req.body;

    const updateData = {
      "adminApproval.approved": approved,
      "adminApproval.approvedBy": req.user._id,
      "adminApproval.approvalDate": new Date(),
      "adminApproval.adminNotes": adminNotes
    };

    if (approved) {
      updateData.status = "Active";
    } else {
      updateData.status = "Draft";
      updateData["adminApproval.rejectionReason"] = rejectionReason;
    }

    const internship = await Internship.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    ).populate("companyId", "companyName");

    if (!internship) {
      return res.status(404).json({ message: "Internship not found" });
    }

    // TODO: Send notification to company

    res.json({
      message: `Internship ${approved ? "approved" : "rejected"} successfully`,
      internship
    });
  } catch (error) {
    console.error("Approve internship error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;



// @route   GET /api/internships/company
// @desc    Get internships posted by the authenticated company
// @access  Private (Company)
router.get("/company", authenticateToken, requireRole("Company"), async (req, res) => {
  try {
    const { page = 1, limit = 10, status, search } = req.query;
    
    const company = await Company.findOne({ userId: req.user._id });
    if (!company) {
      return res.status(404).json({ message: "Company profile not found" });
    }

    const query = { companyId: company._id };
    
    if (status) {
      query.status = status;
    }
    
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { category: { $regex: search, $options: "i" } }
      ];
    }

    const internships = await Internship.find(query)
      .populate("companyId", "companyName")
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const total = await Internship.countDocuments(query);

    // Add application counts for each internship
    const internshipsWithCounts = await Promise.all(
      internships.map(async (internship) => {
        const applicationCount = await Application.countDocuments({ 
          internshipId: internship._id 
        });
        return {
          ...internship.toObject(),
          applicationCount
        };
      })
    );

    res.json({
      internships: internshipsWithCounts,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total
    });
  } catch (error) {
    console.error("Get company internships error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   PUT /api/internships/:id
// @desc    Update an internship posting
// @access  Private (Company - own internships only)
router.put("/:id", authenticateToken, requireRole("Company"), async (req, res) => {
  try {
    const company = await Company.findOne({ userId: req.user._id });
    if (!company) {
      return res.status(404).json({ message: "Company profile not found" });
    }

    const internship = await Internship.findById(req.params.id);
    if (!internship) {
      return res.status(404).json({ message: "Internship not found" });
    }

    // Check if the company owns this internship
    if (!internship.companyId.equals(company._id)) {
      return res.status(403).json({ message: "Not authorized to update this internship" });
    }

    // Update internship
    const updatedInternship = await Internship.findByIdAndUpdate(
      req.params.id,
      {
        ...req.body,
        lastModifiedBy: req.user._id,
        updatedAt: new Date()
      },
      { new: true, runValidators: true }
    ).populate("companyId", "companyName");

    res.json({
      message: "Internship updated successfully",
      internship: updatedInternship
    });
  } catch (error) {
    console.error("Update internship error:", error);
    res.status(500).json({ message: "Server error during internship update" });
  }
});

// @route   DELETE /api/internships/:id
// @desc    Delete an internship posting
// @access  Private (Company - own internships only)
router.delete("/:id", authenticateToken, requireRole("Company"), async (req, res) => {
  try {
    const company = await Company.findOne({ userId: req.user._id });
    if (!company) {
      return res.status(404).json({ message: "Company profile not found" });
    }

    const internship = await Internship.findById(req.params.id);
    if (!internship) {
      return res.status(404).json({ message: "Internship not found" });
    }

    // Check if the company owns this internship
    if (!internship.companyId.equals(company._id)) {
      return res.status(403).json({ message: "Not authorized to delete this internship" });
    }

    // Check if there are applications
    const applicationCount = await Application.countDocuments({ 
      internshipId: internship._id 
    });

    if (applicationCount > 0) {
      // Don't delete, just deactivate
      internship.status = "Closed";
      await internship.save();
      
      res.json({
        message: "Internship closed successfully (applications exist, so it was not deleted)"
      });
    } else {
      // Safe to delete
      await Internship.findByIdAndDelete(req.params.id);
      
      // Remove from company's posted internships
      company.postedInternships = company.postedInternships.filter(
        id => !id.equals(internship._id)
      );
      company.statistics.totalInternshipsPosted = Math.max(0, 
        company.statistics.totalInternshipsPosted - 1
      );
      await company.save();

      res.json({
        message: "Internship deleted successfully"
      });
    }
  } catch (error) {
    console.error("Delete internship error:", error);
    res.status(500).json({ message: "Server error during internship deletion" });
  }
});

// @route   PUT /api/internships/:id/status
// @desc    Update internship status (activate/deactivate)
// @access  Private (Company - own internships only)
router.put("/:id/status", authenticateToken, requireRole("Company"), async (req, res) => {
  try {
    const { status } = req.body;
    
    if (!["Active", "Paused", "Closed"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const company = await Company.findOne({ userId: req.user._id });
    if (!company) {
      return res.status(404).json({ message: "Company profile not found" });
    }

    const internship = await Internship.findById(req.params.id);
    if (!internship) {
      return res.status(404).json({ message: "Internship not found" });
    }

    // Check if the company owns this internship
    if (!internship.companyId.equals(company._id)) {
      return res.status(403).json({ message: "Not authorized to update this internship" });
    }

    internship.status = status;
    internship.lastModifiedBy = req.user._id;
    internship.updatedAt = new Date();
    await internship.save();

    res.json({
      message: `Internship ${status.toLowerCase()} successfully`,
      internship
    });
  } catch (error) {
    console.error("Update internship status error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   GET /api/internships/:id/applications
// @desc    Get applications for a specific internship
// @access  Private (Company - own internships only)
router.get("/:id/applications", authenticateToken, requireRole("Company"), async (req, res) => {
  try {
    const { page = 1, limit = 10, status, search } = req.query;
    
    const company = await Company.findOne({ userId: req.user._id });
    if (!company) {
      return res.status(404).json({ message: "Company profile not found" });
    }

    const internship = await Internship.findById(req.params.id);
    if (!internship) {
      return res.status(404).json({ message: "Internship not found" });
    }

    // Check if the company owns this internship
    if (!internship.companyId.equals(company._id)) {
      return res.status(403).json({ message: "Not authorized to view these applications" });
    }

    const query = { internshipId: req.params.id };
    
    if (status) {
      query.status = status;
    }

    const applications = await Application.find(query)
      .populate("studentId", "firstName lastName email phoneNumber")
      .populate("internshipId", "title")
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const total = await Application.countDocuments(query);

    res.json({
      applications,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total,
      internship: {
        id: internship._id,
        title: internship.title
      }
    });
  } catch (error) {
    console.error("Get internship applications error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

