import mongoose from 'mongoose';

const pitchSchema = new mongoose.Schema({
  startup: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  vc: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  pitchDeckURL: {
    type: String,
    required: true,
    trim: true
  },
  amountRequested: {
    type: Number,
    required: true,
    min: 0
  },
  briefDescription: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'under-review', 'accepted', 'rejected'],
    default: 'pending'
  },
  feedback: {
    type: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

pitchSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

const Pitch = mongoose.model('Pitch', pitchSchema);

export default Pitch;
