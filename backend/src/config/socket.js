import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';

let io;
const userSockets = new Map(); // Map of userId -> socketId

export const initializeSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.FRONTEND_URL || "http://localhost:3001",
      methods: ["GET", "POST"],
      credentials: true
    }
  });

  // Middleware to authenticate socket connections
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth.token;

      if (!token) {
        return next(new Error('Authentication error'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      next();
    } catch (error) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`✅ User connected: ${socket.userId}`);

    // Store user's socket connection
    userSockets.set(socket.userId, socket.id);

    // Join user to their personal room
    socket.join(socket.userId);

    // Handle user coming online
    socket.on('user:online', () => {
      userSockets.set(socket.userId, socket.id);
      console.log(`👤 User ${socket.userId} is online`);
    });

    // Handle disconnection
    socket.on('disconnect', () => {
      console.log(`❌ User disconnected: ${socket.userId}`);
      userSockets.delete(socket.userId);
    });

    // Handle typing indicators (optional)
    socket.on('typing:start', ({ recipientId }) => {
      io.to(recipientId).emit('user:typing', { userId: socket.userId });
    });

    socket.on('typing:stop', ({ recipientId }) => {
      io.to(recipientId).emit('user:stopped-typing', { userId: socket.userId });
    });

    // Handle mark notification as read
    socket.on('notification:read', ({ notificationId }) => {
      console.log(`📬 Notification ${notificationId} marked as read by ${socket.userId}`);
    });

    // ========== VIDEO GROUP DISCUSSION (WebRTC Signaling) ==========

    // Join a GD video room
    socket.on('gd:join-room', ({ roomId }) => {
      socket.join(`gd-room-${roomId}`);
      console.log(`📹 User ${socket.userId} joined GD video room: ${roomId}`);

      // Notify other participants that a new user joined
      socket.to(`gd-room-${roomId}`).emit('gd:user-joined', {
        userId: socket.userId
      });
    });

    // Relay WebRTC offer to a specific peer
    socket.on('gd:offer', ({ roomId, targetUserId, offer }) => {
      console.log(`📤 Relaying offer from ${socket.userId} to ${targetUserId}`);
      io.to(targetUserId).emit('gd:offer', {
        fromUserId: socket.userId,
        roomId,
        offer
      });
    });

    // Relay WebRTC answer to a specific peer
    socket.on('gd:answer', ({ roomId, targetUserId, answer }) => {
      console.log(`📤 Relaying answer from ${socket.userId} to ${targetUserId}`);
      io.to(targetUserId).emit('gd:answer', {
        fromUserId: socket.userId,
        roomId,
        answer
      });
    });

    // Relay ICE candidates
    socket.on('gd:ice-candidate', ({ roomId, targetUserId, candidate }) => {
      io.to(targetUserId).emit('gd:ice-candidate', {
        fromUserId: socket.userId,
        roomId,
        candidate
      });
    });

    // Leave GD video room
    socket.on('gd:leave-room', ({ roomId }) => {
      socket.leave(`gd-room-${roomId}`);
      console.log(`👋 User ${socket.userId} left GD video room: ${roomId}`);

      // Notify other participants
      socket.to(`gd-room-${roomId}`).emit('gd:user-left', {
        userId: socket.userId
      });
    });

    // Toggle audio/video status
    socket.on('gd:toggle-media', ({ roomId, mediaType, enabled }) => {
      socket.to(`gd-room-${roomId}`).emit('gd:media-toggled', {
        userId: socket.userId,
        mediaType,
        enabled
      });
    });
  });

  return io;
};

export const getIO = () => {
  if (!io) {
    throw new Error('Socket.io not initialized!');
  }
  return io;
};

export const emitToUser = (userId, event, data) => {
  if (!io) {
    console.error('Socket.io not initialized');
    return;
  }

  io.to(userId.toString()).emit(event, data);
  console.log(`📤 Emitted ${event} to user ${userId}`);
};

export const isUserOnline = (userId) => {
  return userSockets.has(userId.toString());
};

export default { initializeSocket, getIO, emitToUser, isUserOnline };
