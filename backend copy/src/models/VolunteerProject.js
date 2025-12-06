import mongoose from 'mongoose';

const volunteerProjectSchema = new mongoose.Schema({
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  cause: {
    type: String,
    required: true,
    trim: true
  },
  requiredSkills: [{
    type: String,
    trim: true
  }],
  location: {
    type: String,
    trim: true
  },
  duration: {
    type: String,
    trim: true
  },
  commitment: {
    type: String,
    trim: true
  },
  status: {
    type: String,
    enum: ['open', 'in-progress', 'completed', 'cancelled'],
    default: 'open'
  },
  volunteers: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    motivation: String,
    joinedAt: {
      type: Date,
      default: Date.now
    }
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const VolunteerProject = mongoose.model('VolunteerProject', volunteerProjectSchema);

export default VolunteerProject;
