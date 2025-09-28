import axios from 'axios';

// Create axios instance
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8000/api/v1',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refresh_token');
        if (refreshToken) {
          const response = await axios.post(
            `${process.env.REACT_APP_API_URL || 'http://localhost:8000/api/v1'}/auth/refresh`,
            { refresh_token: refreshToken }
          );

          const { access_token, refresh_token } = response.data;
          localStorage.setItem('access_token', access_token);
          localStorage.setItem('refresh_token', refresh_token);

          // Retry original request with new token
          originalRequest.headers.Authorization = `Bearer ${access_token}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        // If refresh fails, redirect to login
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  logout: () => api.post('/auth/logout'),
  refreshToken: (refreshToken) => api.post('/auth/refresh', { refresh_token: refreshToken }),
  getCurrentUser: () => api.get('/auth/me'),
  updateProfile: (profileData) => api.put('/users/profile/me', profileData),
  changePassword: (passwordData) => api.post('/auth/change-password', passwordData),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, newPassword) => api.post('/auth/reset-password', { token, new_password: newPassword }),
  
  // Token management
  setToken: (token) => {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  },
  clearToken: () => {
    delete api.defaults.headers.common.Authorization;
  },
};

// Health API
export const healthAPI = {
  // Health records
  getHealthRecords: (params) => api.get('/health/records', { params }),
  createHealthRecord: (data) => api.post('/health/records', data),
  getHealthRecord: (id) => api.get(`/health/records/${id}`),
  updateHealthRecord: (id, data) => api.put(`/health/records/${id}`, data),
  deleteHealthRecord: (id) => api.delete(`/health/records/${id}`),
  
  // Patient profile
  getPatientProfile: () => api.get('/health/patient-profile'),
  getPatientProfileById: (id) => api.get(`/health/patient-profile/${id}`),
  createPatientProfile: (data) => api.post('/health/patient-profile', data),
  
  // Doctor profile
  getDoctorProfile: () => api.get('/health/doctor-profile'),
  createDoctorProfile: (data) => api.post('/health/doctor-profile', data),
  
  // Alerts
  getAlerts: (params) => api.get('/health/alerts', { params }),
  markAlertRead: (id) => api.put(`/health/alerts/${id}/read`),
  acknowledgeAlert: (id) => api.put(`/health/alerts/${id}/acknowledge`),
  
  // Health summary
  getHealthSummary: () => api.get('/health/summary'),
  getVitalSignsTrends: (days) => api.get('/health/vital-signs', { params: { days } }),
};

// Medications API
export const medicationsAPI = {
  getMedications: (params) => api.get('/medications', { params }),
  createMedication: (data) => api.post('/medications', data),
  getMedication: (id) => api.get(`/medications/${id}`),
  updateMedication: (id, data) => api.put(`/medications/${id}`, data),
  deleteMedication: (id) => api.delete(`/medications/${id}`),
  
  // Adherence
  recordAdherence: (medicationId, data) => api.post(`/medications/${medicationId}/adherence`, data),
  getAdherence: (medicationId, params) => api.get(`/medications/${medicationId}/adherence`, { params }),
  getAdherenceSummary: (days) => api.get('/medications/adherence/summary', { params: { days } }),
  
  // Medication actions
  takeMedication: (medicationId, notes) => api.put(`/medications/${medicationId}/take`, { notes }),
  getUpcomingMedications: (hours) => api.get('/medications/upcoming', { params: { hours } }),
  getMissedMedications: (days) => api.get('/medications/missed', { params: { days } }),
};

// Communication API
export const communicationAPI = {
  // Messages
  sendMessage: (data) => api.post('/communication/messages', data),
  getMessages: (params) => api.get('/communication/messages', { params }),
  markMessageRead: (id) => api.put(`/communication/messages/${id}/read`),
  getConversations: () => api.get('/communication/conversations'),
  
  // Appointments
  createAppointment: (data) => api.post('/communication/appointments', data),
  getAppointments: (params) => api.get('/communication/appointments', { params }),
  updateAppointmentStatus: (id, status) => api.put(`/communication/appointments/${id}/status`, { status }),
  
  // Notifications
  getNotifications: (params) => api.get('/communication/notifications', { params }),
  markNotificationRead: (id) => api.put(`/communication/notifications/${id}/read`),
  getUnreadNotificationCount: () => api.get('/communication/notifications/unread-count'),
};

// Analytics API
export const analyticsAPI = {
  getHealthTrends: (days) => api.get('/analytics/health-trends', { params: { days } }),
  getMedicationAdherenceAnalytics: (days) => api.get('/analytics/medication-adherence-analytics', { params: { days } }),
  getAlertAnalytics: (days) => api.get('/analytics/alert-analytics', { params: { days } }),
  getCommunicationAnalytics: (days) => api.get('/analytics/communication-analytics', { params: { days } }),
  getHealthSummary: () => api.get('/analytics/health-summary'),
  getDashboardStats: () => api.get('/analytics/dashboard-stats'),
};

// ML API
export const mlAPI = {
  predictCrisis: (healthData) => api.post('/ml/predict-crisis', healthData),
  getFeatureImportance: () => api.get('/ml/feature-importance'),
  trainModels: () => api.post('/ml/train-models'),
  getModelStatus: () => api.get('/ml/model-status'),
  retrainModels: () => api.post('/ml/retrain-models'),
  batchPredict: (healthDataList) => api.post('/ml/batch-predict', healthDataList),
  getModelPerformance: () => api.get('/ml/model-performance'),
  analyzeHealthData: (userId) => api.post('/ml/health-monitoring/analyze', { user_id: userId }),
};

// Education API
export const educationAPI = {
  getContent: (params) => api.get('/education/content', { params }),
  getContentDetail: (contentId) => api.get(`/education/content/${contentId}`),
  updateProgress: (contentId, progressData) => api.post(`/education/content/${contentId}/progress`, progressData),
  getRecommendations: (limit) => api.get('/education/recommendations', { params: { limit } }),
  getProgressSummary: () => api.get('/education/progress/summary'),
  getCategories: () => api.get('/education/categories'),
  createContent: (contentData) => api.post('/education/content', contentData),
  updateContent: (contentId, contentData) => api.put(`/education/content/${contentId}`, contentData),
};

// Users API
export const usersAPI = {
  getUsers: (params) => api.get('/users', { params }),
  getUser: (id) => api.get(`/users/${id}`),
  updateUser: (id, data) => api.put(`/users/${id}`, data),
  deleteUser: (id) => api.delete(`/users/${id}`),
  activateUser: (id) => api.put(`/users/${id}/activate`),
  getPatients: (params) => api.get('/users/patients', { params }),
  getDoctors: (params) => api.get('/users/doctors', { params }),
};

// File upload helper
export const uploadFile = async (file, endpoint) => {
  const formData = new FormData();
  formData.append('file', file);
  
  const response = await api.post(endpoint, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  
  return response.data;
};

// Error handler
export const handleAPIError = (error) => {
  if (error.response) {
    // Server responded with error status
    const { status, data } = error.response;
    
    switch (status) {
      case 400:
        return data.detail || 'Bad request. Please check your input.';
      case 401:
        return 'Unauthorized. Please log in again.';
      case 403:
        return 'Forbidden. You do not have permission to perform this action.';
      case 404:
        return 'Resource not found.';
      case 422:
        return data.detail || 'Validation error. Please check your input.';
      case 500:
        return 'Server error. Please try again later.';
      default:
        return data.detail || 'An error occurred. Please try again.';
    }
  } else if (error.request) {
    // Network error
    return 'Network error. Please check your connection.';
  } else {
    // Other error
    return error.message || 'An unexpected error occurred.';
  }
};

export default api; 