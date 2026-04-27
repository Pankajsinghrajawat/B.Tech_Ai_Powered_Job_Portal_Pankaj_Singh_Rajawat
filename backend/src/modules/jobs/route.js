const express = require('express');
const JobController = require('./controller/jobController');
const { authMiddleware, roleMiddleware } = require('../../middlewares/auth');

const router = express.Router();

// Public routes
router.get('/', JobController.getAllJobs);
router.get('/company/:companyId', JobController.getJobsByCompany);
router.get('/:id', JobController.getJob);

// Recruiter routes
router.post('/', authMiddleware, roleMiddleware('recruiter', 'admin'), JobController.createJob);
router.put('/:id', authMiddleware, roleMiddleware('recruiter', 'admin'), JobController.updateJob);
router.delete('/:id', authMiddleware, roleMiddleware('recruiter', 'admin'), JobController.deleteJob);
router.get('/my-jobs', authMiddleware, roleMiddleware('recruiter', 'admin'), JobController.getRecruiterJobs);

module.exports = router;
