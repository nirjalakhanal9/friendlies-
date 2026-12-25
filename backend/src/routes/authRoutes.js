import { Router } from 'express';
import { register, login, currentUser, logout, updateProfile } from '../controllers/authController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', requireAuth, currentUser);
router.patch('/profile', requireAuth, updateProfile);
router.post('/logout', logout);

export default router;