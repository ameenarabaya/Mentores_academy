import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service.js';

export class AuthController {
  static async login(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await AuthService.login(req.body, req.ip);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  static async getMe(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new Error('Unauthorized');
      const user = await AuthService.getMe(req.user.id);
      res.status(200).json({ success: true, data: user });
    } catch (error) {
      next(error);
    }
  }

  static async logout(req: Request, res: Response, next: NextFunction) {
    try {
      // With JWT, logout is mostly handled client-side by deleting the token.
      // But we can log it here.
      import('../repositories/audit.repository.js').then(({ AuditRepository }) => {
        if (req.user) {
          AuditRepository.log({
            userId: req.user.id,
            action: 'LOGOUT',
            entityType: 'USER',
            entityId: req.user.id,
            ipAddress: req.ip,
          }).catch(console.error);
        }
      });
      res.status(200).json({ success: true, message: 'Logged out successfully' });
    } catch (error) {
      next(error);
    }
  }
}
