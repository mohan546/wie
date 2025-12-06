import express from 'express';
import { authenticateToken } from '../middleware/authMiddleware.js';
import WorkOpportunity from '../models/WorkOpportunity.js';
import User from '../models/User.js';
import {
  createWork,
  getAllOpenWorks,
  getMyWorks,
  getAssignedWorks,
  acceptWork,
  submitWork,
  completeWork,
  deleteWork
} from '../controllers/workController.js';
import { protect } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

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

// NEW WORK TASK ROUTES
// Upload file
router.post('/tasks/upload', protect, upload.single('file'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }
    
    res.json({
      success: true,
      fileUrl: `/uploads/${req.file.filename}`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'File upload failed'
    });
  }
});

// Create work task (startup only)
router.post('/tasks/create', protect, createWork);

// Get all open work tasks (available for experts, students, freelancers)
router.get('/tasks/open', protect, getAllOpenWorks);

// Get work tasks created by logged-in startup
router.get('/tasks/my-works', protect, getMyWorks);

// Get work tasks assigned to logged-in user
router.get('/tasks/assigned', protect, getAssignedWorks);

// Accept a work task
router.post('/tasks/:id/accept', protect, acceptWork);

// Submit work completion
router.post('/tasks/:id/submit', protect, submitWork);

// Mark work as completed
router.post('/tasks/:id/complete', protect, completeWork);

// Delete work task
router.delete('/tasks/:id', protect, deleteWork);

export default router;
