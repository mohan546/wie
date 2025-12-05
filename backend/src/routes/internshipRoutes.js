import express from 'express';
import { authenticateToken } from '../middleware/authMiddleware.js';
import Internship from '../models/Internship.js';
import User from '../models/User.js';

const router = express.Router();

// Get recommended internships for students
router.get('/student-recommended', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Only show internships to students
    if (user.expertiseLevel !== 'student') {
      return res.json({
        success: true,
        internships: []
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

    const internships = await Internship.find(query)
      .populate('company', 'username email')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      success: true,
      internships
    });
  } catch (error) {
    console.error('Get recommended internships error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch recommended internships'
    });
  }
});

// Apply for internship
router.post('/:id/apply', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { resume, coverLetter } = req.body;

    const internship = await Internship.findById(id);

    if (!internship) {
      return res.status(404).json({
        success: false,
        message: 'Internship not found'
      });
    }

    // Check if already applied
    const alreadyApplied = internship.applicants.some(
      app => app.user.toString() === req.user.id
    );

    if (alreadyApplied) {
      return res.status(400).json({
        success: false,
        message: 'Already applied to this internship'
      });
    }

    internship.applicants.push({
      user: req.user.id,
      resume,
      coverLetter,
      appliedAt: new Date()
    });

    await internship.save();

    res.json({
      success: true,
      message: 'Application submitted successfully'
    });
  } catch (error) {
    console.error('Apply for internship error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit application'
    });
  }
});

export default router;
