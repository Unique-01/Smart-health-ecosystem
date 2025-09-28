import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import {
  MagnifyingGlassIcon,
  FunnelIcon,
  EyeIcon,
  PencilIcon,
  PhoneIcon,
  EnvelopeIcon,
  CalendarIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
} from '@heroicons/react/24/outline';

const PatientList = () => {
  const { user } = useAuth();
  const [patients, setPatients] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [riskFilter, setRiskFilter] = useState('all');
  const [selectedPatient, setSelectedPatient] = useState(null);

  // Mock data
  const mockPatients = [
    {
      id: 1,
      name: 'John Doe',
      age: 28,
      email: 'john.doe@example.com',
      phone: '+1 (555) 123-4567',
      sickleCellType: 'SS',
      riskLevel: 'high',
      lastCrisis: '2024-01-10',
      nextAppointment: '2024-01-20',
      hemoglobin: 7.2,
      status: 'active',
      symptoms: ['Severe pain', 'Fatigue', 'Shortness of breath'],
      medications: ['Hydroxyurea', 'Folic Acid'],
      emergencyContact: 'Jane Doe (Wife) - +1 (555) 987-6543',
    },
    {
      id: 2,
      name: 'Sarah Wilson',
      age: 32,
      email: 'sarah.wilson@example.com',
      phone: '+1 (555) 234-5678',
      sickleCellType: 'SC',
      riskLevel: 'medium',
      lastCrisis: '2024-01-08',
      nextAppointment: '2024-01-18',
      hemoglobin: 8.5,
      status: 'active',
      symptoms: ['Mild pain', 'Fatigue'],
      medications: ['Hydroxyurea'],
      emergencyContact: 'Mike Wilson (Husband) - +1 (555) 876-5432',
    },
    {
      id: 3,
      name: 'Michael Brown',
      age: 25,
      email: 'michael.brown@example.com',
      phone: '+1 (555) 345-6789',
      sickleCellType: 'SS',
      riskLevel: 'high',
      lastCrisis: '2024-01-12',
      nextAppointment: '2024-01-22',
      hemoglobin: 6.8,
      status: 'active',
      symptoms: ['Severe pain', 'Fever', 'Chest pain'],
      medications: ['Hydroxyurea', 'Ibuprofen'],
      emergencyContact: 'Lisa Brown (Mother) - +1 (555) 765-4321',
    },
    {
      id: 4,
      name: 'Emma Johnson',
      age: 29,
      email: 'emma.johnson@example.com',
      phone: '+1 (555) 456-7890',
      sickleCellType: 'Sβ+',
      riskLevel: 'low',
      lastCrisis: '2024-01-05',
      nextAppointment: '2024-01-25',
      hemoglobin: 9.1,
      status: 'active',
      symptoms: ['Occasional fatigue'],
      medications: ['Folic Acid'],
      emergencyContact: 'David Johnson (Father) - +1 (555) 654-3210',
    },
    {
      id: 5,
      name: 'David Smith',
      age: 35,
      email: 'david.smith@example.com',
      phone: '+1 (555) 567-8901',
      sickleCellType: 'SS',
      riskLevel: 'medium',
      lastCrisis: '2024-01-15',
      nextAppointment: '2024-01-16',
      hemoglobin: 8.0,
      status: 'active',
      symptoms: ['Pain in joints', 'Fatigue'],
      medications: ['Hydroxyurea', 'Pain medication'],
      emergencyContact: 'Mary Smith (Sister) - +1 (555) 543-2109',
    },
  ];

  useEffect(() => {
    setTimeout(() => {
      setPatients(mockPatients);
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

  const getRiskLevelIcon = (riskLevel) => {
    switch (riskLevel) {
      case 'high':
        return <ExclamationTriangleIcon className="w-4 h-4" />;
      case 'medium':
        return <ExclamationTriangleIcon className="w-4 h-4" />;
      case 'low':
        return <CheckCircleIcon className="w-4 h-4" />;
      default:
        return <CheckCircleIcon className="w-4 h-4" />;
    }
  };

  const filteredPatients = patients.filter(patient => {
    const matchesSearch = patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         patient.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRisk = riskFilter === 'all' || patient.riskLevel === riskFilter;
    
    return matchesSearch && matchesRisk;
  });

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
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
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Patient List</h1>
          <p className="text-gray-600">Manage your patients and their care</p>
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-500">
            {patients.length} patients
          </span>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-6 rounded-lg shadow">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
          <div className="flex-1 max-w-lg">
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search patients..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
          <div className="flex space-x-4">
            <select
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Risk Levels</option>
              <option value="high">High Risk</option>
              <option value="medium">Medium Risk</option>
              <option value="low">Low Risk</option>
            </select>
          </div>
        </div>
      </div>

      {/* Patients Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPatients.map((patient) => (
          <div key={patient.id} className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{patient.name}</h3>
                <p className="text-sm text-gray-500">{patient.age} years old • {patient.sickleCellType}</p>
              </div>
              <div className="flex items-center space-x-2">
                <span className={`inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full ${getRiskLevelColor(patient.riskLevel)}`}>
                  {getRiskLevelIcon(patient.riskLevel)}
                  <span className="ml-1">{patient.riskLevel} risk</span>
                </span>
              </div>
            </div>

            <div className="space-y-3 mb-4">
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <EnvelopeIcon className="w-4 h-4" />
                <span>{patient.email}</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <PhoneIcon className="w-4 h-4" />
                <span>{patient.phone}</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <CalendarIcon className="w-4 h-4" />
                <span>Next: {formatDate(patient.nextAppointment)}</span>
              </div>
            </div>

            <div className="mb-4">
              <p className="text-sm font-medium text-gray-700 mb-2">Current Health Status</p>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="text-gray-500">Hemoglobin:</span>
                  <span className="ml-1 font-medium">{patient.hemoglobin} g/dL</span>
                </div>
                <div>
                  <span className="text-gray-500">Last Crisis:</span>
                  <span className="ml-1 font-medium">{formatDate(patient.lastCrisis)}</span>
                </div>
              </div>
            </div>

            <div className="mb-4">
              <p className="text-sm font-medium text-gray-700 mb-2">Current Symptoms</p>
              <div className="flex flex-wrap gap-1">
                {patient.symptoms.map((symptom, index) => (
                  <span key={index} className="inline-flex px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded">
                    {symptom}
                  </span>
                ))}
              </div>
            </div>

            <div className="mb-4">
              <p className="text-sm font-medium text-gray-700 mb-2">Medications</p>
              <div className="flex flex-wrap gap-1">
                {patient.medications.map((medication, index) => (
                  <span key={index} className="inline-flex px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded">
                    {medication}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex space-x-2">
              <button
                onClick={() => setSelectedPatient(patient)}
                className="flex-1 px-3 py-2 text-sm font-medium text-blue-700 bg-blue-100 rounded-md hover:bg-blue-200"
              >
                <EyeIcon className="w-4 h-4 mr-1 inline" />
                View Details
              </button>
              <button className="flex-1 px-3 py-2 text-sm font-medium text-green-700 bg-green-100 rounded-md hover:bg-green-200">
                <PencilIcon className="w-4 h-4 mr-1 inline" />
                Schedule
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Patient Details Modal */}
      {selectedPatient && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Patient Details</h3>
              <div className="text-sm text-gray-600 space-y-3">
                <div>
                  <p><strong>Name:</strong> {selectedPatient.name}</p>
                  <p><strong>Age:</strong> {selectedPatient.age} years old</p>
                  <p><strong>Email:</strong> {selectedPatient.email}</p>
                  <p><strong>Phone:</strong> {selectedPatient.phone}</p>
                </div>
                <div>
                  <p><strong>Sickle Cell Type:</strong> {selectedPatient.sickleCellType}</p>
                  <p><strong>Risk Level:</strong> {selectedPatient.riskLevel}</p>
                  <p><strong>Hemoglobin:</strong> {selectedPatient.hemoglobin} g/dL</p>
                </div>
                <div>
                  <p><strong>Last Crisis:</strong> {formatDate(selectedPatient.lastCrisis)}</p>
                  <p><strong>Next Appointment:</strong> {formatDate(selectedPatient.nextAppointment)}</p>
                </div>
                <div>
                  <p><strong>Emergency Contact:</strong></p>
                  <p className="ml-2">{selectedPatient.emergencyContact}</p>
                </div>
                <div>
                  <p><strong>Current Symptoms:</strong></p>
                  <ul className="ml-2 list-disc list-inside">
                    {selectedPatient.symptoms.map((symptom, index) => (
                      <li key={index}>{symptom}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p><strong>Medications:</strong></p>
                  <ul className="ml-2 list-disc list-inside">
                    {selectedPatient.medications.map((medication, index) => (
                      <li key={index}>{medication}</li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => setSelectedPatient(null)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                >
                  Close
                </button>
                <button className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">
                  Schedule Appointment
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientList; 