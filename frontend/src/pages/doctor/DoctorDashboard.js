import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import {
  UserGroupIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  ClockIcon,
  ChartBarIcon,
  BellIcon,
  CalendarIcon,
  HeartIcon,
} from '@heroicons/react/24/outline';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts';

const DoctorDashboard = () => {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);

  // Mock data
  const doctorStats = {
    totalPatients: 25,
    activePatients: 22,
    criticalPatients: 3,
    appointmentsToday: 8,
    pendingReports: 5,
    crisisAlerts: 2,
  };

  const patientTrends = [
    { month: 'Jan', patients: 20, crises: 3, appointments: 45 },
    { month: 'Feb', patients: 22, crises: 2, appointments: 52 },
    { month: 'Mar', patients: 24, crises: 4, appointments: 48 },
    { month: 'Apr', patients: 23, crises: 1, appointments: 55 },
    { month: 'May', patients: 25, crises: 3, appointments: 60 },
    { month: 'Jun', patients: 25, crises: 2, appointments: 58 },
  ];

  const criticalPatients = [
    {
      id: 1,
      name: 'John Doe',
      age: 28,
      sickleCellType: 'SS',
      riskLevel: 'high',
      lastCrisis: '2024-01-10',
      nextAppointment: '2024-01-20',
      hemoglobin: 7.2,
      symptoms: ['Severe pain', 'Fatigue', 'Shortness of breath'],
    },
    {
      id: 2,
      name: 'Sarah Wilson',
      age: 32,
      sickleCellType: 'SC',
      riskLevel: 'medium',
      lastCrisis: '2024-01-08',
      nextAppointment: '2024-01-18',
      hemoglobin: 8.5,
      symptoms: ['Mild pain', 'Fatigue'],
    },
    {
      id: 3,
      name: 'Michael Brown',
      age: 25,
      sickleCellType: 'SS',
      riskLevel: 'high',
      lastCrisis: '2024-01-12',
      nextAppointment: '2024-01-22',
      hemoglobin: 6.8,
      symptoms: ['Severe pain', 'Fever', 'Chest pain'],
    },
  ];

  const todayAppointments = [
    {
      id: 1,
      patientName: 'Emma Johnson',
      time: '09:00',
      type: 'Follow-up',
      status: 'confirmed',
      sickleCellType: 'SC',
    },
    {
      id: 2,
      patientName: 'David Smith',
      time: '10:30',
      type: 'Crisis Management',
      status: 'urgent',
      sickleCellType: 'SS',
    },
    {
      id: 3,
      patientName: 'Lisa Davis',
      time: '14:00',
      type: 'Regular Checkup',
      status: 'confirmed',
      sickleCellType: 'Sβ+',
    },
  ];

  const recentAlerts = [
    {
      id: 1,
      type: 'crisis',
      patientName: 'John Doe',
      message: 'Potential crisis detected - elevated pain levels',
      timestamp: '2024-01-15T14:30:00',
      severity: 'high',
    },
    {
      id: 2,
      type: 'medication',
      patientName: 'Sarah Wilson',
      message: 'Missed medication dose - requires follow-up',
      timestamp: '2024-01-15T12:15:00',
      severity: 'medium',
    },
    {
      id: 3,
      type: 'lab',
      patientName: 'Michael Brown',
      message: 'Lab results available - hemoglobin levels low',
      timestamp: '2024-01-15T10:45:00',
      severity: 'high',
    },
  ];

  useEffect(() => {
    setTimeout(() => {
      setIsLoading(false);
    }, 1000);
  }, []);

  const getRiskLevelColor = (riskLevel) => {
    switch (riskLevel) {
      case 'high':
        return 'bg-red-100 text-red-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'low':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'high':
        return 'text-red-600 bg-red-50';
      case 'medium':
        return 'text-yellow-600 bg-yellow-50';
      case 'low':
        return 'text-green-600 bg-green-50';
      default:
        return 'text-blue-600 bg-blue-50';
    }
  };

  const getSeverityIcon = (severity) => {
    switch (severity) {
      case 'high':
        return <ExclamationTriangleIcon className="w-4 h-4" />;
      case 'medium':
        return <ExclamationTriangleIcon className="w-4 h-4" />;
      case 'low':
        return <CheckCircleIcon className="w-4 h-4" />;
      default:
        return <BellIcon className="w-4 h-4" />;
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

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
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Doctor Dashboard</h1>
        <p className="text-gray-600">Welcome back, Dr. {user?.name || 'Smith'}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <UserGroupIcon className="w-6 h-6 text-blue-600" />
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Patients</p>
              <p className="text-2xl font-semibold text-gray-900">{doctorStats.totalPatients}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <ExclamationTriangleIcon className="w-6 h-6 text-red-600" />
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Critical Patients</p>
              <p className="text-2xl font-semibold text-gray-900">{doctorStats.criticalPatients}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <CalendarIcon className="w-6 h-6 text-green-600" />
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Today's Appointments</p>
              <p className="text-2xl font-semibold text-gray-900">{doctorStats.appointmentsToday}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <BellIcon className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Crisis Alerts</p>
              <p className="text-2xl font-semibold text-gray-900">{doctorStats.crisisAlerts}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Patient Trends</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={patientTrends}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="patients" stroke="#3B82F6" strokeWidth={2} />
              <Line type="monotone" dataKey="crises" stroke="#EF4444" strokeWidth={2} />
              <Line type="monotone" dataKey="appointments" stroke="#10B981" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Patient Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={patientTrends}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="patients" fill="#3B82F6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Critical Patients */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Critical Patients</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {criticalPatients.map((patient) => (
            <div key={patient.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-lg font-medium text-gray-900">{patient.name}</h4>
                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getRiskLevelColor(patient.riskLevel)}`}>
                  {patient.riskLevel} risk
                </span>
              </div>
              <div className="space-y-2 text-sm text-gray-600">
                <p><strong>Age:</strong> {patient.age}</p>
                <p><strong>Type:</strong> {patient.sickleCellType}</p>
                <p><strong>Hemoglobin:</strong> {patient.hemoglobin} g/dL</p>
                <p><strong>Last Crisis:</strong> {new Date(patient.lastCrisis).toLocaleDateString()}</p>
                <p><strong>Next Appointment:</strong> {new Date(patient.nextAppointment).toLocaleDateString()}</p>
              </div>
              <div className="mt-3">
                <p className="text-xs font-medium text-gray-500 mb-1">Current Symptoms:</p>
                <div className="flex flex-wrap gap-1">
                  {patient.symptoms.map((symptom, index) => (
                    <span key={index} className="inline-flex px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded">
                      {symptom}
                    </span>
                  ))}
                </div>
              </div>
              <div className="mt-4 flex space-x-2">
                <button className="flex-1 px-3 py-1 text-xs font-medium text-blue-700 bg-blue-100 rounded-md hover:bg-blue-200">
                  View Details
                </button>
                <button className="flex-1 px-3 py-1 text-xs font-medium text-green-700 bg-green-100 rounded-md hover:bg-green-200">
                  Schedule
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Today's Appointments */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Today's Appointments</h3>
        <div className="space-y-3">
          {todayAppointments.map((appointment) => (
            <div key={appointment.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <CalendarIcon className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-900">{appointment.patientName}</h4>
                  <p className="text-sm text-gray-500">{appointment.type} • {appointment.sickleCellType}</p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <span className="text-sm font-medium text-gray-900">{appointment.time}</span>
                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                  appointment.status === 'urgent' ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                }`}>
                  {appointment.status}
                </span>
                <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                  Start
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Alerts */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Alerts</h3>
        <div className="space-y-4">
          {recentAlerts.map((alert) => (
            <div key={alert.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className={`p-2 rounded-full ${getSeverityColor(alert.severity)}`}>
                  {getSeverityIcon(alert.severity)}
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-900">{alert.patientName}</h4>
                  <p className="text-sm text-gray-600">{alert.message}</p>
                  <p className="text-xs text-gray-500">{formatTime(alert.timestamp)}</p>
                </div>
              </div>
              <div className="flex space-x-2">
                <button className="px-3 py-1 text-xs font-medium text-blue-700 bg-blue-100 rounded-md hover:bg-blue-200">
                  Review
                </button>
                <button className="px-3 py-1 text-xs font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200">
                  Dismiss
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard; 