const nlp = require('compromise');
const natural = require('natural');

async function analyzeResumeService({ resumeText, jobDescription }) {
  try {
    // Extract skills from resume
    const resumeSkills = extractSkills(resumeText);

    // Extract skills from job description
    const jobSkills = extractSkills(jobDescription);

    // Calculate match score
    const score = calculateMatchScore(resumeSkills, jobSkills);

    // Find matched and missing skills
    const matchedSkills = resumeSkills.filter(skill => jobSkills.includes(skill));
    const missingSkills = jobSkills.filter(skill => !resumeSkills.includes(skill));

    // Generate suggestions
    const suggestions = generateSuggestions(resumeText, jobDescription, matchedSkills, missingSkills);

    return {
      score,
      matchedSkills,
      missingSkills,
      suggestions,
      inputs: {
        resumeTextLength: resumeText?.length || 0,
        jobDescriptionLength: jobDescription?.length || 0,
        resumeSkillsCount: resumeSkills.length,
        jobSkillsCount: jobSkills.length
      }
    };
  } catch (error) {
    console.error('Error in analyzeResumeService:', error);
    // Fallback to mock data
    return {
      score: 50,
      matchedSkills: ['Basic skills detected'],
      missingSkills: ['Advanced skills needed'],
      suggestions: ['Please provide valid resume and job description'],
      inputs: {
        resumeTextLength: resumeText?.length || 0,
        jobDescriptionLength: jobDescription?.length || 0
      }
    };
  }
}

function extractSkills(text) {
  if (!text) return [];

  // Use compromise to extract nouns and verbs that might be skills
  const doc = nlp(text.toLowerCase());

  // Common tech skills to look for
  const commonSkills = [
    'javascript', 'python', 'java', 'c++', 'c#', 'php', 'ruby', 'go', 'rust',
    'react', 'angular', 'vue', 'node.js', 'express', 'django', 'flask',
    'html', 'css', 'sass', 'bootstrap', 'tailwind',
    'sql', 'mysql', 'postgresql', 'mongodb', 'redis',
    'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'git',
    'machine learning', 'ai', 'nlp', 'data science', 'analytics'
  ];

  const foundSkills = [];
  commonSkills.forEach(skill => {
    if (text.toLowerCase().includes(skill)) {
      foundSkills.push(skill);
    }
  });

  // Also extract proper nouns that might be technologies
  const nouns = doc.nouns().out('array');
  nouns.forEach(noun => {
    if (noun.length > 2 && !foundSkills.includes(noun)) {
      foundSkills.push(noun);
    }
  });

  return [...new Set(foundSkills)]; // Remove duplicates
}

function calculateMatchScore(resumeSkills, jobSkills) {
  if (jobSkills.length === 0) return 0;

  const matches = resumeSkills.filter(skill => jobSkills.includes(skill)).length;
  const score = (matches / jobSkills.length) * 100;

  return Math.min(100, Math.max(0, Math.round(score)));
}

function generateSuggestions(resumeText, jobDescription, matchedSkills, missingSkills) {
  const suggestions = [];

  if (missingSkills.length > 0) {
    suggestions.push(`Consider adding skills like: ${missingSkills.slice(0, 3).join(', ')}`);
  }

  if (matchedSkills.length === 0) {
    suggestions.push('No matching skills found. Review and update your resume with relevant technologies.');
  }

  if (resumeText.length < 500) {
    suggestions.push('Your resume seems short. Add more details about your experience and projects.');
  }

  if (jobDescription.length < 200) {
    suggestions.push('Job description is brief. Ensure you have all requirements listed.');
  }

  if (suggestions.length === 0) {
    suggestions.push('Your resume looks good! Consider tailoring it further to this specific job.');
  }

  return suggestions;
}

module.exports = { analyzeResumeService };
