import express from 'express';
import {
  createNotification,
  getNotifications,
  markAsRead,
  markAllAsRead,
  markRelatedAsRead,
  deleteNotification
} from '../controllers/notificationController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Get user notifications
router.get('/', protect, getNotifications);

// Create notification
router.post('/', protect, createNotification);

// Mark all as read
router.put('/read-all', protect, markAllAsRead);

// Mark related notifications as read (e.g., when opening chat)
router.put('/read-related', protect, markRelatedAsRead);

// Mark notification as read
router.put('/:id/read', protect, markAsRead);

// Delete notification
router.delete('/:id', protect, deleteNotification);

export default router;
