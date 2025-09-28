import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import {
  ArrowLeftIcon,
  UserIcon,
  HeartIcon,
  CalendarIcon,
  BellIcon,
  ChatBubbleLeftRightIcon,
  ChartBarIcon,
  PhoneIcon,
  EnvelopeIcon,
  MapPinIcon,
} from '@heroicons/react/24/outline';
import { healthAPI, communicationAPI } from '../../services/api';

const PatientDetails = () => {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState('overview');

  // Fetch patient data
  const { data: patient, isLoading: patientLoading } = useQuery(
    ['patient', id],
    () => healthAPI.getPatientProfileById(id),
    {
      enabled: !!id,
    }
  );

  // Fetch patient health records
  const { data: healthRecords, isLoading: recordsLoading } = useQuery(
    ['patient-health-records', id],
    () => healthAPI.getHealthRecords({ user_id: id }),
    {
      enabled: !!id,
    }
  );

  // Fetch patient medications
  const { data: medications, isLoading: medicationsLoading } = useQuery(
    ['patient-medications', id],
    () => healthAPI.getMedications({ user_id: id }),
    {
      enabled: !!id,
    }
  );

  // Fetch patient alerts
  const { data: alerts, isLoading: alertsLoading } = useQuery(
    ['patient-alerts', id],
    () => healthAPI.getAlerts({ user_id: id }),
    {
      enabled: !!id,
    }
  );

  const tabs = [
    { id: 'overview', name: 'Overview', icon: UserIcon },
    { id: 'health', name: 'Health Records', icon: HeartIcon },
    { id: 'medications', name: 'Medications', icon: ChartBarIcon },
    { id: 'alerts', name: 'Alerts', icon: BellIcon },
    { id: 'appointments', name: 'Appointments', icon: CalendarIcon },
    { id: 'messages', name: 'Messages', icon: ChatBubbleLeftRightIcon },
  ];

  if (patientLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="text-center py-12">
        <UserIcon className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">Patient not found</h3>
        <p className="mt-1 text-sm text-gray-500">
          The patient you're looking for doesn't exist or you don't have access.
        </p>
        <div className="mt-6">
          <Link
            to="/doctor/patients"
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
          >
            <ArrowLeftIcon className="w-4 h-4 mr-2" />
            Back to Patients
          </Link>
        </div>
      </div>
    );
  }

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Patient Basic Info */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Patient Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-500">Full Name</label>
              <p className="text-sm text-gray-900">{patient.full_name}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-500">Email</label>
              <p className="text-sm text-gray-900 flex items-center">
                <EnvelopeIcon className="w-4 h-4 mr-2 text-gray-400" />
                {patient.email}
              </p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-500">Phone</label>
              <p className="text-sm text-gray-900 flex items-center">
                <PhoneIcon className="w-4 h-4 mr-2 text-gray-400" />
                {patient.phone_number || 'Not provided'}
              </p>
            </div>
          </div>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-500">Date of Birth</label>
              <p className="text-sm text-gray-900">
                {patient.date_of_birth ? new Date(patient.date_of_birth).toLocaleDateString() : 'Not provided'}
              </p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-500">Gender</label>
              <p className="text-sm text-gray-900 capitalize">{patient.gender || 'Not specified'}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-500">Emergency Contact</label>
              <p className="text-sm text-gray-900">{patient.emergency_contact || 'Not provided'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Health Summary */}
      {patient.patient_profile && (
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Health Summary</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="text-sm font-medium text-gray-500">Sickle Cell Type</label>
              <p className="text-sm text-gray-900">{patient.patient_profile.sickle_cell_type || 'Not specified'}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-500">Blood Type</label>
              <p className="text-sm text-gray-900">{patient.patient_profile.blood_type || 'Not specified'}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-500">Severity Level</label>
              <p className="text-sm text-gray-900 capitalize">{patient.patient_profile.severity_level || 'Not specified'}</p>
            </div>
          </div>
        </div>
      )}

      {/* Recent Activity */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
        <div className="space-y-4">
          {healthRecords && healthRecords.length > 0 ? (
            healthRecords.slice(0, 5).map((record) => (
              <div key={record.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-gray-900">Health Record</p>
                  <p className="text-xs text-gray-500">
                    {new Date(record.created_at).toLocaleDateString()}
                  </p>
                </div>
                <span className="text-xs text-gray-500">
                  {record.symptoms ? record.symptoms.substring(0, 50) + '...' : 'No symptoms recorded'}
                </span>
              </div>
            ))
          ) : (
            <p className="text-sm text-gray-500">No recent health records</p>
          )}
        </div>
      </div>
    </div>
  );

  const renderHealthRecords = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-900">Health Records</h3>
        <button className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700">
          Add Record
        </button>
      </div>
      
      {recordsLoading ? (
        <div className="flex items-center justify-center h-32">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      ) : healthRecords && healthRecords.length > 0 ? (
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h4 className="text-sm font-medium text-gray-900">Recent Health Records</h4>
          </div>
          <div className="divide-y divide-gray-200">
            {healthRecords.map((record) => (
              <div key={record.id} className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {new Date(record.created_at).toLocaleDateString()}
                    </p>
                    <p className="text-sm text-gray-500 mt-1">
                      {record.symptoms || 'No symptoms recorded'}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-900">
                      BP: {record.blood_pressure_systolic}/{record.blood_pressure_diastolic}
                    </p>
                    <p className="text-sm text-gray-500">
                      HR: {record.heart_rate} bpm
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="text-center py-12">
          <HeartIcon className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No health records</h3>
          <p className="mt-1 text-sm text-gray-500">
            This patient hasn't recorded any health data yet.
          </p>
        </div>
      )}
    </div>
  );

  const renderMedications = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-900">Medications</h3>
        <button className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700">
          Prescribe Medication
        </button>
      </div>
      
      {medicationsLoading ? (
        <div className="flex items-center justify-center h-32">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      ) : medications && medications.length > 0 ? (
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h4 className="text-sm font-medium text-gray-900">Current Medications</h4>
          </div>
          <div className="divide-y divide-gray-200">
            {medications.map((medication) => (
              <div key={medication.id} className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{medication.name}</p>
                    <p className="text-sm text-gray-500 mt-1">
                      {medication.dosage} - {medication.frequency}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      medication.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {medication.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="text-center py-12">
          <ChartBarIcon className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No medications</h3>
          <p className="mt-1 text-sm text-gray-500">
            No medications have been prescribed yet.
          </p>
        </div>
      )}
    </div>
  );

  const renderAlerts = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-gray-900">Recent Alerts</h3>
      
      {alertsLoading ? (
        <div className="flex items-center justify-center h-32">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      ) : alerts && alerts.length > 0 ? (
        <div className="bg-white shadow rounded-lg">
          <div className="divide-y divide-gray-200">
            {alerts.map((alert) => (
              <div key={alert.id} className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        alert.severity === 'high' ? 'bg-red-100 text-red-800' :
                        alert.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-blue-100 text-blue-800'
                      }`}>
                        {alert.severity}
                      </span>
                      <span className="ml-2 text-sm text-gray-500">
                        {new Date(alert.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-gray-900 mt-1">{alert.title}</p>
                    <p className="text-sm text-gray-500 mt-1">{alert.message}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="text-center py-12">
          <BellIcon className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No alerts</h3>
          <p className="mt-1 text-sm text-gray-500">
            No alerts have been generated for this patient.
          </p>
        </div>
      )}
    </div>
  );

  const renderAppointments = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-900">Appointments</h3>
        <button className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700">
          Schedule Appointment
        </button>
      </div>
      
      <div className="text-center py-12">
        <CalendarIcon className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">No appointments</h3>
        <p className="mt-1 text-sm text-gray-500">
          No appointments scheduled for this patient.
        </p>
      </div>
    </div>
  );

  const renderMessages = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-900">Messages</h3>
        <button className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700">
          Send Message
        </button>
      </div>
      
      <div className="text-center py-12">
        <ChatBubbleLeftRightIcon className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">No messages</h3>
        <p className="mt-1 text-sm text-gray-500">
          No messages exchanged with this patient.
        </p>
      </div>
    </div>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return renderOverview();
      case 'health':
        return renderHealthRecords();
      case 'medications':
        return renderMedications();
      case 'alerts':
        return renderAlerts();
      case 'appointments':
        return renderAppointments();
      case 'messages':
        return renderMessages();
      default:
        return renderOverview();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link
            to="/doctor/patients"
            className="inline-flex items-center text-sm text-blue-600 hover:text-blue-700"
          >
            <ArrowLeftIcon className="w-4 h-4 mr-1" />
            Back to Patients
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{patient.full_name}</h1>
            <p className="text-gray-600">Patient ID: {patient.id}</p>
          </div>
        </div>
        <div className="flex space-x-3">
          <button className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
            <ChatBubbleLeftRightIcon className="w-4 h-4 mr-2" />
            Message
          </button>
          <button className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700">
            <CalendarIcon className="w-4 h-4 mr-2" />
            Schedule Appointment
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.name}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      {renderTabContent()}
    </div>
  );
};

export default PatientDetails; 