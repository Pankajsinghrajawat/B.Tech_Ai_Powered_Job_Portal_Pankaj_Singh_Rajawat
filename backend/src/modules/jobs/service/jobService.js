const { Job, Company } = require('../../../db/models');
const logger = require('../../../config/logger');

class JobService {
  static async createJob(jobData, recruiterId) {
    try {
      const company = await Company.findOne({ createdBy: recruiterId });
      if (!company) {
        throw new Error('You must create a company profile before posting jobs');
      }

      const job = new Job({
        ...jobData,
        recruiterId,
        company: company._id
      });

      await job.save();
      logger.info(`Job created: ${job.title} by recruiter ${recruiterId}`);

      return {
        success: true,
        jobId: job._id,
        message: 'Job posted successfully'
      };
    } catch (error) {
      logger.error(`Create job error: ${error.message}`);
      throw error;
    }
  }

  static async getAllJobs(filters = {}, page = 1, limit = 10) {
    try {
      const query = { status: 'open' };

      if (filters.location) {
        query.location = { $regex: filters.location, $options: 'i' };
      }

      if (filters.jobType) {
        query.jobType = filters.jobType;
      }

      if (filters.experienceLevel) {
        query.experienceLevel = filters.experienceLevel;
      }

      if (filters.recruiterId) {
        query.recruiterId = filters.recruiterId;
      }

      if (filters.companyId) {
        query.company = filters.companyId;
      }

      if (filters.search) {
        query.$or = [
          { title: { $regex: filters.search, $options: 'i' } },
          { description: { $regex: filters.search, $options: 'i' } }
        ];
      }

      const skip = (page - 1) * limit;

      const jobs = await Job.find(query)
        .populate('recruiterId', 'firstName lastName')
        .populate('company', 'name logo')
        .skip(skip)
        .limit(limit)
        .sort({ postedAt: -1 });

      const total = await Job.countDocuments(query);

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

  static async getJobById(jobId) {
    try {
      const job = await Job.findByIdAndUpdate(
        jobId,
        { $inc: { viewCount: 1 } },
        { new: true }
      )
        .populate('recruiterId', 'firstName lastName')
        .populate('company', 'name logo');

      if (!job) {
        throw new Error('Job not found');
      }

      return job;
    } catch (error) {
      logger.error(`Get job error: ${error.message}`);
      throw error;
    }
  }

  static async updateJob(jobId, updateData, recruiterId) {
    try {
      const job = await Job.findById(jobId);

      if (!job) {
        throw new Error('Job not found');
      }

      if (job.recruiterId.toString() !== recruiterId) {
        throw new Error('You do not have permission to update this job');
      }

      // Only allow updating specific fields
      const allowedFields = ['title', 'description', 'requirements', 'keySkills', 'location', 'salary', 'applicationDeadline', 'status'];
      allowedFields.forEach(field => {
        if (updateData[field] !== undefined) {
          job[field] = updateData[field];
        }
      });

      job.updatedAt = new Date();
      await job.save();

      logger.info(`Job updated: ${jobId}`);

      return {
        success: true,
        job
      };
    } catch (error) {
      logger.error(`Update job error: ${error.message}`);
      throw error;
    }
  }

  static async deleteJob(jobId, recruiterId) {
    try {
      const job = await Job.findById(jobId);

      if (!job) {
        throw new Error('Job not found');
      }

      if (job.recruiterId.toString() !== recruiterId) {
        throw new Error('You do not have permission to delete this job');
      }

      await Job.findByIdAndDelete(jobId);

      logger.info(`Job deleted: ${jobId}`);

      return {
        success: true,
        message: 'Job deleted successfully'
      };
    } catch (error) {
      logger.error(`Delete job error: ${error.message}`);
      throw error;
    }
  }

  static async getRecruiterJobs(recruiterId, page = 1, limit = 10) {
    try {
      const skip = (page - 1) * limit;

      const jobs = await Job.find({ recruiterId })
        .populate('company', 'name logo')
        .skip(skip)
        .limit(limit)
        .sort({ postedAt: -1 });

      const total = await Job.countDocuments({ recruiterId });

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
      logger.error(`Get recruiter jobs error: ${error.message}`);
      throw error;
    }
  }

  static async getJobsByCompany(companyId) {
    try {
      const jobs = await Job.find({ company: companyId })
        .populate('company', 'name logo')
        .populate('recruiterId', 'firstName lastName');

      return {
        success: true,
        jobs
      };
    } catch (error) {
      logger.error(`Get jobs by company error: ${error.message}`);
      throw error;
    }
  }
}

module.exports = JobService;
