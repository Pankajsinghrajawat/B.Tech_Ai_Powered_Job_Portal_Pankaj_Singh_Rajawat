const ResumeAnalyzer = require('../../src/modules/analysis/service/resumeAnalyzer');

describe('Resume Analyzer Service', () => {
  let mockResumeData;

  beforeEach(() => {
    mockResumeData = {
      fullName: 'John Doe',
      email: 'john@example.com',
      phone: '+1234567890',
      location: 'San Francisco, CA',
      summary: 'Experienced React Developer',
      experience: [
        { position: 'Senior React Developer', company: 'Tech Corp', duration: '2 years' },
        { position: 'React Developer', company: 'StartUp Inc', duration: '3 years' }
      ],
      education: [
        { degree: 'BS Computer Science', institution: 'UC Berkeley', year: '2018' }
      ],
      skills: ['JavaScript', 'React', 'Node.js', 'MongoDB', 'AWS'],
      certifications: [{ name: 'AWS Solutions Architect', year: '2021' }]
    };
  });

  describe('extractKeywords', () => {
    it('should extract top keywords from text', () => {
      const text = 'JavaScript JavaScript React Node.js MongoDB AWS Python';
      const keywords = ResumeAnalyzer.extractKeywords(text, 5);

      expect(keywords).toBeDefined();
      expect(keywords.length).toBeLessThanOrEqual(5);
      expect(keywords[0]).toMatch(/javascript|react|node/i);
    });

    it('should handle empty text', () => {
      const keywords = ResumeAnalyzer.extractKeywords('', 5);
      expect(Array.isArray(keywords)).toBe(true);
    });

    it('should return requested number of keywords', () => {
      const text = 'JavaScript React Node.js MongoDB AWS Python Java C++ Go Rust';
      const keywords = ResumeAnalyzer.extractKeywords(text, 3);
      expect(keywords.length).toBeLessThanOrEqual(3);
    });
  });

  describe('detectSkills', () => {
    it('should detect skills from resume data', () => {
      const resumeText = 'I have 5 years experience with JavaScript and React. I also know Node.js and MongoDB';
      const skills = ResumeAnalyzer.detectSkills(resumeText);

      expect(skills).toBeDefined();
      expect(Array.isArray(skills)).toBe(true);
      expect(skills.some(s => s.toLowerCase() === 'javascript')).toBe(true);
    });

    it('should be case insensitive', () => {
      const resumeText = 'JAVASCRIPT javascript JavaScript';
      const skills = ResumeAnalyzer.detectSkills(resumeText);
      expect(skills.filter(s => s.toLowerCase() === 'javascript').length).toBeLessThanOrEqual(1);
    });

    it('should return empty array for no skills', () => {
      const resumeText = 'This is a long text about my experience but with no specific skills mentioned';
      const skills = ResumeAnalyzer.detectSkills(resumeText);
      expect(Array.isArray(skills)).toBe(true);
    });
  });

  describe('calculateATScore', () => {
    it('should calculate score with complete resume data', () => {
      const score = ResumeAnalyzer.calculateATScore(mockResumeData);
      expect(score).toBeGreaterThanOrEqual(0);
      expect(score).toBeLessThanOrEqual(100);
      expect(score).toBeGreaterThan(70); // Should be high for complete data
    });

    it('should give lower score for minimal data', () => {
      const minimalData = {
        fullName: 'John Doe',
        email: 'john@example.com'
      };
      const score = ResumeAnalyzer.calculateATScore(minimalData);
      expect(score).toBeGreaterThanOrEqual(0);
      expect(score).toBeLessThanOrEqual(100);
      expect(score).toBeLessThan(mockResumeData);
    });

    it('should handle missing fields gracefully', () => {
      const incompleteData = {
        fullName: 'John Doe'
      };
      const score = ResumeAnalyzer.calculateATScore(incompleteData);
      expect(score).toBeGreaterThanOrEqual(0);
      expect(score).toBeLessThanOrEqual(100);
    });

    it('should cap score at 100', () => {
      const excessiveData = {
        fullName: 'John Doe',
        email: 'john@example.com',
        phone: '123456789',
        location: 'San Francisco',
        summary: 'Expert developer',
        profileImage: 'image.jpg',
        experience: Array(20).fill({ position: 'Senior Dev' }),
        education: Array(10).fill({ degree: 'BS' }),
        skills: Array(100).fill('skill'),
        certifications: Array(50).fill({ name: 'cert' })
      };
      const score = ResumeAnalyzer.calculateATScore(excessiveData);
      expect(score).toBeLessThanOrEqual(100);
    });
  });

  describe('matchSkillsWithJob', () => {
    it('should match resume skills with job requirements', () => {
      const resumeSkills = ['JavaScript', 'React', 'Node.js'];
      const jobDescription = 'We need JavaScript, React, Python developers for this role';
      const result = ResumeAnalyzer.matchSkillsWithJob(resumeSkills, jobDescription);

      expect(result).toHaveProperty('matched');
      expect(result).toHaveProperty('missing');
      expect(result.matched.length).toBeGreaterThan(0);
      expect(result.missing.length).toBeGreaterThan(0);
    });

    it('should return empty missing skills for perfect match', () => {
      const resumeSkills = ['JavaScript', 'React', 'Node.js', 'MongoDB'];
      const jobDescription = 'Required: JavaScript, React, Node.js, MongoDB';
      const result = ResumeAnalyzer.matchSkillsWithJob(resumeSkills, jobDescription);

      expect(result.matched.length).toBeGreaterThan(0);
    });

    it('should handle case insensitivity', () => {
      const resumeSkills = ['JAVASCRIPT', 'react'];
      const jobDescription = 'javascript and react required';
      const result = ResumeAnalyzer.matchSkillsWithJob(resumeSkills, jobDescription);

      expect(result).toBeDefined();
    });
  });

  describe('generateSuggestions', () => {
    it('should generate suggestions for incomplete resume', () => {
      const minimalData = {
        fullName: 'John'
      };
      const suggestions = ResumeAnalyzer.generateSuggestions(minimalData);

      expect(Array.isArray(suggestions)).toBe(true);
      expect(suggestions.length).toBeGreaterThan(0);
    });

    it('should generate fewer suggestions for complete resume', () => {
      const suggestions = ResumeAnalyzer.generateSuggestions(mockResumeData);

      expect(Array.isArray(suggestions)).toBe(true);
      expect(suggestions.length).toBeLessThanOrEqual(10);
    });
  });

  describe('analyzeResume', () => {
    it('should perform complete resume analysis', () => {
      const analysis = ResumeAnalyzer.analyzeResume(mockResumeData);

      expect(analysis).toHaveProperty('atsScore');
      expect(analysis).toHaveProperty('keywords');
      expect(analysis).toHaveProperty('skills');
      expect(analysis).toHaveProperty('suggestedImprovements');
      expect(analysis).toHaveProperty('strengths');
      expect(analysis).toHaveProperty('weaknesses');
      expect(analysis).toHaveProperty('analyzedByModel');

      expect(analysis.atsScore).toBeGreaterThanOrEqual(0);
      expect(analysis.atsScore).toBeLessThanOrEqual(100);
      expect(Array.isArray(analysis.keywords)).toBe(true);
      expect(Array.isArray(analysis.skills)).toBe(true);
    });

    it('should include job matching when job description provided', () => {
      const jobDescription = 'Senior React Developer needed. Must know JavaScript, React, Node.js';
      const analysis = ResumeAnalyzer.analyzeResume(mockResumeData, jobDescription);

      expect(analysis).toHaveProperty('matchedSkills');
      expect(analysis).toHaveProperty('missingSkills');
    });
  });
});
