// backend/src/routes/auth.routes.ts
import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();
const authController = new AuthController();

router.post('/login', (req, res) => authController.login(req, res));
router.post('/sso', (req, res) => authController.ssoLogin(req, res));
router.get('/profile', authenticate, (req, res) => authController.getProfile(req, res));

export { router as authRouter };