import api from './api';
import type { ApiResponse, Student, PaginationMeta } from '../types';

export interface StudentQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  track?: string;
  dateFrom?: string;
  dateTo?: string;
}

export interface CreateStudentData {
  fullName: string;
  phone: string;
  email?: string;
  residence: string;
  track: 'TRADING' | 'AI' | 'CYBERSECURITY';
  registrationDate?: string;
  paymentCompleted: boolean;
  coachId?: string;
  academyUsername?: string;
  academyPassword?: string;
  hubUsername?: string;
  hubPassword?: string;
  brokerUsername?: string;
  brokerPassword?: string;
}

export type UpdateStudentData = Partial<CreateStudentData>;

const studentService = {
  getAll: async (
    params?: StudentQueryParams
  ): Promise<{ data: Student[]; meta: PaginationMeta }> => {
    const response = await api.get<ApiResponse<Student[]>>('/students', {
      params,
    });
    return {
      data: response.data.data!,
      meta: response.data.meta!,
    };
  },

  getById: async (id: string): Promise<Student> => {
    const response = await api.get<ApiResponse<Student>>(`/students/${id}`);
    return response.data.data!;
  },

  create: async (data: CreateStudentData): Promise<Student> => {
    const response = await api.post<ApiResponse<Student>>('/students', data);
    return response.data.data!;
  },

  update: async (id: string, data: UpdateStudentData): Promise<Student> => {
    const response = await api.put<ApiResponse<Student>>(
      `/students/${id}`,
      data
    );
    return response.data.data!;
  },

  archive: async (id: string): Promise<void> => {
    await api.delete(`/students/${id}`);
  },

  transfer: async (
    studentIds: string[],
    targetCoachId: string
  ): Promise<void> => {
    await api.post('/students/transfer', { studentIds, targetCoachId });
  },
};

export default studentService;
