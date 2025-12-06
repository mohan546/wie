import mongoose from 'mongoose';

const fundingSchema = new mongoose.Schema({
  vcId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  startupId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  // Legacy fields for backwards compatibility
  investor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  startup: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  stage: {
    type: String,
    enum: ['Pre-Seed', 'Seed', 'Series A', 'Series B', 'Series C', 'Series D+', 'Bridge', 'Other'],
    default: 'Seed'
  },
  terms: {
    type: String,
    maxlength: 1000
  },
  note: {
    type: String,
    maxlength: 500
  },
  equity: {
    type: Number,
    min: 0,
    max: 100
  },
  valuation: {
    type: Number,
    min: 0
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'accepted', 'disbursed', 'rejected', 'completed', 'cancelled'],
    default: 'pending'
  },
  approvedAt: {
    type: Date,
    index: true
  },
  disbursedAt: {
    type: Date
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

// Compound indexes for efficient querying
fundingSchema.index({ vcId: 1, approvedAt: -1 });
fundingSchema.index({ startupId: 1, approvedAt: -1 });

// Virtual for funding age
fundingSchema.virtual('fundingAge').get(function() {
  const dateToUse = this.approvedAt || this.createdAt;
  if (!dateToUse) return null;
  const days = Math.floor((Date.now() - dateToUse) / (1000 * 60 * 60 * 24));
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
  if (days < 365) return `${Math.floor(days / 30)} months ago`;
  return `${Math.floor(days / 365)} years ago`;
});

// Instance method to format amount
fundingSchema.methods.getFormattedAmount = function() {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    notation: 'compact',
    maximumFractionDigits: 1
  }).format(this.amount);
};

// Static method to get latest fundings for a VC
fundingSchema.statics.getLatestForVC = async function(vcId, limit = 3) {
  return this.find({ 
    $or: [{ vcId }, { investor: vcId }],
    status: { $in: ['approved', 'accepted', 'disbursed', 'completed'] } 
  })
    .populate('startupId startup', 'name email companyName logo industry fundingStage')
    .sort({ approvedAt: -1, createdAt: -1 })
    .limit(limit)
    .lean();
};

// Static method to get total funded amount by VC
fundingSchema.statics.getTotalFundedByVC = async function(vcId) {
  const result = await this.aggregate([
    { 
      $match: { 
        $or: [{ vcId: new mongoose.Types.ObjectId(vcId) }, { investor: new mongoose.Types.ObjectId(vcId) }],
        status: { $in: ['approved', 'accepted', 'disbursed', 'completed'] } 
      } 
    },
    { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } }
  ]);
  return result.length > 0 ? result[0] : { total: 0, count: 0 };
};

// Pre-save hook to maintain backwards compatibility and set approvedAt
fundingSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  
  // Sync legacy fields
  if (this.vcId && !this.investor) {
    this.investor = this.vcId;
  }
  if (this.startupId && !this.startup) {
    this.startup = this.startupId;
  }
  if (this.investor && !this.vcId) {
    this.vcId = this.investor;
  }
  if (this.startup && !this.startupId) {
    this.startupId = this.startup;
  }
  
  // Set approvedAt when status changes to approved/accepted
  if (this.isModified('status') && ['approved', 'accepted'].includes(this.status) && !this.approvedAt) {
    this.approvedAt = new Date();
  }
  
  next();
});

const Funding = mongoose.model('Funding', fundingSchema);

export default Funding;
