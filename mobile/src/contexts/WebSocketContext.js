import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { useAuth } from './AuthContext';

const WebSocketContext = createContext();
export const useWS = () => useContext(WebSocketContext);

export const WebSocketProvider = ({ children }) => {
	const { token, user, isAuthenticated } = useAuth();
	const [isConnected, setIsConnected] = useState(false);
	const [lastMessage, setLastMessage] = useState(null);
	const wsRef = useRef(null);

	const connect = () => {
		if (!isAuthenticated || !user?.id || !token) return;
		const url = `ws://10.0.2.2:8000/api/v1/websocket/ws/${user.id}?token=${token}`; // Android emulator host
		try {
			wsRef.current = new WebSocket(url);
			wsRef.current.onopen = () => setIsConnected(true);
			wsRef.current.onmessage = (e) => {
				try { setLastMessage(JSON.parse(e.data)); } catch { /* noop */ }
			};
			wsRef.current.onclose = () => setIsConnected(false);
			wsRef.current.onerror = () => setIsConnected(false);
		} catch {}
	};

	const disconnect = () => {
		if (wsRef.current) {
			wsRef.current.close();
			wsRef.current = null;
		}
		setIsConnected(false);
	};

	useEffect(() => {
		if (isAuthenticated) connect(); else disconnect();
		return () => disconnect();
	}, [isAuthenticated, token, user?.id]);

	const send = (payload) => {
		if (wsRef.current && isConnected) {
			try { wsRef.current.send(JSON.stringify(payload)); return true; } catch { return false; }
		}
		return false;
	};

	const sendHealthUpdate = (health_data) => send({ type: 'health_update', health_data, timestamp: new Date().toISOString() });
	const sendSymptomReport = (symptoms) => send({ type: 'symptom_report', symptoms, timestamp: new Date().toISOString() });
	const sendCrisisAlert = (crisis_data) => send({ type: 'crisis_alert', crisis_data, timestamp: new Date().toISOString() });

	return (
		<WebSocketContext.Provider value={{ isConnected, lastMessage, connect, disconnect, sendHealthUpdate, sendSymptomReport, sendCrisisAlert }}>
			{children}
		</WebSocketContext.Provider>
	);
}; 