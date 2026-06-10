import { Request, Response, NextFunction } from 'express';
import { CoachService } from '../services/coach.service.js';

export class CoachController {
  static async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const coaches = await CoachService.getAll();
      res.status(200).json({ success: true, data: coaches });
    } catch (error) {
      next(error);
    }
  }

  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const coach = await CoachService.create(req.body, req.user!.id, req.ip);
      res.status(201).json({ success: true, data: coach });
    } catch (error) {
      next(error);
    }
  }

  static async update(req: Request, res: Response, next: NextFunction) {
    try {
      const coach = await CoachService.update(req.params.id, req.body, req.user!.id, req.ip);
      res.status(200).json({ success: true, data: coach });
    } catch (error) {
      next(error);
    }
  }

  static async updateStatus(req: Request, res: Response, next: NextFunction) {
    try {
      await CoachService.updateStatus(req.params.id, req.body.status, req.user!.id, req.ip);
      res.status(200).json({ success: true, message: 'Coach status updated' });
    } catch (error) {
      next(error);
    }
  }

  static async resetPassword(req: Request, res: Response, next: NextFunction) {
    try {
      await CoachService.resetPassword(req.params.id, req.body.newPassword, req.user!.id, req.ip);
      res.status(200).json({ success: true, message: 'Password reset successfully' });
    } catch (error) {
      next(error);
    }
  }
}
