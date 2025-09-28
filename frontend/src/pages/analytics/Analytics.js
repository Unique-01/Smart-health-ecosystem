import React, { useState, useEffect } from 'react';
import { useQuery } from 'react-query';
import { useAuth } from '../../contexts/AuthContext';
import { analyticsAPI } from '../../services/api';
import {
  ChartBarIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  ClockIcon,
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
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from 'recharts';

const Analytics = () => {
  const { user } = useAuth();
  const [timeRange, setTimeRange] = useState(30);

  // Fetch real analytics data
  const { data: healthTrends, isLoading: healthTrendsLoading } = useQuery(
    ['health-trends', timeRange],
    () => analyticsAPI.getHealthTrends(timeRange),
    {
      enabled: user?.role === 'patient',
    }
  );

  const { data: medicationAnalytics, isLoading: medicationLoading } = useQuery(
    ['medication-adherence', timeRange],
    () => analyticsAPI.getMedicationAdherenceAnalytics(timeRange),
    {
      enabled: user?.role === 'patient',
    }
  );

  const { data: alertAnalytics, isLoading: alertLoading } = useQuery(
    ['alert-analytics', timeRange],
    () => analyticsAPI.getAlertAnalytics(timeRange)
  );

  const { data: communicationAnalytics, isLoading: communicationLoading } = useQuery(
    ['communication-analytics', timeRange],
    () => analyticsAPI.getCommunicationAnalytics(timeRange)
  );

  const { data: healthSummary, isLoading: summaryLoading } = useQuery(
    'health-summary',
    analyticsAPI.getHealthSummary,
    {
      enabled: user?.role === 'patient',
    }
  );

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  // Static fallbacks
  const staticHealthTrends = {
    trends: Array.from({ length: 12 }).map((_, i) => ({
      date: `2024-01-${String(i + 1).padStart(2, '0')}`,
      hemoglobin_level: 8 + Math.random() * 2,
      heart_rate: 70 + Math.floor(Math.random() * 20),
      temperature: 97 + Math.random() * 3,
      pain_level: Math.floor(Math.random() * 8) + 1,
    })),
  };

  const staticMedication = {
    medications: [
      {
        name: 'Hydroxyurea',
        daily_trends: Array.from({ length: 10 }).map((_, i) => ({
          date: `2024-01-${String(i + 1).padStart(2, '0')}`,
          adherence_rate: 80 + Math.floor(Math.random() * 20),
          missed_doses: Math.floor(Math.random() * 3),
        })),
      },
    ],
    overall: { adherence_rate: 92 },
  };

  const staticAlerts = {
    total_alerts: 12,
    alert_types: { pain: 6, fever: 3, dehydration: 2, infection: 1 },
  };

  // Mock symptom frequency data
  const symptomFrequency = [
    { symptom: 'Fatigue', frequency: 85, severity: 'moderate' },
    { symptom: 'Pain', frequency: 72, severity: 'high' },
    { symptom: 'Shortness of Breath', frequency: 58, severity: 'moderate' },
    { symptom: 'Fever', frequency: 45, severity: 'low' },
    { symptom: 'Headache', frequency: 38, severity: 'low' },
  ];

  const getCurrentHealthScore = () => {
    if (!healthSummary?.health_metrics) return 0;
    
    let score = 100;
    const metrics = healthSummary.health_metrics;
    
    // Deduct points based on health metrics
    if (metrics.hemoglobin_level?.average < 9.0) score -= 15;
    if (metrics.heart_rate?.average > 80) score -= 10;
    if (metrics.temperature?.average > 99.0) score -= 10;
    if (metrics.pain_level?.average > 5) score -= 20;
    
    return Math.max(0, score);
  };

  const getTrendIcon = (current, previous) => {
    if (current > previous) {
      return <ArrowTrendingUpIcon className="w-5 h-5 text-green-600" />;
    } else if (current < previous) {
      return <ArrowTrendingDownIcon className="w-5 h-5 text-red-600" />;
    }
    return <ChartBarIcon className="w-5 h-5 text-gray-600" />;
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'high':
        return 'text-red-600';
      case 'moderate':
        return 'text-yellow-600';
      case 'low':
        return 'text-green-600';
      default:
        return 'text-gray-600';
    }
  };

  const isLoading = healthTrendsLoading || medicationLoading || alertLoading || communicationLoading || summaryLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const safeHealthTrends = Array.isArray(healthTrends?.trends) && healthTrends.trends.length > 0 ? healthTrends : staticHealthTrends;
  const safeMedication = medicationAnalytics && Array.isArray(medicationAnalytics.medications) ? medicationAnalytics : staticMedication;
  const safeAlerts = alertAnalytics && alertAnalytics.alert_types ? alertAnalytics : staticAlerts;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Health Analytics</h1>
          <p className="text-gray-600">Track your health trends and insights</p>
        </div>
        <div className="flex items-center space-x-2">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(parseInt(e.target.value))}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
            <option value={365}>Last year</option>
          </select>
        </div>
      </div>

      {/* Health Score Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <ChartBarIcon className="w-6 h-6 text-blue-600" />
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Health Score</p>
              <p className="text-2xl font-semibold text-gray-900">{getCurrentHealthScore()}/100</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <CheckCircleIcon className="w-6 h-6 text-green-600" />
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Medication Adherence</p>
              <p className="text-2xl font-semibold text-gray-900">
                {safeMedication?.overall?.adherence_rate || 0}%
              </p>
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
              <p className="text-sm font-medium text-gray-500">Crisis Episodes</p>
              <p className="text-2xl font-semibold text-gray-900">
                {safeAlerts?.total_alerts || 0}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <ClockIcon className="w-6 h-6 text-purple-600" />
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Days Since Last Crisis</p>
              <p className="text-2xl font-semibold text-gray-900">45</p>
            </div>
          </div>
        </div>
      </div>

      {/* Health Trends Chart */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Health Trends</h3>
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={safeHealthTrends?.trends || []}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis yAxisId="left" />
            <YAxis yAxisId="right" orientation="right" />
            <Tooltip />
            <Legend />
            <Line yAxisId="left" type="monotone" dataKey="hemoglobin_level" stroke="#3B82F6" strokeWidth={2} name="Hemoglobin (g/dL)" />
            <Line yAxisId="left" type="monotone" dataKey="heart_rate" stroke="#EF4444" strokeWidth={2} name="Heart Rate (bpm)" />
            <Line yAxisId="right" type="monotone" dataKey="temperature" stroke="#10B981" strokeWidth={2} name="Temperature (°F)" />
            <Line yAxisId="right" type="monotone" dataKey="pain_level" stroke="#F59E0B" strokeWidth={2} name="Pain Level (1-10)" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Medication Adherence */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Medication Adherence</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={safeMedication?.medications?.[0]?.daily_trends || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="adherence_rate" fill="#3B82F6" name="Adherence %" />
              <Bar dataKey="missed_doses" fill="#EF4444" name="Missed Doses" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Crisis Types Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={safeAlerts?.alert_types ? Object.entries(safeAlerts.alert_types).map(([type, count]) => ({ type, count })) : []}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ type, count }) => `${type}: ${count}`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="count"
              >
                {Object.entries(safeAlerts?.alert_types || {}).map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Symptom Analysis */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Symptom Frequency & Severity</h3>
        <div className="space-y-4">
          {symptomFrequency.map((symptom, index) => (
            <div key={index} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div className="flex items-center space-x-4">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-sm font-medium text-blue-600">{index + 1}</span>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-900">{symptom.symptom}</h4>
                  <p className={`text-xs ${getSeverityColor(symptom.severity)}`}>
                    {symptom.severity} severity
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">{symptom.frequency}%</p>
                  <p className="text-xs text-gray-500">frequency</p>
                </div>
                <div className="w-24 bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full"
                    style={{ width: `${symptom.frequency}%` }}
                  ></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Insights */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Health Insights</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="flex items-start space-x-3">
              <ArrowTrendingUpIcon className="w-5 h-5 text-green-600 mt-0.5" />
              <div>
                <h4 className="text-sm font-medium text-gray-900">Positive Trends</h4>
                <p className="text-sm text-gray-600">Your hemoglobin levels have improved by 8% over the last month.</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <CheckCircleIcon className="w-5 h-5 text-green-600 mt-0.5" />
              <div>
                <h4 className="text-sm font-medium text-gray-900">Good Progress</h4>
                <p className="text-sm text-gray-600">Medication adherence is above the recommended 90% threshold.</p>
              </div>
            </div>
          </div>
          <div className="space-y-4">
            <div className="flex items-start space-x-3">
              <ExclamationTriangleIcon className="w-5 h-5 text-yellow-600 mt-0.5" />
              <div>
                <h4 className="text-sm font-medium text-gray-900">Areas for Improvement</h4>
                <p className="text-sm text-gray-600">Pain levels have increased slightly. Consider discussing with your doctor.</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <ClockIcon className="w-5 h-5 text-blue-600 mt-0.5" />
              <div>
                <h4 className="text-sm font-medium text-gray-900">Recommendations</h4>
                <p className="text-sm text-gray-600">Schedule a follow-up appointment within the next 2 weeks.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics; 