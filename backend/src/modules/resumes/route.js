const express = require('express');
const ResumeController = require('./controller/resumeController');
const upload = require('./config/uploadConfig');
const { authMiddleware } = require('../../middlewares/auth');

const router = express.Router();

// Protected routes
router.post('/upload', authMiddleware, upload.single('resume'), ResumeController.uploadResume);
router.get('/', authMiddleware, ResumeController.getUserResumes);
router.get('/:id', authMiddleware, ResumeController.getResume);
router.delete('/:id', authMiddleware, ResumeController.deleteResume);
router.get('/:id/text', authMiddleware, ResumeController.getResumeText);

module.exports = router;
