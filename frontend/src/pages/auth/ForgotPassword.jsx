import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { 
  LockClosedIcon, 
  EnvelopeIcon,
  ExclamationCircleIcon,
  CheckCircleIcon,
  ArrowLeftIcon
} from '@heroicons/react/24/outline';
import api from '../../services/api';

const ForgotPassword = () => {
  const [step, setStep] = useState(1); // 1: email, 2: code-only reset, 3: success
  const [formData, setFormData] = useState({
    email: '',
    code: '',
    newPassword: '',
    confirmPassword: '',
    totp: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  // Auto-hide success message after 2 seconds on Step 2
  useEffect(() => {
    if (step === 2 && message) {
      const t = setTimeout(() => setMessage(''), 2000);
      return () => clearTimeout(t);
    }
  }, [step, message]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateEmail = () => {
    const newErrors = {};
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateCode = () => {
    const newErrors = {};
    if (!formData.code) {
      newErrors.code = 'Reset code is required';
    } else if (formData.code.length !== 6) {
      newErrors.code = 'Reset code must be 6 digits';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validatePassword = () => {
    const newErrors = {};
    if (!formData.newPassword) {
      newErrors.newPassword = 'New password is required';
    } else if (formData.newPassword.length < 8) {
      newErrors.newPassword = 'Password must be at least 8 characters long';
    }
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.newPassword !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSendCode = async (e) => {
    e.preventDefault();
    if (!validateEmail()) return;

    setLoading(true);
    setErrors({}); // Clear previous errors
    setMessage(''); // Clear previous message
    try {
      const response = await api.post('/auth/forgot-password', {
        email: (formData.email || '').trim().toLowerCase()
      });
      setMessage((response && response.message) ? response.message : 'Reset code sent to your email.');
      setStep(2);
    } catch (error) {
      // Defensive error handling to avoid undefined property access
      let errorMsg = 'Failed to send reset code';
      if (error && error.response && error.response.data && typeof error.response.data.message === 'string') {
        errorMsg = error.response.data.message;
      } else if (error && typeof error.message === 'string') {
        errorMsg = error.message;
      }
      setErrors({ general: errorMsg });
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!validateCode() || !validatePassword()) return;

    setLoading(true);
    try {
      const response = await api.post('/auth/reset-password', {
        code: (formData.code || '').trim(),
        newPassword: formData.newPassword,
        totp: (formData.totp || '').trim() || undefined
      });
      setMessage(response && response.message ? response.message : 'Password reset successfully.');
      setStep(3);
    } catch (error) {
      // Log to console for debugging exact backend response
      if (error && error.response) {
        // eslint-disable-next-line no-console
        console.error('Reset password error:', error.response.status, error.response.data);
      }
      const backendMessage = error && error.response && error.response.data && (error.response.data.message || error.response.data.error);
      setErrors({ general: backendMessage || 'Failed to reset password' });
    } finally {
      setLoading(false);
    }
  };

  const renderStep1 = () => (
    <form onSubmit={handleSendCode} className="mt-8 space-y-6">
      <div className="card shadow-medium">
        <div className="card-body space-y-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Reset Your Password</h3>
            <p className="text-sm text-gray-600">
              Enter your email address and we'll send you a verification code to reset your password.
            </p>
          </div>

          {/* General Error */}
          {errors.general && (
            <div className="bg-error-50 border border-error-200 rounded-xl p-4 flex items-start space-x-3">
              <ExclamationCircleIcon className="w-5 h-5 text-error-500 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-error-800">Error</p>
                <p className="text-sm text-error-700 mt-1">{errors.general}</p>
              </div>
            </div>
          )}

          {/* Email Field */}
          <div>
            <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">
              Email address
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <EnvelopeIcon className={`w-5 h-5 ${errors.email ? 'text-error-400' : 'text-gray-400'}`} />
              </div>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                value={formData.email}
                onChange={handleChange}
                className={`block w-full pl-10 pr-3 py-3 border rounded-xl shadow-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-200 ${
                  errors.email 
                    ? 'border-error-300 focus:border-error-500 focus:ring-error-500' 
                    : 'border-gray-300 focus:border-primary-500 focus:ring-primary-500'
                }`}
                placeholder="Enter your email address"
              />
            </div>
            {errors.email && (
              <p className="mt-2 text-sm text-error-600 flex items-center space-x-1">
                <ExclamationCircleIcon className="w-4 h-4" />
                <span>{errors.email}</span>
              </p>
            )}
          </div>

          {/* Submit Button */}
          <div>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3 text-base font-semibold shadow-medium hover:shadow-strong transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-medium"
            >
              {loading ? (
                <div className="flex items-center justify-center space-x-2">
                  <LoadingSpinner size="sm" />
                  <span>Sending code...</span>
                </div>
              ) : (
                'Send Reset Code'
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Back to Login */}
      <div className="text-center">
        <Link
          to="/auth/login"
          className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeftIcon className="w-4 h-4 mr-1" />
          Back to login
        </Link>
      </div>
    </form>
  );

  const renderStep2 = () => (
    <form onSubmit={handleResetPassword} className="mt-8 space-y-6">
      <div className="card shadow-medium">
        <div className="card-body space-y-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Enter Verification Code</h3>
            <p className="text-sm text-gray-600">
              We've sent a 6-digit code to your email. Enter it with your new password.
            </p>
          </div>

          {/* Success Message */}
          {message && (
            <div className="bg-success-50 border border-success-200 rounded-xl p-4 flex items-start space-x-3">
              <CheckCircleIcon className="w-5 h-5 text-success-500 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-success-800">Code sent successfully</p>
                <p className="text-sm text-success-700 mt-1">{message}</p>
              </div>
            </div>
          )}

          {/* General Error */}
          {errors.general && (
            <div className="bg-error-50 border border-error-200 rounded-xl p-4 flex items-start space-x-3">
              <ExclamationCircleIcon className="w-5 h-5 text-error-500 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-error-800">Error</p>
                <p className="text-sm text-error-700 mt-1">{errors.general}</p>
              </div>
            </div>
          )}

          {/* Reset Code Field */}
          <div>
            <label htmlFor="code" className="block text-sm font-semibold text-gray-700 mb-2">
              Verification Code
            </label>
            <input
              id="code"
              name="code"
              type="text"
              value={formData.code}
              onChange={handleChange}
              maxLength="6"
              className={`block w-full px-3 py-3 border rounded-xl shadow-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-200 text-center text-lg font-mono ${
                errors.code 
                  ? 'border-error-300 focus:border-error-500 focus:ring-error-500' 
                  : 'border-gray-300 focus:border-primary-500 focus:ring-primary-500'
              }`}
              placeholder="000000"
            />
            {errors.code && (
              <p className="mt-2 text-sm text-error-600 flex items-center space-x-1">
                <ExclamationCircleIcon className="w-4 h-4" />
                <span>{errors.code}</span>
              </p>
            )}
          </div>

          {/* TOTP removed; Verification Code handles 2FA when needed */}

          {/* New Password Field */}
          <div>
            <label htmlFor="newPassword" className="block text-sm font-semibold text-gray-700 mb-2">
              New Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <LockClosedIcon className={`w-5 h-5 ${errors.newPassword ? 'text-error-400' : 'text-gray-400'}`} />
              </div>
              <input
                id="newPassword"
                name="newPassword"
                type="password"
                value={formData.newPassword}
                onChange={handleChange}
                className={`block w-full pl-10 pr-3 py-3 border rounded-xl shadow-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-200 ${
                  errors.newPassword 
                    ? 'border-error-300 focus:border-error-500 focus:ring-error-500' 
                    : 'border-gray-300 focus:border-primary-500 focus:ring-primary-500'
                }`}
                placeholder="Enter new password"
              />
            </div>
            {errors.newPassword && (
              <p className="mt-2 text-sm text-error-600 flex items-center space-x-1">
                <ExclamationCircleIcon className="w-4 h-4" />
                <span>{errors.newPassword}</span>
              </p>
            )}
          </div>

          {/* Confirm Password Field */}
          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-semibold text-gray-700 mb-2">
              Confirm New Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <LockClosedIcon className={`w-5 h-5 ${errors.confirmPassword ? 'text-error-400' : 'text-gray-400'}`} />
              </div>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={handleChange}
                className={`block w-full pl-10 pr-3 py-3 border rounded-xl shadow-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-200 ${
                  errors.confirmPassword 
                    ? 'border-error-300 focus:border-error-500 focus:ring-error-500' 
                    : 'border-gray-300 focus:border-primary-500 focus:ring-primary-500'
                }`}
                placeholder="Confirm new password"
              />
            </div>
            {errors.confirmPassword && (
              <p className="mt-2 text-sm text-error-600 flex items-center space-x-1">
                <ExclamationCircleIcon className="w-4 h-4" />
                <span>{errors.confirmPassword}</span>
              </p>
            )}
          </div>

          {/* Submit Button */}
          <div>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3 text-base font-semibold shadow-medium hover:shadow-strong transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-medium"
            >
              {loading ? (
                <div className="flex items-center justify-center space-x-2">
                  <LoadingSpinner size="sm" />
                  <span>Resetting password...</span>
                </div>
              ) : (
                'Reset Password'
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Back to Login */}
      <div className="text-center">
        <Link
          to="/auth/login"
          className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeftIcon className="w-4 h-4 mr-1" />
          Back to login
        </Link>
      </div>
    </form>
  );

  const renderStep3 = () => (
    <div className="mt-8 space-y-6">
      <div className="card shadow-medium">
        <div className="card-body text-center space-y-6">
          <div className="mx-auto w-16 h-16 bg-success-100 rounded-full flex items-center justify-center">
            <CheckCircleIcon className="w-8 h-8 text-success-600" />
          </div>
          
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Password Reset Successful!</h3>
            <p className="text-sm text-gray-600">
              Your password has been successfully reset. You can now login with your new password.
            </p>
          </div>

          <div>
            <Link
              to="/auth/login"
              className="btn-primary inline-flex items-center px-6 py-3 text-base font-semibold shadow-medium hover:shadow-strong transition-all duration-200"
            >
              Continue to Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen gradient-hero flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <div className="text-center">
          <div className="mx-auto h-16 w-16 gradient-primary rounded-2xl flex items-center justify-center shadow-medium">
            <LockClosedIcon className="h-8 w-8 text-white" />
          </div>
          <h2 className="mt-6 text-3xl font-bold text-gray-900">
            {step === 1 ? 'Reset Password' : step === 2 ? 'Enter Verification Code' : 'Success'}
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            {step === 1 
              ? 'Enter your email to receive a reset code'
              : step === 2 
              ? 'Enter the code sent to your email'
              : 'Your password has been reset successfully'
            }
          </p>
        </div>

        {/* Form Steps */}
        {step === 1 && renderStep1()}
        {step === 2 && renderStep2()}
        {step === 3 && renderStep3()}
      </div>
    </div>
  );
};

export default ForgotPassword;
