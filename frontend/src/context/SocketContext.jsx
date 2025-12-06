import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { io } from 'socket.io-client';

const SocketContext = createContext(null);

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const socketRef = useRef(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    
    if (!token) {
      console.log('No token found, skipping socket connection');
      return;
    }

    // Initialize socket connection
    const newSocket = io(import.meta.env.VITE_API_URL || 'http://localhost:5000', {
      auth: {
        token: token
      },
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5
    });

    socketRef.current = newSocket;
    setSocket(newSocket);

    // Connection event handlers
    newSocket.on('connect', () => {
      console.log('✅ Socket connected:', newSocket.id);
      setIsConnected(true);
      newSocket.emit('user:online');
    });

    newSocket.on('disconnect', () => {
      console.log('❌ Socket disconnected');
      setIsConnected(false);
    });

    newSocket.on('connect_error', (error) => {
      console.error('❌ Socket connection error:', error.message);
      setIsConnected(false);
    });

    // Listen for new notifications
    newSocket.on('notification:new', (notification) => {
      console.log('🔔 New notification received:', notification);
      setNotifications(prev => [notification, ...prev]);
      
      // Play notification sound
      playNotificationSound();
    });

    // Listen for new messages
    newSocket.on('message:new', (message) => {
      console.log('💬 New message received:', message);
    });

    // Listen for new work posted
    newSocket.on('new_work_posted', (payload) => {
      console.log('🆕 New work posted:', payload);
      
      // Create a notification object to add to the list
      const workNotification = {
        id: Date.now(),
        type: 'new_work_posted',
        title: `New Work: ${payload.title}`,
        message: payload.message,
        createdAt: payload.createdAt,
        read: false,
        data: {
          workId: payload.workId,
          startupId: payload.startupId
        }
      };
      
      setNotifications(prev => [workNotification, ...prev]);
      
      // Play notification sound
      playNotificationSound();
      
      // Dispatch custom event for components to listen to
      window.dispatchEvent(new CustomEvent('workPosted', { detail: payload }));
    });

    // Cleanup on unmount
    return () => {
      console.log('🔌 Disconnecting socket');
      newSocket.disconnect();
    };
  }, []);

  const playNotificationSound = () => {
    try {
      // Create a simple notification beep
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.value = 800;
      oscillator.type = 'sine';
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);
    } catch (error) {
      console.error('Error playing sound:', error);
    }
  };

  const emitTypingStart = (recipientId) => {
    if (socket && isConnected) {
      socket.emit('typing:start', { recipientId });
    }
  };

  const emitTypingStop = (recipientId) => {
    if (socket && isConnected) {
      socket.emit('typing:stop', { recipientId });
    }
  };

  const markNotificationRead = (notificationId) => {
    if (socket && isConnected) {
      socket.emit('notification:read', { notificationId });
    }
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  const value = {
    socket,
    isConnected,
    notifications,
    clearNotifications,
    emitTypingStart,
    emitTypingStop,
    markNotificationRead
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};

export default SocketContext;
