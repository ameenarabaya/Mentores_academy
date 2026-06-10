import { Router } from 'express';
import { ArchiveController } from '../controllers/archive.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireAdmin } from '../middlewares/rbac.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { studentQuerySchema } from '../dtos/student.dto.js';

const router = Router();

router.use(authenticate, requireAdmin);

router.get('/', validate(studentQuerySchema), ArchiveController.getAll);
router.post('/:id/restore', ArchiveController.restore);

export default router;
