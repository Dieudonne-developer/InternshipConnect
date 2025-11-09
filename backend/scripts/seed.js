const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

// Import models
const User = require("../models/User");
const Student = require("../models/Student");
const Company = require("../models/Company");
const School = require("../models/School");
const Admin = require("../models/Admin");
const Internship = require("../models/Internship");

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/internship-connect", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const seedData = async () => {
  try {
    console.log("🌱 Starting database seeding...");

    // Clear existing data
    await User.deleteMany({});
    await Student.deleteMany({});
    await Company.deleteMany({});
    await School.deleteMany({});
    await Admin.deleteMany({});
    await Internship.deleteMany({});

    console.log("🗑️  Cleared existing data");

    // Create Admin User
    const adminUser = new User({
      email: "admin@internshipconnect.rw",
      password: "admin123",
      firstName: "System",
      lastName: "Administrator",
      phoneNumber: "+250788123456",
      role: "Admin",
      accountStatus: "Approved"
    });
    await adminUser.save();

    const admin = new Admin({
      userId: adminUser._id,
      adminType: "SuperAdmin",
      permissions: ["*"],
      department: "General",
      twoFactorEnabled: false
    });
    await admin.save();

    console.log("👤 Created admin user");

    // Create School
    const schoolUser = new User({
      email: "ur@ur.ac.rw",
      password: "school123",
      firstName: "University",
      lastName: "of Rwanda",
      phoneNumber: "+250788234567",
      role: "School",
      accountStatus: "Approved"
    });
    await schoolUser.save();

    const school = new School({
      userId: schoolUser._id,
      officialName: "University of Rwanda",
      registrationNumber: "UR-2013-001",
      institutionType: "University",
      accreditationStatus: "Accredited",
      description: "The University of Rwanda is the largest public university in Rwanda.",
      website: "https://www.ur.ac.rw",
      contact: {
        primaryContactName: "Dr. Jean Damascene Ntawukuriryayo",
        email: "ur@ur.ac.rw",
        phoneNumber: "+250788234567"
      },
      address: {
        province: "Kigali City",
        district: "Nyarugenge",
        sector: "Nyarugenge",
        physicalAddress: "KN 67 St, Kigali"
      },
      departments: [
        {
          name: "Computer Science",
          code: "CS",
          programs: [
            { name: "Bachelor of Computer Science", level: "Bachelor", duration: 4 },
            { name: "Master of Computer Science", level: "Master", duration: 2 }
          ]
        },
        {
          name: "Engineering",
          code: "ENG",
          programs: [
            { name: "Bachelor of Engineering", level: "Bachelor", duration: 4 },
            { name: "Master of Engineering", level: "Master", duration: 2 }
          ]
        }
      ],
      accountStatus: "Approved"
    });
    school.calculateProfileCompleteness();
    await school.save();

    console.log("🏫 Created school");

    // Create Company
    const companyUser = new User({
      email: "hr@techcompany.rw",
      password: "company123",
      firstName: "Tech",
      lastName: "Company",
      phoneNumber: "+250788345678",
      role: "Company",
      accountStatus: "Approved"
    });
    await companyUser.save();

    const company = new Company({
      userId: companyUser._id,
      companyName: "Rwanda Tech Solutions",
      companyRegistrationNumber: "RTS-2020-001",
      industrySector: "Information Technology",
      description: "Leading technology company in Rwanda providing innovative software solutions.",
      website: "https://www.rwandatech.rw",
      contact: {
        primaryContactName: "Alice Mukamana",
        email: "hr@techcompany.rw",
        phoneNumber: "+250788345678"
      },
      address: {
        province: "Kigali City",
        district: "Gasabo",
        sector: "Kacyiru",
        physicalAddress: "KG 9 Ave, Kigali"
      },
      companySize: "51-200",
      foundedYear: 2020,
      accountStatus: "Approved"
    });
    company.calculateProfileCompleteness();
    await company.save();

    console.log("🏢 Created company");

    // Create Student
    const studentUser = new User({
      email: "student@ur.ac.rw",
      password: "student123",
      firstName: "Jean",
      lastName: "Uwimana",
      phoneNumber: "+250788456789",
      role: "Student",
      accountStatus: "Approved"
    });
    await studentUser.save();

    const student = new Student({
      userId: studentUser._id,
      nationalId: "1199980123456789",
      dateOfBirth: new Date("1999-01-15"),
      gender: "Male",
      academic: {
        institutionId: school._id,
        institutionName: "University of Rwanda",
        programOfStudy: "Computer Science",
        level: "Bachelor",
        yearOfStudy: 3,
        gpa: 3.7,
        expectedGraduation: new Date("2024-06-30")
      },
      address: {
        province: "Kigali City",
        district: "Kicukiro",
        sector: "Niboye",
        physicalAddress: "KK 15 St, Kigali"
      },
      skills: [
        { name: "JavaScript", level: "Advanced" },
        { name: "React", level: "Intermediate" },
        { name: "Node.js", level: "Intermediate" },
        { name: "Python", level: "Beginner" }
      ],
      languages: [
        { name: "English", proficiency: "Fluent" },
        { name: "Kinyarwanda", proficiency: "Native" },
        { name: "French", proficiency: "Conversational" }
      ],
      preferences: {
        // Changed internshipType to a single string to match schema
        internshipType: "Full-time", 
        preferredLocations: ["Kigali City"],
        willingToRelocate: false,
        expectedStipend: { min: 50000, max: 100000, currency: "RWF" }
      },
      verificationStatus: {
        profileVerified: true,
        schoolVerified: true,
        documentsVerified: true
      }
    });
    student.calculateProfileCompleteness();
    await student.save();

    console.log("👨‍🎓 Created student");

    // Create Internship
    const internship = new Internship({
      companyId: company._id,
      title: "Software Development Intern",
      description: "Join our development team to work on exciting web applications using modern technologies. You will gain hands-on experience in full-stack development.",
      requirements: {
        education: {
          level: "Bachelor",
          fieldOfStudy: ["Computer Science", "Software Engineering", "Information Technology"],
          minimumGPA: 3.0
        },
        skills: [
          { name: "JavaScript", level: "Intermediate", required: true },
          { name: "React", level: "Beginner", required: true },
          { name: "Node.js", level: "Beginner", required: false }
        ],
        languages: [
          { name: "English", proficiency: "Fluent" }
        ],
        experience: {
          required: false,
          minimumYears: 0
        }
      },
      location: {
        type: "Hybrid",
        province: "Kigali City",
        district: "Gasabo",
        specificLocation: "Kacyiru Tech Hub"
      },
      duration: {
        months: 3,
        startDate: new Date("2024-03-01"),
        endDate: new Date("2024-05-31"),
        flexible: true
      },
      compensation: {
        type: "Stipend",
        amount: 75000,
        currency: "RWF",
        frequency: "Monthly",
        benefits: ["Lunch allowance", "Transport allowance", "Learning materials"]
      },
      applicationProcess: {
        deadline: new Date("2024-02-15"),
        requiredDocuments: ["CV", "Cover Letter", "Transcript"],
        instructions: "Please submit your application with a cover letter explaining your interest in software development."
      },
      status: "Active",
      adminApproval: {
        approved: true,
        approvedBy: adminUser._id,
        approvalDate: new Date()
      },
      createdBy: companyUser._id
    });
    await internship.save();

    // Update company's posted internships
    company.postedInternships.push(internship._id);
    company.statistics.totalInternshipsPosted = 1;
    await company.save();

    console.log("💼 Created internship");

    // Create more sample data
    const sampleCompanies = [
      {
        name: "Kigali Innovation Hub",
        email: "contact@kigalihub.rw",
        sector: "Technology",
        size: "11-50"
      },
      {
        name: "Rwanda Development Bank",
        email: "hr@rdb.rw",
        sector: "Financial Services",
        size: "201-500"
      },
      {
        name: "Inyarwanda Tech",
        email: "jobs@inyarwanda.rw",
        sector: "Software Development",
        size: "1-10"
      }
    ];

    for (const companyData of sampleCompanies) {
      const user = new User({
        email: companyData.email,
        password: "company123",
        firstName: companyData.name.split(" ")[0],
        lastName: companyData.name.split(" ").slice(1).join(" "),
        phoneNumber: `+25078${Math.floor(Math.random() * 1000000)}`,
        role: "Company",
        accountStatus: "Approved"
      });
      await user.save();

      const company = new Company({
        userId: user._id,
        companyName: companyData.name,
        companyRegistrationNumber: `${companyData.name.replace(/\s+/g, "").toUpperCase()}-${new Date().getFullYear()}-${Math.floor(Math.random() * 1000)}`,
        industrySector: companyData.sector,
        description: `${companyData.name} is a leading company in ${companyData.sector}.`,
        contact: {
          primaryContactName: `${user.firstName} ${user.lastName}`,
          email: companyData.email,
          phoneNumber: user.phoneNumber
        },
        address: {
          province: "Kigali City",
          district: ["Gasabo", "Nyarugenge", "Kicukiro"][Math.floor(Math.random() * 3)],
          sector: "Various",
          physicalAddress: "Kigali, Rwanda"
        },
        companySize: companyData.size,
        foundedYear: 2015 + Math.floor(Math.random() * 8),
        accountStatus: "Approved"
      });
      company.calculateProfileCompleteness();
      await company.save();
    }

    console.log("🏢 Created additional companies");

    console.log("✅ Database seeding completed successfully!");
    console.log("\n📋 Sample Login Credentials:");
    console.log("Admin: admin@internshipconnect.rw / admin123");
    console.log("School: ur@ur.ac.rw / school123");
    console.log("Company: hr@techcompany.rw / company123");
    console.log("Student: student@ur.ac.rw / student123");

  } catch (error) {
    console.error("❌ Error seeding database:", error);
  } finally {
    mongoose.connection.close();
  }
};

// Run the seeding
seedData();


