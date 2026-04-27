const UserService = require('../service/userService');
const logger = require('../../../config/logger');

class UserController {
  static async getCurrentUserProfile(req, res) {
    try {
      const userId = req.user.userId || req.user.id;
      const user = await UserService.getUserById(userId);
      return res.status(200).json({
        success: true,
        user: user.toJSON()
      });
    } catch (error) {
      logger.error(`Get current user profile error: ${error.message}`);
      return res.status(404).json({
        success: false,
        message: error.message
      });
    }
  }

  static async updateCurrentUserProfile(req, res) {
    try {
      const userId = req.user.userId || req.user.id;
      const user = await UserService.updateUser(userId, req.body);
      return res.status(200).json({
        success: true,
        user: user.toJSON()
      });
    } catch (error) {
      logger.error(`Update current user profile error: ${error.message}`);
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  static async getUser(req, res) {
    try {
      const { id } = req.params;
      const user = await UserService.getUserById(id);
      return res.status(200).json({
        success: true,
        user: user.toJSON()
      });
    } catch (error) {
      logger.error(`Get user error: ${error.message}`);
      return res.status(404).json({
        success: false,
        message: error.message
      });
    }
  }

  static async getAllUsers(req, res) {
    try {
      const { page = 1, limit = 10, role } = req.query;
      const result = await UserService.getAllUsers(
        parseInt(page),
        parseInt(limit),
        role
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

  static async updateUser(req, res) {
    try {
      const { id } = req.params;
      const user = await UserService.updateUser(id, req.body);
      return res.status(200).json({
        success: true,
        user: user.toJSON()
      });
    } catch (error) {
      logger.error(`Update user error: ${error.message}`);
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  static async deleteUser(req, res) {
    try {
      const { id } = req.params;
      const result = await UserService.deleteUser(id);
      return res.status(200).json(result);
    } catch (error) {
      logger.error(`Delete user error: ${error.message}`);
      return res.status(404).json({
        success: false,
        message: error.message
      });
    }
  }

  static async blockUser(req, res) {
    try {
      const { id } = req.params;
      const result = await UserService.blockUser(id);
      return res.status(200).json(result);
    } catch (error) {
      logger.error(`Block user error: ${error.message}`);
      return res.status(404).json({
        success: false,
        message: error.message
      });
    }
  }

  static async unblockUser(req, res) {
    try {
      const { id } = req.params;
      const result = await UserService.unblockUser(id);
      return res.status(200).json(result);
    } catch (error) {
      logger.error(`Unblock user error: ${error.message}`);
      return res.status(404).json({
        success: false,
        message: error.message
      });
    }
  }
}

module.exports = UserController;
