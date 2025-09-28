import React from 'react';
import { HeartIcon, ArrowTrendingUpIcon, ArrowTrendingDownIcon } from '@heroicons/react/24/outline';

const HealthOverview = ({ healthSummary, isLoading }) => {
  if (isLoading) {
    return (
      <div className="bg-white p-6 rounded-lg shadow animate-pulse">
        <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
        <div className="space-y-3">
          <div className="h-3 bg-gray-200 rounded"></div>
          <div className="h-3 bg-gray-200 rounded w-5/6"></div>
        </div>
      </div>
    );
  }

  if (!healthSummary) {
    return (
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Health Overview</h3>
        <p className="text-gray-500">No health data available</p>
      </div>
    );
  }

  const getHealthScoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getHealthScoreIcon = (score) => {
    if (score >= 80) return <ArrowTrendingUpIcon className="w-5 h-5 text-green-600" />;
    if (score >= 60) return <ArrowTrendingUpIcon className="w-5 h-5 text-yellow-600" />;
    return <ArrowTrendingDownIcon className="w-5 h-5 text-red-600" />;
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Health Overview</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Health Score */}
        <div className="text-center">
          <div className="flex items-center justify-center mb-2">
            <HeartIcon className="w-8 h-8 text-blue-600" />
          </div>
          <div className={`text-2xl font-bold ${getHealthScoreColor(healthSummary.health_score)}`}>
            {healthSummary.health_score || 0}%
          </div>
          <p className="text-sm text-gray-500">Health Score</p>
          <div className="flex items-center justify-center mt-1">
            {getHealthScoreIcon(healthSummary.health_score)}
          </div>
        </div>

        {/* Recent Symptoms */}
        <div>
          <h4 className="text-sm font-medium text-gray-900 mb-2">Recent Symptoms</h4>
          <div className="space-y-1">
            {healthSummary.recent_symptoms && healthSummary.recent_symptoms.length > 0 ? (
              healthSummary.recent_symptoms.slice(0, 3).map((symptom, index) => (
                <div key={index} className="text-sm text-gray-600">
                  • {symptom}
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-500">No recent symptoms</p>
            )}
          </div>
        </div>

        {/* Vital Signs */}
        <div>
          <h4 className="text-sm font-medium text-gray-900 mb-2">Latest Vitals</h4>
          <div className="space-y-1">
            {healthSummary.latest_vitals ? (
              <>
                <div className="text-sm text-gray-600">
                  BP: {healthSummary.latest_vitals.blood_pressure_systolic}/{healthSummary.latest_vitals.blood_pressure_diastolic}
                </div>
                <div className="text-sm text-gray-600">
                  HR: {healthSummary.latest_vitals.heart_rate} bpm
                </div>
                <div className="text-sm text-gray-600">
                  Temp: {healthSummary.latest_vitals.temperature}°F
                </div>
              </>
            ) : (
              <p className="text-sm text-gray-500">No vital signs recorded</p>
            )}
          </div>
        </div>
      </div>

      {/* Health Status */}
      <div className="mt-6 pt-4 border-t border-gray-200">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-gray-900">Overall Status</span>
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            healthSummary.health_score >= 80 ? 'bg-green-100 text-green-800' :
            healthSummary.health_score >= 60 ? 'bg-yellow-100 text-yellow-800' :
            'bg-red-100 text-red-800'
          }`}>
            {healthSummary.health_score >= 80 ? 'Good' :
             healthSummary.health_score >= 60 ? 'Fair' : 'Poor'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default HealthOverview; 