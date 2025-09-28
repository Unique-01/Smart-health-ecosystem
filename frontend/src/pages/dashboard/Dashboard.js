import React from 'react';
import { useQuery } from 'react-query';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { analyticsAPI, healthAPI, medicationsAPI, communicationAPI } from '../../services/api';
import {
  HeartIcon,
  PillIcon,
  CalendarIcon,
  BellIcon,
  ChartBarIcon,
  UserGroupIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
} from '@heroicons/react/24/outline';

// Dashboard components
import HealthOverview from './components/HealthOverview';
import RecentActivity from './components/RecentActivity';
import QuickActions from './components/QuickActions';
import CrisisAlert from './components/CrisisAlert';
import MedicationReminders from './components/MedicationReminders';
import UpcomingAppointments from './components/UpcomingAppointments';

const Dashboard = () => {
  const { user } = useAuth();

  // Fetch dashboard data
  const { data: dashboardStats, isLoading: statsLoading } = useQuery(
    'dashboardStats',
    analyticsAPI.getDashboardStats,
    {
      refetchInterval: 30000, // Refetch every 30 seconds
    }
  );

  const { data: healthSummary, isLoading: healthLoading, error: healthError } = useQuery(
    'healthSummary',
    healthAPI.getHealthSummary,
    {
      enabled: user?.role === 'patient',
      refetchInterval: 60000, // Refetch every minute
      retry: 3,
      retryDelay: 1000,
    }
  );

  const { data: upcomingMedications, isLoading: medsLoading, error: medsError } = useQuery(
    'upcomingMedications',
    () => medicationsAPI.getUpcomingMedications(24), // Next 24 hours
    {
      enabled: user?.role === 'patient',
      refetchInterval: 300000, // Refetch every 5 minutes
      retry: 3,
      retryDelay: 1000,
    }
  );

  const { data: appointments, isLoading: appointmentsLoading, error: appointmentsError } = useQuery(
    'appointments',
    () => communicationAPI.getAppointments({ status: 'scheduled' }),
    {
      refetchInterval: 300000, // Refetch every 5 minutes
      retry: 3,
      retryDelay: 1000,
    }
  );

  const { data: unreadAlerts, isLoading: alertsLoading, error: alertsError } = useQuery(
    'unreadAlerts',
    () => healthAPI.getAlerts({ is_read: false }),
    {
      refetchInterval: 60000, // Refetch every minute
      retry: 3,
      retryDelay: 1000,
    }
  );

  if (statsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="spinner"></div>
      </div>
    );
  }

  // Ensure all data is always an array
  const safeUnreadAlerts = Array.isArray(unreadAlerts) ? unreadAlerts : [];
  const safeAppointments = Array.isArray(appointments) ? appointments : [];
  const safeUpcomingMedications = Array.isArray(upcomingMedications) ? upcomingMedications : [];

  const getRoleBasedDashboard = () => {
    switch (user?.role) {
      case 'patient':
        return <PatientDashboard 
          healthSummary={healthSummary}
          upcomingMedications={safeUpcomingMedications}
          appointments={safeAppointments}
          unreadAlerts={safeUnreadAlerts}  // Includes crisis alerts
          isLoading={{ healthLoading, medsLoading, appointmentsLoading, alertsLoading }}
        />;
      case 'doctor':
        return <DoctorDashboard dashboardStats={dashboardStats} />;
      case 'admin':
        return <AdminDashboard dashboardStats={dashboardStats} />;
      default:
        return <div>Unknown user role</div>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome back, {user?.full_name}!
          </h1>
          <p className="text-gray-600">
            Here's what's happening with your health today.
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <span className="text-sm text-gray-500">
            {new Date().toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </span>
        </div>
      </div>

      {/* Role-based Dashboard Content */}
      {getRoleBasedDashboard()}
    </div>
  );
};

// Patient Dashboard
const PatientDashboard = ({ healthSummary, upcomingMedications, appointments, unreadAlerts, isLoading }) => {
  // Additional safety check - ensure all data is always an array
  const safeUnreadAlerts = Array.isArray(unreadAlerts) ? unreadAlerts : [];
  const safeUpcomingMedications = Array.isArray(upcomingMedications) ? upcomingMedications : [];
  const safeAppointments = Array.isArray(appointments) ? appointments : [];

  return (
    <div className="space-y-6">
      {/* Crisis Alert - Show if there are critical alerts */}
      {safeUnreadAlerts.some(alert => alert.severity === 'critical') && (
        <CrisisAlert alerts={safeUnreadAlerts.filter(alert => alert.severity === 'critical')} />
      )}

      {/* Health Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <HealthOverview data={healthSummary} isLoading={isLoading.healthLoading} />
        </div>
        <div className="space-y-6">
          {/* Quick Actions */}
          <QuickActions />
          
          {/* Medication Reminders */}
          <MedicationReminders 
            medications={safeUpcomingMedications} 
            isLoading={isLoading.medsLoading} 
          />
        </div>
      </div>

      {/* Recent Activity and Appointments */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RecentActivity />
        <UpcomingAppointments 
          appointments={safeAppointments} 
          isLoading={isLoading.appointmentsLoading} 
        />
      </div>

      {/* Alerts Summary */}
      {safeUnreadAlerts.length > 0 && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Recent Alerts</h3>
            <Link
              to="/alerts"
              className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              View all
            </Link>
          </div>
          <div className="space-y-3">
            {safeUnreadAlerts.slice(0, 3).map((alert) => (
              <div
                key={alert.id}
                className={`p-3 rounded-lg border-l-4 ${
                  alert.severity === 'critical'
                    ? 'bg-red-50 border-red-400'
                    : alert.severity === 'high'
                    ? 'bg-orange-50 border-orange-400'
                    : 'bg-yellow-50 border-yellow-400'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium text-gray-900">{alert.title}</p>
                    <p className="text-sm text-gray-600 mt-1">{alert.message}</p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    alert.severity === 'critical'
                      ? 'bg-red-100 text-red-800'
                      : alert.severity === 'high'
                      ? 'bg-orange-100 text-orange-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {alert.severity}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// Doctor Dashboard
const DoctorDashboard = ({ dashboardStats }) => {
  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="dashboard-card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <UserGroupIcon className="h-8 w-8 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="dashboard-label">Total Patients</p>
              <p className="dashboard-stat">{dashboardStats?.total_patients || 0}</p>
            </div>
          </div>
        </div>

        <div className="dashboard-card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <CalendarIcon className="h-8 w-8 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="dashboard-label">Appointments</p>
              <p className="dashboard-stat">{dashboardStats?.total_appointments || 0}</p>
            </div>
          </div>
        </div>

        <div className="dashboard-card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <BellIcon className="h-8 w-8 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="dashboard-label">Pending</p>
              <p className="dashboard-stat">{dashboardStats?.recent_activity?.pending_appointments || 0}</p>
            </div>
          </div>
        </div>

        <div className="dashboard-card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <ChartBarIcon className="h-8 w-8 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="dashboard-label">New Today</p>
              <p className="dashboard-stat">{dashboardStats?.recent_activity?.new_appointments || 0}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <Link
              to="/doctor/patients"
              className="flex items-center p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
            >
              <UserGroupIcon className="h-5 w-5 text-blue-600 mr-3" />
              <span>View Patient List</span>
            </Link>
            <Link
              to="/appointments"
              className="flex items-center p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
            >
              <CalendarIcon className="h-5 w-5 text-green-600 mr-3" />
              <span>Manage Appointments</span>
            </Link>
            <Link
              to="/messages"
              className="flex items-center p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
            >
              <BellIcon className="h-5 w-5 text-purple-600 mr-3" />
              <span>View Messages</span>
            </Link>
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
          <div className="space-y-3">
            {dashboardStats?.recent_activity ? (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">New appointments</span>
                  <span className="text-sm font-medium">{dashboardStats.recent_activity.new_appointments}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Pending appointments</span>
                  <span className="text-sm font-medium">{dashboardStats.recent_activity.pending_appointments}</span>
                </div>
              </>
            ) : (
              <p className="text-sm text-gray-500">No recent activity</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Admin Dashboard
const AdminDashboard = ({ dashboardStats }) => {
  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="dashboard-card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <UserGroupIcon className="h-8 w-8 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="dashboard-label">Total Users</p>
              <p className="dashboard-stat">{dashboardStats?.total_users || 0}</p>
            </div>
          </div>
        </div>

        <div className="dashboard-card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <HeartIcon className="h-8 w-8 text-red-600" />
            </div>
            <div className="ml-4">
              <p className="dashboard-label">Health Records</p>
              <p className="dashboard-stat">{dashboardStats?.total_health_records || 0}</p>
            </div>
          </div>
        </div>

        <div className="dashboard-card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <CalendarIcon className="h-8 w-8 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="dashboard-label">Appointments</p>
              <p className="dashboard-stat">{dashboardStats?.total_appointments || 0}</p>
            </div>
          </div>
        </div>

        <div className="dashboard-card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <ExclamationTriangleIcon className="h-8 w-8 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="dashboard-label">Alerts</p>
              <p className="dashboard-stat">{dashboardStats?.total_alerts || 0}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <Link
              to="/admin/users"
              className="flex items-center p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
            >
              <UserGroupIcon className="h-5 w-5 text-blue-600 mr-3" />
              <span>Manage Users</span>
            </Link>
            <Link
              to="/admin/ml-models"
              className="flex items-center p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
            >
              <ChartBarIcon className="h-5 w-5 text-purple-600 mr-3" />
              <span>ML Models</span>
            </Link>
            <Link
              to="/analytics"
              className="flex items-center p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
            >
              <ChartBarIcon className="h-5 w-5 text-green-600 mr-3" />
              <span>System Analytics</span>
            </Link>
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity (24h)</h3>
          <div className="space-y-3">
            {dashboardStats?.recent_activity ? (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">New users</span>
                  <span className="text-sm font-medium">{dashboardStats.recent_activity.new_users}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Health records</span>
                  <span className="text-sm font-medium">{dashboardStats.recent_activity.new_health_records}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Appointments</span>
                  <span className="text-sm font-medium">{dashboardStats.recent_activity.new_appointments}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Alerts</span>
                  <span className="text-sm font-medium">{dashboardStats.recent_activity.new_alerts}</span>
                </div>
              </>
            ) : (
              <p className="text-sm text-gray-500">No recent activity</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;