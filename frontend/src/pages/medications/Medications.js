import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import {
  PlusIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  ExclamationTriangleIcon,
  PencilIcon,
  TrashIcon,
  BellIcon,
} from '@heroicons/react/24/outline';

const Medications = () => {
  const { user } = useAuth();
  const [medications, setMedications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedMedication, setSelectedMedication] = useState(null);

  // Mock data
  const mockMedications = [
    {
      id: 1,
      name: 'Hydroxyurea',
      dosage: '500mg',
      frequency: 'daily',
      time: '09:00',
      type: 'oral',
      status: 'active',
      adherence: 95,
      lastTaken: '2024-01-15T09:00:00',
      nextDose: '2024-01-16T09:00:00',
      instructions: 'Take with food',
      sideEffects: ['Nausea', 'Hair loss', 'Skin changes'],
      doctor: 'Dr. Smith',
      pharmacy: 'CVS Pharmacy',
      refillDate: '2024-02-15',
    },
    {
      id: 2,
      name: 'Folic Acid',
      dosage: '1mg',
      frequency: 'daily',
      time: '08:00',
      type: 'oral',
      status: 'active',
      adherence: 88,
      lastTaken: '2024-01-15T08:00:00',
      nextDose: '2024-01-16T08:00:00',
      instructions: 'Take on empty stomach',
      sideEffects: [],
      doctor: 'Dr. Johnson',
      pharmacy: 'Walgreens',
      refillDate: '2024-03-01',
    },
    {
      id: 3,
      name: 'Ibuprofen',
      dosage: '400mg',
      frequency: 'as needed',
      time: null,
      type: 'oral',
      status: 'active',
      adherence: 70,
      lastTaken: '2024-01-14T14:30:00',
      nextDose: null,
      instructions: 'Take for pain relief',
      sideEffects: ['Stomach upset'],
      doctor: 'Dr. Williams',
      pharmacy: 'CVS Pharmacy',
      refillDate: '2024-01-30',
    },
  ];

  useEffect(() => {
    setTimeout(() => {
      setMedications(mockMedications);
      setIsLoading(false);
    }, 1000);
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'paused':
        return 'bg-yellow-100 text-yellow-800';
      case 'discontinued':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getAdherenceColor = (adherence) => {
    if (adherence >= 90) return 'text-green-600';
    if (adherence >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getTimeStatus = (nextDose) => {
    if (!nextDose) return null;
    const now = new Date();
    const next = new Date(nextDose);
    const diff = next - now;
    const hours = diff / (1000 * 60 * 60);
    
    if (hours < 0) return 'overdue';
    if (hours <= 1) return 'due';
    return 'upcoming';
  };

  const markAsTaken = (medicationId) => {
    setMedications(prev => 
      prev.map(med => 
        med.id === medicationId 
          ? { 
              ...med, 
              lastTaken: new Date().toISOString(),
              adherence: Math.min(100, med.adherence + 5)
            }
          : med
      )
    );
  };

  const skipDose = (medicationId) => {
    setMedications(prev => 
      prev.map(med => 
        med.id === medicationId 
          ? { 
              ...med, 
              adherence: Math.max(0, med.adherence - 3)
            }
          : med
      )
    );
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
          <h1 className="text-2xl font-bold text-gray-900">Medications</h1>
          <p className="text-gray-600">Manage your medication schedule and track adherence</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          <PlusIcon className="w-4 h-4 mr-2" />
          Add Medication
        </button>
      </div>

      {/* Today's Medications */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Today's Schedule</h3>
        </div>
        <div className="p-6">
          {medications.filter(med => med.status === 'active' && med.frequency !== 'as needed').map((medication) => {
            const timeStatus = getTimeStatus(medication.nextDose);
            return (
              <div key={medication.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg mb-4">
                <div className="flex items-center space-x-4">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                      <span className="text-blue-600 font-semibold text-lg">💊</span>
                    </div>
                  </div>
                  <div>
                    <h4 className="text-lg font-medium text-gray-900">{medication.name}</h4>
                    <p className="text-sm text-gray-500">
                      {medication.dosage} • {medication.frequency} at {medication.time}
                    </p>
                    <p className="text-sm text-gray-500">{medication.instructions}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  {timeStatus === 'overdue' && (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                      <ExclamationTriangleIcon className="w-4 h-4 mr-1" />
                      Overdue
                    </span>
                  )}
                  {timeStatus === 'due' && (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                      <ClockIcon className="w-4 h-4 mr-1" />
                      Due
                    </span>
                  )}
                  <button
                    onClick={() => markAsTaken(medication.id)}
                    className="inline-flex items-center px-3 py-1.5 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
                  >
                    <CheckCircleIcon className="w-4 h-4 mr-1" />
                    Taken
                  </button>
                  <button
                    onClick={() => skipDose(medication.id)}
                    className="inline-flex items-center px-3 py-1.5 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                  >
                    <XCircleIcon className="w-4 h-4 mr-1" />
                    Skip
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* All Medications */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">All Medications</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Medication
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Dosage
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Schedule
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Adherence
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Next Refill
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {medications.map((medication) => (
                <tr key={medication.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10">
                        <div className="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center">
                          <span className="text-blue-600 font-semibold">💊</span>
                        </div>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{medication.name}</div>
                        <div className="text-sm text-gray-500">{medication.doctor}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {medication.dosage}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {medication.frequency === 'as needed' ? 'As needed' : `${medication.frequency} at ${medication.time}`}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(medication.status)}`}>
                      {medication.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                        <div 
                          className={`h-2 rounded-full ${getAdherenceColor(medication.adherence).replace('text-', 'bg-')}`}
                          style={{ width: `${medication.adherence}%` }}
                        ></div>
                      </div>
                      <span className={`text-sm font-medium ${getAdherenceColor(medication.adherence)}`}>
                        {medication.adherence}%
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {new Date(medication.refillDate).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => setSelectedMedication(medication)}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        <PencilIcon className="w-4 h-4" />
                      </button>
                      <button className="text-red-600 hover:text-red-900">
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <BellIcon className="h-8 w-8 text-blue-600" />
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-medium text-gray-900">Reminders</h3>
              <p className="text-sm text-gray-500">Manage notification settings</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <span className="text-2xl">📋</span>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-medium text-gray-900">Side Effects</h3>
              <p className="text-sm text-gray-500">Report and track side effects</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <span className="text-2xl">🏥</span>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-medium text-gray-900">Pharmacy</h3>
              <p className="text-sm text-gray-500">Manage pharmacy information</p>
            </div>
          </div>
        </div>
      </div>

      {/* Add Medication Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Add New Medication</h3>
              {/* Add form here */}
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">
                  Add Medication
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Medication Modal */}
      {selectedMedication && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Edit Medication</h3>
              <div className="text-sm text-gray-600 space-y-2">
                <p><strong>Name:</strong> {selectedMedication.name}</p>
                <p><strong>Dosage:</strong> {selectedMedication.dosage}</p>
                <p><strong>Schedule:</strong> {selectedMedication.frequency}</p>
                <p><strong>Doctor:</strong> {selectedMedication.doctor}</p>
              </div>
              <div className="flex justify-end space-x-3 mt-4">
                <button
                  onClick={() => setSelectedMedication(null)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Medications; 