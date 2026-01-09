// backend/src/routes/tasks.routes.ts
import { Router } from 'express';
import { TasksController } from '../controllers/tasks.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requirePermission } from '../middleware/role.middleware';
import { PERMISSIONS } from '../../shared/constants/permissions';

const router = Router();
const tasksController = new TasksController();

// All routes require authentication
router.use(authenticate);

router.get('/', (req, res, next) => tasksController.getAllTasks(req, res, next));
router.get('/stats', (req, res, next) => tasksController.getTaskStats(req, res, next));
router.get('/:id', (req, res, next) => tasksController.getTaskById(req, res, next));
router.post('/', requirePermission(PERMISSIONS.TASK_CREATE), (req, res, next) => tasksController.createTask(req, res, next));
router.put('/:id', requirePermission(PERMISSIONS.TASK_UPDATE), (req, res, next) => tasksController.updateTask(req, res, next));
router.delete('/:id', requirePermission(PERMISSIONS.TASK_DELETE), (req, res, next) => tasksController.deleteTask(req, res, next));

export { router as tasksRouter };