// Enhanced Chatbot Service with comprehensive project knowledge
class ChatbotService {
  constructor() {
    this.conversationHistory = [];
    this.knowledgeBase = this.initializeKnowledgeBase();
    this.adminEmail = 'admin@internshipconnect.rw';
  }

  initializeKnowledgeBase() {
    return {
      // General platform information
      platform: {
        name: "Internship Connect Rwanda",
        description: "Rwanda's premier platform connecting students, companies, and educational institutions for meaningful internship experiences",
        features: [
          "AI-powered internship matching system",
          "Real-time application tracking and notifications",
          "Direct messaging between students and companies",
          "School verification and student registration system",
          "Comprehensive analytics and reporting",
          "Multi-role dashboard (Student, Company, School, Admin)",
          "Fraud detection and profile verification",
          "Mobile-first responsive design",
          "WebSocket-based real-time updates",
          "Document upload and management",
          "Team member management for companies",
          "Progress monitoring and success tracking"
        ],
        targetAudience: "Students, Companies, Educational Institutions, and Administrators across Rwanda",
        launchYear: "2024",
        coverage: "Nationwide coverage across all provinces of Rwanda"
      },
      
      // Detailed user roles and capabilities
      roles: {
        student: {
          description: "Students can discover internships, apply to positions, track applications, communicate with companies, and manage their career development",
          dashboardFeatures: [
            "Personalized internship recommendations",
            "Application status tracking",
            "Saved internships and favorites",
            "Message center for company communication",
            "Profile management and skill updates",
            "Application history and analytics"
          ],
          actions: [
            "Browse and search internships with advanced filters",
            "Apply to internships with custom application forms",
            "Track application status (Applied, Under Review, Shortlisted, Interview, Accepted, Rejected)",
            "Message companies directly about opportunities",
            "Update profile with skills, education, and experience",
            "Upload documents (CV, Cover Letter, Portfolio, Transcripts)",
            "Save and favorite interesting internships",
            "View personalized recommendations based on profile",
            "Manage application deadlines and notifications"
          ],
          profileFields: [
            "Personal information (name, email, phone, address)",
            "Academic details (student ID, school, program, graduation year, GPA)",
            "Skills and competencies",
            "Work experience and projects",
            "Career goals and interests",
            "Document uploads (resume, portfolio, transcripts)",
            "Social media links (LinkedIn, GitHub)",
            "Emergency contact information"
          ]
        },
        company: {
          description: "Companies can post internships, manage applications, communicate with candidates, and track hiring progress",
          dashboardFeatures: [
            "Internship posting and management",
            "Application review and candidate management",
            "Analytics and reporting",
            "Team member management",
            "Message center for candidate communication",
            "Company profile management"
          ],
          actions: [
            "Post new internship opportunities with detailed requirements",
            "Review and manage student applications",
            "Shortlist and interview candidates",
            "Communicate with applicants through messaging",
            "Track hiring progress and success metrics",
            "Manage company profile and team members",
            "Set up application questions and requirements",
            "Manage internship visibility and targeting",
            "Generate hiring reports and analytics"
          ],
          internshipPosting: {
            requiredFields: [
              "Job title and description",
              "Company information and requirements",
              "Location (province, district, specific location)",
              "Duration and start date",
              "Compensation details (type, amount, currency, frequency)",
              "Required skills and qualifications",
              "Application deadline and process",
              "Required documents (CV, Cover Letter, etc.)"
            ],
            optionalFeatures: [
              "Custom application questions",
              "School-specific targeting",
              "Featured listing options",
              "Remote work policies",
              "Benefits and perks",
              "Team member assignments"
            ]
          }
        },
        school: {
          description: "Educational institutions can register and verify students, monitor progress, generate reports, and manage institutional partnerships",
          dashboardFeatures: [
            "Student registration and verification",
            "Application monitoring and reporting",
            "Institutional analytics",
            "Message center for student communication",
            "School profile management",
            "Partnership management"
          ],
          actions: [
            "Register and verify student accounts",
            "Monitor student internship applications",
            "Generate institutional reports and analytics",
            "Communicate with students and companies",
            "Manage school profile and programs",
            "Track student success and outcomes",
            "Set up internship policies and requirements",
            "Manage department and program information",
            "Handle verification requests"
          ],
          studentRegistration: {
            requiredFields: [
              "Personal information (name, email, phone, date of birth)",
              "Academic details (student ID, program, year of study)",
              "Address and contact information",
              "Skills and career interests",
              "Emergency contact information"
            ],
            verificationProcess: [
              "School administrator creates student account",
              "Student receives verification email",
              "Student completes profile setup",
              "Account becomes active for internship applications"
            ]
          }
        },
        admin: {
          description: "System administrators oversee the entire platform, manage users, handle support, and ensure smooth operations",
          dashboardFeatures: [
            "System overview and statistics",
            "User management and approval",
            "Content moderation and management",
            "Support ticket handling",
            "Analytics and reporting",
            "System settings and configuration"
          ],
          actions: [
            "Approve and manage user registrations",
            "Monitor platform activity and health",
            "Handle support tickets and disputes",
            "Generate comprehensive system reports",
            "Manage platform settings and configurations",
            "Oversee content moderation and compliance",
            "Monitor fraud detection and security",
            "Manage system notifications and alerts",
            "Handle technical issues and maintenance"
          ],
          systemManagement: [
            "User account approval and suspension",
            "Internship posting moderation",
            "Fraud detection and prevention",
            "System performance monitoring",
            "Database management and backups",
            "Security and access control",
            "API management and rate limiting",
            "Notification system configuration"
          ]
        }
      },

      // Comprehensive FAQ with project-specific knowledge
      faq: {
        adminRegistration: {
          questions: [
            "how company register", "register company", "company admin account", "create company account",
            "how school register", "register school", "school admin account", "create school account",
            "company registration", "school registration", "organization account", "institution account"
          ],
          answer: "Company Admin and School Admin accounts are created by our System Admin. If your organization needs access, please contact admin@internshipconnect.rw with your details. You'll receive a 24-hour password setup link via email. After setup, Company Admins can post internships and manage applications, while School Admins can register students and monitor applications."
        },
        registration: {
          questions: [
            "How do I register?",
            "How to create an account?",
            "How to sign up?",
            "Registration process",
            "How to join the platform?",
            "Account creation",
            "How to become a member?",
            "How to get started?",
            "How to join internship connect?",
            "How to create profile?"
          ],
          answer: "To register on Internship Connect Rwanda, click the 'Get Started' or 'Sign Up' button on the homepage. Choose your role (Student, Company, or School) and complete the registration form with your details. You'll receive a verification email to activate your account. For students, your school administrator may need to verify your account before you can apply for internships. The platform is free to use for all users."
        },
        internships: {
          questions: [
            "How to find internships?",
            "Browse internships",
            "Search for jobs",
            "Available positions",
            "How to discover opportunities?",
            "Where are internships listed?"
          ],
          answer: "Students can find internships by visiting the 'Find Internships' section in their dashboard. Use advanced filters to search by location (province/district), field of study, duration, company, or compensation type. The AI matching system will suggest relevant opportunities based on your profile, skills, and preferences. You can also browse featured internships on the homepage."
        },
        applications: {
          questions: [
            "How to apply for internships?",
            "Application process",
            "Submit application",
            "Apply to jobs",
            "How to send applications?",
            "Application workflow"
          ],
          answer: "To apply for an internship: 1) Browse available positions and click on one that interests you, 2) Review the job details, requirements, and application deadline, 3) Click 'Apply' and fill out the application form, 4) Upload required documents (CV, Cover Letter, etc.), 5) Answer any custom questions from the company, 6) Submit your application. You can track your application status in your dashboard under 'My Applications'."
        },
        messaging: {
          questions: [
            "How to message companies?",
            "Contact employers",
            "Send messages",
            "Communication",
            "How to chat with companies?",
            "Direct messaging"
          ],
          answer: "You can message companies directly through the platform's messaging system. Go to your Messages section in the dashboard to start a new conversation or reply to existing ones. This allows you to ask questions about internships, discuss opportunities, or follow up on applications. Companies can also initiate conversations with applicants."
        },
        verification: {
          questions: [
            "How to verify my school?",
            "Student verification",
            "School approval",
            "Verification process",
            "How to get verified?",
            "Account verification"
          ],
          answer: "School verification is handled by your educational institution. Your school administrator needs to register on the platform and verify your student status. Contact your school's career services, academic advisor, or administration office to request verification. Once verified, you'll have full access to apply for internships and use all platform features."
        },
        profile: {
          questions: [
            "How to update profile?",
            "Edit profile information",
            "Update skills",
            "Profile management",
            "How to edit my profile?",
            "Profile settings"
          ],
          answer: "Go to your Profile section in the dashboard to update your information. You can edit personal details, academic information, skills, work experience, upload documents (CV, portfolio, transcripts), add social media links, and manage your career goals. A complete and up-to-date profile helps the AI matching system suggest better internship opportunities."
        },
        dashboard: {
          questions: [
            "How to use the dashboard?",
            "Dashboard features",
            "What can I do in dashboard?",
            "Dashboard navigation",
            "How to navigate the platform?"
          ],
          answer: "The dashboard is your central hub for managing your internship journey. Students can view recommended internships, track applications, manage messages, and update their profile. Companies can post internships, review applications, and manage their team. Schools can register students, monitor progress, and generate reports. Each role has customized features and quick actions."
        },
        matching: {
          questions: [
            "How does AI matching work?",
            "Recommendation system",
            "How are internships suggested?",
            "AI recommendations",
            "Smart matching"
          ],
          answer: "Our AI matching system analyzes your profile, skills, academic background, and preferences to suggest the most relevant internship opportunities. It considers factors like field of study, location preferences, skill requirements, and company culture to provide personalized recommendations. The more complete your profile, the better the recommendations."
        },
        notifications: {
          questions: [
            "How do notifications work?",
            "Email alerts",
            "Real-time updates",
            "Notification settings",
            "How to manage alerts?"
          ],
          answer: "The platform sends real-time notifications for application updates, new messages, internship recommendations, and important deadlines. You can manage your notification preferences in the Settings section, choosing between email, in-app, or both. Notifications help you stay updated on your internship journey without missing important opportunities."
        },
        platform: {
          questions: [
            "What is internship connect rwanda?",
            "What does this platform do?",
            "How does the platform work?",
            "What are the benefits?",
            "Why use this platform?",
            "What makes this platform special?",
            "Platform overview",
            "How does internship connect work?"
          ],
          answer: "Internship Connect Rwanda is Rwanda's premier platform connecting students, companies, and educational institutions for meaningful internship experiences. Our platform uses AI-powered matching to connect students with relevant opportunities, provides real-time tracking, direct messaging, and comprehensive analytics. We serve all provinces of Rwanda and work with major universities and companies across the country."
        },
        success: {
          questions: [
            "What is the success rate?",
            "How many students got internships?",
            "Platform statistics",
            "How successful is the platform?",
            "Success stories",
            "Results and outcomes"
          ],
          answer: "Our platform has achieved a high success rate in connecting students with internships. We track application success, student satisfaction, and company hiring outcomes. The platform provides detailed analytics on success rates, popular internship categories, and geographic distribution of opportunities across Rwanda."
        },
        support: {
          questions: [
            "How to get help?",
            "Contact support",
            "Technical assistance",
            "Customer service",
            "Help desk",
            "Support team",
            "How to contact admin?",
            "Get assistance"
          ],
          answer: "For technical support, account issues, or general assistance, you can contact our administrator directly at admin@internshipconnect.rw. They handle all support requests, technical problems, account management, and can provide personalized assistance for complex issues. Response time is typically within 24 hours."
        },
        features: {
          questions: [
            "What features are available?",
            "Platform capabilities",
            "What can I do?",
            "Available tools",
            "Platform functions",
            "What does the platform offer?"
          ],
          answer: "Our platform offers comprehensive features including: AI-powered internship matching, real-time application tracking, direct messaging between students and companies, school verification system, document upload and management, analytics and reporting, fraud detection, mobile-responsive design, WebSocket-based notifications, and role-specific dashboards for students, companies, schools, and administrators."
        }
      },

      // Technical support and troubleshooting
      technical: {
        login: {
          questions: [
            "Can't login",
            "Login problems",
            "Forgot password",
            "Account access",
            "Authentication issues",
            "Sign in problems"
          ],
          answer: "If you're having trouble logging in, try resetting your password using the 'Forgot Password' link on the login page. Check that you're using the correct email address. If the problem persists, contact our support team at admin@internshipconnect.rw with your email address and a description of the issue."
        },
        bugs: {
          questions: [
            "Website not working",
            "Error messages",
            "Technical issues",
            "Platform problems",
            "Site errors",
            "System issues"
          ],
          answer: "If you're experiencing technical issues, try refreshing the page, clearing your browser cache, or using a different browser. Check your internet connection. For persistent problems, please contact our technical support team at admin@internshipconnect.rw with details about the error message, what you were trying to do, and your browser information."
        },
        upload: {
          questions: [
            "Can't upload documents",
            "File upload problems",
            "Document upload issues",
            "Resume upload",
            "File size limits"
          ],
          answer: "Ensure your files are in supported formats (PDF, DOC, DOCX, JPG, PNG) and under the size limit (usually 10MB). Check your internet connection and try again. If the problem persists, try uploading one file at a time or contact support for assistance."
        },
        mobile: {
          questions: [
            "Mobile app issues",
            "Phone problems",
            "Mobile compatibility",
            "Responsive design issues"
          ],
          answer: "The platform is designed to work on all devices. If you're having issues on mobile, try using a different browser or updating your browser. The platform is optimized for mobile use and should work well on smartphones and tablets."
        }
      },

      // Platform-specific features and workflows
      features: {
        aiMatching: {
          description: "Advanced AI-powered matching system that connects students with the most suitable internship opportunities",
          benefits: [
            "Personalized recommendations based on profile analysis",
            "Skill-based matching algorithms",
            "Location and preference filtering",
            "Success rate optimization",
            "Continuous learning from user interactions"
          ]
        },
        realTimeUpdates: {
          description: "WebSocket-based real-time notifications and updates",
          features: [
            "Instant application status updates",
            "Real-time messaging",
            "Live notification system",
            "Immediate deadline alerts",
            "System-wide announcements"
          ]
        },
        fraudDetection: {
          description: "Automated fraud detection and profile verification system",
          features: [
            "Profile authenticity verification",
            "Document validation",
            "Suspicious activity monitoring",
            "Automated compliance checking",
            "Manual review processes"
          ]
        },
        analytics: {
          description: "Comprehensive analytics and reporting for all user types",
          features: [
            "Application success tracking",
            "Platform usage statistics",
            "Performance metrics",
            "Custom report generation",
            "Data visualization tools"
          ]
        }
      },

      // Rwanda-specific information
      rwanda: {
        provinces: [
          "Kigali City",
          "Eastern Province", 
          "Northern Province",
          "Southern Province",
          "Western Province"
        ],
        districts: [
          "Gasabo", "Kicukiro", "Nyarugenge", // Kigali
          "Bugesera", "Gatsibo", "Kayonza", "Kirehe", "Ngoma", "Nyagatare", "Rwamagana", // Eastern
          "Burera", "Gakenke", "Gicumbi", "Musanze", "Rulindo", // Northern
          "Gisagara", "Huye", "Kamonyi", "Muhanga", "Nyamagabe", "Nyanza", "Nyaruguru", "Ruhango", // Southern
          "Karongi", "Ngororero", "Nyabihu", "Nyamasheke", "Rubavu", "Rusizi", "Rutsiro" // Western
        ],
        universities: [
          "RP Huye",
          "Kigali Institute of Science and Technology (KIST)",
          "Catholic University of Rwanda",
          "Adventist University of Central Africa",
          "University of Kigali",
          "Rwanda Institute for Conservation Agriculture (RICA)",
          "African Leadership University (ALU)",
          "Carnegie Mellon University Africa"
        ],
        industries: [
          "Technology and ICT",
          "Finance and Banking",
          "Healthcare and Medical",
          "Education and Training",
          "Agriculture and Agribusiness",
          "Manufacturing",
          "Tourism and Hospitality",
          "Construction and Engineering",
          "Transportation and Logistics",
          "Energy and Utilities",
          "Telecommunications",
          "Media and Entertainment",
          "Non-Profit and Development",
          "Government and Public Sector"
        ]
      }
    };
  }

