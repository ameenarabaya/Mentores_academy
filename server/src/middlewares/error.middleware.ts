import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger.js';
import { Prisma } from '@prisma/client';

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  logger.error(`${err.name}: ${err.message}\n${err.stack}`);

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      res.status(409).json({
        success: false,
        message: 'A record with that unique field already exists.',
      });
      return;
    }
  }

  let statusCode = 500;
  if (err.message.includes('Invalid email or password') || err.message.includes('Unauthorized')) {
    statusCode = 401;
  } else if (err.message.includes('Forbidden')) {
    statusCode = 403;
  } else if (err.message.includes('not found')) {
    statusCode = 404;
  } else if (err.message.includes('already exists') || err.message.includes('already uses')) {
    statusCode = 400;
  }

  res.status(statusCode).json({
    success: false,
    message: process.env.NODE_ENV === 'production' && statusCode === 500 ? 'Internal Server Error' : err.message,
  });
};
