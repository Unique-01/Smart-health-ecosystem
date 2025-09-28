import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { useAuth } from './AuthContext';

const WebSocketContext = createContext();

export const useWebSocket = () => {
  const context = useContext(WebSocketContext);
  if (!context) {
    throw new Error('useWebSocket must be used within a WebSocketProvider');
  }
  return context;
};

export const WebSocketProvider = ({ children }) => {
  const { user, isAuthenticated, token } = useAuth();
  const [isConnected, setIsConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState(null);
  const [connectionStatus, setConnectionStatus] = useState('disconnected');
  const wsRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);
  const reconnectAttempts = useRef(0);
  const maxReconnectAttempts = 5;

  const connect = () => {
    if (!isAuthenticated || !user || !token) {
      return;
    }

    try {
      const wsUrl = `ws://localhost:8000/api/v1/websocket/ws/${user.id}?token=${token}`;
      wsRef.current = new WebSocket(wsUrl);

      wsRef.current.onopen = () => {
        console.log('WebSocket connected');
        setIsConnected(true);
        setConnectionStatus('connected');
        reconnectAttempts.current = 0;
      };

      wsRef.current.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          setLastMessage(data);
          handleIncomingMessage(data);
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };

      wsRef.current.onclose = (event) => {
        console.log('WebSocket disconnected:', event.code, event.reason);
        setIsConnected(false);
        setConnectionStatus('disconnected');
        
        // Attempt to reconnect if not a normal closure
        if (event.code !== 1000 && reconnectAttempts.current < maxReconnectAttempts) {
          scheduleReconnect();
        }
      };

      wsRef.current.onerror = (error) => {
        console.error('WebSocket error:', error);
        setConnectionStatus('error');
      };

    } catch (error) {
      console.error('Error creating WebSocket connection:', error);
      setConnectionStatus('error');
    }
  };

  const scheduleReconnect = () => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
    
    const delay = Math.min(1000 * Math.pow(2, reconnectAttempts.current), 30000);
    reconnectAttempts.current += 1;
    
    reconnectTimeoutRef.current = setTimeout(() => {
      console.log(`Attempting to reconnect (${reconnectAttempts.current}/${maxReconnectAttempts})`);
      connect();
    }, delay);
  };

  const disconnect = () => {
    if (wsRef.current) {
      wsRef.current.close(1000, 'User initiated disconnect');
      wsRef.current = null;
    }
    
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
    
    setIsConnected(false);
    setConnectionStatus('disconnected');
  };

  const sendMessage = (message) => {
    if (wsRef.current && isConnected) {
      try {
        wsRef.current.send(JSON.stringify(message));
        return true;
      } catch (error) {
        console.error('Error sending WebSocket message:', error);
        return false;
      }
    }
    return false;
  };

  const sendHealthUpdate = (healthData) => {
    return sendMessage({
      type: 'health_update',
      health_data: healthData,
      timestamp: new Date().toISOString()
    });
  };

  const sendMedicationLog = (medicationData) => {
    return sendMessage({
      type: 'medication_log',
      medication_data: medicationData,
      timestamp: new Date().toISOString()
    });
  };

  const sendSymptomReport = (symptoms) => {
    return sendMessage({
      type: 'symptom_report',
      symptoms: symptoms,
      timestamp: new Date().toISOString()
    });
  };

  const sendCrisisAlert = (crisisData) => {
    return sendMessage({
      type: 'crisis_alert',
      crisis_data: crisisData,
      timestamp: new Date().toISOString()
    });
  };

  const ping = () => {
    return sendMessage({
      type: 'ping',
      timestamp: new Date().toISOString()
    });
  };

  const handleIncomingMessage = (message) => {
    switch (message.type) {
      case 'health_alert':
        handleHealthAlert(message);
        break;
      case 'medication_reminder':
        handleMedicationReminder(message);
        break;
      case 'crisis_prediction':
        handleCrisisPrediction(message);
        break;
      case 'appointment_update':
        handleAppointmentUpdate(message);
        break;
      case 'educational_content':
        handleEducationalContent(message);
        break;
      case 'connection_status':
        console.log('Connection status:', message.status);
        break;
      case 'pong':
        console.log('Pong received');
        break;
      default:
        console.log('Unknown message type:', message.type);
    }
  };

  const handleHealthAlert = (message) => {
    // Show notification or update UI
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('Health Alert', {
        body: message.message,
        icon: '/logo192.png',
        tag: 'health-alert'
      });
    }
    
    // You can also dispatch events or update context here
    console.log('Health alert received:', message);
  };

  const handleMedicationReminder = (message) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('Medication Reminder', {
        body: `Time to take ${message.medication_name} - ${message.dosage}`,
        icon: '/logo192.png',
        tag: 'medication-reminder'
      });
    }
    
    console.log('Medication reminder received:', message);
  };

  const handleCrisisPrediction = (message) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('Crisis Prediction Alert', {
        body: `Risk Level: ${message.risk_level} - ${message.recommendation}`,
        icon: '/logo192.png',
        tag: 'crisis-alert'
      });
    }
    
    console.log('Crisis prediction received:', message);
  };

  const handleAppointmentUpdate = (message) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('Appointment Update', {
        body: message.details,
        icon: '/logo192.png',
        tag: 'appointment-update'
      });
    }
    
    console.log('Appointment update received:', message);
  };

  const handleEducationalContent = (message) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('New Educational Content', {
        body: `New ${message.content_type}: ${message.title}`,
        icon: '/logo192.png',
        tag: 'educational-content'
      });
    }
    
    console.log('Educational content notification received:', message);
  };

  // Connect when user authenticates
  useEffect(() => {
    if (isAuthenticated && user && token) {
      connect();
    } else {
      disconnect();
    }

    return () => {
      disconnect();
    };
  }, [isAuthenticated, user, token]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      disconnect();
    };
  }, []);

  const value = {
    isConnected,
    connectionStatus,
    lastMessage,
    sendMessage,
    sendHealthUpdate,
    sendMedicationLog,
    sendSymptomReport,
    sendCrisisAlert,
    ping,
    connect,
    disconnect
  };

  return (
    <WebSocketContext.Provider value={value}>
      {children}
    </WebSocketContext.Provider>
  );
}; 