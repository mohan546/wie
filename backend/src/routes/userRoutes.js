import express from 'express';
import { getProfile, updateProfile } from '../controllers/userController.js';
import { authenticateToken } from '../middleware/authMiddleware.js';
import User from '../models/User.js';

const router = express.Router();

// Get current user profile
router.get('/profile', authenticateToken, getProfile);

// Update user profile
router.put('/profile', authenticateToken, updateProfile);

// Search experts (for startups) - moved from startupRoutes
router.get('/search-experts', authenticateToken, async (req, res) => {
  try {
    const { searchTerm, skills, domain, experience } = req.query;

    let query = { role: 'expert' };

    if (searchTerm) {
      query.$or = [
        { username: { $regex: searchTerm, $options: 'i' } },
        { email: { $regex: searchTerm, $options: 'i' } }
      ];
    }

    if (skills) {
      const skillsArray = Array.isArray(skills) ? skills : [skills];
      query.skills = { $in: skillsArray };
    }

    if (domain) {
      const domainsArray = Array.isArray(domain) ? domain : [domain];
      query.domains = { $in: domainsArray };
    }

    if (experience) {
      // Map experience to expertiseLevel for DB query
      query.expertiseLevel = { $regex: new RegExp(`^${experience}$`, 'i') };
    }

    const experts = await User.find(query)
      .select('-password')
      .limit(50); // Increased limit to show more results

    res.json({
      success: true,
      experts
    });
  } catch (error) {
    console.error('Search experts error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search experts'
    });
  }
});

export default router;

