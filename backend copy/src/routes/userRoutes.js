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

// Search VCs (for startups)
router.get('/search-vcs', authenticateToken, async (req, res) => {
  try {
    const { searchTerm, investmentSectors, minExperience } = req.query;

    let query = { role: 'vc' };

    if (searchTerm) {
      query.$or = [
        { username: { $regex: searchTerm, $options: 'i' } },
        { email: { $regex: searchTerm, $options: 'i' } }
      ];
    }

    if (investmentSectors) {
      const sectorsArray = Array.isArray(investmentSectors) ? investmentSectors : [investmentSectors];
      query.investmentSectors = { $in: sectorsArray };
    }

    if (minExperience) {
      query.investmentExperience = { $gte: parseInt(minExperience) };
    }

    const vcs = await User.find(query)
      .select('-password')
      .limit(50);

    res.json({
      success: true,
      vcs
    });
  } catch (error) {
    console.error('Search VCs error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search VCs'
    });
  }
});

// Get all VCs (for startups - no filters, all profiles)
router.get('/all-vcs', authenticateToken, async (req, res) => {
  try {
    const vcs = await User.find({ role: 'vc' })
      .select('-password')
      .sort({ createdAt: -1 }) // Most recent first
      .lean();

    // Format the response
    const formattedVCs = vcs.map(vc => ({
      _id: vc._id,
      name: vc.companyName || vc.name || vc.username,
      username: vc.username,
      email: vc.email,
      logo: vc.logo || vc.profilePicture,
      investmentSectors: vc.investmentSectors || [],
      investmentExperience: vc.investmentExperience || 0,
      fundingRange: vc.fundingRange || { min: 0, max: 0 },
      bio: vc.bio || vc.description,
      location: vc.location,
      portfolio: vc.portfolio || [],
      website: vc.website
    }));

    res.json({
      success: true,
      count: formattedVCs.length,
      vcs: formattedVCs
    });
  } catch (error) {
    console.error('Get all VCs error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch VCs'
    });
  }
});

// Get single VC profile by ID (detailed view)
router.get('/vc/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const vc = await User.findOne({ _id: id, role: 'vc' })
      .select('-password')
      .lean();

    if (!vc) {
      return res.status(404).json({
        success: false,
        message: 'VC not found'
      });
    }

    // Format the detailed response
    const vcProfile = {
      _id: vc._id,
      name: vc.companyName || vc.name || vc.username,
      username: vc.username,
      email: vc.email,
      phone: vc.phone,
      logo: vc.logo || vc.profilePicture,
      investmentSectors: vc.investmentSectors || [],
      investmentExperience: vc.investmentExperience || 0,
      fundingRange: vc.fundingRange || { min: 0, max: 0 },
      fundingStages: vc.fundingStages || ['Seed', 'Series A'],
      bio: vc.bio || vc.description,
      description: vc.description || vc.bio,
      location: vc.location,
      portfolio: vc.portfolio || [],
      pastInvestments: vc.pastInvestments || [],
      website: vc.website,
      linkedIn: vc.linkedIn,
      twitter: vc.twitter,
      createdAt: vc.createdAt,
      profileCompletion: vc.profileCompletion || 0
    };

    res.json({
      success: true,
      vc: vcProfile
    });
  } catch (error) {
    console.error('Get VC profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch VC profile'
    });
  }
});

// Search startups (for VCs)
router.get('/search-startups', authenticateToken, async (req, res) => {
  try {
    const { searchTerm, industryRelated, domains, companySize } = req.query;

    let query = { role: 'startup' };

    if (searchTerm) {
      query.$or = [
        { username: { $regex: searchTerm, $options: 'i' } },
        { email: { $regex: searchTerm, $options: 'i' } }
      ];
    }

    if (industryRelated) {
      query.industryRelated = { $regex: industryRelated, $options: 'i' };
    }

    if (domains) {
      const domainsArray = Array.isArray(domains) ? domains : [domains];
      query.domains = { $in: domainsArray };
    }

    if (companySize) {
      query.companySize = companySize;
    }

    const startups = await User.find(query)
      .select('-password')
      .limit(50);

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

// Get recommended VCs for startup
router.get('/recommended-vcs', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'startup') {
      return res.status(403).json({
        success: false,
        message: 'Only startups can get VC recommendations'
      });
    }

    const startup = req.user;
    let query = { role: 'vc' };

    // Match by investment sectors with startup domains
    if (startup.domains && startup.domains.length > 0) {
      query.investmentSectors = { $in: startup.domains };
    }

    const vcs = await User.find(query)
      .select('-password')
      .limit(20);

    res.json({
      success: true,
      vcs
    });
  } catch (error) {
    console.error('Get recommended VCs error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get recommended VCs'
    });
  }
});

// Get job recommendations for experts
router.get('/recommended-jobs', authenticateToken, async (req, res) => {
  try {
    const Work = (await import('../models/Work.js')).default;
    
    if (!['expert', 'student', 'freelancer'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Only experts, students, and freelancers can get job recommendations'
      });
    }

    const user = req.user;
    let query = { status: 'Open' };

    // Match by skills
    if (user.skills && user.skills.length > 0) {
      query.skillsRequired = { $in: user.skills };
    }

    const jobs = await Work.find(query)
      .populate('createdBy', 'username email companySize industryRelated')
      .sort('-createdAt')
      .limit(20);

    res.json({
      success: true,
      count: jobs.length,
      jobs
    });
  } catch (error) {
    console.error('Get recommended jobs error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get recommended jobs'
    });
  }
});

export default router;

