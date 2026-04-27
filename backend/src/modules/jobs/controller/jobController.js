const JobService = require('../service/jobService');
const Job = require('../../../db/models/Job');
const Application = require('../../../db/models/Application');
const logger = require('../../../config/logger');

class JobController {
  static async createJob(req, res) {
    try {
      const jobData = req.body;

      if (!jobData.title || !jobData.description || !jobData.location) {
        return res.status(400).json({
          success: false,
          message: 'Title, description, and location are required'
        });
      }

      const result = await JobService.createJob(jobData, req.user.userId);
      return res.status(201).json(result);
    } catch (error) {
      logger.error(`Create job error: ${error.message}`);
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  static async getAllJobs(req, res) {
    try {
      const { page = 1, limit = 10, location, jobType, experienceLevel, search } = req.query;

      const filters = {
        location,
        jobType,
        experienceLevel,
        search
      };

      const result = await JobService.getAllJobs(
        filters,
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

  static async getJob(req, res) {
    try {
      const { id } = req.params;
      const job = await JobService.getJobById(id);

      return res.status(200).json({
        success: true,
        job
      });
    } catch (error) {
      logger.error(`Get job error: ${error.message}`);
      return res.status(404).json({
        success: false,
        message: error.message
      });
    }
  }

  static async getJobsByCompany(req, res) {
    try {
      const { companyId } = req.params;
      const result = await JobService.getJobsByCompany(companyId);
      return res.status(200).json(result);
    } catch (error) {
      logger.error(`Get jobs by company error: ${error.message}`);
      return res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  static async updateJob(req, res) {
    try {
      const { id } = req.params;
      const result = await JobService.updateJob(id, req.body, req.user.userId);

      return res.status(200).json(result);
    } catch (error) {
      logger.error(`Update job error: ${error.message}`);
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  static async deleteJob(req, res) {
    try {
      const { id } = req.params;
      const result = await JobService.deleteJob(id, req.user.userId);

      return res.status(200).json(result);
    } catch (error) {
      logger.error(`Delete job error: ${error.message}`);
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  static async getRecruiterJobs(req, res) {
    try {
      const jobs = await Job.find({ recruiterId: req.user._id }).sort({ postedAt: -1 });
      const jobsWithCount = await Promise.all(jobs.map(async (job) => {
        const count = await Application.countDocuments({ jobId: job._id });
        return { ...job.toJSON(), applicationCount: count };
      }));
      res.json({ success: true, jobs: jobsWithCount });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
}

module.exports = JobController;
