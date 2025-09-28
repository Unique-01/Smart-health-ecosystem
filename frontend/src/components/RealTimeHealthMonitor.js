import React, { useState, useEffect } from 'react';
import { useWebSocket } from '../contexts/WebSocketContext';
import { useAuth } from '../contexts/AuthContext';

const RealTimeHealthMonitor = () => {
  const { user } = useAuth();
  const { isConnected, sendHealthUpdate, sendSymptomReport, sendCrisisAlert } = useWebSocket();
  
  const [healthData, setHealthData] = useState({
    blood_pressure_systolic: '',
    blood_pressure_diastolic: '',
    heart_rate: '',
    temperature: '',
    oxygen_saturation: '',
    pain_level: '0',
    fatigue_level: '0',
    jaundice_level: '0',
    swelling_level: '0',
    hemoglobin_level: ''
  });

  const [symptoms, setSymptoms] = useState({
    chest_pain: false,
    shortness_of_breath: false,
    fever: false,
    headache: false,
    dizziness: false,
    nausea: false,
    vomiting: false,
    abdominal_pain: false,
    joint_pain: false,
    fatigue: false
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastUpdate, setLastUpdate] = useState(null);

  const handleHealthDataChange = (field, value) => {
    setHealthData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSymptomChange = (symptom, checked) => {
    setSymptoms(prev => ({
      ...prev,
      [symptom]: checked
    }));
  };

  const submitHealthUpdate = async () => {
    if (!isConnected) {
      alert('WebSocket not connected. Please check your connection.');
      return;
    }

    setIsSubmitting(true);
    try {
      const success = sendHealthUpdate(healthData);
      if (success) {
        setLastUpdate(new Date().toISOString());
        // Reset form after successful submission
        setHealthData({
          blood_pressure_systolic: '',
          blood_pressure_diastolic: '',
          heart_rate: '',
          temperature: '',
          oxygen_saturation: '',
          pain_level: '0',
          fatigue_level: '0',
          jaundice_level: '0',
          swelling_level: '0',
          hemoglobin_level: ''
        });
      }
    } catch (error) {
      console.error('Error submitting health update:', error);
      alert('Failed to submit health update. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const submitSymptomReport = async () => {
    if (!isConnected) {
      alert('WebSocket not connected. Please check your connection.');
      return;
    }

    setIsSubmitting(true);
    try {
      const success = sendSymptomReport(symptoms);
      if (success) {
        setLastUpdate(new Date().toISOString());
        // Reset symptoms after successful submission
        setSymptoms({
          chest_pain: false,
          shortness_of_breath: false,
          fever: false,
          headache: false,
          dizziness: false,
          nausea: false,
          vomiting: false,
          abdominal_pain: false,
          joint_pain: false,
          fatigue: false
        });
      }
    } catch (error) {
      console.error('Error submitting symptom report:', error);
      alert('Failed to submit symptom report. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const reportCrisis = async () => {
    if (!isConnected) {
      alert('WebSocket not connected. Please check your connection.');
      return;
    }

    const crisisDescription = prompt('Please describe the crisis symptoms:');
    if (crisisDescription) {
      try {
        const success = sendCrisisAlert({
          description: crisisDescription,
          severity: 'high',
          timestamp: new Date().toISOString()
        });
        
        if (success) {
          alert('Crisis alert sent successfully. Healthcare providers have been notified.');
        }
      } catch (error) {
        console.error('Error sending crisis alert:', error);
        alert('Failed to send crisis alert. Please contact healthcare provider directly.');
      }
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Real-Time Health Monitor</h2>
        <div className="flex items-center space-x-2">
          <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
          <span className={`text-sm ${isConnected ? 'text-green-600' : 'text-red-600'}`}>
            {isConnected ? 'Connected' : 'Disconnected'}
          </span>
        </div>
      </div>

      {lastUpdate && (
        <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
          <p className="text-sm text-blue-800">
            Last update: {new Date(lastUpdate).toLocaleString()}
          </p>
        </div>
      )}

      {/* Health Data Input */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">Health Measurements</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Blood Pressure (Systolic)
            </label>
            <input
              type="number"
              value={healthData.blood_pressure_systolic}
              onChange={(e) => handleHealthDataChange('blood_pressure_systolic', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="120"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Blood Pressure (Diastolic)
            </label>
            <input
              type="number"
              value={healthData.blood_pressure_diastolic}
              onChange={(e) => handleHealthDataChange('blood_pressure_diastolic', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="80"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Heart Rate (bpm)
            </label>
            <input
              type="number"
              value={healthData.heart_rate}
              onChange={(e) => handleHealthDataChange('heart_rate', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="72"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Temperature (°C)
            </label>
            <input
              type="number"
              step="0.1"
              value={healthData.temperature}
              onChange={(e) => handleHealthDataChange('temperature', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="36.8"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Oxygen Saturation (%)
            </label>
            <input
              type="number"
              value={healthData.oxygen_saturation}
              onChange={(e) => handleHealthDataChange('oxygen_saturation', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="98"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Hemoglobin (g/dL)
            </label>
            <input
              type="number"
              step="0.1"
              value={healthData.hemoglobin_level}
              onChange={(e) => handleHealthDataChange('hemoglobin_level', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="12.5"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Pain Level (0-10)
            </label>
            <select
              value={healthData.pain_level}
              onChange={(e) => handleHealthDataChange('pain_level', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(level => (
                <option key={level} value={level}>{level}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Fatigue Level (0-10)
            </label>
            <select
              value={healthData.fatigue_level}
              onChange={(e) => handleHealthDataChange('fatigue_level', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(level => (
                <option key={level} value={level}>{level}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Jaundice Level (0-10)
            </label>
            <select
              value={healthData.jaundice_level}
              onChange={(e) => handleHealthDataChange('jaundice_level', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(level => (
                <option key={level} value={level}>{level}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Swelling Level (0-10)
            </label>
            <select
              value={healthData.swelling_level}
              onChange={(e) => handleHealthDataChange('swelling_level', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(level => (
                <option key={level} value={level}>{level}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4">
          <button
            onClick={submitHealthUpdate}
            disabled={!isConnected || isSubmitting}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Submitting...' : 'Submit Health Data'}
          </button>
        </div>
      </div>

      {/* Symptoms Checklist */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">Symptoms Checklist</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {Object.entries(symptoms).map(([symptom, checked]) => (
            <label key={symptom} className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={checked}
                onChange={(e) => handleSymptomChange(symptom, e.target.checked)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700 capitalize">
                {symptom.replace('_', ' ')}
              </span>
            </label>
          ))}
        </div>

        <div className="mt-4">
          <button
            onClick={submitSymptomReport}
            disabled={!isConnected || isSubmitting}
            className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Submitting...' : 'Submit Symptom Report'}
          </button>
        </div>
      </div>

      {/* Crisis Alert */}
      <div className="border-t pt-6">
        <h3 className="text-lg font-semibold text-red-700 mb-4">Emergency Crisis Alert</h3>
        <p className="text-sm text-gray-600 mb-4">
          Use this button if you are experiencing a severe crisis or emergency situation.
          This will immediately notify your healthcare providers.
        </p>
        <button
          onClick={reportCrisis}
          disabled={!isConnected}
          className="w-full bg-red-600 text-white py-3 px-4 rounded-md hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-semibold"
        >
          🚨 Report Crisis Emergency
        </button>
      </div>
    </div>
  );
};

export default RealTimeHealthMonitor; 