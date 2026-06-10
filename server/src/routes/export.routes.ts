import { Router } from 'express';
import { ExportController } from '../controllers/export.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireAdmin } from '../middlewares/rbac.middleware.js';

const router = Router();

router.use(authenticate, requireAdmin);

router.get('/', ExportController.exportStudents);

export default router;
