import User from '../models/User.js';
import bcrypt from 'bcryptjs';

// Get current user profile
export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      user
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch profile',
      error: error.message
    });
  }
};

// Update user profile
export const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const updates = req.body;

    // Fields that cannot be updated
    const protectedFields = ['_id', 'email', 'role', 'createdAt', 'updatedAt'];
    protectedFields.forEach(field => delete updates[field]);

    // If password is being updated, hash it
    if (updates.password) {
      if (updates.password.length < 8) {
        return res.status(400).json({
          success: false,
          message: 'Password must be at least 8 characters'
        });
      }
      const salt = await bcrypt.genSalt(10);
      updates.password = await bcrypt.hash(updates.password, salt);
    }

    // Find user and validate role-specific fields
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Validate role-specific updates
    if (user.role === 'expert') {
      // For experts: industryType, domains, skills, expertiseLevel, tools
      const allowedFields = ['username', 'password', 'industryType', 'domains', 'skills', 'expertiseLevel', 'tools'];
      Object.keys(updates).forEach(key => {
        if (!allowedFields.includes(key)) {
          delete updates[key];
        }
      });
    } else if (user.role === 'startup') {
      // For startups: industryRelated, domains, companySize
      const allowedFields = ['username', 'password', 'industryRelated', 'domains', 'companySize'];
      Object.keys(updates).forEach(key => {
        if (!allowedFields.includes(key)) {
          delete updates[key];
        }
      });
    } else if (user.role === 'vc') {
      // For VCs: investmentExperience, investmentSectors
      const allowedFields = ['username', 'password', 'investmentExperience', 'investmentSectors'];
      Object.keys(updates).forEach(key => {
        if (!allowedFields.includes(key)) {
          delete updates[key];
        }
      });
    }

    // Update user
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: updates },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: updatedUser
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile',
      error: error.message
    });
  }
};
