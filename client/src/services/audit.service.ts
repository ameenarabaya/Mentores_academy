import api from './api';
import type { ApiResponse, AuditLog, PaginationMeta } from '../types';

export interface AuditLogQueryParams {
  page?: number;
  limit?: number;
  action?: string;
}

const auditService = {
  getAll: async (
    params?: AuditLogQueryParams
  ): Promise<{ data: AuditLog[]; meta: PaginationMeta }> => {
    const response = await api.get<ApiResponse<AuditLog[]>>('/audit-logs', {
      params,
    });
    return {
      data: response.data.data!,
      meta: response.data.meta!,
    };
  },
};

export default auditService;
