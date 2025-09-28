import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthProvider } from './src/contexts/AuthContext';
import { WebSocketProvider } from './src/contexts/WebSocketContext';
import HomeScreen from './src/screens/HomeScreen';
import SymptomTrackerScreen from './src/screens/SymptomTrackerScreen';
import AlertsScreen from './src/screens/AlertsScreen';
import MedicationScreen from './src/screens/MedicationScreen';

const Stack = createNativeStackNavigator();

export default function App() {
	return (
		<AuthProvider>
			<WebSocketProvider>
				<NavigationContainer>
					<Stack.Navigator>
						<Stack.Screen name="Home" component={HomeScreen} />
						<Stack.Screen name="SymptomTracker" component={SymptomTrackerScreen} options={{ title: 'Symptom Tracker' }} />
						<Stack.Screen name="Alerts" component={AlertsScreen} />
						<Stack.Screen name="Medications" component={MedicationScreen} />
					</Stack.Navigator>
				</NavigationContainer>
			</WebSocketProvider>
		</AuthProvider>
	);
} 