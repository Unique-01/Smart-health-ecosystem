import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import {
  BeakerIcon,
  ChartBarIcon,
  CogIcon,
  PlayIcon,
  PauseIcon,
  ArrowPathIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  ClockIcon,
} from '@heroicons/react/24/outline';

const MLModels = () => {
  const { user } = useAuth();
  const [models, setModels] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedModel, setSelectedModel] = useState(null);

  // Mock data
  const mockModels = [
    {
      id: 1,
      name: 'Crisis Prediction Model',
      type: 'Random Forest',
      status: 'active',
      accuracy: 94.2,
      lastUpdated: '2024-01-15T10:30:00',
      version: '2.1.0',
      trainingData: '15,000 samples',
      performance: {
        precision: 0.92,
        recall: 0.89,
        f1Score: 0.90,
      },
      description: 'Predicts sickle cell crisis episodes based on patient symptoms and vital signs',
    },
    {
      id: 2,
      name: 'Symptom Classification',
      type: 'LSTM',
      status: 'training',
      accuracy: 87.5,
      lastUpdated: '2024-01-15T14:20:00',
      version: '1.8.2',
      trainingData: '8,500 samples',
      performance: {
        precision: 0.85,
        recall: 0.88,
        f1Score: 0.86,
      },
      description: 'Classifies patient symptoms and severity levels using time-series data',
    },
    {
      id: 3,
      name: 'Patient Segmentation',
      type: 'K-Means Clustering',
      status: 'active',
      accuracy: 91.8,
      lastUpdated: '2024-01-14T16:45:00',
      version: '1.5.1',
      trainingData: '12,000 samples',
      performance: {
        precision: 0.89,
        recall: 0.93,
        f1Score: 0.91,
      },
      description: 'Groups patients into risk categories based on health patterns',
    },
    {
      id: 4,
      name: 'Medication Adherence',
      type: 'Naive Bayes',
      status: 'inactive',
      accuracy: 82.3,
      lastUpdated: '2024-01-10T09:15:00',
      version: '1.2.0',
      trainingData: '6,200 samples',
      performance: {
        precision: 0.80,
        recall: 0.84,
        f1Score: 0.82,
      },
      description: 'Predicts medication adherence patterns and identifies at-risk patients',
    },
  ];

  useEffect(() => {
    setTimeout(() => {
      setModels(mockModels);
      setIsLoading(false);
    }, 1000);
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'inactive':
        return 'bg-red-100 text-red-800';
      case 'training':
        return 'bg-yellow-100 text-yellow-800';
      case 'error':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'active':
        return <CheckCircleIcon className="w-5 h-5 text-green-600" />;
      case 'inactive':
        return <PauseIcon className="w-5 h-5 text-red-600" />;
      case 'training':
        return <ArrowPathIcon className="w-5 h-5 text-yellow-600 animate-spin" />;
      case 'error':
        return <ExclamationTriangleIcon className="w-5 h-5 text-red-600" />;
      default:
        return <ClockIcon className="w-5 h-5 text-gray-600" />;
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'Random Forest':
        return 'bg-blue-100 text-blue-800';
      case 'LSTM':
        return 'bg-purple-100 text-purple-800';
      case 'K-Means Clustering':
        return 'bg-green-100 text-green-800';
      case 'Naive Bayes':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const activateModel = (modelId) => {
    setModels(prev => 
      prev.map(model => 
        model.id === modelId 
          ? { ...model, status: 'active' }
          : model
      )
    );
  };

  const deactivateModel = (modelId) => {
    setModels(prev => 
      prev.map(model => 
        model.id === modelId 
          ? { ...model, status: 'inactive' }
          : model
      )
    );
  };

  const retrainModel = (modelId) => {
    setModels(prev => 
      prev.map(model => 
        model.id === modelId 
          ? { ...model, status: 'training' }
          : model
      )
    );
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleString();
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
          <h1 className="text-2xl font-bold text-gray-900">ML Models Management</h1>
          <p className="text-gray-600">Monitor and manage AI/ML models</p>
        </div>
        <button className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
          <BeakerIcon className="w-4 h-4 mr-2" />
          Deploy New Model
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <BeakerIcon className="h-8 w-8 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Models</p>
              <p className="text-2xl font-semibold text-gray-900">{models.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <CheckCircleIcon className="h-8 w-8 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Active Models</p>
              <p className="text-2xl font-semibold text-gray-900">
                {models.filter(m => m.status === 'active').length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <ArrowPathIcon className="h-8 w-8 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Training</p>
              <p className="text-2xl font-semibold text-gray-900">
                {models.filter(m => m.status === 'training').length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <ChartBarIcon className="h-8 w-8 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Avg Accuracy</p>
              <p className="text-2xl font-semibold text-gray-900">
                {Math.round(models.reduce((acc, model) => acc + model.accuracy, 0) / models.length)}%
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Models Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {models.map((model) => (
          <div key={model.id} className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{model.name}</h3>
                <p className="text-sm text-gray-600">{model.description}</p>
              </div>
              <div className="flex items-center space-x-2">
                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(model.status)}`}>
                  {getStatusIcon(model.status)}
                  <span className="ml-1">{model.status}</span>
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <p className="text-sm text-gray-500">Type</p>
                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getTypeColor(model.type)}`}>
                  {model.type}
                </span>
              </div>
              <div>
                <p className="text-sm text-gray-500">Accuracy</p>
                <p className="text-lg font-semibold text-gray-900">{model.accuracy}%</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Version</p>
                <p className="text-sm font-medium text-gray-900">{model.version}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Training Data</p>
                <p className="text-sm font-medium text-gray-900">{model.trainingData}</p>
              </div>
            </div>

            <div className="mb-4">
              <p className="text-sm text-gray-500 mb-2">Performance Metrics</p>
              <div className="grid grid-cols-3 gap-2">
                <div className="text-center">
                  <p className="text-xs text-gray-500">Precision</p>
                  <p className="text-sm font-semibold text-gray-900">
                    {(model.performance.precision * 100).toFixed(1)}%
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-gray-500">Recall</p>
                  <p className="text-sm font-semibold text-gray-900">
                    {(model.performance.recall * 100).toFixed(1)}%
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-gray-500">F1 Score</p>
                  <p className="text-sm font-semibold text-gray-900">
                    {(model.performance.f1Score * 100).toFixed(1)}%
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <p className="text-xs text-gray-500">
                Last updated: {formatTime(model.lastUpdated)}
              </p>
              <div className="flex space-x-2">
                {model.status === 'active' ? (
                  <button
                    onClick={() => deactivateModel(model.id)}
                    className="px-3 py-1 text-xs font-medium text-yellow-700 bg-yellow-100 rounded-md hover:bg-yellow-200"
                  >
                    Deactivate
                  </button>
                ) : (
                  <button
                    onClick={() => activateModel(model.id)}
                    className="px-3 py-1 text-xs font-medium text-green-700 bg-green-100 rounded-md hover:bg-green-200"
                  >
                    Activate
                  </button>
                )}
                <button
                  onClick={() => retrainModel(model.id)}
                  className="px-3 py-1 text-xs font-medium text-blue-700 bg-blue-100 rounded-md hover:bg-blue-200"
                >
                  Retrain
                </button>
                <button
                  onClick={() => setSelectedModel(model)}
                  className="px-3 py-1 text-xs font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                >
                  Details
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Model Details Modal */}
      {selectedModel && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Model Details</h3>
              <div className="text-sm text-gray-600 space-y-2">
                <p><strong>Name:</strong> {selectedModel.name}</p>
                <p><strong>Type:</strong> {selectedModel.type}</p>
                <p><strong>Status:</strong> {selectedModel.status}</p>
                <p><strong>Accuracy:</strong> {selectedModel.accuracy}%</p>
                <p><strong>Version:</strong> {selectedModel.version}</p>
                <p><strong>Training Data:</strong> {selectedModel.trainingData}</p>
                <p><strong>Last Updated:</strong> {formatTime(selectedModel.lastUpdated)}</p>
                <p><strong>Description:</strong> {selectedModel.description}</p>
              </div>
              <div className="flex justify-end mt-4">
                <button
                  onClick={() => setSelectedModel(null)}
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

export default MLModels; 