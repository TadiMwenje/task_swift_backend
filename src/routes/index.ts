// backend/src/routes/index.ts
import { Router } from 'express';
import { authRouter } from './auth.routes';
import { tasksRouter } from './tasks.routes';
import { branchesRouter } from './branches.routes';
import { escalationsRouter } from './escalations.routes';

const router = Router();

router.use('/auth', authRouter);
router.use('/tasks', tasksRouter);
router.use('/branches', branchesRouter);
router.use('/escalations', escalationsRouter);

export default router;