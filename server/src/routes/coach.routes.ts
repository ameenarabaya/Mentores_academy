import { Router } from 'express';
import { CoachController } from '../controllers/coach.controller.js';
import { validate } from '../middlewares/validate.middleware.js';
import { createCoachSchema, updateCoachSchema, updateCoachStatusSchema, resetCoachPasswordSchema } from '../dtos/coach.dto.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireAdmin } from '../middlewares/rbac.middleware.js';

const router = Router();

router.use(authenticate, requireAdmin);

router.get('/', CoachController.getAll);
router.post('/', validate(createCoachSchema), CoachController.create);
router.put('/:id', validate(updateCoachSchema), CoachController.update);
router.patch('/:id/status', validate(updateCoachStatusSchema), CoachController.updateStatus);
router.patch('/:id/reset-password', validate(resetCoachPasswordSchema), CoachController.resetPassword);

export default router;
