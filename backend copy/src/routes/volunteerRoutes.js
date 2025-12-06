import express from 'express';
import { authenticateToken } from '../middleware/authMiddleware.js';
import VolunteerProject from '../models/VolunteerProject.js';

const router = express.Router();

// Get recommended volunteer projects
router.get('/recommended', authenticateToken, async (req, res) => {
  try {
    const projects = await VolunteerProject.find({ status: 'open' })
      .populate('organization', 'username email')
      .sort({ createdAt: -1 })
      .limit(6);

    res.json({
      success: true,
      projects
    });
  } catch (error) {
    console.error('Get volunteer projects error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch volunteer projects'
    });
  }
});

// Join volunteer project
router.post('/:id/join', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { motivation } = req.body;

    const project = await VolunteerProject.findById(id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Volunteer project not found'
      });
    }

    // Check if already joined
    const alreadyJoined = project.volunteers.some(
      vol => vol.user.toString() === req.user.id
    );

    if (alreadyJoined) {
      return res.status(400).json({
        success: false,
        message: 'Already joined this project'
      });
    }

    project.volunteers.push({
      user: req.user.id,
      motivation,
      joinedAt: new Date()
    });

    await project.save();

    res.json({
      success: true,
      message: 'Joined volunteer project successfully'
    });
  } catch (error) {
    console.error('Join volunteer project error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to join volunteer project'
    });
  }
});

export default router;
