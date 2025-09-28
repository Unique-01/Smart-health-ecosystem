import React, { useState, useEffect } from 'react';
import { useQuery } from 'react-query';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { educationAPI } from '../../services/api';
import {
  BookOpenIcon,
  AcademicCapIcon,
  ChartBarIcon,
  ClockIcon,
  TagIcon,
  StarIcon,
  ArrowRightIcon,
  PlayIcon,
  DocumentTextIcon,
  PhotoIcon,
} from '@heroicons/react/24/outline';

const Education = () => {
  const { user } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedType, setSelectedType] = useState('all');

  // Fallback static data
  const staticCategories = [
    { category: 'general', count: 8 },
    { category: 'medication', count: 5 },
    { category: 'lifestyle', count: 4 },
    { category: 'nutrition', count: 3 },
  ];

  const staticContent = [
    {
      id: 1,
      content_type: 'article',
      difficulty_level: 'beginner',
      title: 'Understanding Sickle Cell Disease',
      category: 'general',
      estimated_read_time: 6,
      tags: ['basics', 'overview'],
    },
    {
      id: 2,
      content_type: 'video',
      difficulty_level: 'intermediate',
      title: 'Managing Pain Episodes',
      category: 'lifestyle',
      estimated_read_time: 8,
      tags: ['pain', 'self-care'],
    },
  ];

  const staticRecommendations = staticContent;
  const staticProgress = {
    total_content: 20,
    completed_count: 7,
    completion_rate: 35,
    total_time_spent_minutes: 120,
  };

  // Fetch educational content data
  const { data: content, isLoading: contentLoading } = useQuery(
    ['education-content', selectedCategory, selectedType],
    () => educationAPI.getContent({ 
      category: selectedCategory !== 'all' ? selectedCategory : undefined,
      content_type: selectedType !== 'all' ? selectedType : undefined 
    }),
    {
      enabled: user?.role === 'patient',
    }
  );

  const { data: recommendations, isLoading: recommendationsLoading } = useQuery(
    'education-recommendations',
    () => educationAPI.getRecommendations(6),
    {
      enabled: user?.role === 'patient',
    }
  );

  const { data: progressSummary, isLoading: progressLoading } = useQuery(
    'education-progress',
    educationAPI.getProgressSummary,
    {
      enabled: user?.role === 'patient',
    }
  );

  const { data: categories, isLoading: categoriesLoading } = useQuery(
    'education-categories',
    educationAPI.getCategories,
    {
      enabled: user?.role === 'patient',
    }
  );

  const getContentTypeIcon = (type) => {
    switch (type) {
      case 'video':
        return <PlayIcon className="w-5 h-5" />;
      case 'article':
        return <DocumentTextIcon className="w-5 h-5" />;
      case 'infographic':
        return <PhotoIcon className="w-5 h-5" />;
      case 'quiz':
        return <AcademicCapIcon className="w-5 h-5" />;
      default:
        return <BookOpenIcon className="w-5 h-5" />;
    }
  };

  const getDifficultyColor = (level) => {
    switch (level) {
      case 'beginner':
        return 'bg-green-100 text-green-800';
      case 'intermediate':
        return 'bg-yellow-100 text-yellow-800';
      case 'advanced':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryColor = (category) => {
    const colors = {
      general: 'bg-blue-100 text-blue-800',
      medication: 'bg-purple-100 text-purple-800',
      lifestyle: 'bg-green-100 text-green-800',
      crisis_management: 'bg-red-100 text-red-800',
      nutrition: 'bg-orange-100 text-orange-800',
      exercise: 'bg-indigo-100 text-indigo-800',
      mental_health: 'bg-pink-100 text-pink-800',
      family_planning: 'bg-teal-100 text-teal-800',
    };
    return colors[category] || 'bg-gray-100 text-gray-800';
  };

  const safeCategories = Array.isArray(categories) ? categories : staticCategories;
  const safeRecommendations = Array.isArray(recommendations) ? recommendations : staticRecommendations;
  const safeContent = Array.isArray(content) ? content : staticContent;
  const safeProgress = progressSummary && typeof progressSummary === 'object' ? progressSummary : staticProgress;

  if (user?.role !== 'patient') {
    return (
      <div className="text-center py-12">
        <AcademicCapIcon className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">Educational content not available</h3>
        <p className="mt-1 text-sm text-gray-500">
          Educational content is only available for patients.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Educational Content</h1>
          <p className="text-gray-600">Learn about sickle cell disease and manage your health</p>
        </div>
        <Link
          to="/education/progress"
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
        >
          <ChartBarIcon className="w-4 h-4 mr-2" />
          View Progress
        </Link>
      </div>

      {/* Progress Summary */}
      {safeProgress && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <BookOpenIcon className="w-6 h-6 text-blue-600" />
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Content</p>
                <p className="text-2xl font-semibold text-gray-900">{safeProgress.total_content}</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <StarIcon className="w-6 h-6 text-green-600" />
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Completed</p>
                <p className="text-2xl font-semibold text-gray-900">{safeProgress.completed_count}</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                  <ChartBarIcon className="w-6 h-6 text-yellow-600" />
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Completion Rate</p>
                <p className="text-2xl font-semibold text-gray-900">{safeProgress.completion_rate}%</p>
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
                <p className="text-sm font-medium text-gray-500">Time Spent</p>
                <p className="text-2xl font-semibold text-gray-900">{safeProgress.total_time_spent_minutes}m</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Recommendations */}
      {safeRecommendations && safeRecommendations.length > 0 && (
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Recommended for You</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {safeRecommendations.map((item) => (
              <Link
                key={item.id}
                to={`/education/content/${item.id}`}
                className="block p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:shadow-md transition-all"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    {getContentTypeIcon(item.content_type)}
                    <span className="text-sm font-medium text-gray-900">{item.content_type}</span>
                  </div>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getDifficultyColor(item.difficulty_level)}`}>
                    {item.difficulty_level}
                  </span>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">{item.title}</h3>
                <div className="flex items-center justify-between text-sm text-gray-500">
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(item.category)}`}>
                    {item.category.replace('_', ' ')}
                  </span>
                  <span className="flex items-center">
                    <ClockIcon className="w-4 h-4 mr-1" />
                    {item.estimated_read_time} min
                  </span>
                </div>
                {item.recommendation_reason && (
                  <p className="text-xs text-blue-600 mt-2">{item.recommendation_reason}</p>
                )}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white p-6 rounded-lg shadow">
        <div className="flex flex-wrap gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Categories</option>
              {safeCategories.map((category) => (
                <option key={category.category} value={category.category}>
                  {category.category.replace('_', ' ')} ({category.count})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Content Type</label>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Types</option>
              <option value="article">Articles</option>
              <option value="video">Videos</option>
              <option value="infographic">Infographics</option>
              <option value="quiz">Quizzes</option>
            </select>
          </div>
        </div>
      </div>

      {/* Content List */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">All Content</h2>
        </div>
        <div className="divide-y divide-gray-200">
          {contentLoading ? (
            <div className="p-6 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            </div>
          ) : safeContent && safeContent.length > 0 ? (
            safeContent.map((item) => (
              <Link
                key={item.id}
                to={`/education/content/${item.id}`}
                className="block p-6 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      {getContentTypeIcon(item.content_type)}
                      <h3 className="text-lg font-medium text-gray-900">{item.title}</h3>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getDifficultyColor(item.difficulty_level)}`}>
                        {item.difficulty_level}
                      </span>
                    </div>
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(item.category)}`}>
                        {item.category.replace('_', ' ')}
                      </span>
                      <span className="flex items-center">
                        <ClockIcon className="w-4 h-4 mr-1" />
                        {item.estimated_read_time} min read
                      </span>
                      {item.tags && item.tags.length > 0 && (
                        <div className="flex items-center space-x-1">
                          <TagIcon className="w-4 h-4" />
                          <span>{item.tags.slice(0, 2).join(', ')}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <ArrowRightIcon className="w-5 h-5 text-gray-400" />
                </div>
              </Link>
            ))
          ) : (
            <div className="p-6 text-center">
              <BookOpenIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No content found</h3>
              <p className="mt-1 text-sm text-gray-500">
                Try adjusting your filters or check back later for new content.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Education; 