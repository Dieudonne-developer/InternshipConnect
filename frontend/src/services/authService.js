import api from './api';

export const authService = {
  // Login user
  login: async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    return response;
  },

  // Register user
  register: async (userData) => {
    // All registration roles are now handled by the /auth/register endpoint
    const response = await api.post('/auth/register', userData);
    return response;
  },

  // Get current user
  getCurrentUser: async () => {
    const response = await api.get('/auth/me');
    return response.user;
  },

  // Refresh token
  refreshToken: async () => {
    const response = await api.post('/auth/refresh');
    return response;
  },

  // Forgot password
  forgotPassword: async (email) => {
    const response = await api.post('/auth/forgot-password', { email });
    return response;
  },

  // Reset password
  resetPassword: async (token, password) => {
    const response = await api.post('/auth/reset-password', { token, password });
    return response;
  },

  // Change password
  changePassword: async (currentPassword, newPassword) => {
    const response = await api.post('/auth/change-password', {
      currentPassword,
      newPassword
    });
    return response;
  },

  // Verify email
  verifyEmail: async (token) => {
    const response = await api.post('/auth/verify-email', { token });
    return response;
  },

  // Resend verification email
  resendVerification: async (email) => {
    const response = await api.post('/auth/resend-verification', { email });
    return response;
  },

  // Update user profile
  updateProfile: async (profileData) => {
    // Determine the correct endpoint based on user role
    const user = await authService.getCurrentUser();
    let endpoint = '/users/profile'; // default
    
    if (user.role === 'School') {
      endpoint = '/schools/profile';
    } else if (user.role === 'Company') {
      endpoint = '/companies/profile';
    } else if (user.role === 'Student') {
      endpoint = '/students/profile';
    }
    
    const response = await api.put(endpoint, profileData);
    return response;
  }
};

