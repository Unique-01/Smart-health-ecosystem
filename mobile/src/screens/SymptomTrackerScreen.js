import React, { useState } from 'react';
import { View, Text, Switch, Button, ScrollView } from 'react-native';
import { useWS } from '../contexts/WebSocketContext';

const symptomList = [
	'chest_pain',
	'shortness_of_breath',
	'fever',
	'headache',
	'dizziness',
	'nausea',
	'vomiting',
	'abdominal_pain',
	'joint_pain',
	'fatigue'
];

export default function SymptomTrackerScreen() {
	const { isConnected, sendSymptomReport } = useWS();
	const [symptoms, setSymptoms] = useState(Object.fromEntries(symptomList.map(k => [k, false])));

	const toggle = (key) => setSymptoms(prev => ({ ...prev, [key]: !prev[key] }));

	return (
		<ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
			<Text style={{ fontSize: 18, fontWeight: '600' }}>Symptoms</Text>
			{symptomList.map(key => (
				<View key={key} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
					<Text style={{ textTransform: 'capitalize' }}>{key.replace('_', ' ')}</Text>
					<Switch value={symptoms[key]} onValueChange={() => toggle(key)} />
				</View>
			))}
			<Button title={isConnected ? 'Submit Symptoms' : 'Not Connected'} disabled={!isConnected} onPress={() => sendSymptomReport(symptoms)} />
		</ScrollView>
	);
} 