import api from './api';
import type { ApiResponse, SystemSettings } from '../types';

const settingsService = {
  get: async (): Promise<SystemSettings> => {
    const response =
      await api.get<ApiResponse<SystemSettings>>('/settings');
    return response.data.data!;
  },

  update: async (data: SystemSettings): Promise<SystemSettings> => {
    const response = await api.put<ApiResponse<SystemSettings>>(
      '/settings',
      data
    );
    return response.data.data!;
  },
};

export default settingsService;
