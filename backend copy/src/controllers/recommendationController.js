import User from '../models/User.js';
import Work from '../models/Work.js';
import {
  recommendStartupsForExpert,
  recommendExpertsForStartup,
  recommendVCsForStartup,
  recommendStartupsForVC
} from '../utils/recommendationUtils.js';

// @desc    Get recommended experts for startup
// @route   GET /api/recommendations/experts
// @access  Private (Startup only)
export const getRecommendedExperts = async (req, res) => {
  try {
    if (req.user.role !== 'startup') {
      return res.status(403).json({
        success: false,
        message: 'Only startups can access expert recommendations'
      });
    }

    // Fetch all experts/students/freelancers
    const experts = await User.find({
      role: { $in: ['expert', 'student', 'freelancer'] },
      _id: { $ne: req.user._id }
    }).select('username email role skills domains experience');

    // Get recommendations
    const recommendations = recommendExpertsForStartup(req.user, experts, 0.7);

    // Limit to top 10
    const topRecommendations = recommendations.slice(0, 10);

    res.status(200).json({
      success: true,
      count: topRecommendations.length,
      data: topRecommendations
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get recommended VCs for startup
// @route   GET /api/recommendations/vcs
// @access  Private (Startup only)
export const getRecommendedVCs = async (req, res) => {
  try {
    if (req.user.role !== 'startup') {
      return res.status(403).json({
        success: false,
        message: 'Only startups can access VC recommendations'
      });
    }

    // Fetch all VCs
    const vcs = await User.find({
      role: 'vc',
      _id: { $ne: req.user._id }
    }).select('username email investmentSectors investmentExperience preferredCompanySize');

    // Get recommendations
    const recommendations = recommendVCsForStartup(req.user, vcs, 0.6);

    // Limit to top 10
    const topRecommendations = recommendations.slice(0, 10);

    res.status(200).json({
      success: true,
      count: topRecommendations.length,
      data: topRecommendations
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get recommended startups for expert
// @route   GET /api/recommendations/startups
// @access  Private (Expert/Student/Freelancer only)
export const getRecommendedStartupsForExpert = async (req, res) => {
  try {
    if (!['expert', 'student', 'freelancer'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Only experts can access startup recommendations'
      });
    }

    // Fetch all startups
    const startups = await User.find({
      role: 'startup',
      _id: { $ne: req.user._id }
    }).select('username email domains companySize industryRelated');

    // Fetch open work tasks
    const workTasks = await Work.find({
      status: 'Open'
    }).populate('createdBy', '_id');

    // Get recommendations
    const recommendations = recommendStartupsForExpert(req.user, startups, workTasks, 0.6);

    // Limit to top 10
    const topRecommendations = recommendations.slice(0, 10);

    res.status(200).json({
      success: true,
      count: topRecommendations.length,
      data: topRecommendations
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get recommended startups for VC
// @route   GET /api/recommendations/startups
// @access  Private (VC only)
export const getRecommendedStartupsForVC = async (req, res) => {
  try {
    if (req.user.role !== 'vc') {
      return res.status(403).json({
        success: false,
        message: 'Only VCs can access startup recommendations'
      });
    }

    // Fetch all startups
    const startups = await User.find({
      role: 'startup',
      _id: { $ne: req.user._id }
    }).select('username email domains companySize industryRelated companyName');

    // Get recommendations
    const recommendations = recommendStartupsForVC(req.user, startups, 0.7);

    // Limit to top 10
    const topRecommendations = recommendations.slice(0, 10);

    res.status(200).json({
      success: true,
      count: topRecommendations.length,
      data: topRecommendations
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

export default {
  getRecommendedExperts,
  getRecommendedVCs,
  getRecommendedStartupsForExpert,
  getRecommendedStartupsForVC
};
