import { Router } from 'express';
import { StudentController } from '../controllers/student.controller.js';
import { validate } from '../middlewares/validate.middleware.js';
import { createStudentSchema, updateStudentSchema, studentQuerySchema, transferStudentSchema } from '../dtos/student.dto.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireAdmin } from '../middlewares/rbac.middleware.js';

const router = Router();

router.use(authenticate);

router.get('/', validate(studentQuerySchema), StudentController.getAll);
router.post('/', validate(createStudentSchema), StudentController.create);
router.post('/transfer', requireAdmin, validate(transferStudentSchema), StudentController.transfer);
router.get('/:id', StudentController.getById);
router.put('/:id', validate(updateStudentSchema), StudentController.update);
router.delete('/:id', StudentController.archive);

export default router;
