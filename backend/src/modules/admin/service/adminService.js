const { User, Job, Application, Resume } = require('../../../db/models');
const logger = require('../../../config/logger');

class AdminService {
  static async getDashboardStats() {
    try {
      const totalUsers = await User.countDocuments();
      const totalJobs = await Job.countDocuments();
      const totalApplications = await Application.countDocuments();
      const totalResumes = await Resume.countDocuments();

      const usersByRole = await User.aggregate([
        { $group: { _id: '$role', count: { $sum: 1 } } }
      ]);

      const jobsByStatus = await Job.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]);

      const applicationsByStatus = await Application.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]);

      const activeJobs = await Job.countDocuments({ status: 'open' });
      const totalApplicationsThisMonth = await Application.countDocuments({
        appliedAt: { $gte: new Date(new Date().getMonth() === 0 ? new Date().getFullYear() - 1 : new Date().getFullYear(), new Date().getMonth() === 0 ? 11 : new Date().getMonth() - 1, 1) }
      });

      return {
        success: true,
        stats: {
          totalUsers,
          totalJobs,
          totalApplications,
          totalResumes,
          activeJobs,
          totalApplicationsThisMonth,
          usersByRole,
          jobsByStatus,
          applicationsByStatus
        }
      };
    } catch (error) {
      logger.error(`Get dashboard stats error: ${error.message}`);
      throw error;
    }
  }

  static async getAllUsers(page = 1, limit = 10) {
    try {
      const skip = (page - 1) * limit;

      const users = await User.find()
        .select('-password')
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 });

      const total = await User.countDocuments();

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

      logger.info(`User blocked by admin: ${user.email}`);

      return {
        success: true,
        message: 'User blocked successfully'
      };
    } catch (error) {
      logger.error(`Block user error: ${error.message}`);
      throw error;
    }
  }

  static async deleteUser(userId) {
    try {
      const user = await User.findById(userId);

      if (!user) {
        throw new Error('User not found');
      }

      // Delete user's data
      await Resume.deleteMany({ userId });
      await Application.deleteMany({ jobSeekerId: userId });
      await Job.deleteMany({ recruiterId: userId });

      await User.findByIdAndDelete(userId);

      logger.info(`User deleted by admin: ${user.email}`);

      return {
        success: true,
        message: 'User and all associated data deleted successfully'
      };
    } catch (error) {
      logger.error(`Delete user error: ${error.message}`);
      throw error;
    }
  }

  static async getAllJobs(page = 1, limit = 10) {
    try {
      const skip = (page - 1) * limit;

      const jobs = await Job.find()
        .populate('recruiterId', 'firstName lastName company')
        .skip(skip)
        .limit(limit)
        .sort({ postedAt: -1 });

      const total = await Job.countDocuments();

      return {
        success: true,
        jobs,
        pagination: {
          total,
          page,
          limit,
          pages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      logger.error(`Get all jobs error: ${error.message}`);
      throw error;
    }
  }

  static async getAllApplications(page = 1, limit = 10) {
    try {
      const skip = (page - 1) * limit;

      const applications = await Application.find()
        .populate('jobId', 'title')
        .populate('jobSeekerId', 'firstName lastName')
        .populate('recruiterId', 'firstName lastName')
        .skip(skip)
        .limit(limit)
        .sort({ appliedAt: -1 });

      const total = await Application.countDocuments();

      return {
        success: true,
        applications,
        pagination: {
          total,
          page,
          limit,
          pages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      logger.error(`Get all applications error: ${error.message}`);
      throw error;
    }
  }

  static async getUserActivity(userId) {
    try {
      const user = await User.findById(userId).select('-password');

      if (!user) {
        throw new Error('User not found');
      }

      const resumes = await Resume.countDocuments({ userId });
      const applications = await Application.countDocuments({ jobSeekerId: userId });
      const jobs = await Job.countDocuments({ recruiterId: userId });

      return {
        success: true,
        user,
        activity: {
          resumes,
          applications,
          jobs
        }
      };
    } catch (error) {
      logger.error(`Get user activity error: ${error.message}`);
      throw error;
    }
  }
}

module.exports = AdminService;
