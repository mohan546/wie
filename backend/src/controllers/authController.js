import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Generate JWT Token
const generateToken = (id, role, email) => {
  return jwt.sign(
    { id, role, email },
    process.env.JWT_SECRET || 'your_jwt_secret_key_here',
    { expiresIn: '7d' }
  );
};

// @desc    Register new user
// @route   POST /api/auth/signup
// @access  Public
export const signup = async (req, res) => {
  try {
    let { 
      username, 
      email, 
      password, 
      role,
      subRole,
      // Expert fields
      industryType,
      domains,
      skills,
      expertiseLevel,
      tools,
      // Startup fields
      industryRelated,
      companySize,
      // VC fields
      investmentExperience,
      investmentSectors,
      // Verification fields
      companyId,
      collegeId,
      cinNumber
    } = req.body;
    
    // Parse JSON strings from FormData
    try {
      if (typeof domains === 'string') domains = JSON.parse(domains);
      if (typeof skills === 'string') skills = JSON.parse(skills);
      if (typeof tools === 'string') tools = JSON.parse(tools);
      if (typeof investmentSectors === 'string') investmentSectors = JSON.parse(investmentSectors);
    } catch (parseError) {
      console.error('Error parsing arrays:', parseError);
    }

    // Check if user already exists
    const userExists = await User.findOne({ $or: [{ email }, { username }] });
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: userExists.email === email 
          ? 'Email already registered' 
          : 'Username already taken',
      });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user object based on role
    const userData = {
      username,
      email,
      password: hashedPassword,
      role,
    };

    // Add role-specific fields
    if (role === 'expert') {
      userData.industryType = industryType;
      userData.domains = domains || [];
      userData.skills = skills || [];
      userData.expertiseLevel = expertiseLevel;
      userData.tools = tools || [];
      
      // Add verification fields for experts
      if (subRole === 'Student') {
        userData.collegeId = collegeId;
        if (req.files && req.files.studentIdPhoto) {
          userData.studentIdPhoto = req.files.studentIdPhoto[0].path;
        }
      } else {
        // For Professional/Freelancer
        userData.companyId = companyId;
        if (req.files && req.files.idCardImage) {
          userData.idCardImage = req.files.idCardImage[0].path;
        }
      }
    } else if (role === 'startup') {
      userData.industryRelated = industryRelated;
      userData.domains = domains || [];
      userData.companySize = companySize;
      
      // Add verification fields for startups
      if (req.files && req.files.startupIndiaCertificate) {
        userData.startupIndiaCertificate = req.files.startupIndiaCertificate[0].path;
      }
      
      // Check if it's an organization (industry) and add CIN
      if (subRole === 'Industry') {
        userData.cinNumber = cinNumber;
      }
    } else if (role === 'vc') {
      userData.investmentExperience = investmentExperience;
      userData.investmentSectors = investmentSectors || [];
    }
    
    // Set verification status to pending
    userData.verificationStatus = 'pending';

    // Create user
    const user = await User.create(userData);

    // Generate token
    const token = generateToken(user._id, user.role, user.email);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      user: user.toJSON(),
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during signup',
      error: error.message,
    });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password',
      });
    }

    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      });
    }

    // Generate token
    const token = generateToken(user._id, user.role, user.email);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: user.toJSON(),
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login',
      error: error.message,
    });
  }
};

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.status(200).json({
      success: true,
      user: user.toJSON(),
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
export const logout = async (req, res) => {
  try {
    res.status(200).json({
      success: true,
      message: 'Logged out successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error during logout',
      error: error.message,
    });
  }
};
