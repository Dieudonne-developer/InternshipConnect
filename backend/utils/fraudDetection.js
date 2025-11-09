// Simple fraud detection system
// In production, this would use more sophisticated ML models and external services

const detectFraudulentProfile = (profileData, userType) => {
  const flags = [];
  let riskScore = 0;

  // Common fraud indicators
  const suspiciousPatterns = {
    email: [
      /temp.*mail/i,
      /10.*minute.*mail/i,
      /guerrilla.*mail/i,
      /mailinator/i,
      /throwaway/i
    ],
    phone: [
      /^(\d)\1{8,}$/, // Repeated digits
      /^123456789/,   // Sequential numbers
      /^000000000/    // All zeros
    ],
    name: [
      /test/i,
      /fake/i,
      /dummy/i,
      /admin/i,
      /^[a-z]+$/,     // All lowercase
      /^[A-Z]+$/      // All uppercase
    ]
  };

  // Check email patterns
  if (profileData.email) {
    suspiciousPatterns.email.forEach(pattern => {
      if (pattern.test(profileData.email)) {
        flags.push('Suspicious email pattern detected');
        riskScore += 25;
      }
    });

    // Check for disposable email domains
    const disposableDomains = [
      'tempmail.org', '10minutemail.com', 'guerrillamail.com',
      'mailinator.com', 'throwaway.email', 'temp-mail.org'
    ];
    
    const emailDomain = profileData.email.split('@')[1]?.toLowerCase();
    if (disposableDomains.includes(emailDomain)) {
      flags.push('Disposable email domain detected');
      riskScore += 30;
    }
  }

  // Check phone patterns
  if (profileData.phoneNumber) {
    suspiciousPatterns.phone.forEach(pattern => {
      if (pattern.test(profileData.phoneNumber)) {
        flags.push('Suspicious phone number pattern');
        riskScore += 20;
      }
    });
  }

  // Check name patterns
  const fullName = `${profileData.firstName || ''} ${profileData.lastName || ''}`.trim();
  if (fullName) {
    suspiciousPatterns.name.forEach(pattern => {
      if (pattern.test(fullName)) {
        flags.push('Suspicious name pattern detected');
        riskScore += 15;
      }
    });

    // Check for very short names
    if (fullName.length < 3) {
      flags.push('Unusually short name');
      riskScore += 10;
    }

    // Check for names with numbers
    if (/\d/.test(fullName)) {
      flags.push('Name contains numbers');
      riskScore += 15;
    }
  }

  // User type specific checks
  switch (userType) {
    case 'Student':
      riskScore += checkStudentSpecificFraud(profileData, flags);
      break;
    case 'Company':
      riskScore += checkCompanySpecificFraud(profileData, flags);
      break;
    case 'School':
      riskScore += checkSchoolSpecificFraud(profileData, flags);
      break;
  }

  // Check for rapid registration patterns (would need session/IP tracking in real implementation)
  // This is a placeholder for more sophisticated checks

  return {
    riskScore: Math.min(100, riskScore),
    flags,
    recommendation: getRiskRecommendation(riskScore),
    requiresManualReview: riskScore >= 50
  };
};

const checkStudentSpecificFraud = (profileData, flags) => {
  let score = 0;

  // Check academic information
  if (profileData.academic) {
    // Unrealistic GPA
    if (profileData.academic.gpa && (profileData.academic.gpa > 4.0 || profileData.academic.gpa < 0)) {
      flags.push('Invalid GPA value');
      score += 20;
    }

    // Very high GPA with no supporting information
    if (profileData.academic.gpa >= 3.9 && (!profileData.skills || profileData.skills.length === 0)) {
      flags.push('High GPA with minimal skill information');
      score += 10;
    }

    // Check for unrealistic graduation dates
    if (profileData.academic.expectedGraduation) {
      const gradDate = new Date(profileData.academic.expectedGraduation);
      const now = new Date();
      const yearsDiff = (gradDate - now) / (1000 * 60 * 60 * 24 * 365);
      
      if (yearsDiff > 10 || yearsDiff < -5) {
        flags.push('Unrealistic graduation date');
        score += 15;
      }
    }
  }

  // Check for unrealistic skill claims
  if (profileData.skills && profileData.skills.length > 20) {
    flags.push('Unusually high number of skills claimed');
    score += 10;
  }

  // Check for all expert-level skills (suspicious for students)
  if (profileData.skills && profileData.skills.length > 5) {
    const expertSkills = profileData.skills.filter(skill => skill.level === 'Expert').length;
    if (expertSkills / profileData.skills.length > 0.8) {
      flags.push('Unusually high proportion of expert-level skills');
      score += 15;
    }
  }

  return score;
};

