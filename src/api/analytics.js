import axiosInstance from './axiosInstance';

export const analyticsApi = {
  getOverview: async (period = '30days') => {
    const response = await axiosInstance.get('/analytics/overview', {
      params: { period }
    });
    return response.data;
  },

  getSales: async (period = '30days') => {
    const response = await axiosInstance.get('/analytics/sales', {
      params: { period }
    });
    return response.data;
  },

  getProducts: async (period = '30days') => {
    const response = await axiosInstance.get('/analytics/products', {
      params: { period }
    });
    return response.data;
  },

  getOrders: async (period = '30days') => {
    const response = await axiosInstance.get('/analytics/orders', {
      params: { period }
    });
    return response.data;
  },

  getCustomers: async (period = '30days') => {
    const response = await axiosInstance.get('/analytics/customers', {
      params: { period }
    });
    return response.data;
  },

  getInventory: async () => {
    const response = await axiosInstance.get('/analytics/inventory');
    return response.data;
  },

  getReturns: async (period = '30days') => {
    const response = await axiosInstance.get('/analytics/returns', {
      params: { period }
    });
    return response.data;
  }
};
