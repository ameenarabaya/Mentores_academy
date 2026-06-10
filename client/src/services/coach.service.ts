import api from './api';
import type { ApiResponse, Coach } from '../types';

export interface CreateCoachData {
  fullName: string;
  email: string;
  password: string;
}

export interface UpdateCoachData {
  fullName?: string;
  email?: string;
}

const coachService = {
  getAll: async (): Promise<Coach[]> => {
    const response = await api.get<ApiResponse<Coach[]>>('/coaches');
    return response.data.data!;
  },

  create: async (data: CreateCoachData): Promise<Coach> => {
    const response = await api.post<ApiResponse<Coach>>('/coaches', data);
    return response.data.data!;
  },

  update: async (id: string, data: UpdateCoachData): Promise<Coach> => {
    const response = await api.put<ApiResponse<Coach>>(`/coaches/${id}`, data);
    return response.data.data!;
  },

  updateStatus: async (
    id: string,
    status: 'ACTIVE' | 'DISABLED'
  ): Promise<void> => {
    await api.patch(`/coaches/${id}/status`, { status });
  },

  resetPassword: async (id: string, password: string): Promise<void> => {
    await api.patch(`/coaches/${id}/reset-password`, { password });
  },
};

export default coachService;
