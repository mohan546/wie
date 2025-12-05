import express from 'express';
import { authenticateToken } from '../middleware/authMiddleware.js';
import User from '../models/User.js';

const router = express.Router();

// Search startups (for VCs)
router.get('/search', authenticateToken, async (req, res) => {
  try {
    const { searchTerm, industry, stage, location } = req.query;

    let query = { role: 'startup' };

    if (searchTerm) {
      query.$or = [
        { username: { $regex: searchTerm, $options: 'i' } },
        { email: { $regex: searchTerm, $options: 'i' } }
      ];
    }

    if (industry) {
      query.industryRelated = industry;
    }

    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }

    const startups = await User.find(query)
      .select('-password')
      .limit(20);

    res.json({
      success: true,
      startups
    });
  } catch (error) {
    console.error('Search startups error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search startups'
    });
  }
});

// Get recommended startups (for VCs)
router.get('/recommended', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user || user.role !== 'vc') {
      return res.json({
        success: true,
        recommendations: []
      });
    }

    // Find startups in VC's investment sectors
    let query = { role: 'startup' };

    if (user.investmentSectors && user.investmentSectors.length > 0) {
      query.industryRelated = { $in: user.investmentSectors };
    }

    const startups = await User.find(query)
      .select('-password')
      .limit(6);

    const recommendations = startups.map(startup => ({
      id: startup._id,
      name: startup.username,
      email: startup.email,
      industry: startup.industryRelated,
      domains: startup.domains || [],
      companySize: startup.companySize,
      stage: startup.fundingStage || 'Seed',
      fundingTarget: startup.fundingTarget || 500000,
      description: startup.description || 'A promising startup'
    }));

    res.json({
      success: true,
      recommendations
    });
  } catch (error) {
    console.error('Get recommended startups error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch recommended startups'
    });
  }
});

// Get startup performance (for VCs - portfolio companies)
router.get('/performance', authenticateToken, async (req, res) => {
  try {
    // Mock performance data - in a real app, this would come from actual metrics
    const performanceData = [
      {
        id: '1',
        name: 'TechStart Inc.',
        industry: 'Technology',
        performanceScore: 85,
        revenueGrowth: 120,
        userGrowth: 200,
        burnRate: 50000,
        runway: 18
      },
      {
        id: '2',
        name: 'GreenEnergy Co.',
        industry: 'Energy',
        performanceScore: 72,
        revenueGrowth: 80,
        userGrowth: 150,
        burnRate: 75000,
        runway: 12
      }
    ];

    res.json({
      success: true,
      performance: performanceData
    });
  } catch (error) {
    console.error('Get startup performance error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch startup performance'
    });
  }
});

// Search experts (for startups)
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
      query.domains = domain;
    }

    if (experience) {
      query.expertiseLevel = experience;
    }

    const experts = await User.find(query)
      .select('-password')
      .limit(20);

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
