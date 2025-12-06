import mongoose from 'mongoose';

const pitchRequestSchema = new mongoose.Schema({
  startup: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  vc: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  pitchDeckUrl: {
    type: String,
    required: true
  },
  amountRequested: {
    type: Number,
    required: true,
    min: 0
  },
  briefDescription: {
    type: String,
    required: true,
    maxlength: 1000
  },
  status: {
    type: String,
    enum: ['pending', 'under_review', 'approved', 'rejected', 'negotiating', 'funded'],
    default: 'pending'
  },
  vcResponse: {
    type: String,
    maxlength: 1000
  },
  fundingOffered: {
    type: Number,
    min: 0
  },
  terms: {
    type: String
  },
  conversationId: {
    type: String
  },
  approvedAt: {
    type: Date
  },
  rejectedAt: {
    type: Date
  },
  fundedAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Compound index for queries
pitchRequestSchema.index({ startup: 1, vc: 1, status: 1 });

const PitchRequest = mongoose.model('PitchRequest', pitchRequestSchema);

export default PitchRequest;