  // Process user message and generate response
  async processMessage(userMessage, userRole = null) {
    const message = userMessage.toLowerCase().trim();
    this.conversationHistory.push({ role: 'user', content: userMessage });

    // Check for greeting
    if (this.isGreeting(message)) {
      const response = this.generateGreeting(userRole);
      this.conversationHistory.push({ role: 'assistant', content: response });
      return { response, needsAdmin: false };
    }

    // Check for goodbye
    if (this.isGoodbye(message)) {
      const response = "Thank you for using Internship Connect Rwanda! If you need further assistance, feel free to ask anytime. Have a great day!";
      this.conversationHistory.push({ role: 'assistant', content: response });
      return { response, needsAdmin: false };
    }

    // Search knowledge base for relevant information
    const knowledgeMatch = this.searchKnowledgeBase(message);
    if (knowledgeMatch) {
      this.conversationHistory.push({ role: 'assistant', content: knowledgeMatch });
      return { response: knowledgeMatch, needsAdmin: false, unresolved: false };
    }

    // Check if user needs admin assistance
    const needsAdmin = this.assessAdminNeed(message);
    if (needsAdmin) {
      const response = `I understand you need more specific assistance with your issue. Our system administrator can provide personalized help for your situation. Please contact them directly at ${this.adminEmail} with details about your specific problem, and they will assist you promptly.`;
      this.conversationHistory.push({ role: 'assistant', content: response });
      return { response, needsAdmin: true, unresolved: true };
    }

    // Default response for unrecognized queries with helpful suggestions
    const response = `I understand you're asking about "${userMessage}". I can help you with many aspects of Internship Connect Rwanda:\n\n• **Registration & Account**: How to sign up, create profiles, verify accounts\n• **Finding Internships**: Browse opportunities, use AI matching, search filters\n• **Applications**: How to apply, track status, manage applications\n• **Messaging**: Contact companies, communicate with schools\n• **Platform Features**: AI matching, analytics, notifications, document uploads\n• **User Roles**: Student, Company, School, and Admin capabilities\n• **Technical Support**: Login issues, upload problems, platform errors\n• **Rwanda-Specific**: Universities, provinces, industries, locations\n\nIf this doesn't answer your question, you can chat with our system admin for real-time help.`;
    this.conversationHistory.push({ role: 'assistant', content: response });
    return { response, needsAdmin: false, unresolved: true };
  }

