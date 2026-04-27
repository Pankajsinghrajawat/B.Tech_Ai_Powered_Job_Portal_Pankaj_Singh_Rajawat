const AnalysisService = require('../service/analysisService');
const logger = require('../../../config/logger');

class AnalysisController {
  static async analyzeResume(req, res) {
    try {
      const { resumeId } = req.body;

      if (!resumeId) {
        return res.status(400).json({
          success: false,
          message: 'Resume ID is required'
        });
      }

      const result = await AnalysisService.analyzeResume(resumeId);
      return res.status(200).json(result);
    } catch (error) {
      logger.error(`Analyze resume controller error: ${error.message}`);
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  static async compareResumeWithJob(req, res) {
    try {
      const { resumeId, jobId } = req.body;

      if (!resumeId || !jobId) {
        return res.status(400).json({
          success: false,
          message: 'Resume ID and Job ID are required'
        });
      }

      const result = await AnalysisService.compareResumeWithJob(resumeId, jobId);
      return res.status(200).json(result);
    } catch (error) {
      logger.error(`Compare resume controller error: ${error.message}`);
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  static async getAnalysisHistory(req, res) {
    try {
      const { resumeId } = req.params;

      if (!resumeId) {
        return res.status(400).json({
          success: false,
          message: 'Resume ID is required'
        });
      }

      const result = await AnalysisService.getAnalysisHistory(resumeId);
      return res.status(200).json(result);
    } catch (error) {
      logger.error(`Get analysis history error: ${error.message}`);
      return res.status(404).json({
        success: false,
        message: error.message
      });
    }
  }
}

module.exports = AnalysisController;
