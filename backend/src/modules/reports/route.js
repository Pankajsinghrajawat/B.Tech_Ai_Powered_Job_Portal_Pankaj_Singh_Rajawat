const express = require('express');
const ReportsController = require('./controller/reportsController');
const { authMiddleware, roleMiddleware } = require('../../middlewares/auth');

const router = express.Router();

// Protected routes
router.get('/user/:userId', authMiddleware, ReportsController.getUserReport);

router.get('/job/:jobId', authMiddleware, roleMiddleware('recruiter', 'admin'), ReportsController.getJobReport);

router.get('/analytics', authMiddleware, roleMiddleware('admin'), ReportsController.getAnalytics);

module.exports = router;
