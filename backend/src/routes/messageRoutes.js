import express from 'express';
import {
  sendMessage,
  getConversationMessages,
  getConversations,
  getUnreadCount
} from '../controllers/messageController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Send message
router.post('/', protect, sendMessage);

// Get all conversations
router.get('/conversations', protect, getConversations);

// Get unread count
router.get('/unread-count', protect, getUnreadCount);

// Get conversation messages
router.get('/conversation/:userId', protect, getConversationMessages);

export default router;
