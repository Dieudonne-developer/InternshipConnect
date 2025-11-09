import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import io from 'socket.io-client';
import { useAuth } from './AuthContext';
import { useNotifications } from './NotificationContext';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const socketRef = useRef(null);
  const [isConnected, setIsConnected] = useState(false);
  const { isAuthenticated, user } = useAuth();
  const { addNotification } = useNotifications();

  useEffect(() => {
    if (isAuthenticated && user) {
      if (socketRef.current) {
        return; // already connected/initialized
      }
      const token = localStorage.getItem('token');
      
      if (!token) {
        console.warn('No token found for socket connection');
        return;
      }

      // Initialize socket connection with better configuration
      const envUrl = (import.meta.env && import.meta.env.VITE_API_URL) || '';
      let socketUrl;
      if (envUrl) {
        socketUrl = envUrl.replace(/\/$/, '');
      } else if (typeof window !== 'undefined' && /localhost:3000$/i.test(window.location.origin)) {
        socketUrl = 'http://localhost:5000';
      } else {
        socketUrl = window.location.origin;
      }
      socketRef.current = io(socketUrl, {
        auth: {
          token: token
        },
        path: '/socket.io',
        transports: ['websocket', 'polling'], // Allow fallback to polling
        timeout: 20000,
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionAttempts: 5,
        maxReconnectionAttempts: 5
      });

      const socket = socketRef.current;

      // Connection event handlers
      socket.on('connect', () => {
        console.log('Connected to server');
        setIsConnected(true);
      });

      socket.on('disconnect', (reason) => {
        console.log('Disconnected from server:', reason);
        setIsConnected(false);
      });

      socket.on('connect_error', (error) => {
        console.warn('Socket connection error:', error.message);
        setIsConnected(false);
        // Don't show error notifications for connection issues during development
        
        // If authentication error, try to refresh token
        if (error.message.includes('Authentication error')) {
          console.warn('Socket authentication failed, token may be invalid');
        }
      });

      socket.on('reconnect', (attemptNumber) => {
        console.log('Reconnected to server after', attemptNumber, 'attempts');
        setIsConnected(true);
      });

      socket.on('reconnect_error', (error) => {
        console.error('Reconnection error:', error);
      });

      socket.on('reconnect_failed', () => {
        console.error('Failed to reconnect to server');
        setIsConnected(false);
      });

      // Listen for notifications
      socket.on('notification', (notification) => {
        addNotification(notification);
      });

      // Listen for new messages
      socket.on('new_message', (data) => {
        addNotification({
          id: Date.now().toString(),
          type: 'message',
          title: 'New Message',
          message: `You have a new message in conversation ${data.conversationId}`,
          data: data,
          read: false,
          createdAt: new Date().toISOString()
        });
      });

      // Listen for new conversations
      socket.on('new_conversation', (data) => {
        addNotification({
          id: Date.now().toString(),
          type: 'conversation',
          title: 'New Conversation',
          message: 'Someone started a conversation with you',
          data: data,
          read: false,
          createdAt: new Date().toISOString()
        });
      });

      // Listen for application updates
      socket.on('application_update', (data) => {
        addNotification({
          id: Date.now().toString(),
          type: 'application',
          title: 'Application Update',
          message: `Your application status has been updated to: ${data.status}`,
          data: data,
          read: false,
          createdAt: new Date().toISOString()
        });
      });

      // Listen for internship updates
      socket.on('internship_update', (data) => {
        addNotification({
          id: Date.now().toString(),
          type: 'internship',
          title: 'Internship Update',
          message: data.message,
          data: data,
          read: false,
          createdAt: new Date().toISOString()
        });
      });

      // Cleanup on unmount
      return () => {
        if (socket) {
          socket.disconnect();
          setIsConnected(false);
        }
      };
    } else {
      // Disconnect socket if user is not authenticated
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
        setIsConnected(false);
      }
    }
  }, [isAuthenticated, user]);

  const emitEvent = (event, data) => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit(event, data);
    } else {
      console.warn('Socket not connected, cannot emit event:', event);
    }
  };

  const joinRoom = (room) => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit('join-room', room);
    } else {
      console.warn('Socket not connected, cannot join room:', room);
    }
  };

  const leaveRoom = (room) => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit('leave-room', room);
    } else {
      console.warn('Socket not connected, cannot leave room:', room);
    }
  };

  const sendMessage = (conversationId, message, recipientId) => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit('send_message', {
        conversationId,
        message,
        recipientId
      });
    } else {
      console.warn('Socket not connected, cannot send message');
    }
  };

  const startTyping = (conversationId, recipientId) => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit('typing_start', {
        conversationId,
        recipientId
      });
    }
  };

  const stopTyping = (conversationId, recipientId) => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit('typing_stop', {
        conversationId,
        recipientId
      });
    }
  };

  const value = {
    socket: socketRef.current,
    isConnected,
    emitEvent,
    joinRoom,
    leaveRoom,
    sendMessage,
    startTyping,
    stopTyping
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

