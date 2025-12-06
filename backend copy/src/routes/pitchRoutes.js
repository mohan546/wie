import express from 'express';
import {
  sendPitchRequest,
  getPitchRequests,
  updatePitchStatus,
  getPitchDetails
} from '../controllers/pitchController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Send pitch request
router.post('/', protect, sendPitchRequest);

// Get pitch requests
router.get('/', protect, getPitchRequests);

// Get pitch details
router.get('/:id', protect, getPitchDetails);

// Update pitch status
router.put('/:id/status', protect, updatePitchStatus);

export default router;
