import { AuditRepository } from '../repositories/audit.repository.js';

export class AuditService {
  static async getAll(params: { page: number; limit: number; action?: string }) {
    const skip = (params.page - 1) * params.limit;
    
    const result = await AuditRepository.findAll({
      skip,
      take: params.limit,
      action: params.action,
    });

    return {
      data: result.logs,
      meta: {
        total: result.total,
        page: params.page,
        limit: params.limit,
        totalPages: Math.ceil(result.total / params.limit),
      },
    };
  }
}
