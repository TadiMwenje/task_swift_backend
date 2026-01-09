// backend/src/routes/branches.routes.ts
import { Router } from 'express';
import { BranchesController } from '../controllers/branches.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requirePermission } from '../middleware/role.middleware';
import { PERMISSIONS } from '../../shared/constants/permissions';

const router = Router();
const branchesController = new BranchesController();

router.use(authenticate);

router.get('/', (req, res) => branchesController.getBranches(req, res));
router.get('/:id', (req, res) => branchesController.getBranchById(req, res));
router.post('/', requirePermission(PERMISSIONS.BRANCH_MANAGE), (req, res) => branchesController.createBranch(req, res));
router.put('/:id', requirePermission(PERMISSIONS.BRANCH_MANAGE), (req, res) => branchesController.updateBranch(req, res));

export { router as branchesRouter };