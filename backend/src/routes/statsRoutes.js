import express from 'express';
import User from '../models/User.js';

const router = express.Router();

// GET /api/stats - Get platform statistics
router.get('/', async (req, res) => {
  try {
    // Get total user count
    const totalUsers = await User.countDocuments();

    // Get user count by role
    const expertCount = await User.countDocuments({ 
      role: 'expert' 
    });
    const startupCount = await User.countDocuments({ 
      role: 'startup' 
    });
    const vcCount = await User.countDocuments({ 
      role: 'vc' 
    });

    // Get recent signups (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const recentSignups = await User.countDocuments({
      createdAt: { $gte: sevenDaysAgo }
    });

    // Calculate mock projects and funding based on users
    // (You can replace these with real data from Projects/Funding models later)
    const projectsLaunched = Math.floor(totalUsers * 0.3); // ~30% of users have projects
    const fundingRaised = vcCount * 2500000; // Average $2.5M per VC

    res.json({
      success: true,
      stats: {
        totalUsers,
        usersByRole: {
          experts: expertCount,
          startups: startupCount,
          investors: vcCount
        },
        recentSignups,
        projectsLaunched,
        fundingRaised,
        lastUpdated: new Date()
      }
    });
  } catch (error) {
    console.error('Stats Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching statistics',
      error: error.message
    });
  }
});

export default router;
