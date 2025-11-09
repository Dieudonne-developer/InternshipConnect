import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import api from '../../services/api';

const SetPassword = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setEmail(searchParams.get('email') || '');
    setToken(searchParams.get('token') || '');
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      await api.post('/auth/set-password', { token, email, password });
      setSuccess('Password set successfully. You can now log in.');
      setTimeout(() => navigate('/auth/login'), 1200);
    } catch (err) {
      setError(err.message || 'Failed to set password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen gradient-hero flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-6">
        <div className="text-center">
          <h2 className="mt-2 text-3xl font-bold text-gray-900">Set Your Password</h2>
          <p className="mt-2 text-sm text-gray-600">for {email}</p>
        </div>

        <form onSubmit={handleSubmit} className="card shadow-medium">
          <div className="card-body space-y-4">
            {error && (
              <div className="bg-red-50 border border-red-200 rounded p-3 text-sm text-red-700">{error}</div>
            )}
            {success && (
              <div className="bg-green-50 border border-green-200 rounded p-3 text-sm text-green-700">{success}</div>
            )}

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">New Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="block w-full px-3 py-3 border rounded-xl shadow-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-200 border-gray-300 focus:border-primary-500 focus:ring-primary-500"
                placeholder="Enter new password"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Confirm Password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="block w-full px-3 py-3 border rounded-xl shadow-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-200 border-gray-300 focus:border-primary-500 focus:ring-primary-500"
                placeholder="Confirm password"
              />
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-base font-semibold shadow-medium disabled:opacity-50">
              {loading ? <div className="flex items-center justify-center space-x-2"><LoadingSpinner size="sm" /><span>Saving...</span></div> : 'Set Password'}
            </button>

            <div className="text-center text-sm">
              <Link to="/auth/login" className="text-primary-600 hover:text-primary-500">Back to login</Link>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SetPassword;












