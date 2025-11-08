import api from '../utils/api';
import { ReportFilters, ReportResponse } from '../types';

export const reportService = {
  // Get attendance reports
  getReports: async (filters: ReportFilters): Promise<ReportResponse> => {
    const response = await api.get<ReportResponse>('/reports/attendance', {
      params: filters,
    });
    return response.data;
  },

  // Export reports
  exportReports: async (format: 'csv' | 'json', filters: ReportFilters): Promise<Blob> => {
    const response = await api.get('/reports/attendance/export', {
      params: { ...filters, format },
      responseType: 'blob',
    });
    return response.data;
  },

  // Health check
  healthCheck: async () => {
    const response = await api.get('/reports/health');
    return response.data;
  },
};
