import { Router } from 'express';
import { SettingsController } from '../controllers/settings.controller.js';
import { validate } from '../middlewares/validate.middleware.js';
import { updateSettingsSchema } from '../dtos/settings.dto.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireAdmin } from '../middlewares/rbac.middleware.js';

const router = Router();

router.use(authenticate);

router.get('/', SettingsController.get);
router.put('/', requireAdmin, validate(updateSettingsSchema), SettingsController.update);

export default router;
