import express from 'express';
import { authenticateToken } from '../middleware/authMiddleware.js';
import Funding from '../models/Funding.js';
import User from '../models/User.js';

const router = express.Router();

// Get investment overview (for VCs)
router.get('/overview', authenticateToken, async (req, res) => {
  try {
    const investments = await Funding.find({ 
      investor: req.user.id,
      status: 'completed'
    });

    const totalInvested = investments.reduce((sum, inv) => sum + inv.amount, 0);
    const activeInvestments = investments.length;
    
    // Get unique startup IDs
    const portfolioStartups = [...new Set(investments.map(inv => inv.startup.toString()))].length;

    res.json({
      success: true,
      totalInvested,
      activeInvestments,
      portfolioStartups,
      investments
    });
  } catch (error) {
    console.error('Get investment overview error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch investment overview'
    });
  }
});

// Get portfolio details
router.get('/portfolio', authenticateToken, async (req, res) => {
  try {
    const investments = await Funding.find({ 
      investor: req.user.id,
      status: 'completed'
    }).populate('startup', 'username email industryRelated domains companySize');

    res.json({
      success: true,
      portfolio: investments
    });
  } catch (error) {
    console.error('Get portfolio error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch portfolio'
    });
  }
});

export default router;
