import React, { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import io from 'socket.io-client';

const SocketContext = createContext();

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    // Provide a safe fallback when no provider is present
    return {
      socket: null,
      isConnected: false,
      messages: [],
      notifications: [],
      sendMessage: () => {},
      joinRoom: () => {},
      leaveRoom: () => {},
    };
  }
  return context;
};

export const SocketProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [messages, setMessages] = useState([]);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (isAuthenticated && user) {
      // Initialize socket connection with fallback
      const newSocket = io('http://localhost:8000', {
        auth: {
          token: localStorage.getItem('access_token'),
        },
        transports: ['polling', 'websocket'], // Try polling first, then websocket
        timeout: 5000,
        forceNew: true,
        autoConnect: false, // Don't auto-connect, we'll handle it manually
      });

      newSocket.on('connect', () => {
        console.log('Socket connected');
        setIsConnected(true);
      });

      newSocket.on('disconnect', () => {
        console.log('Socket disconnected');
        setIsConnected(false);
      });

      newSocket.on('connect_error', (error) => {
        console.log('Socket connection error:', error);
        setIsConnected(false);
        // Don't show error to user since backend doesn't support WebSocket yet
      });

      newSocket.on('message', (message) => {
        setMessages((prev) => [...prev, message]);
      });

      newSocket.on('notification', (notification) => {
        setNotifications((prev) => [...prev, notification]);
      });

      newSocket.on('health_alert', (alert) => {
        // Handle health alerts
        console.log('Health alert received:', alert);
      });

      newSocket.on('medication_reminder', (reminder) => {
        // Handle medication reminders
        console.log('Medication reminder:', reminder);
      });

      setSocket(newSocket);

      // Try to connect, but don't fail if backend doesn't support WebSocket
      try {
        newSocket.connect();
      } catch (error) {
        console.log('WebSocket not supported by backend yet:', error);
      }

      return () => {
        if (newSocket) {
          newSocket.close();
        }
      };
    }
  }, [isAuthenticated, user]);

  const sendMessage = (message) => {
    if (socket && isConnected) {
      socket.emit('send_message', message);
    }
  };

  const joinRoom = (roomId) => {
    if (socket && isConnected) {
      socket.emit('join_room', roomId);
    }
  };

  const leaveRoom = (roomId) => {
    if (socket && isConnected) {
      socket.emit('leave_room', roomId);
    }
  };

  const value = {
    socket,
    isConnected,
    messages,
    notifications,
    sendMessage,
    joinRoom,
    leaveRoom,
  };

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}; 