  // Check if message is a greeting
  isGreeting(message) {
    const greetings = [
      'hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening',
      'greetings', 'howdy', 'what\'s up', 'how are you', 'how do you do'
    ];
    return greetings.some(greeting => message.includes(greeting));
  }

  // Check if message is a goodbye
  isGoodbye(message) {
    const goodbyes = [
      'bye', 'goodbye', 'see you', 'farewell', 'take care', 'have a good day',
      'thanks', 'thank you', 'that\'s all', 'nothing else'
    ];
    return goodbyes.some(goodbye => message.includes(goodbye));
  }

  // Generate contextual greeting
  generateGreeting(userRole) {
    const roleGreetings = {
      student: "Hello! I'm here to help you find the perfect internship opportunity. How can I assist you today?",
      company: "Welcome! I can help you with posting internships, managing applications, or any other company-related questions. What do you need?",
      school: "Greetings! I'm here to assist with student verification, reporting, or any school administration needs. How can I help?",
      admin: "Hello! I'm ready to help with platform management and support. What would you like to know?",
      null: "Hello! Welcome to Internship Connect Rwanda. I'm here to help you with any questions about our platform. How can I assist you today?"
    };

    return roleGreetings[userRole] || roleGreetings[null];
  }

  // Enhanced search knowledge base for relevant information
  searchKnowledgeBase(message) {
    // Search through FAQ with improved matching
    for (const [category, data] of Object.entries(this.knowledgeBase.faq)) {
      for (const question of data.questions) {
        if (this.calculateSimilarity(message, question) > 0.5) {
          return data.answer;
        }
      }
    }

    // Search through technical support
    for (const [category, data] of Object.entries(this.knowledgeBase.technical)) {
      for (const question of data.questions) {
        if (this.calculateSimilarity(message, question) > 0.5) {
          return data.answer;
        }
      }
    }

    // Search for role-specific information with more context
    if (message.includes('student') || message.includes('studying') || message.includes('graduate')) {
      const studentInfo = this.knowledgeBase.roles.student;
      return `${studentInfo.description}\n\nDashboard Features:\n• ${studentInfo.dashboardFeatures.join('\n• ')}\n\nKey Actions:\n• ${studentInfo.actions.slice(0, 5).join('\n• ')}\n\nProfile Fields:\n• ${studentInfo.profileFields.slice(0, 4).join('\n• ')}`;
    }
    
    if (message.includes('company') || message.includes('employer') || message.includes('hiring') || message.includes('recruiter')) {
      const companyInfo = this.knowledgeBase.roles.company;
      return `${companyInfo.description}\n\nAdmin Registration: Company Admin accounts are created by our System Admin. Contact admin@internshipconnect.rw to request an account. You'll receive a 24-hour password setup link.\n\nDashboard Features:\n• ${companyInfo.dashboardFeatures.join('\n• ')}\n\nKey Actions:\n• ${companyInfo.actions.slice(0, 5).join('\n• ')}\n\nInternship Posting:\n• ${companyInfo.internshipPosting.requiredFields.slice(0, 4).join('\n• ')}`;
    }
    
    if (message.includes('school') || message.includes('university') || message.includes('institution') || message.includes('college')) {
      const schoolInfo = this.knowledgeBase.roles.school;
      return `${schoolInfo.description}\n\nAdmin Registration: School Admin accounts are created by our System Admin. Contact admin@internshipconnect.rw to request an account. You'll receive a 24-hour password setup link.\n\nDashboard Features:\n• ${schoolInfo.dashboardFeatures.join('\n• ')}\n\nKey Actions:\n• ${schoolInfo.actions.slice(0, 5).join('\n• ')}\n\nStudent Registration:\n• ${schoolInfo.studentRegistration.requiredFields.slice(0, 4).join('\n• ')}`;
    }

    if (message.includes('admin') || message.includes('administrator') || message.includes('system')) {
      const adminInfo = this.knowledgeBase.roles.admin;
      return `${adminInfo.description}\n\nDashboard Features:\n• ${adminInfo.dashboardFeatures.join('\n• ')}\n\nKey Actions:\n• ${adminInfo.actions.slice(0, 5).join('\n• ')}\n\nSystem Management:\n• ${adminInfo.systemManagement.slice(0, 4).join('\n• ')}`;
    }

    // Search for platform features
    if (message.includes('feature') || message.includes('what can') || message.includes('capabilities') || message.includes('platform')) {
      return `Our platform offers comprehensive features:\n\nCore Features:\n• ${this.knowledgeBase.platform.features.slice(0, 6).join('\n• ')}\n\nAI Matching:\n• ${this.knowledgeBase.features.aiMatching.benefits.slice(0, 3).join('\n• ')}\n\nReal-time Updates:\n• ${this.knowledgeBase.features.realTimeUpdates.features.slice(0, 3).join('\n• ')}`;
    }

    // Search for Rwanda-specific information
    if (message.includes('rwanda') || message.includes('provinces') || message.includes('districts') || message.includes('location')) {
      return `Rwanda Coverage:\n\nProvinces: ${this.knowledgeBase.rwanda.provinces.join(', ')}\n\nMajor Universities: ${this.knowledgeBase.rwanda.universities.slice(0, 4).join(', ')}\n\nKey Industries: ${this.knowledgeBase.rwanda.industries.slice(0, 6).join(', ')}`;
    }

    // Search for AI matching information
    if (message.includes('ai') || message.includes('matching') || message.includes('recommendation') || message.includes('algorithm')) {
      const aiInfo = this.knowledgeBase.features.aiMatching;
      return `${aiInfo.description}\n\nBenefits:\n• ${aiInfo.benefits.join('\n• ')}\n\nThe system analyzes your profile, skills, academic background, and preferences to suggest the most relevant internship opportunities.`;
    }

    // Search for analytics information
    if (message.includes('analytics') || message.includes('report') || message.includes('statistics') || message.includes('data')) {
      const analyticsInfo = this.knowledgeBase.features.analytics;
      return `${analyticsInfo.description}\n\nFeatures:\n• ${analyticsInfo.features.join('\n• ')}\n\nEach user type has access to relevant analytics and reporting tools.`;
    }

    // Search for fraud detection
    if (message.includes('fraud') || message.includes('verification') || message.includes('security') || message.includes('authentic')) {
      const fraudInfo = this.knowledgeBase.features.fraudDetection;
      return `${fraudInfo.description}\n\nFeatures:\n• ${fraudInfo.features.join('\n• ')}\n\nThis ensures platform integrity and user safety.`;
    }

    return null;
  }

