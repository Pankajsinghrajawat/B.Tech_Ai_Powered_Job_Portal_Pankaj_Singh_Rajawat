const ApplicationService = require('../service/applicationService');
const Application = require('../../../db/models/Application');
const logger = require('../../../config/logger');

class ApplicationController {
  static async applyForJob(req, res) {
    try {
      const { jobId, resumeId } = req.body;

      if (!jobId || !resumeId) {
        return res.status(400).json({
          success: false,
          message: 'Job ID and Resume ID are required'
        });
      }

      const result = await ApplicationService.applyForJob(
        jobId,
        req.user.userId,
        resumeId
      );

      return res.status(201).json(result);
    } catch (error) {
      logger.error(`Apply for job error: ${error.message}`);
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  static async getApplications(req, res) {
    try {
      const { page = 1, limit = 10 } = req.query;

      const filters = {};

      if (req.user.role === 'job_seeker') {
        filters.jobSeekerId = req.user.userId;
      } else if (req.user.role === 'recruiter') {
        filters.recruiterId = req.user.userId;
      }

      const result = await ApplicationService.getApplications(
        filters,
        parseInt(page),
        parseInt(limit)
      );

      return res.status(200).json(result);
    } catch (error) {
      logger.error(`Get applications error: ${error.message}`);
      return res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  static async getApplication(req, res) {
    try {
      const { id } = req.params;
      const application = await ApplicationService.getApplicationById(id);

      // Check authorization
      if (
        application.jobSeekerId._id.toString() !== req.user.userId &&
        application.recruiterId._id.toString() !== req.user.userId &&
        req.user.role !== 'admin'
      ) {
        return res.status(403).json({
          success: false,
          message: 'You do not have permission to view this application'
        });
      }

      return res.status(200).json({
        success: true,
        application
      });
    } catch (error) {
      logger.error(`Get application error: ${error.message}`);
      return res.status(404).json({
        success: false,
        message: error.message
      });
    }
  }

  static async updateApplicationStatus(req, res) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!status) {
        return res.status(400).json({
          success: false,
          message: 'Status is required'
        });
      }

      const result = await ApplicationService.updateApplicationStatus(
        id,
        status,
        req.user.userId
      );

      return res.status(200).json(result);
    } catch (error) {
      logger.error(`Update application status error: ${error.message}`);
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  static async withdrawApplication(req, res) {
    try {
      const { id } = req.params;

      const result = await ApplicationService.withdrawApplication(
        id,
        req.user.userId
      );

      return res.status(200).json(result);
    } catch (error) {
      logger.error(`Withdraw application error: ${error.message}`);
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  static async getJobApplications(req, res) {
    try {
      const { jobId } = req.params;
      const { page = 1, limit = 10 } = req.query;

      const result = await ApplicationService.getJobApplications(
        jobId,
        parseInt(page),
        parseInt(limit)
      );

      return res.status(200).json(result);
    } catch (error) {
      logger.error(`Get job applications error: ${error.message}`);
      return res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  static async getApplicationStats(req, res) {
    try {
      const query = req.user.role === 'recruiter' 
        ? { recruiterId: req.user.userId } 
        : { jobSeekerId: req.user.userId };
      const apps = await Application.find(query);
      const stats = apps.reduce((acc, app) => {
        acc.total++;
        acc[app.status] = (acc[app.status] || 0) + 1;
        return acc;
      }, { total: 0, applied: 0, shortlisted: 0, rejected: 0, interviewed: 0, offered: 0, hired: 0 });
      res.json({ success: true, stats });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
}

module.exports = ApplicationController;
