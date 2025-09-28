import React from 'react';
import { Link } from 'react-router-dom';
import { ClockIcon, CheckIcon, XMarkIcon } from '@heroicons/react/24/outline';

const MedicationReminders = ({ medications = [], isLoading }) => {
  if (isLoading) {
    return (
      <div className="bg-white p-6 rounded-lg shadow animate-pulse">
        <div className="h-4 bg-gray-200 rounded w-1/3 mb-4"></div>
        <div className="space-y-3">
          <div className="h-12 bg-gray-200 rounded"></div>
          <div className="h-12 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (!medications || medications.length === 0) {
    return (
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Medication Reminders</h3>
        <div className="text-center py-8">
          <ClockIcon className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No upcoming medications</h3>
          <p className="mt-1 text-sm text-gray-500">
            You're all caught up with your medications.
          </p>
        </div>
      </div>
    );
  }

  const handleTakeMedication = (medicationId) => {
    // Handle taking medication
    console.log('Taking medication:', medicationId);
  };

  const handleSkipMedication = (medicationId) => {
    // Handle skipping medication
    console.log('Skipping medication:', medicationId);
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Medication Reminders</h3>
        <Link
          to="/medications"
          className="text-sm text-blue-600 hover:text-blue-700"
        >
          View All
        </Link>
      </div>
      
      <div className="space-y-3">
        {medications.map((medication) => (
          <div
            key={medication.id}
            className="flex items-center justify-between p-3 border border-gray-200 rounded-lg"
          >
            <div className="flex-1">
              <div className="flex items-center space-x-3">
                <ClockIcon className="w-5 h-5 text-blue-600" />
                <div>
                  <p className="text-sm font-medium text-gray-900">{medication.name}</p>
                  <p className="text-xs text-gray-500">
                    {medication.dosage} - {medication.scheduled_time}
                  </p>
                </div>
              </div>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => handleTakeMedication(medication.id)}
                className="inline-flex items-center px-2 py-1 border border-transparent text-xs font-medium rounded text-green-700 bg-green-100 hover:bg-green-200"
              >
                <CheckIcon className="w-3 h-3 mr-1" />
                Take
              </button>
              <button
                onClick={() => handleSkipMedication(medication.id)}
                className="inline-flex items-center px-2 py-1 border border-transparent text-xs font-medium rounded text-gray-700 bg-gray-100 hover:bg-gray-200"
              >
                <XMarkIcon className="w-3 h-3 mr-1" />
                Skip
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MedicationReminders; 