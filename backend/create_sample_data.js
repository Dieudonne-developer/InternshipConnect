const mongoose = require('mongoose');
const Internship = require('./models/Internship');
const Company = require('./models/Company');
const User = require('./models/User');

mongoose.connect('mongodb://localhost:27017/internship-connect').then(async () => {
  // Check if internships already exist
  const existingInternships = await Internship.find();
  if (existingInternships.length > 0) {
    console.log('Sample internships already exist');
    process.exit(0);
  }

  // Find or create a company user
  let companyUser = await User.findOne({ email: 'company@demo.com' });
  if (!companyUser) {
    const bcrypt = require('bcryptjs');
    const hashedPassword = await bcrypt.hash('demo123', 12);
    
    companyUser = new User({
      email: 'company@demo.com',
      password: hashedPassword,
      firstName: 'Tech',
      lastName: 'Rwanda',
      phoneNumber: '+250788654321',
      role: 'Company',
      accountStatus: 'Approved'
    });
    await companyUser.save();
  }

  // Find or create company profile
  let company = await Company.findOne({ userId: companyUser._id });
  if (!company) {
    company = new Company({
      userId: companyUser._id,
      companyName: 'Tech Rwanda Ltd',
      companyRegistrationNumber: 'RW123456789',
      industrySector: 'Technology',
      companySize: '51-200',
      foundedYear: 2015,
      website: 'https://techrwanda.com',
      description: 'Leading technology company in Rwanda',
      contact: {
        primaryContactName: 'John Smith',
        email: 'contact@techrwanda.com',
        phoneNumber: '+250788654321'
      },
      address: {
        province: 'Kigali',
        district: 'Nyarugenge',
        sector: 'Nyarugenge',
        physicalAddress: 'KN 3 Ave',
        postalCode: '00000'
      }
    });
    await company.save();
  }

  // Create sample internships
  const internships = [
    {
      companyId: company._id,
      createdBy: companyUser._id,
      title: 'Software Development Intern',
      description: 'Join our development team to work on exciting web applications using React and Node.js.',
      requirements: {
        education: {
          level: 'Bachelor',
          fieldOfStudy: ['Computer Science', 'Software Engineering', 'Information Technology']
        },
        skills: [
          { name: 'JavaScript', level: 'Intermediate', required: true },
          { name: 'React', level: 'Beginner', required: true },
          { name: 'Node.js', level: 'Beginner', required: false },
          { name: 'Git', level: 'Beginner', required: true }
        ],
        experience: {
          required: false,
          minimumYears: 0
        },
        other: ['Basic knowledge of web development', 'Familiarity with version control']
      },
      location: {
        type: 'Hybrid',
        province: 'Kigali',
        district: 'Nyarugenge',
        specificLocation: 'Kigali City Center'
      },
      duration: {
        months: 6,
        startDate: new Date('2025-09-01'),
        endDate: new Date('2026-02-28')
      },
      compensation: {
        type: 'Paid',
        amount: 150000,
        currency: 'RWF',
        frequency: 'Monthly'
      },
      applicationProcess: {
        deadline: new Date('2025-08-31'),
        requiredDocuments: ['CV', 'Cover Letter', 'Transcript'],
        instructions: 'Please submit your application with a cover letter explaining your interest in software development.'
      },
      status: 'Active',
      tags: ['Technology', 'Software Development', 'Web Development']
    },
    {
      companyId: company._id,
      createdBy: companyUser._id,
      title: 'Digital Marketing Intern',
      description: 'Help us grow our digital presence through social media marketing and content creation.',
      requirements: {
        education: {
          level: 'Diploma',
          fieldOfStudy: ['Marketing', 'Communications', 'Business']
        },
        skills: [
          { name: 'Social Media Marketing', level: 'Intermediate', required: true },
          { name: 'Content Creation', level: 'Intermediate', required: true },
          { name: 'Analytics', level: 'Beginner', required: false },
          { name: 'Adobe Creative Suite', level: 'Beginner', required: false }
        ],
        experience: {
          required: false,
          minimumYears: 0
        },
        other: ['Creative mindset', 'Strong communication skills']
      },
      location: {
        type: 'On-site',
        province: 'Kigali',
        district: 'Nyarugenge',
        specificLocation: 'Kigali City Center'
      },
      duration: {
        months: 4,
        startDate: new Date('2025-09-15'),
        endDate: new Date('2026-01-15')
      },
      compensation: {
        type: 'Paid',
        amount: 120000,
        currency: 'RWF',
        frequency: 'Monthly'
      },
      applicationProcess: {
        deadline: new Date('2025-09-10'),
        requiredDocuments: ['CV', 'Portfolio'],
        instructions: 'Please include examples of your previous marketing work or social media campaigns.'
      },
      status: 'Active',
      tags: ['Marketing', 'Digital Marketing', 'Social Media']
    }
  ];

  for (const internshipData of internships) {
    const internship = new Internship(internshipData);
    await internship.save();
  }

  console.log('Sample internships created successfully');
  process.exit(0);
}).catch(err => {
  console.error('Error:', err);
  process.exit(1);
});

