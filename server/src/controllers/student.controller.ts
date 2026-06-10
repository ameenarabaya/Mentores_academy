import { Request, Response, NextFunction } from 'express';
import { StudentService } from '../services/student.service.js';

export class StudentController {
  static async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await StudentService.getAll((req as any).validatedQuery || req.query as any, req.user!.role, req.user!.id);
      res.status(200).json({ success: true, ...result });
    } catch (error) {
      next(error);
    }
  }

  static async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const student = await StudentService.getById(req.params.id, req.user!.role, req.user!.id);
      res.status(200).json({ success: true, data: student });
    } catch (error) {
      next(error);
    }
  }

  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      // In a real app, the coachId could come from body if admin creates, but 
      // typically coaches create their own students. If admin creates, we can take coachId from body.
      // For now, if coachId is not in body, we assign to the creator if creator is COACH.
      // Super admin must provide a coachId if they create a student.
      const coachId = req.body.coachId || req.user!.id; 
      
      const student = await StudentService.create(req.body, coachId, req.ip);
      res.status(201).json({ success: true, data: student });
    } catch (error) {
      next(error);
    }
  }

  static async update(req: Request, res: Response, next: NextFunction) {
    try {
      const student = await StudentService.update(req.params.id, req.body, req.user!.id, req.user!.role, req.ip);
      res.status(200).json({ success: true, data: student });
    } catch (error) {
      next(error);
    }
  }

  static async archive(req: Request, res: Response, next: NextFunction) {
    try {
      await StudentService.archive(req.params.id, req.user!.id, req.user!.role, req.ip);
      res.status(200).json({ success: true, message: 'Student archived successfully' });
    } catch (error) {
      next(error);
    }
  }

  static async transfer(req: Request, res: Response, next: NextFunction) {
    try {
      await StudentService.transfer(req.body.studentIds, req.body.targetCoachId, req.user!.id, req.ip);
      res.status(200).json({ success: true, message: 'Students transferred successfully' });
    } catch (error) {
      next(error);
    }
  }
}