  // Calculate similarity between two strings (simple implementation)
  calculateSimilarity(str1, str2) {
    const words1 = str1.toLowerCase().split(/\s+/);
    const words2 = str2.toLowerCase().split(/\s+/);
    
    const intersection = words1.filter(word => words2.includes(word));
    const union = [...new Set([...words1, ...words2])];
    
    return intersection.length / union.length;
  }

  // Enhanced admin need assessment
  assessAdminNeed(message) {
    const adminKeywords = [
      // Technical issues
      'bug', 'error', 'not working', 'broken', 'crash', 'freeze', 'slow',
      'can\'t upload', 'can\'t download', 'file error', 'system error',
      'database error', 'server error', 'connection error',
      
      // Account issues
      'account locked', 'account suspended', 'can\'t access', 'login failed',
      'password reset', 'email not received', 'verification failed',
      'account deleted', 'account hacked', 'unauthorized access',
      
      // Complex requests
      'complex', 'specific', 'detailed', 'personal', 'custom',
      'special request', 'unusual', 'exception', 'override',
      
      // Complaints and problems
      'complaint', 'problem', 'issue', 'concern', 'disappointed',
      'frustrated', 'angry', 'unhappy', 'unsatisfied',
      
      // Urgent matters
      'urgent', 'emergency', 'asap', 'immediately', 'critical',
      'deadline', 'time sensitive', 'rush',
      
      // Administrative actions
      'delete account', 'remove data', 'block user', 'ban',
      'refund', 'billing', 'payment', 'charge', 'invoice',
      'legal', 'privacy', 'data protection', 'gdpr',
      
      // Support escalation
      'speak to manager', 'talk to supervisor', 'human support',
      'real person', 'customer service', 'support team',
      'escalate', 'higher authority', 'management',
      
      // Security concerns
      'security', 'hack', 'breach', 'suspicious', 'fraud',
      'scam', 'phishing', 'malware', 'virus',
      
      // Platform-specific issues
      'internship removed', 'application lost', 'message not sent',
      'profile disappeared', 'data missing', 'sync error'
    ];

    // Check for admin keywords
    const hasAdminKeywords = adminKeywords.some(keyword => 
      message.toLowerCase().includes(keyword.toLowerCase())
    );

    // Check for complex questions that might need human intervention
    const complexPatterns = [
      /how do i (.*) my (.*) account/,
      /why can't i (.*) (.*)/,
      /i need to (.*) (.*) but (.*)/,
      /there's a (.*) with my (.*)/,
      /i'm having trouble (.*) (.*)/,
      /can you help me (.*) (.*) (.*)/,
      /i want to (.*) but (.*) (.*)/
    ];

    const hasComplexPatterns = complexPatterns.some(pattern => pattern.test(message));

    // Check for emotional indicators
    const emotionalKeywords = [
      'frustrated', 'angry', 'upset', 'disappointed', 'confused',
      'lost', 'stuck', 'helpless', 'desperate', 'urgent'
    ];

    const hasEmotionalIndicators = emotionalKeywords.some(keyword => 
      message.toLowerCase().includes(keyword.toLowerCase())
    );

    // Return true if any condition is met
    return hasAdminKeywords || hasComplexPatterns || hasEmotionalIndicators;
  }

  // Get conversation history
  getConversationHistory() {
    return this.conversationHistory;
  }

  // Clear conversation history
  clearHistory() {
    this.conversationHistory = [];
  }

  // Get admin email
  getAdminEmail() {
    return this.adminEmail;
  }
}

export default new ChatbotService();
