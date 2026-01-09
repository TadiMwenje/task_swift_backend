// backend/src/routes/escalations.routes.ts
import { Router } from 'express';
import { EscalationsController } from '../controllers/escalations.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requirePermission } from '../middleware/role.middleware';
import { PERMISSIONS } from '../../shared/constants/permissions';

const router = Router();
const escalationsController = new EscalationsController();

router.use(authenticate);

router.get('/', (req, res) => escalationsController.getEscalations(req, res));
router.post('/', requirePermission(PERMISSIONS.ESCALATION_CREATE), (req, res) => escalationsController.createEscalation(req, res));
router.put('/:id', requirePermission(PERMISSIONS.ESCALATION_UPDATE), (req, res) => escalationsController.updateEscalation(req, res));

export { router as escalationsRouter };