import mongoose from 'mongoose';

const gdRoomSchema = new mongoose.Schema({
  host: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  topic: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  maxParticipants: {
    type: Number,
    default: 10,
    min: 2,
    max: 50
  },
  participants: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  scheduledTime: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: ['open', 'in-progress', 'completed', 'cancelled'],
    default: 'open'
  },
  chatRoomId: {
    type: String,
    default: function () {
      return new mongoose.Types.ObjectId().toString();
    },
    unique: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const GDRoom = mongoose.model('GDRoom', gdRoomSchema);

export default GDRoom;
