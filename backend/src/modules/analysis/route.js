const express = require('express');
const AnalysisController = require('./controller/analysisController');
const { authMiddleware } = require('../../middlewares/auth');

const router = express.Router();

// Protected routes
router.post('/analyze', authMiddleware, AnalysisController.analyzeResume);
router.post('/compare', authMiddleware, AnalysisController.compareResumeWithJob);
router.get('/:resumeId', authMiddleware, AnalysisController.getAnalysisHistory);

module.exports = router;
