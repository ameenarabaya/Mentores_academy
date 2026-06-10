import { Request, Response, NextFunction } from 'express';
import { StudentService } from '../services/student.service.js';

export class ArchiveController {
  static async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      // Re-use student service but for archived
      const result = await StudentService.getArchived((req as any).validatedQuery || req.query as any);
      res.status(200).json({ success: true, ...result });
    } catch (error) {
      next(error);
    }
  }

  static async restore(req: Request, res: Response, next: NextFunction) {
    try {
      await StudentService.restore(req.params.id, req.user!.id, req.ip);
      res.status(200).json({ success: true, message: 'Student restored successfully' });
    } catch (error) {
      next(error);
    }
  }
}
