import mongoose from 'mongoose';

const fundingSchema = new mongoose.Schema({
  investor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  startup: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  terms: {
    type: String,
    required: true
  },
  note: {
    type: String
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'rejected', 'completed'],
    default: 'pending'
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

fundingSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

const Funding = mongoose.model('Funding', fundingSchema);

export default Funding;
