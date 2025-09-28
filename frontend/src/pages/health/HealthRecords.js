import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import {
  PlusIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  CalendarIcon,
  HeartIcon,
  ScaleIcon,
  ExclamationTriangleIcon,
} from '@heroicons/react/24/outline';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';

const HealthRecords = () => {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [filter, setFilter] = useState('all');

  // Mock data for demonstration
  const mockRecords = [
    {
      id: 1,
      date: '2024-01-15',
      type: 'vitals',
      bloodPressure: '120/80',
      heartRate: 72,
      temperature: 98.6,
      weight: 70,
      notes: 'Regular checkup, all vitals normal',
      doctor: 'Dr. Smith',
    },
    {
      id: 2,
      date: '2024-01-10',
      type: 'crisis',
      symptoms: ['Pain in chest', 'Fatigue', 'Shortness of breath'],
      severity: 'moderate',
      treatment: 'Pain medication, rest, increased fluids',
      notes: 'Crisis episode managed at home',
      doctor: 'Dr. Johnson',
    },
    {
      id: 3,
      date: '2024-01-05',
      type: 'lab',
      hemoglobin: 8.5,
      whiteBloodCells: 12000,
      platelets: 250000,
      notes: 'Hemoglobin levels low, monitoring required',
      doctor: 'Dr. Williams',
    },
  ];

  const chartData = [
    { date: 'Jan 1', hemoglobin: 9.2, heartRate: 75, temperature: 98.6 },
    { date: 'Jan 5', hemoglobin: 8.5, heartRate: 82, temperature: 99.1 },
    { date: 'Jan 10', hemoglobin: 8.8, heartRate: 78, temperature: 98.8 },
    { date: 'Jan 15', hemoglobin: 9.0, heartRate: 72, temperature: 98.6 },
  ];

  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setRecords(mockRecords);
      setIsLoading(false);
    }, 1000);
  }, []);

  const getRecordIcon = (type) => {
    switch (type) {
      case 'vitals':
        return <HeartIcon className="w-5 h-5 text-blue-500" />;
      case 'crisis':
        return <ExclamationTriangleIcon className="w-5 h-5 text-red-500" />;
      case 'lab':
        return <ScaleIcon className="w-5 h-5 text-green-500" />;
      default:
        return <CalendarIcon className="w-5 h-5 text-gray-500" />;
    }
  };

  const getRecordTypeLabel = (type) => {
    switch (type) {
      case 'vitals':
        return 'Vital Signs';
      case 'crisis':
        return 'Crisis Episode';
      case 'lab':
        return 'Lab Results';
      default:
        return 'Other';
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'mild':
        return 'bg-green-100 text-green-800';
      case 'moderate':
        return 'bg-yellow-100 text-yellow-800';
      case 'severe':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredRecords = records.filter(record => {
    if (filter === 'all') return true;
    return record.type === filter;
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Health Records</h1>
          <p className="text-gray-600">Manage and view your health information</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          <PlusIcon className="w-4 h-4 mr-2" />
          Add Record
        </button>
      </div>

      {/* Filters */}
      <div className="flex space-x-4">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded-md text-sm font-medium ${
            filter === 'all'
              ? 'bg-blue-100 text-blue-700'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          All Records
        </button>
        <button
          onClick={() => setFilter('vitals')}
          className={`px-4 py-2 rounded-md text-sm font-medium ${
            filter === 'vitals'
              ? 'bg-blue-100 text-blue-700'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Vital Signs
        </button>
        <button
          onClick={() => setFilter('crisis')}
          className={`px-4 py-2 rounded-md text-sm font-medium ${
            filter === 'crisis'
              ? 'bg-blue-100 text-blue-700'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Crisis Episodes
        </button>
        <button
          onClick={() => setFilter('lab')}
          className={`px-4 py-2 rounded-md text-sm font-medium ${
            filter === 'lab'
              ? 'bg-blue-100 text-blue-700'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Lab Results
        </button>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Hemoglobin Trends</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="hemoglobin" stroke="#3B82F6" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Heart Rate & Temperature</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis yAxisId="left" />
              <YAxis yAxisId="right" orientation="right" />
              <Tooltip />
              <Legend />
              <Line yAxisId="left" type="monotone" dataKey="heartRate" stroke="#EF4444" strokeWidth={2} />
              <Line yAxisId="right" type="monotone" dataKey="temperature" stroke="#10B981" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Records List */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Recent Records</h3>
        </div>
        <div className="divide-y divide-gray-200">
          {filteredRecords.map((record) => (
            <div key={record.id} className="p-6 hover:bg-gray-50">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  {getRecordIcon(record.type)}
                  <div>
                    <h4 className="text-lg font-medium text-gray-900">
                      {getRecordTypeLabel(record.type)}
                    </h4>
                    <p className="text-sm text-gray-500">
                      {new Date(record.date).toLocaleDateString()} • {record.doctor}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {record.type === 'crisis' && (
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getSeverityColor(record.severity)}`}>
                      {record.severity}
                    </span>
                  )}
                  <button
                    onClick={() => setSelectedRecord(record)}
                    className="p-2 text-gray-400 hover:text-gray-600"
                  >
                    <EyeIcon className="w-5 h-5" />
                  </button>
                  <button className="p-2 text-gray-400 hover:text-gray-600">
                    <PencilIcon className="w-5 h-5" />
                  </button>
                  <button className="p-2 text-gray-400 hover:text-red-600">
                    <TrashIcon className="w-5 h-5" />
                  </button>
                </div>
              </div>
              
              {/* Record Details */}
              <div className="mt-4 text-sm text-gray-600">
                {record.type === 'vitals' && (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <span className="font-medium">Blood Pressure:</span> {record.bloodPressure}
                    </div>
                    <div>
                      <span className="font-medium">Heart Rate:</span> {record.heartRate} bpm
                    </div>
                    <div>
                      <span className="font-medium">Temperature:</span> {record.temperature}°F
                    </div>
                    <div>
                      <span className="font-medium">Weight:</span> {record.weight} kg
                    </div>
                  </div>
                )}
                
                {record.type === 'crisis' && (
                  <div>
                    <div className="mb-2">
                      <span className="font-medium">Symptoms:</span>
                      <ul className="list-disc list-inside ml-2">
                        {record.symptoms.map((symptom, index) => (
                          <li key={index}>{symptom}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <span className="font-medium">Treatment:</span> {record.treatment}
                    </div>
                  </div>
                )}
                
                {record.type === 'lab' && (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <div>
                      <span className="font-medium">Hemoglobin:</span> {record.hemoglobin} g/dL
                    </div>
                    <div>
                      <span className="font-medium">WBC:</span> {record.whiteBloodCells}/μL
                    </div>
                    <div>
                      <span className="font-medium">Platelets:</span> {record.platelets}/μL
                    </div>
                  </div>
                )}
                
                {record.notes && (
                  <div className="mt-2">
                    <span className="font-medium">Notes:</span> {record.notes}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add Record Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Add Health Record</h3>
              {/* Add form here */}
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">
                  Add Record
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* View Record Modal */}
      {selectedRecord && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                {getRecordTypeLabel(selectedRecord.type)} Details
              </h3>
              <div className="text-sm text-gray-600 space-y-2">
                <p><strong>Date:</strong> {new Date(selectedRecord.date).toLocaleDateString()}</p>
                <p><strong>Doctor:</strong> {selectedRecord.doctor}</p>
                {selectedRecord.notes && <p><strong>Notes:</strong> {selectedRecord.notes}</p>}
              </div>
              <div className="flex justify-end mt-4">
                <button
                  onClick={() => setSelectedRecord(null)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HealthRecords; 