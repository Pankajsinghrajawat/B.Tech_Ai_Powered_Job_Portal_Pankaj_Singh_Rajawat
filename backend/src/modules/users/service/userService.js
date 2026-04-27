const { User } = require('../../../db/models');
const logger = require('../../../config/logger');

class UserService {
  static async getUserById(userId) {
    try {
      const user = await User.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }
      return user;
    } catch (error) {
      logger.error(`Get user error: ${error.message}`);
      throw error;
    }
  }

  static async getAllUsers(page = 1, limit = 10, role = null) {
    try {
      const query = role ? { role } : {};
      const skip = (page - 1) * limit;

      const users = await User.find(query)
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 });

      const total = await User.countDocuments(query);

      return {
        success: true,
        users,
        pagination: {
          total,
          page,
          limit,
          pages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      logger.error(`Get all users error: ${error.message}`);
      throw error;
    }
  }

  static async updateUser(userId, updateData) {
    try {
      // Prevent updating sensitive fields
      const allowedFields = ['firstName', 'lastName', 'phone', 'profileImage', 'bio', 'location', 'skills'];
      const filteredData = {};

      allowedFields.forEach(field => {
        if (updateData[field] !== undefined) {
          filteredData[field] = updateData[field];
        }
      });

      const user = await User.findByIdAndUpdate(
        userId,
        { ...filteredData, updatedAt: new Date() },
        { new: true, runValidators: true }
      );

      if (!user) {
        throw new Error('User not found');
      }

      logger.info(`User updated: ${user.email}`);
      return user;
    } catch (error) {
      logger.error(`Update user error: ${error.message}`);
      throw error;
    }
  }

  static async deleteUser(userId) {
    try {
      const user = await User.findByIdAndDelete(userId);
      if (!user) {
        throw new Error('User not found');
      }

      logger.info(`User deleted: ${user.email}`);
      return { success: true, message: 'User deleted successfully' };
    } catch (error) {
      logger.error(`Delete user error: ${error.message}`);
      throw error;
    }
  }

  static async blockUser(userId) {
    try {
      const user = await User.findByIdAndUpdate(
        userId,
        { isBlocked: true, updatedAt: new Date() },
        { new: true }
      );

      if (!user) {
        throw new Error('User not found');
      }

      logger.info(`User blocked: ${user.email}`);
      return { success: true, message: 'User blocked successfully' };
    } catch (error) {
      logger.error(`Block user error: ${error.message}`);
      throw error;
    }
  }

  static async unblockUser(userId) {
    try {
      const user = await User.findByIdAndUpdate(
        userId,
        { isBlocked: false, updatedAt: new Date() },
        { new: true }
      );

      if (!user) {
        throw new Error('User not found');
      }

      logger.info(`User unblocked: ${user.email}`);
      return { success: true, message: 'User unblocked successfully' };
    } catch (error) {
      logger.error(`Unblock user error: ${error.message}`);
      throw error;
    }
  }
}

module.exports = UserService;
