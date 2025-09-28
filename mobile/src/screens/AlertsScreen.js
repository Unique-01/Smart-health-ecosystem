import React from 'react';
import { View, Text } from 'react-native';
import { useWS } from '../contexts/WebSocketContext';

export default function AlertsScreen() {
	const { lastMessage } = useWS();
	return (
		<View style={{ flex: 1, padding: 16 }}>
			<Text style={{ fontSize: 18, fontWeight: '600' }}>Real-time Alerts</Text>
			<Text style={{ marginTop: 12 }}>
				{lastMessage ? JSON.stringify(lastMessage, null, 2) : 'No alerts yet.'}
			</Text>
		</View>
	);
} 