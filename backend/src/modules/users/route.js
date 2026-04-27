const express = require('express');
const UserController = require('./controller/userController');
const { authMiddleware, roleMiddleware } = require('../../middlewares/auth');

const router = express.Router();

// Protected routes
router.get('/profile', authMiddleware, UserController.getCurrentUserProfile);
router.put('/profile', authMiddleware, UserController.updateCurrentUserProfile);
router.get('/:id', authMiddleware, UserController.getUser);
router.put('/:id', authMiddleware, UserController.updateUser);
router.delete('/:id', authMiddleware, roleMiddleware('admin'), UserController.deleteUser);

// Admin only routes
router.get('/', authMiddleware, roleMiddleware('admin'), UserController.getAllUsers);
router.put('/:id/block', authMiddleware, roleMiddleware('admin'), UserController.blockUser);
router.put('/:id/unblock', authMiddleware, roleMiddleware('admin'), UserController.unblockUser);

module.exports = router;
