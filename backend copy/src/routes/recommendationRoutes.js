import express from 'express';
import {
  getRecommendedExperts,
  getRecommendedVCs,
  getRecommendedStartupsForExpert,
  getRecommendedStartupsForVC
} from '../controllers/recommendationController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Get recommended experts (for startups)
router.get('/experts', protect, getRecommendedExperts);

// Get recommended VCs (for startups)
router.get('/vcs', protect, getRecommendedVCs);

// Get recommended startups
// Route works for both experts and VCs - controller handles role-based logic
router.get('/startups', protect, (req, res, next) => {
  if (req.user.role === 'vc') {
    return getRecommendedStartupsForVC(req, res, next);
  } else if (['expert', 'student', 'freelancer'].includes(req.user.role)) {
    return getRecommendedStartupsForExpert(req, res, next);
  } else {
    return res.status(403).json({
      success: false,
      message: 'Invalid role for this endpoint'
    });
  }
});

export default router;
