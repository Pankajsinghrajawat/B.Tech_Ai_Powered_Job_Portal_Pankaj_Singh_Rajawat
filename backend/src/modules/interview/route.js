const express = require('express');
const InterviewQuestionController = require('./controller');
const { authMiddleware, roleMiddleware } = require('../../middlewares/auth');

const router = express.Router();

// Public routes
router.get('/', InterviewQuestionController.getAllQuestions);
router.get('/:questionId', InterviewQuestionController.getQuestionById);

// Admin routes (protected)
router.use(authMiddleware, roleMiddleware('admin'));

router.post('/', InterviewQuestionController.createQuestion);
router.put('/:questionId', InterviewQuestionController.updateQuestion);
router.delete('/:questionId', InterviewQuestionController.deleteQuestion);
router.patch('/:questionId/deactivate', InterviewQuestionController.deactivateQuestion);
router.patch('/:questionId/activate', InterviewQuestionController.activateQuestion);

module.exports = router;
