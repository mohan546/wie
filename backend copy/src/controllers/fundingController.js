import Funding from '../models/Funding.js';
import User from '../models/User.js';

// @desc    Get latest 3 fundings for a VC
// @route   GET /api/fundings/latest
// @access  Private (VC only)
export const getLatestFundings = async (req, res) => {
  try {
    const vcId = req.user.id;

    // Verify user is a VC
    if (req.user.role !== 'vc') {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied. Only VCs can view funding history.' 
      });
    }

    // Get latest 3 approved fundings
    const fundings = await Funding.getLatestForVC(vcId, 3);

    // Format the response
    const formattedFundings = fundings.map(funding => {
      const startup = funding.startupId || funding.startup;
      return {
        _id: funding._id,
        startup: {
          _id: startup?._id,
          name: startup?.companyName || startup?.name || 'Unknown Startup',
          email: startup?.email,
          logo: startup?.logo,
          industry: startup?.industry,
          fundingStage: startup?.fundingStage
        },
        amount: funding.amount,
        formattedAmount: new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD',
          notation: 'compact',
          maximumFractionDigits: 1
        }).format(funding.amount),
        stage: funding.stage || 'Seed',
        status: funding.status,
        approvedAt: funding.approvedAt || funding.createdAt,
        fundingAge: (() => {
          const dateToUse = funding.approvedAt || funding.createdAt;
          if (!dateToUse) return null;
          const days = Math.floor((Date.now() - new Date(dateToUse)) / (1000 * 60 * 60 * 24));
          if (days === 0) return 'Today';
          if (days === 1) return 'Yesterday';
          if (days < 7) return `${days} days ago`;
          if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
          if (days < 365) return `${Math.floor(days / 30)} months ago`;
          return `${Math.floor(days / 365)} years ago`;
        })(),
        terms: funding.terms,
        note: funding.note,
        equity: funding.equity,
        valuation: funding.valuation
      };
    });

    // Get total funding stats
    const stats = await Funding.getTotalFundedByVC(vcId);

    res.status(200).json({
      success: true,
      count: formattedFundings.length,
      totalFunded: stats.total,
      totalCount: stats.count,
      fundings: formattedFundings
    });

  } catch (error) {
    console.error('Error fetching latest fundings:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch funding history', 
      error: error.message 
    });
  }
};

// @desc    Get all fundings for a VC (paginated)
// @route   GET /api/fundings/all
// @access  Private (VC only)
export const getAllFundings = async (req, res) => {
  try {
    const vcId = req.user.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    if (req.user.role !== 'vc') {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied. Only VCs can view funding history.' 
      });
    }

    const fundings = await Funding.find({ 
      $or: [{ vcId }, { investor: vcId }],
      status: { $in: ['approved', 'accepted', 'disbursed', 'completed'] }
    })
      .populate('startupId startup', 'name email companyName logo industry fundingStage')
      .sort({ approvedAt: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    const total = await Funding.countDocuments({ 
      $or: [{ vcId }, { investor: vcId }],
      status: { $in: ['approved', 'accepted', 'disbursed', 'completed'] }
    });

    res.status(200).json({
      success: true,
      count: fundings.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      fundings
    });

  } catch (error) {
    console.error('Error fetching all fundings:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch fundings', 
      error: error.message 
    });
  }
};

// @desc    Create new funding record
// @route   POST /api/fundings
// @access  Private (VC only)
export const createFunding = async (req, res) => {
  try {
    const vcId = req.user.id;
    const { startupId, amount, stage, terms, note, equity, valuation } = req.body;

    if (req.user.role !== 'vc') {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied. Only VCs can create funding records.' 
      });
    }

    // Validate startup exists
    const startup = await User.findById(startupId);
    if (!startup || startup.role !== 'startup') {
      return res.status(404).json({ 
        success: false, 
        message: 'Startup not found.' 
      });
    }

    // Create funding record
    const funding = await Funding.create({
      vcId,
      startupId,
      investor: vcId, // For backwards compatibility
      startup: startupId, // For backwards compatibility
      amount,
      stage: stage || 'Seed',
      terms,
      note,
      equity,
      valuation,
      status: 'approved',
      approvedAt: new Date()
    });

    // Populate startup details
    await funding.populate('startupId', 'name email companyName logo industry fundingStage');

    res.status(201).json({
      success: true,
      message: 'Funding record created successfully',
      funding
    });

  } catch (error) {
    console.error('Error creating funding:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to create funding record', 
      error: error.message 
    });
  }
};

// @desc    Get funding by ID
// @route   GET /api/fundings/:id
// @access  Private
export const getFundingById = async (req, res) => {
  try {
    const funding = await Funding.findById(req.params.id)
      .populate('vcId investor', 'name email companyName')
      .populate('startupId startup', 'name email companyName logo industry fundingStage');

    if (!funding) {
      return res.status(404).json({ 
        success: false, 
        message: 'Funding not found' 
      });
    }

    // Check authorization
    const userId = req.user.id;
    const vcId = funding.vcId?._id || funding.investor?._id;
    const startupId = funding.startupId?._id || funding.startup?._id;

    if (userId.toString() !== vcId?.toString() && userId.toString() !== startupId?.toString()) {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied' 
      });
    }

    res.status(200).json({
      success: true,
      funding
    });

  } catch (error) {
    console.error('Error fetching funding:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch funding', 
      error: error.message 
    });
  }
};
