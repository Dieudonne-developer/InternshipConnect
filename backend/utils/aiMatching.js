// AI-powered matching logic for students and internships
// This is a simplified implementation - in production, you'd use more sophisticated ML models

const calculateSkillMatch = (studentSkills, requiredSkills) => {
  if (!requiredSkills || requiredSkills.length === 0) return 100;
  if (!studentSkills || studentSkills.length === 0) return 0;

  let totalScore = 0;
  let totalWeight = 0;

  requiredSkills.forEach(reqSkill => {
    const weight = reqSkill.required ? 2 : 1; // Required skills have double weight
    totalWeight += weight;

    const studentSkill = studentSkills.find(s => 
      s.name.toLowerCase().includes(reqSkill.name.toLowerCase()) ||
      reqSkill.name.toLowerCase().includes(s.name.toLowerCase())
    );

    if (studentSkill) {
      // Score based on skill level match
      const levelScores = {
        'Beginner': 1,
        'Intermediate': 2,
        'Advanced': 3,
        'Expert': 4
      };

      const studentLevel = levelScores[studentSkill.level] || 1;
      const requiredLevel = levelScores[reqSkill.level] || 1;

      // Calculate score (0-100) based on how well student level matches requirement
      let skillScore = Math.min(100, (studentLevel / requiredLevel) * 100);
      
      // Bonus for exceeding requirements
      if (studentLevel > requiredLevel) {
        skillScore = Math.min(100, skillScore + 10);
      }

      totalScore += skillScore * weight;
    } else {
      // No matching skill found
      totalScore += 0;
    }
  });

  return totalWeight > 0 ? Math.round(totalScore / totalWeight) : 0;
};

const calculateEducationMatch = (studentEducation, requirements) => {
  if (!requirements.education) return 100;

  let score = 0;

  // Education level match
  const levelHierarchy = {
    'High School': 1,
    'Certificate': 2,
    'Diploma': 3,
    'Bachelor': 4,
    'Master': 5,
    'PhD': 6
  };

  const studentLevel = levelHierarchy[studentEducation.level] || 0;
  const requiredLevel = levelHierarchy[requirements.education.level] || 0;

  if (studentLevel >= requiredLevel) {
    score += 40; // Base score for meeting education requirement
    
    // Bonus for higher education
    if (studentLevel > requiredLevel) {
      score += Math.min(20, (studentLevel - requiredLevel) * 5);
    }
  }

  // Field of study match
  if (requirements.education.fieldOfStudy && requirements.education.fieldOfStudy.length > 0) {
    const studentField = studentEducation.programOfStudy.toLowerCase();
    const matchesField = requirements.education.fieldOfStudy.some(field => 
      studentField.includes(field.toLowerCase()) ||
      field.toLowerCase().includes(studentField)
    );
    
    if (matchesField) {
      score += 30;
    }
  } else {
    score += 30; // No specific field requirement
  }

  // GPA match
  if (requirements.education.minimumGPA && studentEducation.gpa) {
    if (studentEducation.gpa >= requirements.education.minimumGPA) {
      score += 10;
      
      // Bonus for high GPA
      if (studentEducation.gpa >= 3.5) {
        score += 5;
      }
    }
  } else {
    score += 10; // No GPA requirement or student GPA not provided
  }

  return Math.min(100, score);
};

const calculateLocationMatch = (studentPreferences, internshipLocation) => {
  if (!studentPreferences.preferredLocations || studentPreferences.preferredLocations.length === 0) {
    return 50; // Neutral score if no preference specified
  }

  // Check if student is willing to relocate
  if (studentPreferences.willingToRelocate) {
    return 80; // High score if willing to relocate
  }

  // Check location match
  const locationMatch = studentPreferences.preferredLocations.some(prefLocation => {
    const prefLower = prefLocation.toLowerCase();
    const internshipProvince = internshipLocation.province?.toLowerCase() || '';
    const internshipDistrict = internshipLocation.district?.toLowerCase() || '';
    const internshipSpecific = internshipLocation.specificLocation?.toLowerCase() || '';

    return prefLower.includes(internshipProvince) ||
           prefLower.includes(internshipDistrict) ||
           internshipProvince.includes(prefLower) ||
           internshipDistrict.includes(prefLower) ||
           internshipSpecific.includes(prefLower);
  });

  return locationMatch ? 100 : 20; // High score for match, low for no match
};

const calculateExperienceMatch = (studentExperience, requirements) => {
  if (!requirements.experience || !requirements.experience.required) {
    return 100; // No experience required
  }

  const requiredYears = requirements.experience.minimumYears || 0;
  
  if (!studentExperience || studentExperience.length === 0) {
    return requiredYears === 0 ? 100 : 0;
  }

  // Calculate total experience in years
  let totalExperience = 0;
  studentExperience.forEach(exp => {
    const startDate = new Date(exp.startDate);
    const endDate = exp.endDate ? new Date(exp.endDate) : new Date();
    const monthsExperience = (endDate - startDate) / (1000 * 60 * 60 * 24 * 30);
    totalExperience += monthsExperience / 12; // Convert to years
  });

  if (totalExperience >= requiredYears) {
    return 100;
  } else {
    // Partial credit for some experience
    return Math.round((totalExperience / requiredYears) * 100);
  }
};

