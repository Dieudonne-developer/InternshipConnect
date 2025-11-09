const { body, validationResult } = require("express-validator");

// Common validation rules
const emailValidation = body("email")
  .isEmail()
  .normalizeEmail()
  .withMessage("Please provide a valid email address");

// Gmail-only validation for registrations
const gmailEmailValidation = body("email")
  .isEmail()
  .normalizeEmail()
  .matches(/@gmail\.com$/i)
  .withMessage("Email must be a Gmail address");

const passwordValidation = body("password")
  .optional({ nullable: true, checkFalsy: true })
  .isLength({ min: 6 })
  .withMessage("Password must be at least 6 characters long");

const nameValidation = (field) =>
  body(field)
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage(`${field} must be between 1 and 50 characters`)
    .matches(/^[a-zA-ZÀ-ÖØ-öø-ÿ'\-\s]+$/)
    .withMessage(`${field} may contain letters, spaces, hyphens and apostrophes`);

const phoneValidation = body("phoneNumber")
  .trim()
  .isLength({ min: 7, max: 20 })
  .withMessage("Please provide a valid phone number");

// Validation middleware
const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: "Validation failed",
      errors: errors.array(),
    });
  }
  next();
};

// Registration validation sets
const userRegistrationValidation = [
  gmailEmailValidation,
  nameValidation("firstName"),
  nameValidation("lastName"),
  phoneValidation,
  body("role")
    .equals("Student")
    .withMessage("Only Student registration is allowed"),
];

const loginValidation = [
  emailValidation,
  body("password").notEmpty().withMessage("Password is required"),
  validateRequest,
];

const studentRegistrationValidation = [
  ...userRegistrationValidation,
  // Optional identifiers
  body("studentId").optional({ nullable: true, checkFalsy: true }),
  body("nationalId")
    .optional({ nullable: true, checkFalsy: true })
    .matches(/^\d{16}$/)
    .withMessage("National ID must be exactly 16 digits"),
  body("school")
    .optional({ nullable: true, checkFalsy: true })
    .trim()
    .isLength({ min: 2 })
    .withMessage("School must be at least 2 characters"),
  body("program")
    .optional({ nullable: true, checkFalsy: true })
    .trim()
    .isLength({ min: 2 })
    .withMessage("Program must be at least 2 characters"),
  body("graduationYear")
    .optional({ nullable: true, checkFalsy: true })
    .isInt({ min: new Date().getFullYear(), max: new Date().getFullYear() + 10 })
    .withMessage("Graduation year must be a valid future year"),
];

const companyRegistrationValidation = [
  ...userRegistrationValidation,
  body("companyName")
    .trim()
    .notEmpty()
    .withMessage("Company name is required"),
  body("industry")
    .trim()
    .notEmpty()
    .withMessage("Industry is required"),
  body("companySize")
    .trim()
    .notEmpty()
    .withMessage("Company size is required"),
  body("website").optional().isURL().withMessage("Invalid website URL"),
];

const schoolRegistrationValidation = [
  ...userRegistrationValidation,
  body("schoolName")
    .trim()
    .notEmpty()
    .withMessage("School name is required"),
  body("schoolType")
    .trim()
    .notEmpty()
    .withMessage("School type is required"),
  body("location")
    .trim()
    .notEmpty()
    .withMessage("Location is required"),
];

module.exports = {
  validateRequest,
  userRegistrationValidation,
  loginValidation,
  studentRegistrationValidation,
  companyRegistrationValidation,
  schoolRegistrationValidation,
  emailValidation,
  gmailEmailValidation,
  passwordValidation,
  nameValidation,
  phoneValidation,
};

