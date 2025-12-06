import express from 'express';
import { authenticateToken } from '../middleware/authMiddleware.js';
import { protect } from '../middleware/authMiddleware.js';
import Funding from '../models/Funding.js';
import {
  getLatestFundings,
  getAllFundings,
  createFunding,
  getFundingById
} from '../controllers/fundingController.js';

const router = express.Router();

// New controller-based routes
router.get('/latest', protect, getLatestFundings);
router.get('/all', protect, getAllFundings);
router.post('/create', protect, createFunding);
router.get('/details/:id', protect, getFundingById);

// Get user's funding overview (for startups)
router.get('/my-funding', authenticateToken, async (req, res) => {
  try {
    const fundings = await Funding.find({ startup: req.user.id })
      .populate('investor', 'username email')
      .sort({ createdAt: -1 });

    const totalFundRaised = fundings
      .filter(f => f.status === 'completed')
      .reduce((sum, f) => sum + f.amount, 0);

    const uniqueInvestors = [...new Set(fundings.map(f => f.investor?._id?.toString()))].length;
    const rounds = fundings.filter(f => f.status === 'completed').length;

    res.json({
      success: true,
      totalFundRaised,
      investors: uniqueInvestors,
      rounds,
      fundings
    });
  } catch (error) {
    console.error('Get funding error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch funding data'
    });
  }
});

// Send funding payment (for VCs)
router.post('/send-payment', authenticateToken, async (req, res) => {
  try {
    const { startupId, amount, terms, note, stage, equity, valuation } = req.body;

    const newFunding = new Funding({
      investor: req.user.id,
      vcId: req.user.id,
      startup: startupId,
      startupId: startupId,
      amount,
      terms,
      note,
      stage: stage || 'Seed',
      equity,
      valuation,
      status: 'approved', // Changed from 'pending' to 'approved'
      approvedAt: new Date()
    });

    await newFunding.save();

    // Emit socket event for real-time update
    const io = req.app.get('io');
    if (io) {
      io.to(req.user.id).emit('funding_approved', {
        fundingId: newFunding._id,
        startupId,
        amount,
        stage: stage || 'Seed'
      });
    }

    res.status(201).json({
      success: true,
      message: 'Funding payment approved successfully',
      funding: newFunding
    });
  } catch (error) {
    console.error('Send funding error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send funding payment'
    });
  }
});

// Accept/Reject funding (for startups)
router.patch('/:id/status', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const funding = await Funding.findById(id);

    if (!funding) {
      return res.status(404).json({
        success: false,
        message: 'Funding not found'
      });
    }

    if (funding.startup.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    funding.status = status;
    await funding.save();

    res.json({
      success: true,
      message: `Funding ${status}`,
      funding
    });
  } catch (error) {
    console.error('Update funding status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update funding status'
    });
  }
});

export default router;
