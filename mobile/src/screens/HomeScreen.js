import React, { useState } from 'react';
import { View, Text, Button, TextInput } from 'react-native';
import { useAuth } from '../contexts/AuthContext';

export default function HomeScreen({ navigation }) {
	const { isAuthenticated, loginWithToken, logout } = useAuth();
	const [token, setToken] = useState('');
	const [userId, setUserId] = useState('');

	return (
		<View style={{ flex: 1, padding: 16, gap: 12 }}>
			<Text style={{ fontSize: 20, fontWeight: '600' }}>Smart Health Mobile</Text>
			{!isAuthenticated ? (
				<View style={{ gap: 8 }}>
					<TextInput placeholder="API Token" value={token} onChangeText={setToken} style={{ borderWidth: 1, padding: 8, borderRadius: 6 }} />
					<TextInput placeholder="User ID" value={userId} onChangeText={setUserId} keyboardType="numeric" style={{ borderWidth: 1, padding: 8, borderRadius: 6 }} />
					<Button title="Set Credentials" onPress={() => loginWithToken(token, userId)} />
				</View>
			) : (
				<View style={{ gap: 8 }}>
					<Button title="Symptom Tracker" onPress={() => navigation.navigate('SymptomTracker')} />
					<Button title="Alerts" onPress={() => navigation.navigate('Alerts')} />
					<Button title="Medications" onPress={() => navigation.navigate('Medications')} />
					<Button color="red" title="Logout" onPress={logout} />
				</View>
			)}
		</View>
	);
} 