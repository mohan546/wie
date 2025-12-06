import mongoose from 'mongoose';

const workSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please provide a title for the work'],
    trim: true,
    maxlength: [100, 'Title cannot be more than 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Please provide a description'],
    maxlength: [2000, 'Description cannot be more than 2000 characters']
  },
  skillsRequired: [{
    type: String,
    trim: true
  }],
  budget: {
    type: Number,
    min: [0, 'Budget cannot be negative']
  },
  dueDate: {
    type: Date,
    required: [true, 'Please provide a due date']
  },
  fileUrl: {
    type: String
  },
  status: {
    type: String,
    enum: ['Open', 'Assigned', 'Submitted', 'Completed'],
    default: 'Open'
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  submissionUrl: {
    type: String
  },
  submissionNotes: {
    type: String,
    maxlength: [1000, 'Submission notes cannot be more than 1000 characters']
  },
  submittedAt: {
    type: Date
  },
  completedAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Index for faster queries
workSchema.index({ status: 1, createdAt: -1 });
workSchema.index({ createdBy: 1 });
workSchema.index({ assignedTo: 1 });

const Work = mongoose.model('Work', workSchema);

export default Work;
