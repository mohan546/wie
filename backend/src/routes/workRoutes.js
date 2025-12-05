import express from 'express';
import { authenticateToken } from '../middleware/authMiddleware.js';
import WorkOpportunity from '../models/WorkOpportunity.js';
import User from '../models/User.js';

const router = express.Router();

// Search work opportunities
router.get('/search', authenticateToken, async (req, res) => {
  try {
    const { searchTerm, industry, domain, skills, location } = req.query;

    let query = { status: 'open' };

    if (searchTerm) {
      query.$or = [
        { title: { $regex: searchTerm, $options: 'i' } },
        { description: { $regex: searchTerm, $options: 'i' } }
      ];
    }

    if (industry) {
      query.industry = industry;
    }

    if (domain) {
      query.domain = domain;
    }

    if (skills) {
      const skillsArray = Array.isArray(skills) ? skills : [skills];
      query.requiredSkills = { $in: skillsArray };
    }

    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }

    const opportunities = await WorkOpportunity.find(query)
      .populate('postedBy', 'username email')
      .sort({ createdAt: -1 })
      .limit(20);

    res.json({
      success: true,
      opportunities
    });
  } catch (error) {
    console.error('Search work error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search work opportunities'
    });
  }
});

// Get recommended work based on user profile
router.get('/recommended', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Build recommendation query based on user's skills and domains
    let query = { status: 'open' };

    if (user.skills && user.skills.length > 0) {
      query.requiredSkills = { $in: user.skills };
    }

    if (user.domains && user.domains.length > 0) {
      query.domain = { $in: user.domains };
    }

    const recommendations = await WorkOpportunity.find(query)
      .populate('postedBy', 'username email')
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({
      success: true,
      recommendations
    });
  } catch (error) {
    console.error('Get recommended work error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch recommended work'
    });
  }
});

// Apply for work opportunity
router.post('/:id/apply', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { coverLetter } = req.body;

    const opportunity = await WorkOpportunity.findById(id);

    if (!opportunity) {
      return res.status(404).json({
        success: false,
        message: 'Work opportunity not found'
      });
    }

    // Check if already applied
    const alreadyApplied = opportunity.applicants.some(
      app => app.user.toString() === req.user.id
    );

    if (alreadyApplied) {
      return res.status(400).json({
        success: false,
        message: 'Already applied to this opportunity'
      });
    }

    opportunity.applicants.push({
      user: req.user.id,
      coverLetter,
      appliedAt: new Date()
    });

    await opportunity.save();

    res.json({
      success: true,
      message: 'Application submitted successfully'
    });
  } catch (error) {
    console.error('Apply for work error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit application'
    });
  }
});

export default router;
