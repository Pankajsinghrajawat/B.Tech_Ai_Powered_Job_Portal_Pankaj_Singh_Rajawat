const AdminService = require('../service/adminService');
const Job = require('../../../db/models/Job');
const logger = require('../../../config/logger');

class AdminController {
  static async getDashboard(req, res) {
    try {
      const result = await AdminService.getDashboardStats();
      return res.status(200).json(result);
    } catch (error) {
      logger.error(`Get dashboard error: ${error.message}`);
      return res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  static async getAllUsers(req, res) {
    try {
      const { page = 1, limit = 10 } = req.query;

      const result = await AdminService.getAllUsers(
        parseInt(page),
        parseInt(limit)
      );

      return res.status(200).json(result);
    } catch (error) {
      logger.error(`Get all users error: ${error.message}`);
      return res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  static async blockUser(req, res) {
    try {
      const { userId } = req.params;

      const result = await AdminService.blockUser(userId);

      return res.status(200).json(result);
    } catch (error) {
      logger.error(`Block user error: ${error.message}`);
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  static async deleteUser(req, res) {
    try {
      const { userId } = req.params;

      const result = await AdminService.deleteUser(userId);

      return res.status(200).json(result);
    } catch (error) {
      logger.error(`Delete user error: ${error.message}`);
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  static async getAllJobs(req, res) {
    try {
      const { page = 1, limit = 10 } = req.query;

      const result = await AdminService.getAllJobs(
        parseInt(page),
        parseInt(limit)
      );

      return res.status(200).json(result);
    } catch (error) {
      logger.error(`Get all jobs error: ${error.message}`);
      return res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  static async getAllApplications(req, res) {
    try {
      const { page = 1, limit = 10 } = req.query;

      const result = await AdminService.getAllApplications(
        parseInt(page),
        parseInt(limit)
      );

      return res.status(200).json(result);
    } catch (error) {
      logger.error(`Get all applications error: ${error.message}`);
      return res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  static async getUserActivity(req, res) {
    try {
      const { userId } = req.params;

      const result = await AdminService.getUserActivity(userId);

      return res.status(200).json(result);
    } catch (error) {
      logger.error(`Get user activity error: ${error.message}`);
      return res.status(404).json({
        success: false,
        message: error.message
      });
    }
  }

  static async deleteJob(req, res) {
    try {
      const { jobId } = req.params;
      await Job.findByIdAndDelete(jobId);
      res.json({ success: true, message: 'Job deleted successfully' });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
}

module.exports = AdminController;
