import { Router } from 'express';
import { DashboardController } from '../controllers/dashboard.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';

const router = Router();

router.use(authenticate);

router.get('/stats', DashboardController.getStats);
router.get('/chart', DashboardController.getChartData);

export default router;
