import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt.js';
import { logger } from '../utils/logger.js';

export const authenticate = (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyToken(token);

    req.user = decoded;
    next();
  } catch (error) {
    logger.warn(`Authentication failed: ${(error as Error).message}`);
    res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};
