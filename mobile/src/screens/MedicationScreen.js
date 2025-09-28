import React from 'react';
import { View, Text } from 'react-native';

export default function MedicationScreen() {
	return (
		<View style={{ flex: 1, padding: 16 }}>
			<Text style={{ fontSize: 18, fontWeight: '600' }}>Medications</Text>
			<Text style={{ marginTop: 8 }}>Your prescribed medications and reminders will appear here.</Text>
		</View>
	);
} 