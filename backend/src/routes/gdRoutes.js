import express from 'express';
import { authenticateToken } from '../middleware/authMiddleware.js';
import GDRoom from '../models/GDRoom.js';

const router = express.Router();

// Get all open GD rooms
router.get('/open-rooms', authenticateToken, async (req, res) => {
  try {
    const rooms = await GDRoom.find({ status: 'open' })
      .populate('host', 'username email role')
      .populate('participants', 'username email role')
      .sort({ createdAt: -1 })
      .limit(20);

    res.json({
      success: true,
      rooms
    });
  } catch (error) {
    console.error('Get GD rooms error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch GD rooms'
    });
  }
});

// Create a new GD room
router.post('/create', authenticateToken, async (req, res) => {
  try {
    const { topic, description, maxParticipants, scheduledTime } = req.body;

    const newRoom = new GDRoom({
      host: req.user.id,
      topic,
      description,
      maxParticipants: maxParticipants || 10,
      scheduledTime,
      status: 'open'
    });

    await newRoom.save();

    res.status(201).json({
      success: true,
      message: 'GD room created successfully',
      room: newRoom
    });
  } catch (error) {
    console.error('Create GD room error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create GD room'
    });
  }
});

// Join a GD room
router.post('/:id/join', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const room = await GDRoom.findById(id);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'GD room not found'
      });
    }

    if (room.status !== 'open') {
      return res.status(400).json({
        success: false,
        message: 'This room is not accepting participants'
      });
    }

    if (room.participants.length >= room.maxParticipants) {
      return res.status(400).json({
        success: false,
        message: 'Room is full'
      });
    }

    if (room.participants.includes(req.user.id)) {
      return res.status(400).json({
        success: false,
        message: 'Already joined this room'
      });
    }

    room.participants.push(req.user.id);
    await room.save();

    res.json({
      success: true,
      message: 'Joined GD room successfully'
    });
  } catch (error) {
    console.error('Join GD room error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to join GD room'
    });
  }
});

// Delete a GD room (only host can delete)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const room = await GDRoom.findById(id);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'GD room not found'
      });
    }

    // Only the host can delete the room
    if (room.host.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Only the host can delete this room'
      });
    }

    await GDRoom.findByIdAndDelete(id);

    res.json({
      success: true,
      message: 'GD room deleted successfully'
    });
  } catch (error) {
    console.error('Delete GD room error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete GD room'
    });
  }
});

// Get a specific GD room by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const room = await GDRoom.findById(id)
      .populate('host', 'username email role')
      .populate('participants', 'username email role');

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'GD room not found'
      });
    }

    res.json({
      success: true,
      room
    });
  } catch (error) {
    console.error('Get GD room error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch GD room'
    });
  }
});

// Start a GD session (change status to in-progress)
router.post('/:id/start', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const room = await GDRoom.findById(id);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'GD room not found'
      });
    }

    // Only the host can start the session
    if (room.host.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Only the host can start the session'
      });
    }

    room.status = 'in-progress';
    await room.save();

    res.json({
      success: true,
      message: 'GD session started',
      room
    });
  } catch (error) {
    console.error('Start GD session error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to start GD session'
    });
  }
});

// End a GD session (change status to completed)
router.post('/:id/end', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const room = await GDRoom.findById(id);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'GD room not found'
      });
    }

    // Only the host can end the session
    if (room.host.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Only the host can end the session'
      });
    }

    room.status = 'completed';
    await room.save();

    res.json({
      success: true,
      message: 'GD session ended',
      room
    });
  } catch (error) {
    console.error('End GD session error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to end GD session'
    });
  }
});

export default router;
