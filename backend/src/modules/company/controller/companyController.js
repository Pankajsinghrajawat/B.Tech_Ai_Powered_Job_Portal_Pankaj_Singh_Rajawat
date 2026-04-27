const CompanyService = require('../service/companyService');
const logger = require('../../../config/logger');

class CompanyController {
  static async createCompany(req, res) {
    try {
      const company = await CompanyService.createCompany(req.body, req.user.userId);
      return res.status(201).json({ success: true, company });
    } catch (error) {
      logger.error(`Create company error: ${error.message}`);
      return res.status(400).json({ success: false, message: error.message });
    }
  }

  static async getMyCompany(req, res) {
    try {
      const company = await CompanyService.getMyCompany(req.user.userId);
      return res.status(200).json({ success: true, company });
    } catch (error) {
      logger.error(`Get my company error: ${error.message}`);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async getCompany(req, res) {
    try {
      const { id } = req.params;
      const company = await CompanyService.getCompanyById(id);
      return res.status(200).json({ success: true, company });
    } catch (error) {
      logger.error(`Get company error: ${error.message}`);
      return res.status(404).json({ success: false, message: error.message });
    }
  }

  static async updateCompany(req, res) {
    try {
      const { id } = req.params;
      const company = await CompanyService.updateCompany(id, req.body, req.user.userId);
      return res.status(200).json({ success: true, company });
    } catch (error) {
      logger.error(`Update company error: ${error.message}`);
      return res.status(400).json({ success: false, message: error.message });
    }
  }
}

module.exports = CompanyController;
