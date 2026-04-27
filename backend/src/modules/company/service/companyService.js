const Company = require('../../../db/models/Company');
const logger = require('../../../config/logger');

class CompanyService {
  static async createCompany(data, userId) {
    try {
      const existing = await Company.findOne({ createdBy: userId });
      if (existing) {
        throw new Error('Company profile already exists');
      }

      const company = new Company({
        ...data,
        createdBy: userId
      });

      await company.save();
      return company;
    } catch (error) {
      logger.error(`Create company error: ${error.message}`);
      throw error;
    }
  }

  static async getCompanyById(companyId) {
    try {
      const company = await Company.findById(companyId).populate('createdBy', 'firstName lastName email');
      if (!company) {
        throw new Error('Company not found');
      }
      return company;
    } catch (error) {
      logger.error(`Get company by id error: ${error.message}`);
      throw error;
    }
  }

  static async getMyCompany(userId) {
    try {
      const company = await Company.findOne({ createdBy: userId });
      return company;
    } catch (error) {
      logger.error(`Get my company error: ${error.message}`);
      throw error;
    }
  }

  static async updateCompany(companyId, data, userId) {
    try {
      const company = await Company.findById(companyId);
      if (!company) {
        throw new Error('Company not found');
      }
      if (company.createdBy.toString() !== userId) {
        throw new Error('You do not have permission to update this company');
      }

      const allowedFields = ['name', 'logo', 'description', 'location', 'website'];
      allowedFields.forEach((field) => {
        if (data[field] !== undefined) {
          company[field] = data[field];
        }
      });

      await company.save();
      return company;
    } catch (error) {
      logger.error(`Update company error: ${error.message}`);
      throw error;
    }
  }
}

module.exports = CompanyService;
