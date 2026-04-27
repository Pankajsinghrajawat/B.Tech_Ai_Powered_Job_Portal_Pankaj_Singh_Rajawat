const { Resume, Job } = require('../../../db/models');
const ResumeAnalyzer = require('./resumeAnalyzer');
const ResumeService = require('../../resumes/service/resumeService');
const logger = require('../../../config/logger');

class AnalysisService {
  static async analyzeResume(resumeId) {
    try {
      const resume = await Resume.findById(resumeId);
      if (!resume) {
        throw new Error('Resume not found');
      }

      // Perform analysis
      const analysisResult = ResumeAnalyzer.analyzeResume(resume.parsedData);

      // Update resume with analysis
      const updatedResume = await ResumeService.updateResumeAnalysis(resumeId, analysisResult);

      logger.info(`Resume analyzed: ${resumeId}`);

      return {
        success: true,
        analysis: updatedResume.analysis
      };
    } catch (error) {
      logger.error(`Analyze resume error: ${error.message}`);
      throw error;
    }
  }

  static async compareResumeWithJob(resumeId, jobId) {
    try {
      const resume = await Resume.findById(resumeId);
      const job = await Job.findById(jobId);

      if (!resume) {
        throw new Error('Resume not found');
      }

      if (!job) {
        throw new Error('Job not found');
      }

      // Combine job description and requirements
      const jobDescription = `${job.title} ${job.description} ${job.requirements.join(' ')} ${job.keySkills.join(' ')}`;

      // Perform analysis with job context
      const analysisResult = ResumeAnalyzer.analyzeResume(resume.parsedData, jobDescription);

      // Calculate match percentage
      const totalRequired = job.keySkills.length || 1;
      const matchPercentage = Math.round((analysisResult.matchedSkills.length / totalRequired) * 100);

      logger.info(`Resume compared with job: ${resumeId} vs ${jobId}`);

      return {
        success: true,
        resumeId,
        jobId,
        atsScore: analysisResult.atsScore,
        matchPercentage,
        matchedSkills: analysisResult.matchedSkills,
        missingSkills: analysisResult.missingSkills,
        suggestedImprovements: analysisResult.suggestedImprovements,
        strengths: analysisResult.strengths,
        weaknesses: analysisResult.weaknesses
      };
    } catch (error) {
      logger.error(`Compare resume with job error: ${error.message}`);
      throw error;
    }
  }

  static async getAnalysisHistory(resumeId) {
    try {
      const resume = await Resume.findById(resumeId);
      if (!resume) {
        throw new Error('Resume not found');
      }

      return {
        success: true,
        analysis: resume.analysis
      };
    } catch (error) {
      logger.error(`Get analysis history error: ${error.message}`);
      throw error;
    }
  }
}

module.exports = AnalysisService;
