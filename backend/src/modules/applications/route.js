const express = require('express');
const ApplicationController = require('./controller/applicationController');
const { authMiddleware, roleMiddleware } = require('../../middlewares/auth');

const router = express.Router();

// Protected routes
router.post('/', authMiddleware, roleMiddleware('job_seeker'), ApplicationController.applyForJob);
router.get('/', authMiddleware, ApplicationController.getApplications);
router.get('/stats', authMiddleware, ApplicationController.getApplicationStats);
router.get('/:id', authMiddleware, ApplicationController.getApplication);
router.put('/:id/status', authMiddleware, roleMiddleware('recruiter', 'admin'), ApplicationController.updateApplicationStatus);
router.delete('/:id', authMiddleware, ApplicationController.withdrawApplication);
router.get('/job/:jobId', authMiddleware, roleMiddleware('recruiter', 'admin'), ApplicationController.getJobApplications);

module.exports = router;