const checkCompanySpecificFraud = (profileData, flags) => {
  let score = 0;

  // Check company registration number format (Rwanda specific)
  if (profileData.companyRegistrationNumber) {
    // Rwanda company registration numbers typically follow specific patterns
    // This is a simplified check - real implementation would validate against official database
    if (profileData.companyRegistrationNumber.length < 8) {
      flags.push('Invalid company registration number format');
      score += 25;
    }
  }

  // Check for suspicious company names
  const suspiciousCompanyNames = [
    /test.*company/i,
    /fake.*corp/i,
    /dummy.*ltd/i,
    /example.*inc/i
  ];

  if (profileData.companyName) {
    suspiciousCompanyNames.forEach(pattern => {
      if (pattern.test(profileData.companyName)) {
        flags.push('Suspicious company name pattern');
        score += 20;
      }
    });
  }

  // Check for missing critical information
  if (!profileData.website && !profileData.description) {
    flags.push('Missing critical company information');
    score += 15;
  }

  // Check for unrealistic company size vs founding year
  if (profileData.foundedYear && profileData.companySize) {
    const currentYear = new Date().getFullYear();
    const companyAge = currentYear - profileData.foundedYear;
    
    if (companyAge < 1 && profileData.companySize === '1000+') {
      flags.push('Company size inconsistent with founding year');
      score += 20;
    }
  }

  return score;
};

const checkSchoolSpecificFraud = (profileData, flags) => {
  let score = 0;

  // Check school registration number
  if (profileData.registrationNumber && profileData.registrationNumber.length < 6) {
    flags.push('Invalid school registration number format');
    score += 25;
  }

  // Check for suspicious school names
  const suspiciousSchoolNames = [
    /test.*school/i,
    /fake.*university/i,
    /dummy.*college/i,
    /example.*institute/i
  ];

  if (profileData.officialName) {
    suspiciousSchoolNames.forEach(pattern => {
      if (pattern.test(profileData.officialName)) {
        flags.push('Suspicious school name pattern');
        score += 20;
      }
    });
  }

  // Check for missing accreditation information
  if (!profileData.accreditationStatus || profileData.accreditationStatus === 'Not Accredited') {
    flags.push('Missing or invalid accreditation status');
    score += 15;
  }

  return score;
};

const getRiskRecommendation = (riskScore) => {
  if (riskScore >= 80) {
    return 'HIGH_RISK - Likely fraudulent, recommend rejection';
  } else if (riskScore >= 50) {
    return 'MEDIUM_RISK - Requires manual review and additional verification';
  } else if (riskScore >= 25) {
    return 'LOW_RISK - Minor concerns, consider additional checks';
  } else {
    return 'MINIMAL_RISK - Profile appears legitimate';
  }
};

// Check for policy violations
const checkPolicyViolations = (profileData, userType) => {
  const violations = [];

  // Common policy checks
  if (profileData.description && profileData.description.length > 2000) {
    violations.push('Description exceeds maximum length');
  }

  // Check for inappropriate content (basic keyword filtering)
  const inappropriateKeywords = [
    'scam', 'fraud', 'fake', 'illegal', 'money laundering',
    'pyramid scheme', 'get rich quick', 'guaranteed income'
  ];

  const textToCheck = [
    profileData.description,
    profileData.companyName,
    profileData.officialName
  ].filter(Boolean).join(' ').toLowerCase();

  inappropriateKeywords.forEach(keyword => {
    if (textToCheck.includes(keyword)) {
      violations.push(`Inappropriate content detected: ${keyword}`);
    }
  });

  // User type specific policy checks
  switch (userType) {
    case 'Company':
      if (profileData.companySize === '1-10' && profileData.description && 
          profileData.description.toLowerCase().includes('multinational')) {
        violations.push('Company size inconsistent with description');
      }
      break;
    
    case 'Student':
      if (profileData.academic && profileData.academic.yearOfStudy > 8) {
        violations.push('Invalid year of study');
      }
      break;
  }

  return violations;
};

// Check for missing required information
const checkMissingInformation = (profileData, userType) => {
  const missing = [];

  // Common required fields
  if (!profileData.firstName) missing.push('First name');
  if (!profileData.lastName) missing.push('Last name');
  if (!profileData.email) missing.push('Email address');
  if (!profileData.phoneNumber) missing.push('Phone number');

  // User type specific required fields
  switch (userType) {
    case 'Student':
      if (!profileData.academic?.institutionId) missing.push('Institution');
      if (!profileData.academic?.programOfStudy) missing.push('Program of study');
      if (!profileData.academic?.yearOfStudy) missing.push('Year of study');
      break;
    
    case 'Company':
      if (!profileData.companyName) missing.push('Company name');
      if (!profileData.companyRegistrationNumber) missing.push('Registration number');
      if (!profileData.industrySector) missing.push('Industry sector');
      break;
    
    case 'School':
      if (!profileData.officialName) missing.push('Official name');
      if (!profileData.registrationNumber) missing.push('Registration number');
      if (!profileData.institutionType) missing.push('Institution type');
      break;
  }

  return missing;
};

module.exports = {
  detectFraudulentProfile,
  checkPolicyViolations,
  checkMissingInformation,
  getRiskRecommendation
};

