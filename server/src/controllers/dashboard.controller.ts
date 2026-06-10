import { Request, Response, NextFunction } from 'express';
import { DashboardService } from '../services/dashboard.service.js';

export class DashboardController {
  static async getStats(req: Request, res: Response, next: NextFunction) {
    try {
      const stats = await DashboardService.getStats(req.user!.role, req.user!.id);
      res.status(200).json({ success: true, data: stats });
    } catch (error) {
      next(error);
    }
  }

  static async getChartData(req: Request, res: Response, next: NextFunction) {
    try {
      const chartData = await DashboardService.getChartData(req.user!.role, req.user!.id);
      res.status(200).json({ success: true, data: chartData });
    } catch (error) {
      next(error);
    }
  }
}
