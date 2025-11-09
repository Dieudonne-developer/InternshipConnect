const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: true,
    minlength: 6,
  },
  role: {
    type: String,
    enum: ["Student", "Company", "School", "Admin"],
    required: true,
  },
  firstName: {
    type: String,
    required: true,
    trim: true,
  },
  lastName: {
    type: String,
    required: true,
    trim: true,
  },
  phoneNumber: {
    type: String,
    required: true,
    trim: true,
  },
  accountStatus: {
    type: String,
    enum: ["Pending Approval", "Approved", "Rejected", "Suspended"],
    default: "Pending Approval",
  },
  emailVerified: {
    type: Boolean,
    default: false,
  },
  emailVerificationToken: String,
  passwordResetToken: String,
  passwordResetExpires: Date,
  resetPasswordCode: String,
  resetPasswordExpires: Date,
  passwordChangedAt: Date,
  lastLogin: Date,
  twoFactorEnabled: {
    type: Boolean,
    default: false,
  },
  // Encrypted TOTP secret (AES-GCM). Never store plaintext.
  totpSecretEnc: String,
  // One-time backup codes (bcrypt hashes)
  totpBackupCodes: [String],
  // Temp secret used during enrollment until verified
  totpTempSecretEnc: String,
  profilePicture: String,
  dateOfBirth: {
    type: Date,
    required: false,
  },
  gender: {
    type: String,
    enum: ['Male', 'Female', 'Other'],
    required: false,
  },
  // Student-specific fields
  nationalId: {
    type: String,
    sparse: true, // Only required for students
  },
  academic: {
    institutionName: String,
    programOfStudy: String,
    yearOfStudy: Number,
    gpa: Number,
  },
  // Company-specific fields
  companyName: {
    type: String,
    sparse: true, // Only required for companies
  },
  companyRegistrationNumber: {
    type: String,
    sparse: true,
  },
  industrySector: {
    type: String,
    sparse: true,
  },
  companySize: {
    type: String,
    enum: ["1-10", "11-50", "51-200", "201-500", "500+"],
    sparse: true,
  },
  website: {
    type: String,
    sparse: true,
  },
  // School-specific fields
  officialName: {
    type: String,
    sparse: true, // Only required for schools
  },
  registrationNumber: {
    type: String,
    sparse: true,
  },
  institutionType: {
    type: String,
    enum: ["University", "Polytechnic", "TVET", "High School", "Other"],
    sparse: true,
  },
  location: {
    type: String,
    sparse: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Indexes for performance (avoid duplicating unique fields)
userSchema.index({ role: 1 });
userSchema.index({ accountStatus: 1 });

// Hash password before saving
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();

  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Update updatedAt on save
userSchema.pre("save", function (next) {
  this.updatedAt = Date.now();
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Get full name
userSchema.virtual("fullName").get(function () {
  return `${this.firstName} ${this.lastName}`;
});

// Ensure virtual fields are serialized
userSchema.set("toJSON", {
  virtuals: true,
  transform: function (doc, ret) {
    delete ret.password;
    delete ret.twoFactorSecret;
    delete ret.emailVerificationToken;
    delete ret.passwordResetToken;
    delete ret.resetPasswordCode;
    delete ret.resetPasswordExpires;
    return ret;
  },
});

module.exports = mongoose.model("User", userSchema);


