import React from 'react';
import { Link } from 'react-router-dom';
import {
  PlusIcon,
  HeartIcon,
  CalendarIcon,
  ChatBubbleLeftRightIcon,
  BellIcon,
  AcademicCapIcon,
} from '@heroicons/react/24/outline';

const QuickActions = () => {
  const actions = [
    {
      name: 'Log Symptoms',
      description: 'Record your current symptoms',
      icon: HeartIcon,
      path: '/health-records',
      color: 'bg-blue-500 hover:bg-blue-600',
    },
    {
      name: 'Schedule Appointment',
      description: 'Book a doctor appointment',
      icon: CalendarIcon,
      path: '/appointments',
      color: 'bg-green-500 hover:bg-green-600',
    },
    {
      name: 'Message Doctor',
      description: 'Send a message to your doctor',
      icon: ChatBubbleLeftRightIcon,
      path: '/messages',
      color: 'bg-purple-500 hover:bg-purple-600',
    },
    {
      name: 'View Alerts',
      description: 'Check your health alerts',
      icon: BellIcon,
      path: '/alerts',
      color: 'bg-red-500 hover:bg-red-600',
    },
    {
      name: 'Learn More',
      description: 'Access educational content',
      icon: AcademicCapIcon,
      path: '/education',
      color: 'bg-indigo-500 hover:bg-indigo-600',
    },
  ];

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.name}
              to={action.path}
              className={`${action.color} text-white p-4 rounded-lg transition-colors duration-200 hover:shadow-md`}
            >
              <div className="flex items-center space-x-3">
                <Icon className="w-6 h-6" />
                <div>
                  <p className="font-medium">{action.name}</p>
                  <p className="text-sm opacity-90">{action.description}</p>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default QuickActions; 