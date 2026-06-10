import { Request, Response, NextFunction } from 'express';
import { AuditService } from '../services/audit.service.js';

export class AuditController {
  static async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const query = (req as any).validatedQuery || req.query;
      const page = parseInt(query.page as string) || 1;
      const limit = parseInt(query.limit as string) || 20;
      const action = query.action as string;

      const result = await AuditService.getAll({ page, limit, action });
      res.status(200).json({ success: true, ...result });
    } catch (error) {
      next(error);
    }
  }
}
