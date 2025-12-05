import express from 'express';
import { authenticateToken } from '../middleware/authMiddleware.js';
import Funding from '../models/Funding.js';

const router = express.Router();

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
    const { startupId, amount, terms, note } = req.body;

    const newFunding = new Funding({
      investor: req.user.id,
      startup: startupId,
      amount,
      terms,
      note,
      status: 'pending'
    });

    await newFunding.save();

    res.status(201).json({
      success: true,
      message: 'Funding payment initiated successfully',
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
