import { Request, Response, NextFunction } from 'express';
import { ExportService } from '../services/export.service.js';

export class ExportController {
  static async exportStudents(req: Request, res: Response, next: NextFunction) {
    try {
      const buffer = await ExportService.exportStudents(req.user!.role, req.user!.id);
      
      const date = new Date().toISOString().split('T')[0];
      const filename = `Students_Export_${date}.xlsx`;

      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      
      res.status(200).send(buffer);
    } catch (error) {
      next(error);
    }
  }
}
