import apiClient from './api/client';

export const getMyCompany = async () => {
  const response = await apiClient.get('/company/my');
  return response.data;
};

export const getCompanyById = async (companyId) => {
  const response = await apiClient.get(`/company/${companyId}`);
  return response.data;
};

export const createCompany = async (companyData) => {
  const response = await apiClient.post('/company', companyData);
  return response.data;
};

export const updateCompany = async (companyId, companyData) => {
  const response = await apiClient.put(`/company/${companyId}`, companyData);
  return response.data;
};
