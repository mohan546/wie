import express from 'express';
import { authenticateToken } from '../middleware/authMiddleware.js';
import User from '../models/User.js';
import Pitch from '../models/Pitch.js';

const router = express.Router();

// Get recommended VCs for startups
router.get('/recommended', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user || user.role !== 'startup') {
      return res.json({
        success: true,
        recommendations: []
      });
    }

    // Find VCs with matching investment sectors
    let query = { role: 'vc' };

    if (user.industryRelated) {
      query.investmentSectors = user.industryRelated;
    }

    const vcs = await User.find(query)
      .select('-password')
      .limit(6);

    const recommendations = vcs.map(vc => ({
      id: vc._id,
      name: vc.username,
      email: vc.email,
      firm: vc.firm || 'Independent VC',
      sectors: vc.investmentSectors || [],
      investmentExperience: vc.investmentExperience || 0
    }));

    res.json({
      success: true,
      recommendations
    });
  } catch (error) {
    console.error('Get recommended VCs error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch recommended VCs'
    });
  }
});

// Send pitch to VC (for startups)
router.post('/send-pitch', authenticateToken, async (req, res) => {
  try {
    const { pitchDeckURL, amountRequested, briefDescription, vcId } = req.body;

    const newPitch = new Pitch({
      startup: req.user.id,
      vc: vcId,
      pitchDeckURL,
      amountRequested,
      briefDescription,
      status: 'pending'
    });

    await newPitch.save();

    res.status(201).json({
      success: true,
      message: 'Pitch sent successfully',
      pitch: newPitch
    });
  } catch (error) {
    console.error('Send pitch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send pitch'
    });
  }
});

// Get pitches received (for VCs)
router.get('/received-pitches', authenticateToken, async (req, res) => {
  try {
    const pitches = await Pitch.find({ vc: req.user.id })
      .populate('startup', 'username email industryRelated domains companySize')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      pitches
    });
  } catch (error) {
    console.error('Get pitches error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch pitches'
    });
  }
});

// Update pitch status (for VCs)
router.patch('/:id/status', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, feedback } = req.body;

    const pitch = await Pitch.findById(id);

    if (!pitch) {
      return res.status(404).json({
        success: false,
        message: 'Pitch not found'
      });
    }

    if (pitch.vc.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    pitch.status = status;
    if (feedback) pitch.feedback = feedback;
    await pitch.save();

    res.json({
      success: true,
      message: `Pitch ${status}`,
      pitch
    });
  } catch (error) {
    console.error('Update pitch status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update pitch status'
    });
  }
});

export default router;
