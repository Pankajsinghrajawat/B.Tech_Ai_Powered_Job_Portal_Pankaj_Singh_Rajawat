const { Application, Job, Resume, User } = require('../../../db/models');
const logger = require('../../../config/logger');

class ApplicationService {
  static async applyForJob(jobId, jobSeekerId, resumeId) {
    try {
      // Check if job exists
      const job = await Job.findById(jobId);
      if (!job) {
        throw new Error('Job not found');
      }

      // Check if resume exists
      const resume = await Resume.findById(resumeId);
      if (!resume) {
        throw new Error('Resume not found');
      }

      // Check if already applied
      const existingApplication = await Application.findOne({
        jobId,
        jobSeekerId,
        resumeId
      });

      if (existingApplication) {
        throw new Error('You have already applied for this job');
      }

      // Create application
      const application = new Application({
        jobId,
        resumeId,
        jobSeekerId,
        recruiterId: job.recruiterId,
        status: 'applied'
      });

      await application.save();

      // Update job application count
      job.applicationCount = (job.applicationCount || 0) + 1;
      await job.save();

      logger.info(`New application: Job ${jobId} by Job Seeker ${jobSeekerId}`);

      return {
        success: true,
        applicationId: application._id,
        message: 'Application submitted successfully'
      };
    } catch (error) {
      logger.error(`Apply for job error: ${error.message}`);
      throw error;
    }
  }

  static async getApplications(filters = {}, page = 1, limit = 10) {
    try {
      const query = {};

      if (filters.jobSeekerId) {
        query.jobSeekerId = filters.jobSeekerId;
      }

      if (filters.recruiterId) {
        query.recruiterId = filters.recruiterId;
      }

      if (filters.status) {
        query.status = filters.status;
      }

      const skip = (page - 1) * limit;

      const applications = await Application.find(query)
        .populate('jobId', 'title location company')
        .populate('resumeId', 'fileName uploadedAt')
        .populate('jobSeekerId', 'firstName lastName email')
        .populate('recruiterId', 'firstName lastName company')
        .skip(skip)
        .limit(limit)
        .sort({ appliedAt: -1 });

      const total = await Application.countDocuments(query);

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
      logger.error(`Get applications error: ${error.message}`);
      throw error;
    }
  }

  static async getApplicationById(applicationId) {
    try {
      const application = await Application.findById(applicationId)
        .populate('jobId')
        .populate('resumeId')
        .populate('jobSeekerId', 'firstName lastName email phone')
        .populate('recruiterId', 'firstName lastName company');

      if (!application) {
        throw new Error('Application not found');
      }

      return application;
    } catch (error) {
      logger.error(`Get application error: ${error.message}`);
      throw error;
    }
  }

  static async updateApplicationStatus(applicationId, newStatus, recruiterId) {
    try {
      const application = await Application.findById(applicationId);

      if (!application) {
        throw new Error('Application not found');
      }

      if (application.recruiterId.toString() !== recruiterId) {
        throw new Error('You do not have permission to update this application');
      }

      const validStatuses = ['applied', 'shortlisted', 'rejected', 'interviewed', 'offered', 'hired'];
      if (!validStatuses.includes(newStatus)) {
        throw new Error('Invalid status');
      }

      application.status = newStatus;
      application.updatedAt = new Date();
      await application.save();

      logger.info(`Application status updated: ${applicationId} to ${newStatus}`);

      return {
        success: true,
        application
      };
    } catch (error) {
      logger.error(`Update application status error: ${error.message}`);
      throw error;
    }
  }

  static async withdrawApplication(applicationId, jobSeekerId) {
    try {
      const application = await Application.findById(applicationId);

      if (!application) {
        throw new Error('Application not found');
      }

      if (application.jobSeekerId.toString() !== jobSeekerId) {
        throw new Error('You can only withdraw your own applications');
      }

      if (['rejected', 'hired'].includes(application.status)) {
        throw new Error('Cannot withdraw this application');
      }

      await Application.findByIdAndDelete(applicationId);

      // Update job application count
      const job = await Job.findById(application.jobId);
      if (job) {
        job.applicationCount = Math.max(0, (job.applicationCount || 1) - 1);
        await job.save();
      }

      logger.info(`Application withdrawn: ${applicationId}`);

      return {
        success: true,
        message: 'Application withdrawn successfully'
      };
    } catch (error) {
      logger.error(`Withdraw application error: ${error.message}`);
      throw error;
    }
  }

  static async getJobApplications(jobId, page = 1, limit = 10) {
    try {
      const skip = (page - 1) * limit;

      const applications = await Application.find({ jobId })
        .populate('resumeId', 'fileName uploadedAt analysis')
        .populate('jobSeekerId', 'firstName lastName email phone')
        .skip(skip)
        .limit(limit)
        .sort({ appliedAt: -1 });

      const total = await Application.countDocuments({ jobId });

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
      logger.error(`Get job applications error: ${error.message}`);
      throw error;
    }
  }
}

module.exports = ApplicationService;
