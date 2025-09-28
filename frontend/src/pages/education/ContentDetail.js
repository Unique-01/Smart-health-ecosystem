import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { useAuth } from '../../contexts/AuthContext';
import { educationAPI } from '../../services/api';
import {
  ArrowLeftIcon,
  ClockIcon,
  TagIcon,
  StarIcon,
  CheckCircleIcon,
  PlayIcon,
  DocumentTextIcon,
  PhotoIcon,
  AcademicCapIcon,
  ChartBarIcon,
} from '@heroicons/react/24/outline';

const ContentDetail = () => {
  const { contentId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [progress, setProgress] = useState(0);
  const [timeSpent, setTimeSpent] = useState(0);
  const [startTime] = useState(Date.now());

  // Fetch content details
  const { data: content, isLoading, error } = useQuery(
    ['content-detail', contentId],
    () => educationAPI.getContentDetail(contentId),
    {
      enabled: !!contentId,
    }
  );

  // Update progress mutation
  const updateProgressMutation = useMutation(
    (progressData) => educationAPI.updateProgress(contentId, progressData),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['content-detail', contentId]);
        queryClient.invalidateQueries('education-progress');
      },
    }
  );

  // Track reading progress
  useEffect(() => {
    if (!content) return;

    const handleScroll = () => {
      const scrollTop = window.pageYOffset;
      const docHeight = document.body.scrollHeight - window.innerHeight;
      const scrollPercent = (scrollTop / docHeight) * 100;
      
      if (scrollPercent > progress) {
        setProgress(Math.min(scrollPercent, 100));
        
        // Update progress on server every 10%
        if (Math.floor(scrollPercent / 10) > Math.floor(progress / 10)) {
          updateProgressMutation.mutate({
            progress_percentage: Math.min(scrollPercent, 100),
            time_spent: Math.floor((Date.now() - startTime) / 1000)
          });
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [content, progress, updateProgressMutation, startTime]);

  // Track time spent
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeSpent(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);

    return () => clearInterval(interval);
  }, [startTime]);

  // Save progress when leaving page
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (progress > 0) {
        updateProgressMutation.mutate({
          progress_percentage: progress,
          time_spent: timeSpent
        });
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [progress, timeSpent, updateProgressMutation]);

  const getContentTypeIcon = (type) => {
    switch (type) {
      case 'video':
        return <PlayIcon className="w-6 h-6" />;
      case 'article':
        return <DocumentTextIcon className="w-6 h-6" />;
      case 'infographic':
        return <PhotoIcon className="w-6 h-6" />;
      case 'quiz':
        return <AcademicCapIcon className="w-6 h-6" />;
      default:
        return <DocumentTextIcon className="w-6 h-6" />;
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

  const markAsCompleted = () => {
    updateProgressMutation.mutate({
      progress_percentage: 100,
      time_spent: timeSpent,
      is_completed: true
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <h3 className="text-lg font-medium text-gray-900 mb-2">Error loading content</h3>
        <p className="text-gray-600 mb-4">{error.message}</p>
        <Link
          to="/education"
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
        >
          <ArrowLeftIcon className="w-4 h-4 mr-2" />
          Back to Education
        </Link>
      </div>
    );
  }

  if (!content) {
    return (
      <div className="text-center py-12">
        <h3 className="text-lg font-medium text-gray-900 mb-2">Content not found</h3>
        <Link
          to="/education"
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
        >
          <ArrowLeftIcon className="w-4 h-4 mr-2" />
          Back to Education
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-lg shadow">
        <div className="flex items-center justify-between mb-4">
          <Link
            to="/education"
            className="inline-flex items-center text-sm text-blue-600 hover:text-blue-700"
          >
            <ArrowLeftIcon className="w-4 h-4 mr-1" />
            Back to Education
          </Link>
          {content.user_progress && (
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-500">Progress:</span>
              <div className="w-24 bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${content.user_progress.progress_percentage}%` }}
                ></div>
              </div>
              <span className="text-sm font-medium text-gray-900">
                {Math.round(content.user_progress.progress_percentage)}%
              </span>
            </div>
          )}
        </div>

        <div className="flex items-start space-x-4">
          <div className="flex-shrink-0">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              {getContentTypeIcon(content.content_type)}
            </div>
          </div>
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{content.title}</h1>
            <div className="flex items-center space-x-4 text-sm text-gray-500 mb-4">
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getCategoryColor(content.category)}`}>
                {content.category.replace('_', ' ')}
              </span>
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getDifficultyColor(content.difficulty_level)}`}>
                {content.difficulty_level}
              </span>
              <span className="flex items-center">
                <ClockIcon className="w-4 h-4 mr-1" />
                {content.estimated_read_time} min read
              </span>
            </div>
            {content.tags && content.tags.length > 0 && (
              <div className="flex items-center space-x-2">
                <TagIcon className="w-4 h-4 text-gray-400" />
                <div className="flex space-x-1">
                  {content.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">Reading Progress</span>
          <span className="text-sm text-gray-500">{Math.round(progress)}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
        <div className="flex items-center justify-between mt-2">
          <span className="text-xs text-gray-500">
            Time spent: {Math.floor(timeSpent / 60)}m {timeSpent % 60}s
          </span>
          {progress >= 90 && !content.user_progress?.is_completed && (
            <button
              onClick={markAsCompleted}
              className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
            >
              <CheckCircleIcon className="w-3 h-3 mr-1" />
              Mark as Completed
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="bg-white p-6 rounded-lg shadow">
        <div className="prose max-w-none">
          {content.content_type === 'video' ? (
            <div className="aspect-w-16 aspect-h-9 mb-6">
              <div className="bg-gray-100 rounded-lg flex items-center justify-center h-64">
                <div className="text-center">
                  <PlayIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">Video content would be embedded here</p>
                </div>
              </div>
            </div>
          ) : content.content_type === 'infographic' ? (
            <div className="text-center mb-6">
              <div className="bg-gray-100 rounded-lg p-8">
                <PhotoIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">Infographic content would be displayed here</p>
              </div>
            </div>
          ) : content.content_type === 'quiz' ? (
            <div className="text-center mb-6">
              <div className="bg-blue-50 rounded-lg p-8">
                <AcademicCapIcon className="w-16 h-16 text-blue-400 mx-auto mb-4" />
                <p className="text-blue-600 font-medium">Interactive Quiz</p>
                <p className="text-blue-500">Quiz content would be displayed here</p>
              </div>
            </div>
          ) : null}
          
          <div 
            className="text-gray-700 leading-relaxed"
            dangerouslySetInnerHTML={{ __html: content.content }}
          />
        </div>
      </div>

      {/* Completion Status */}
      {content.user_progress?.is_completed && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center">
            <CheckCircleIcon className="w-5 h-5 text-green-600 mr-2" />
            <span className="text-green-800 font-medium">Content completed!</span>
          </div>
          <p className="text-green-700 text-sm mt-1">
            Great job! You've completed this educational content.
          </p>
        </div>
      )}

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Link
          to="/education"
          className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
        >
          <ArrowLeftIcon className="w-4 h-4 mr-2" />
          Back to Education
        </Link>
        
        <div className="flex items-center space-x-2">
          {content.user_progress && (
            <div className="flex items-center space-x-2 text-sm text-gray-500">
              <ChartBarIcon className="w-4 h-4" />
              <span>Time spent: {Math.floor((content.user_progress.time_spent || 0) / 60)}m {(content.user_progress.time_spent || 0) % 60}s</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ContentDetail; 