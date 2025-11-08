import api from '../utils/api';
import { LoginRequest, LoginResponse } from '../types';

export const authService = {
  // Login user
  login: async (credentials: LoginRequest): Promise<LoginResponse> => {
    const response = await api.post<LoginResponse>('/auth/login', credentials);
    return response.data;
  },

  // Register user (optional)
  register: async (userData: { email: string; password: string; name: string }) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },

  // Health check
  healthCheck: async () => {
    const response = await api.get('/auth/health');
    return response.data;
  },
};
