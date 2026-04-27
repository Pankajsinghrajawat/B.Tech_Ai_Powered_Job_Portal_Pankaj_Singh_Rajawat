const logger = require('../../../config/logger');

class ResumeAnalyzer {
  // TF-IDF based keyword extraction
  static extractKeywords(text, limit = 20) {
    const words = text.toLowerCase()
      .split(/\s+/)
      .map(word => word.replace(/[^\w]/g, ''))
      .filter(word => word.length > 3);

    // Calculate frequency
    const frequency = {};
    words.forEach(word => {
      frequency[word] = (frequency[word] || 0) + 1;
    });

    // Sort by frequency and return top keywords
    return Object.entries(frequency)
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([word]) => word);
  }

  // Detect skills from resume text
  static detectSkills(text) {
    const commonSkills = [
      'javascript', 'python', 'java', 'csharp', 'cpp', 'typescript', 'react', 'angular', 'vue',
      'node.js', 'express', 'django', 'flask', 'mongodb', 'sql', 'postgresql', 'mysql',
      'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'git', 'ci/cd', 'devops',
      'html', 'css', 'sass', 'webpack', 'gradle', 'maven', 'jenkins',
      'rest api', 'graphql', 'microservices', 'agile', 'scrum', 'jira',
      'machine learning', 'deep learning', 'tensorflow', 'pytorch', 'nlp',
      'leadership', 'communication', 'problem solving', 'time management'
    ];

    const lowerText = text.toLowerCase();
    const detectedSkills = commonSkills.filter(skill =>
      lowerText.includes(skill)
    );

    return [...new Set(detectedSkills)]; // Remove duplicates
  }

  // Calculate ATS score based on resume quality
  static calculateATScore(resumeData, jobDescription = '') {
    let score = 0;

    // Check for basic information (30 points)
    if (resumeData.fullName) score += 5;
    if (resumeData.email) score += 5;
    if (resumeData.phone) score += 5;
    if (resumeData.location) score += 5;
    if (resumeData.summary) score += 5;
    if (resumeData.profileImage) score += 5;

    // Check for experience (30 points)
    if (resumeData.experience && resumeData.experience.length > 0) {
      score += Math.min(resumeData.experience.length * 10, 30);
    }

    // Check for education (20 points)
    if (resumeData.education && resumeData.education.length > 0) {
      score += 20;
    }

    // Check for skills (15 points)
    if (resumeData.skills && resumeData.skills.length > 0) {
      score += Math.min(resumeData.skills.length, 15);
    }

    // Check for certifications (5 points)
    if (resumeData.certifications && resumeData.certifications.length > 0) {
      score += 5;
    }

    // Job description match (bonus points)
    if (jobDescription) {
      const matchedSkills = this.matchSkillsWithJob(resumeData.skills, jobDescription);
      score += matchedSkills.matched.length;
    }

    return Math.min(Math.round(score), 100);
  }

  // Match resume skills with job requirements
  static matchSkillsWithJob(resumeSkills, jobDescription) {
    const jobSkills = this.detectSkills(jobDescription);
    const matched = [];
    const missing = [];

    if (!resumeSkills) {
      return { matched, missing: jobSkills };
    }

    jobSkills.forEach(skill => {
      const found = resumeSkills.some(rSkill =>
        rSkill.toLowerCase().includes(skill.toLowerCase()) ||
        skill.toLowerCase().includes(rSkill.toLowerCase())
      );

      if (found) {
        matched.push(skill);
      } else {
        missing.push(skill);
      }
    });

    return { matched, missing };
  }

  // Generate improvement suggestions
  static generateSuggestions(resumeData) {
    const suggestions = [];

    // Basic info suggestions
    if (!resumeData.fullName) suggestions.push('Add your full name');
    if (!resumeData.email) suggestions.push('Add your email address');
    if (!resumeData.phone) suggestions.push('Add your phone number');
    if (!resumeData.location) suggestions.push('Add your location');
    if (!resumeData.summary) suggestions.push('Add a professional summary');

    // Experience suggestions
    if (!resumeData.experience || resumeData.experience.length === 0) {
      suggestions.push('Add your work experience');
    } else if (resumeData.experience.length < 2) {
      suggestions.push('Consider adding more work experience');
    }

    // Education suggestions
    if (!resumeData.education || resumeData.education.length === 0) {
      suggestions.push('Add your educational background');
    }

    // Skills suggestions
    if (!resumeData.skills || resumeData.skills.length === 0) {
      suggestions.push('Add your technical and soft skills');
    } else if (resumeData.skills.length < 5) {
      suggestions.push('Consider adding more skills to highlight your expertise');
    }

    // Certifications suggestions
    if (!resumeData.certifications || resumeData.certifications.length === 0) {
      suggestions.push('Add any relevant certifications or licenses');
    }

    return suggestions;
  }

  // Analyze resume comprehensively
  static analyzeResume(resumeData, jobDescription = '') {
    try {
      const keywords = this.extractKeywords(
        `${resumeData.summary} ${resumeData.experience ? resumeData.experience.map(e => e.description).join(' ') : ''}`
      );

      const skills = this.detectSkills(
        `${resumeData.summary} ${resumeData.skills ? resumeData.skills.join(' ') : ''}`
      );

      const skillMatch = this.matchSkillsWithJob(skills, jobDescription);

      const atsScore = this.calculateATScore(resumeData, jobDescription);
      const suggestions = this.generateSuggestions(resumeData);

      // Calculate strengths and weaknesses
      const strengths = [];
      const weaknesses = [];

      if (resumeData.experience && resumeData.experience.length > 2) {
        strengths.push('Strong work experience');
      } else {
        weaknesses.push('Limited work experience');
      }

      if (skills.length > 10) {
        strengths.push('Diverse skill set');
      } else {
        weaknesses.push('Need more technical skills');
      }

      if (resumeData.certifications && resumeData.certifications.length > 0) {
        strengths.push('Has relevant certifications');
      }

      if (skillMatch.matched.length > 0) {
        strengths.push(`Matches ${skillMatch.matched.length} key job requirements`);
      }

      if (skillMatch.missing.length > 0) {
        weaknesses.push(`Missing ${skillMatch.missing.length} key skills`);
      }

      return {
        atsScore,
        keywords,
        skills: skillMatch.matched.length > 0 ? skillMatch.matched : skills,
        suggestedImprovements: suggestions,
        strengths,
        weaknesses,
        matchedSkills: skillMatch.matched,
        missingSkills: skillMatch.missing,
        analyzedByModel: 'NLP-v1'
      };
    } catch (error) {
      logger.error(`Resume analysis error: ${error.message}`);
      throw error;
    }
  }
}

module.exports = ResumeAnalyzer;
