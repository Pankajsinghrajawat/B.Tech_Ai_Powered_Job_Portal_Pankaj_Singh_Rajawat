const ResumeService = require('../service/resumeService');
const logger = require('../../../config/logger');

class ResumeController {
  static async uploadResume(req, res) {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'No file provided'
        });
      }

      const result = await ResumeService.uploadResume(req.user.userId, req.file);
      return res.status(201).json(result);
    } catch (error) {
      logger.error(`Upload resume error: ${error.message}`);
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  static async getResume(req, res) {
    try {
      const { id } = req.params;
      const resume = await ResumeService.getResumeById(id);

      // Check authorization
      if (resume.userId.toString() !== req.user.userId && req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'You do not have permission to access this resume'
        });
      }

      return res.status(200).json({
        success: true,
        resume
      });
    } catch (error) {
      logger.error(`Get resume error: ${error.message}`);
      return res.status(404).json({
        success: false,
        message: error.message
      });
    }
  }

  static async getUserResumes(req, res) {
    try {
      const { page = 1, limit = 10 } = req.query;
      const result = await ResumeService.getUserResumes(
        req.user.userId,
        parseInt(page),
        parseInt(limit)
      );
      return res.status(200).json(result);
    } catch (error) {
      logger.error(`Get user resumes error: ${error.message}`);
      return res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  static async deleteResume(req, res) {
    try {
      const { id } = req.params;
      const result = await ResumeService.deleteResume(id, req.user.userId);
      return res.status(200).json(result);
    } catch (error) {
      logger.error(`Delete resume error: ${error.message}`);
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  static async getResumeText(req, res) {
    try {
      const { id } = req.params;
      const result = await ResumeService.getResumeText(id);

      // Check authorization
      if (result.resumeId.toString() !== req.user.userId && req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'You do not have permission to access this resume'
        });
      }

      return res.status(200).json(result);
    } catch (error) {
      logger.error(`Get resume text error: ${error.message}`);
      return res.status(404).json({
        success: false,
        message: error.message
      });
    }
  }
}

module.exports = ResumeController;
