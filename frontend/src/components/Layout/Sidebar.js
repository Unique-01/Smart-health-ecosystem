import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
  HomeIcon,
  UserIcon,
  HeartIcon,
  CalendarIcon,
  ChatBubbleLeftRightIcon,
  BellIcon,
  ChartBarIcon,
  CogIcon,
  UsersIcon,
  BeakerIcon,
  ArrowLeftOnRectangleIcon,
  AcademicCapIcon,
} from '@heroicons/react/24/outline';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const isActive = (path) => location.pathname === path;

  const patientNavItems = [
    { name: 'Dashboard', path: '/dashboard', icon: HomeIcon },
    { name: 'Health Records', path: '/health-records', icon: HeartIcon },
    { name: 'Medications', path: '/medications', icon: ChartBarIcon },
    { name: 'Appointments', path: '/appointments', icon: CalendarIcon },
    { name: 'Messages', path: '/messages', icon: ChatBubbleLeftRightIcon },
    { name: 'Alerts', path: '/alerts', icon: BellIcon },
    { name: 'Education', path: '/education', icon: AcademicCapIcon },
    { name: 'Analytics', path: '/analytics', icon: ChartBarIcon },
    { name: 'Profile', path: '/profile', icon: UserIcon },
  ];

  const doctorNavItems = [
    { name: 'Dashboard', path: '/doctor/dashboard', icon: HomeIcon },
    { name: 'Patients', path: '/doctor/patients', icon: UsersIcon },
    { name: 'Messages', path: '/messages', icon: ChatBubbleLeftRightIcon },
    { name: 'Analytics', path: '/analytics', icon: ChartBarIcon },
    { name: 'Profile', path: '/profile', icon: UserIcon },
  ];

  const adminNavItems = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: HomeIcon },
    { name: 'User Management', path: '/admin/users', icon: UsersIcon },
    { name: 'ML Models', path: '/admin/ml-models', icon: BeakerIcon },
    { name: 'Analytics', path: '/analytics', icon: ChartBarIcon },
    { name: 'Settings', path: '/profile', icon: CogIcon },
  ];

  const getNavItems = () => {
    switch (user?.role) {
      case 'doctor':
        return doctorNavItems;
      case 'admin':
        return adminNavItems;
      default:
        return patientNavItems;
    }
  };

  const handleLogout = () => {
    logout();
  };

  return (
    <div className={`bg-white shadow-lg transition-all duration-300 ${isCollapsed ? 'w-16' : 'w-64'}`}>
      <div className="flex flex-col h-full">
        {/* Logo */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          {!isCollapsed && (
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <HeartIcon className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-800">Smart Health</span>
            </div>
          )}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-1 rounded-md hover:bg-gray-100"
          >
            <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>

        {/* User Info */}
        {!isCollapsed && (
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <UserIcon className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">{user?.name || 'User'}</p>
                <p className="text-xs text-gray-500 capitalize">{user?.role || 'patient'}</p>
              </div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2">
          {getNavItems().map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                  isActive(item.path)
                    ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Icon className="w-5 h-5" />
                {!isCollapsed && <span className="text-sm font-medium">{item.name}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-gray-200">
          <button
            onClick={handleLogout}
            className="flex items-center space-x-3 w-full px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeftOnRectangleIcon className="w-5 h-5" />
            {!isCollapsed && <span className="text-sm font-medium">Logout</span>}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar; 