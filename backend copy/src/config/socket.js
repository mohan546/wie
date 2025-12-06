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
