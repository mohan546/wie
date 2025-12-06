import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      trim: true,
      minlength: [3, 'Username must be at least 3 characters'],
      maxlength: [30, 'Username cannot exceed 30 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        'Please provide a valid email',
      ],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
    },
    role: {
      type: String,
      required: [true, 'Role is required'],
      enum: ['expert', 'startup', 'vc'],
    },
    
    // Fields for Industry Expert / Student / Freelancer
    industryType: {
      type: String,
      required: function() { return this.role === 'expert'; },
    },
    domains: {
      type: [String],
      default: [],
    },
    skills: {
      type: [String],
      default: [],
    },
    expertiseLevel: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert', ''],
    },
    tools: {
      type: [String],
      default: [],
    },
    
    // Fields for Startup / Organisation
    industryRelated: {
      type: String,
      required: function() { return this.role === 'startup'; },
    },
    companySize: {
      type: String,
      enum: ['1-10', '11-50', '51-200', '201-500', '500+', ''],
    },
    
    // Fields for Venture Capitalist
    investmentExperience: {
      type: Number,
      required: function() { return this.role === 'vc'; },
    },
    investmentSectors: {
      type: [String],
      default: [],
    },
    
    // Verification Fields
    verificationStatus: {
      type: String,
      enum: ['pending', 'verified', 'rejected'],
      default: 'pending',
    },
    
    // Expert/Professional/Freelancer verification
    companyId: {
      type: String,
    },
    idCardImage: {
      type: String, // Store file path
    },
    
    // Student verification
    collegeId: {
      type: String,
    },
    studentIdPhoto: {
      type: String, // Store file path
    },
    
    // Industry/Organization verification
    cinNumber: {
      type: String, // Indian CIN number
    },
    
    // Startup verification
    startupIndiaCertificate: {
      type: String, // Store file path
    },
    
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Remove password from JSON output
userSchema.methods.toJSON = function() {
  const user = this.toObject();
  delete user.password;
  return user;
};

const User = mongoose.model('User', userSchema);

export default User;
