const Application = require('../../../db/models/Application');
const Job = require('../../../db/models/Job');
const User = require('../../../db/models/User');
const Resume = require('../../../db/models/Resume');

class ReportsController {
  static async getAnalytics(req, res) {
    try {
      const totalUsers = await User.countDocuments();
      const totalJobs = await Job.countDocuments();
      const totalApplications = await Application.countDocuments();
      const applicationsByStatus = await Application.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]);
      res.json({
        success: true,
        data: { totalUsers, totalJobs, totalApplications, applicationsByStatus }
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async getUserReport(req, res) {
    try {
      const { userId } = req.params;
      const applications = await Application.find({ jobSeekerId: userId });
      const resumeCount = await Resume.countDocuments({ userId });
      const successRate = applications.length > 0 ? (applications.filter(app => app.status === 'hired').length / applications.length) * 100 : 0;
      res.json({
        success: true,
        data: { applications: applications.length, resumeCount, successRate }
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async getJobReport(req, res) {
    try {
      const { jobId } = req.params;
      const totalApplicants = await Application.countDocuments({ jobId });
      const statusBreakdown = await Application.aggregate([
        { $match: { jobId } },
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]);
      res.json({
        success: true,
        data: { totalApplicants, statusBreakdown }
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
}

module.exports = ReportsController;