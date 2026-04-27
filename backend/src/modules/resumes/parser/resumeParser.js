const fs = require('fs');
const path = require('path');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const logger = require('../../../config/logger');

class ResumeParser {
  static async extractTextFromPDF(filePath) {
    try {
      logger.info(`Parsing PDF file: ${filePath}`);
      const dataBuffer = fs.readFileSync(filePath);
      const data = await pdfParse(dataBuffer);
      return {
        text: data.text || '',
        pages: data.numpages || 1
      };
    } catch (error) {
      logger.error(`PDF parsing error: ${error.message}`);
      throw new Error(`Failed to parse PDF: ${error.message}`);
    }
  }

  static async extractTextFromDOCX(filePath) {
    try {
      logger.info(`Parsing DOCX/DOC file: ${filePath}`);
      const extension = path.extname(filePath).toLowerCase();
      if (extension === '.doc') {
        return {
          text: 'DOC file uploaded. Convert to DOCX or PDF for full extraction and analysis.'
        };
      }

      const result = await mammoth.extractRawText({ path: filePath });
      return {
        text: result.value || ''
      };
    } catch (error) {
      logger.error(`DOCX parsing error: ${error.message}`);
      throw new Error(`Failed to parse Word document: ${error.message}`);
    }
  }

  static async parseResumeFile(filePath, fileType) {
    try {
      let extractedText;

      if (fileType === 'pdf') {
        const result = await this.extractTextFromPDF(filePath);
        extractedText = result.text;
      } else if (fileType === 'docx' || fileType === 'doc') {
        const result = await this.extractTextFromDOCX(filePath);
        extractedText = result.text;
      } else {
        throw new Error('Unsupported file type');
      }

      // Parse extracted text to extract structured data
      const parsedData = this.parseResumeText(extractedText);

      return {
        extractedText,
        parsedData
      };
    } catch (error) {
      logger.error(`Resume parsing error: ${error.message}`);
      throw error;
    }
  }

  static parseResumeText(text) {
    // This function would contain NLP logic to extract structured data from resume text
    // For now, it's a placeholder
    const lines = text.split('\n').filter(line => line.trim());

    const parsedData = {
      fullName: this.extractName(lines),
      email: this.extractEmail(text),
      phone: this.extractPhone(text),
      location: this.extractLocation(lines),
      summary: this.extractSummary(lines),
      experience: this.extractExperience(lines),
      education: this.extractEducation(lines),
      skills: this.extractSkills(lines),
      certifications: this.extractCertifications(lines),
      projects: this.extractProjects(lines)
    };

    return parsedData;
  }

  static extractName(lines) {
    // Extract name from first meaningful line
    return lines.length > 0 ? lines[0].trim() : '';
  }

  static extractEmail(text) {
    const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
    const match = text.match(emailRegex);
    return match ? match[0] : '';
  }

  static extractPhone(text) {
    const phoneRegex = /\+?[\d\s\-()]{10,}/;
    const match = text.match(phoneRegex);
    return match ? match[0] : '';
  }

  static extractLocation(lines) {
    // Look for city, state patterns
    return '';
  }

  static extractSummary(lines) {
    // Look for summary/objective section
    const summaryIndex = lines.findIndex(line =>
      line.toLowerCase().includes('summary') ||
      line.toLowerCase().includes('objective')
    );
    return summaryIndex !== -1 ? lines[summaryIndex + 1] || '' : '';
  }

  static extractExperience(lines) {
    // Extract work experience entries
    const experience = [];
    // This would involve pattern matching for dates, positions, companies
    return experience;
  }

  static extractEducation(lines) {
    // Extract education entries
    const education = [];
    // This would involve pattern matching for degrees, institutions
    return education;
  }

  static extractSkills(lines) {
    // Extract skills
    const skillsIndex = lines.findIndex(line =>
      line.toLowerCase().includes('skills') ||
      line.toLowerCase().includes('technical skills')
    );
    if (skillsIndex === -1) return [];

    const skillsLines = [];
    for (let i = skillsIndex + 1; i < lines.length && !this.isSectionHeader(lines[i]); i++) {
      skillsLines.push(lines[i]);
    }

    return skillsLines.flatMap(line => 
      line.split(/[,;]/).map(skill => skill.trim()).filter(s => s.length > 0)
    );
  }

  static extractCertifications(lines) {
    // Extract certifications
    const certIndex = lines.findIndex(line =>
      line.toLowerCase().includes('certification') ||
      line.toLowerCase().includes('licence')
    );
    return certIndex !== -1 ? [] : [];
  }

  static extractProjects(lines) {
    // Extract projects
    return [];
  }

  static isSectionHeader(line) {
    const headers = ['experience', 'education', 'skills', 'projects', 'certification', 'summary'];
    return headers.some(header => line.toLowerCase().includes(header));
  }
}

module.exports = ResumeParser;
