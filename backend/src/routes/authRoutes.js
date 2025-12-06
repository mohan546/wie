import express from 'express';
import { signup, login, getMe, logout } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

// Public routes
router.post('/signup', upload.fields([
  { name: 'idCardImage', maxCount: 1 },
  { name: 'studentIdPhoto', maxCount: 1 },
  { name: 'startupIndiaCertificate', maxCount: 1 }
]), signup);
router.post('/login', login);

// Protected routes
router.get('/me', protect, getMe);
router.post('/logout', protect, logout);

export default router;