const calculateLanguageMatch = (studentLanguages, requiredLanguages) => {
  if (!requiredLanguages || requiredLanguages.length === 0) {
    return 100; // No language requirements
  }

  if (!studentLanguages || studentLanguages.length === 0) {
    return 0;
  }

  let totalScore = 0;
  let totalWeight = requiredLanguages.length;

  requiredLanguages.forEach(reqLang => {
    const studentLang = studentLanguages.find(s => 
      s.name.toLowerCase() === reqLang.name.toLowerCase()
    );

    if (studentLang) {
      const proficiencyScores = {
        'Basic': 1,
        'Conversational': 2,
        'Fluent': 3,
        'Native': 4
      };

      const studentLevel = proficiencyScores[studentLang.proficiency] || 1;
      const requiredLevel = proficiencyScores[reqLang.proficiency] || 1;

      if (studentLevel >= requiredLevel) {
        totalScore += 100;
      } else {
        totalScore += (studentLevel / requiredLevel) * 70; // Partial credit
      }
    }
  });

  return totalWeight > 0 ? Math.round(totalScore / totalWeight) : 100;
};

const calculateOverallMatch = (student, internship) => {
  const weights = {
    skills: 0.35,      // 35% - Most important
    education: 0.25,   // 25%
    location: 0.20,    // 20%
    experience: 0.15,  // 15%
    language: 0.05     // 5%
  };

  const skillScore = calculateSkillMatch(student.skills, internship.requirements.skills);
  const educationScore = calculateEducationMatch(student.academic, internship.requirements);
  const locationScore = calculateLocationMatch(student.preferences, internship.location);
  const experienceScore = calculateExperienceMatch(student.workExperience, internship.requirements);
  const languageScore = calculateLanguageMatch(student.languages, internship.requirements.languages);

  const overallScore = Math.round(
    skillScore * weights.skills +
    educationScore * weights.education +
    locationScore * weights.location +
    experienceScore * weights.experience +
    languageScore * weights.language
  );

  return {
    overallScore: Math.min(100, Math.max(0, overallScore)),
    breakdown: {
      skills: skillScore,
      education: educationScore,
      location: locationScore,
      experience: experienceScore,
      language: languageScore
    },
    reasons: generateMatchingReasons(skillScore, educationScore, locationScore, experienceScore, languageScore)
  };
};

const generateMatchingReasons = (skillScore, educationScore, locationScore, experienceScore, languageScore) => {
  const reasons = [];

  if (skillScore >= 80) {
    reasons.push("Strong skill match for this position");
  } else if (skillScore >= 60) {
    reasons.push("Good skill alignment with some gaps");
  } else if (skillScore < 40) {
    reasons.push("Limited skill match - consider skill development");
  }

  if (educationScore >= 80) {
    reasons.push("Education requirements well met");
  } else if (educationScore < 60) {
    reasons.push("Education requirements not fully met");
  }

  if (locationScore >= 80) {
    reasons.push("Excellent location match");
  } else if (locationScore < 40) {
    reasons.push("Location may require relocation");
  }

  if (experienceScore >= 80) {
    reasons.push("Experience requirements satisfied");
  } else if (experienceScore < 60) {
    reasons.push("Limited relevant experience");
  }

  if (languageScore >= 80) {
    reasons.push("Language requirements met");
  }

  return reasons;
};

// Function to rank students for an internship
const rankStudentsForInternship = (students, internship) => {
  const rankedStudents = students.map(student => {
    const matchResult = calculateOverallMatch(student, internship);
    return {
      student,
      matchScore: matchResult.overallScore,
      breakdown: matchResult.breakdown,
      reasons: matchResult.reasons
    };
  });

  // Sort by match score (highest first)
  rankedStudents.sort((a, b) => b.matchScore - a.matchScore);

  return rankedStudents;
};

// Function to recommend internships for a student
const recommendInternshipsForStudent = (student, internships, limit = 10) => {
  const rankedInternships = internships.map(internship => {
    const matchResult = calculateOverallMatch(student, internship);
    return {
      internship,
      matchScore: matchResult.overallScore,
      breakdown: matchResult.breakdown,
      reasons: matchResult.reasons
    };
  });

  // Sort by match score (highest first) and limit results
  rankedInternships.sort((a, b) => b.matchScore - a.matchScore);

  return rankedInternships.slice(0, limit);
};

module.exports = {
  calculateOverallMatch,
  rankStudentsForInternship,
  recommendInternshipsForStudent,
  calculateSkillMatch,
  calculateEducationMatch,
  calculateLocationMatch,
  calculateExperienceMatch,
  calculateLanguageMatch
};

