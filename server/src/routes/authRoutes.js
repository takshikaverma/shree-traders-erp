import { Router } from 'express';
import { login, currentUser } from '../controllers/authController.js';
import { requireLogin } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
router.post('/login', asyncHandler(login));
router.get('/me', requireLogin, asyncHandler(currentUser));
export default router;
