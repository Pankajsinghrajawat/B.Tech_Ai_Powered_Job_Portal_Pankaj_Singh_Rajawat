const InterviewQuestionService = require('./service');
const logger = require('../../config/logger');

class InterviewQuestionController {
  // Get all questions (public & admin)
  async getAllQuestions(req, res) {
    try {
      const { category, difficulty, search, isActive, page = 1, limit = 50 } = req.query;
      
      const filters = {};
      if (category) filters.category = category;
      if (difficulty) filters.difficulty = difficulty;
      if (isActive !== undefined) filters.isActive = isActive === 'true';
      if (search) filters.search = search;

      const result = await InterviewQuestionService.getAllQuestions(filters, parseInt(page), parseInt(limit));

      res.status(200).json({
        success: true,
        data: result.data,
        pagination: result.pagination
      });
    } catch (error) {
      logger.error('Error fetching all questions:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch questions'
      });
    }
  }

  // Get single question
  async getQuestionById(req, res) {
    try {
      const { questionId } = req.params;
      const question = await InterviewQuestionService.getQuestionById(questionId);

      if (!question) {
        return res.status(404).json({
          success: false,
          message: 'Question not found'
        });
      }

      res.status(200).json({
        success: true,
        data: question
      });
    } catch (error) {
      logger.error('Error fetching question:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch question'
      });
    }
  }

  // Create question (admin)
  async createQuestion(req, res) {
    try {
      let { title, category, difficulty, question, tags } = req.body;

      if (!title || !category || !question || !difficulty) {
        return res.status(400).json({
          success: false,
          message: 'Title, category, difficulty, and question are required'
        });
      }

      // Convert tags to array if it is passed as a string
      if (typeof tags === 'string') {
        tags = tags.split(',').map(tag => tag.trim()).filter(t => t);
      } else if (!Array.isArray(tags)) {
        tags = [];
      }

      const newQuestion = await InterviewQuestionService.createQuestion(
        { title, category, difficulty, question, tags },
        req.user._id
      );

      res.status(201).json({
        success: true,
        message: 'Question created successfully',
        data: newQuestion
      });
    } catch (error) {
      logger.error('Error creating question:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create question'
      });
    }
  }

  // Update question (admin)
  async updateQuestion(req, res) {
    try {
      const { questionId } = req.params;
      let { title, category, difficulty, question, tags, isActive } = req.body;

      const updateData = {};
      if (title) updateData.title = title;
      if (category) updateData.category = category;
      if (difficulty) updateData.difficulty = difficulty;
      if (question) updateData.question = question;
      if (isActive !== undefined) updateData.isActive = isActive;
      
      if (tags !== undefined) {
        if (typeof tags === 'string') {
          updateData.tags = tags.split(',').map(tag => tag.trim()).filter(t => t);
        } else if (Array.isArray(tags)) {
          updateData.tags = tags;
        }
      }

      if (Object.keys(updateData).length === 0) {
        return res.status(400).json({
          success: false,
          message: 'No fields to update'
        });
      }

      const updatedQuestion = await InterviewQuestionService.updateQuestion(
        questionId,
        updateData,
        req.user._id
      );

      if (!updatedQuestion) {
        return res.status(404).json({
          success: false,
          message: 'Question not found'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Question updated successfully',
        data: updatedQuestion
      });
    } catch (error) {
      logger.error('Error updating question:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update question'
      });
    }
  }

  // Delete question (admin)
  async deleteQuestion(req, res) {
    try {
      const { questionId } = req.params;
      const deletedQuestion = await InterviewQuestionService.deleteQuestion(questionId);

      if (!deletedQuestion) {
        return res.status(404).json({
          success: false,
          message: 'Question not found'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Question deleted successfully'
      });
    } catch (error) {
      logger.error('Error deleting question:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete question'
      });
    }
  }

  // Deactivate question (soft delete)
  async deactivateQuestion(req, res) {
    try {
      const { questionId } = req.params;
      const deactivatedQuestion = await InterviewQuestionService.deactivateQuestion(
        questionId,
        req.user._id
      );

      if (!deactivatedQuestion) {
        return res.status(404).json({
          success: false,
          message: 'Question not found'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Question deactivated successfully',
        data: deactivatedQuestion
      });
    } catch (error) {
      logger.error('Error deactivating question:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to deactivate question'
      });
    }
  }

  // Activate question
  async activateQuestion(req, res) {
    try {
      const { questionId } = req.params;
      const activatedQuestion = await InterviewQuestionService.activateQuestion(
        questionId,
        req.user._id
      );

      if (!activatedQuestion) {
        return res.status(404).json({
          success: false,
          message: 'Question not found'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Question activated successfully',
        data: activatedQuestion
      });
    } catch (error) {
      logger.error('Error activating question:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to activate question'
      });
    }
  }
}

module.exports = new InterviewQuestionController();
