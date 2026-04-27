const AuthService = require('../service/authService');
const { verifyRefreshToken } = require('../utils/jwtUtils');
const logger = require('../../../config/logger');

class AuthController {
  static async register(req, res) {
    try {
      const { firstName, lastName, email, password, role } = req.body;

      // Validation
      if (!firstName || !lastName || !email || !password) {
        return res.status(400).json({
          success: false,
          message: 'All required fields must be provided'
        });
      }

      const result = await AuthService.register({
        firstName,
        lastName,
        email,
        password,
        role
      });

      return res.status(201).json(result);
    } catch (error) {
      logger.error(`Register controller error: ${error.message}`);
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  static async login(req, res) {
    try {
      const { email, password } = req.body;

      // Validation
      if (!email || !password) {
        return res.status(400).json({
          success: false,
          message: 'Email and password are required'
        });
      }

      const result = await AuthService.login(email, password);

      return res.status(200).json(result);
    } catch (error) {
      logger.error(`Login controller error: ${error.message}`);
      return res.status(401).json({
        success: false,
        message: error.message
      });
    }
  }

  static async refreshToken(req, res) {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        return res.status(400).json({
          success: false,
          message: 'Refresh token is required'
        });
      }

      const decoded = verifyRefreshToken(refreshToken);
      if (!decoded) {
        return res.status(401).json({
          success: false,
          message: 'Invalid or expired refresh token'
        });
      }

      const result = await AuthService.refreshAccessToken(refreshToken, decoded.userId);

      return res.status(200).json(result);
    } catch (error) {
      logger.error(`Refresh token controller error: ${error.message}`);
      return res.status(401).json({
        success: false,
        message: error.message
      });
    }
  }

  static async logout(req, res) {
    try {
      const userId = req.user.userId;
      const { refreshToken } = req.body;
      const result = await AuthService.logout(userId, refreshToken);
      return res.status(200).json(result);
    } catch (error) {
      logger.error(`Logout controller error: ${error.message}`);
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  static async getCurrentUser(req, res) {
    try {
      const user = await AuthService.getUserById(req.user.userId);
      return res.status(200).json({
        success: true,
        user: user.toJSON()
      });
    } catch (error) {
      logger.error(`Get current user error: ${error.message}`);
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }
}

module.exports = AuthController;
