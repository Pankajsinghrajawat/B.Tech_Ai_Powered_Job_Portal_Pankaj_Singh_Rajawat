const express = require('express');
const AdminController = require('./controller/adminController');
const { authMiddleware, roleMiddleware } = require('../../middlewares/auth');

const router = express.Router();

// All admin routes require authentication and admin role
router.use(authMiddleware, roleMiddleware('admin'));

// Dashboard
router.get('/dashboard', AdminController.getDashboard);

// User management
router.get('/users', AdminController.getAllUsers);
router.put('/users/:userId/block', AdminController.blockUser);
router.delete('/users/:userId', AdminController.deleteUser);
router.get('/users/:userId/activity', AdminController.getUserActivity);

// Job management
router.get('/jobs', AdminController.getAllJobs);
router.delete('/jobs/:jobId', AdminController.deleteJob);

// Application management
router.get('/applications', AdminController.getAllApplications);

module.exports = router;
