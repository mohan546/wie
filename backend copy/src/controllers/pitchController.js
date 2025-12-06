import PitchRequest from '../models/PitchRequest.js';
import Notification from '../models/Notification.js';
import User from '../models/User.js';
import { notifyPitchRequest, notifyFundingApproved, notifyFundingRejected } from '../utils/notificationUtils.js';

// Helper function to generate conversation ID
const getConversationId = (user1Id, user2Id) => {
  const ids = [user1Id.toString(), user2Id.toString()].sort();
  return `${ids[0]}_${ids[1]}`;
};

// @desc    Send pitch request to VC
// @route   POST /api/pitches
// @access  Private (Startup only)
export const sendPitchRequest = async (req, res) => {
  try {
    const { vcId, pitchDeckUrl, amountRequested, briefDescription } = req.body;

    // Verify user is a startup
    if (req.user.role !== 'startup') {
      return res.status(403).json({
        success: false,
        message: 'Only startups can send pitch requests'
      });
    }

    // Verify VC exists and is a VC
    const vc = await User.findById(vcId);
    if (!vc || vc.role !== 'vc') {
      return res.status(404).json({
        success: false,
        message: 'VC not found'
      });
    }

    // Check if pitch already exists
    const existingPitch = await PitchRequest.findOne({
      startup: req.user._id,
      vc: vcId,
      status: { $in: ['pending', 'under_review', 'negotiating'] }
    });

    if (existingPitch) {
      return res.status(400).json({
        success: false,
        message: 'You already have an active pitch request with this VC'
      });
    }

    const conversationId = getConversationId(req.user._id, vcId);

    const pitchRequest = await PitchRequest.create({
      startup: req.user._id,
      vc: vcId,
      pitchDeckUrl,
      amountRequested,
      briefDescription,
      conversationId,
      status: 'pending'
    });

    // Create notification for VC using utility
    try {
      await notifyPitchRequest(pitchRequest, req.user, vc);
    } catch (notifError) {
      console.error('Error sending pitch notification:', notifError);
    }

    const populatedPitch = await PitchRequest.findById(pitchRequest._id)
      .populate('startup', 'username email companySize industryRelated domains')
      .populate('vc', 'username email investmentExperience investmentSectors');

    res.status(201).json({
      success: true,
      data: populatedPitch
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get pitch requests (sent or received)
// @route   GET /api/pitches
// @access  Private
export const getPitchRequests = async (req, res) => {
  try {
    const { type, status } = req.query; // 'sent' or 'received', 'pending' or 'approved'

    let query = {};

    if (type === 'sent') {
      query.startup = req.user._id;
    } else if (type === 'received') {
      query.vc = req.user._id;
    } else {
      // Get all pitches user is involved in
      query.$or = [
        { startup: req.user._id },
        { vc: req.user._id }
      ];
    }

    // Filter by status if provided
    if (status) {
      if (status === 'pending') {
        query.status = 'pending';
      } else if (status === 'approved') {
        query.status = 'approved';
      } else if (status === 'rejected') {
        query.status = 'rejected';
      } else {
        query.status = status;
      }
    }

    const pitches = await PitchRequest.find(query)
      .populate('startup', 'username email companySize industryRelated domains companyName')
      .populate('vc', 'username email investmentExperience investmentSectors')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: pitches.length,
      data: pitches
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update pitch status
// @route   PUT /api/pitches/:id/status
// @access  Private (VC only for approval/rejection)
export const updatePitchStatus = async (req, res) => {
  try {
    const { status, vcResponse, fundingOffered, terms } = req.body;

    const pitch = await PitchRequest.findById(req.params.id);

    if (!pitch) {
      return res.status(404).json({
        success: false,
        message: 'Pitch request not found'
      });
    }

    // Only VC can update status
    if (pitch.vc.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Only the VC can update pitch status'
      });
    }

    pitch.status = status;
    if (vcResponse) pitch.vcResponse = vcResponse;
    if (fundingOffered) pitch.fundingOffered = fundingOffered;
    if (terms) pitch.terms = terms;

    // Set timestamps based on status
    if (status === 'approved') {
      pitch.approvedAt = new Date();
    } else if (status === 'rejected') {
      pitch.rejectedAt = new Date();
    } else if (status === 'funded') {
      pitch.fundedAt = new Date();
    }

    await pitch.save();

    const populatedPitch = await PitchRequest.findById(pitch._id)
      .populate('startup', 'username email companySize industryRelated domains companyName')
      .populate('vc', 'username email investmentExperience investmentSectors');

    // Send appropriate notification based on status
    try {
      if (status === 'approved') {
        await notifyFundingApproved(pitch, req.user, populatedPitch.startup, fundingOffered || pitch.amountRequested);
      } else if (status === 'rejected') {
        await notifyFundingRejected(pitch, req.user, populatedPitch.startup, vcResponse);
      } else {
        // For under_review and negotiating, use generic notification
        await notifyFundingRejected(pitch, req.user, populatedPitch.startup, `Your pitch is now ${status.replace('_', ' ')}`);
      }
    } catch (notifError) {
      console.error('Error sending pitch status notification:', notifError);
    }

    res.status(200).json({
      success: true,
      data: populatedPitch
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get pitch request details
// @route   GET /api/pitches/:id
// @access  Private
export const getPitchDetails = async (req, res) => {
  try {
    const pitch = await PitchRequest.findById(req.params.id)
      .populate('startup', 'username email companySize industryRelated domains')
      .populate('vc', 'username email investmentExperience investmentSectors');

    if (!pitch) {
      return res.status(404).json({
        success: false,
        message: 'Pitch request not found'
      });
    }

    // Verify user is involved in this pitch
    if (
      pitch.startup._id.toString() !== req.user._id.toString() &&
      pitch.vc._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this pitch'
      });
    }

    res.status(200).json({
      success: true,
      data: pitch
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};
