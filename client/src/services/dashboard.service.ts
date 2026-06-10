import api from './api';
import type { ApiResponse, DashboardStats, ChartData } from '../types';

const dashboardService = {
  getStats: async (): Promise<DashboardStats> => {
    const response =
      await api.get<ApiResponse<DashboardStats>>('/dashboard/stats');
    return response.data.data!;
  },

  getChartData: async (): Promise<ChartData[]> => {
    const response =
      await api.get<ApiResponse<ChartData[]>>('/dashboard/chart');
    return response.data.data!;
  },
};

export default dashboardService;
