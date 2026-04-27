const express = require('express');
const CompanyController = require('./controller/companyController');
const { authMiddleware, roleMiddleware } = require('../../middlewares/auth');

const router = express.Router();

router.post('/', authMiddleware, roleMiddleware('recruiter', 'admin'), CompanyController.createCompany);
router.get('/my', authMiddleware, roleMiddleware('recruiter', 'admin'), CompanyController.getMyCompany);
router.get('/:id', CompanyController.getCompany);
router.put('/:id', authMiddleware, roleMiddleware('recruiter', 'admin'), CompanyController.updateCompany);

module.exports = router;
