const { Resume } = require('../../../db/models');
const ResumeParser = require('../parser/resumeParser');
const fs = require('fs');
const path = require('path');
const logger = require('../../../config/logger');

class ResumeService {
  static async uploadResume(userId, file) {
    try {
      if (!file) {
        throw new Error('No file provided');
      }

      const fileExt = path.extname(file.originalname).toLowerCase().substr(1);
      const allowedTypes = ['pdf', 'docx', 'doc'];

      if (!allowedTypes.includes(fileExt)) {
        throw new Error('Only PDF and DOCX files are allowed');
      }

      // Parse resume file
      const { extractedText, parsedData } = await ResumeParser.parseResumeFile(
        file.path,
        fileExt
      );

      // Save to database
      const resume = new Resume({
        userId,
        fileName: file.originalname,
        fileType: fileExt,
        filePath: file.path,
        fileSize: file.size,
        extractedText,
        parsedData
      });

      await resume.save();

      logger.info(`Resume uploaded for user ${userId}: ${file.originalname}`);

      return {
        success: true,
        ...resume.toJSON(),
        message: 'Resume uploaded successfully'
      };
    } catch (error) {
      logger.error(`Resume upload error: ${error.message}`);
      throw error;
    }
  }

  static async getResumeById(resumeId) {
    try {
      const resume = await Resume.findById(resumeId).populate('userId', 'firstName lastName email');
      if (!resume) {
        throw new Error('Resume not found');
      }
      return resume;
    } catch (error) {
      logger.error(`Get resume error: ${error.message}`);
      throw error;
    }
  }

  static async getUserResumes(userId, page = 1, limit = 10) {
    try {
      const skip = (page - 1) * limit;

      const resumes = await Resume.find({ userId, isActive: true })
        .skip(skip)
        .limit(limit)
        .sort({ uploadedAt: -1 });

      const total = await Resume.countDocuments({ userId, isActive: true });

      return {
        success: true,
        resumes,
        pagination: {
          total,
          page,
          limit,
          pages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      logger.error(`Get user resumes error: ${error.message}`);
      throw error;
    }
  }

  static async deleteResume(resumeId, userId) {
    try {
      const resume = await Resume.findById(resumeId);

      if (!resume) {
        throw new Error('Resume not found');
      }

      if (resume.userId.toString() !== userId) {
        throw new Error('You do not have permission to delete this resume');
      }

      // Delete file from storage
      if (fs.existsSync(resume.filePath)) {
        fs.unlinkSync(resume.filePath);
      }

      // Mark as inactive in database
      resume.isActive = false;
      await resume.save();

      logger.info(`Resume deleted: ${resumeId}`);

      return {
        success: true,
        message: 'Resume deleted successfully'
      };
    } catch (error) {
      logger.error(`Delete resume error: ${error.message}`);
      throw error;
    }
  }

  static async updateResumeAnalysis(resumeId, analysisData) {
    try {
      const resume = await Resume.findByIdAndUpdate(
        resumeId,
        {
          'analysis.atsScore': analysisData.atsScore,
          'analysis.keywords': analysisData.keywords,
          'analysis.suggestedImprovements': analysisData.suggestedImprovements,
          'analysis.strengths': analysisData.strengths,
          'analysis.weaknesses': analysisData.weaknesses,
          'analysis.lastAnalyzedAt': new Date(),
          'analysis.analyzedByModel': analysisData.analyzedByModel,
          updatedAt: new Date()
        },
        { new: true }
      );

      if (!resume) {
        throw new Error('Resume not found');
      }

      logger.info(`Resume analysis updated: ${resumeId}`);

      return resume;
    } catch (error) {
      logger.error(`Update resume analysis error: ${error.message}`);
      throw error;
    }
  }

  static async getResumeText(resumeId) {
    try {
      const resume = await Resume.findById(resumeId);
      if (!resume) {
        throw new Error('Resume not found');
      }

      return {
        success: true,
        resumeId: resume._id,
        extractedText: resume.extractedText,
        parsedData: resume.parsedData
      };
    } catch (error) {
      logger.error(`Get resume text error: ${error.message}`);
      throw error;
    }
  }
}

module.exports = ResumeService;
