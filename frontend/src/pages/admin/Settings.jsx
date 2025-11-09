import React, { useState, useEffect, useCallback } from 'react';
import Layout from '../../components/layout/Layout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import { toast } from 'react-toastify';
import {
  CogIcon,
  BellIcon,
  ShieldCheckIcon,
  ComputerDesktopIcon,
  EnvelopeIcon,
  DevicePhoneMobileIcon,
  KeyIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';

const AdminSettings = () => {
  const { user } = useAuth();
  const [settings, setSettings] = useState({
    theme: 'light',
    emailNotifications: true,
    smsNotifications: false,
    twoFactorAuth: false,
    maintenanceMode: false,
    registrationEnabled: true,
    autoApproveUsers: false,
    sessionTimeout: 30,
    systemName: 'Internship Connect Rwanda',
    systemEmail: 'admin@internshipconnect.rw',
    maxFileSize: 5,
    allowedFileTypes: ['jpg', 'jpeg', 'png', 'pdf', 'doc', 'docx']
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const fetchSettings = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await api.get('/admin/settings');
      
      if (response && response.data) {
        // Map backend response to frontend state
        const backendSettings = response.data;
        setSettings(prev => ({
          ...prev,
          theme: backendSettings.theme || 'light',
          emailNotifications: backendSettings.notifications?.email ?? true,
          smsNotifications: backendSettings.notifications?.sms ?? false,
          twoFactorAuth: backendSettings.security?.twoFactorEnabled ?? false,
          maintenanceMode: backendSettings.system?.maintenanceMode ?? false,
          registrationEnabled: backendSettings.system?.registrationEnabled ?? true,
          autoApproveUsers: backendSettings.system?.autoApproveUsers ?? false,
          sessionTimeout: backendSettings.security?.sessionTimeout ?? 30,
          systemName: backendSettings.system?.systemName || 'Internship Connect Rwanda',
          systemEmail: backendSettings.system?.systemEmail || 'admin@internshipconnect.rw',
          maxFileSize: backendSettings.system?.maxFileSize || 5,
          allowedFileTypes: backendSettings.system?.allowedFileTypes || ['jpg', 'jpeg', 'png', 'pdf', 'doc', 'docx']
        }));
      }
    } catch (err) {
      console.error('Error fetching settings:', err);
      setError('Failed to fetch settings. Using default values.');
      toast.error('Failed to fetch settings. Using default values.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSettings(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    setSuccess(false);
  };

  const handleSaveSettings = async () => {
    try {
      setSaving(true);
      setError(null);
      
      // Transform frontend state to backend format
      const backendSettings = {
        theme: settings.theme,
        notifications: {
          email: settings.emailNotifications,
          sms: settings.smsNotifications
        },
        security: {
          twoFactorEnabled: settings.twoFactorAuth,
          sessionTimeout: parseInt(settings.sessionTimeout)
        },
        system: {
          maintenanceMode: settings.maintenanceMode,
          registrationEnabled: settings.registrationEnabled,
          autoApproveUsers: settings.autoApproveUsers,
          systemName: settings.systemName,
          systemEmail: settings.systemEmail,
          maxFileSize: parseInt(settings.maxFileSize),
          allowedFileTypes: settings.allowedFileTypes
        }
      };

      await api.put('/admin/settings', backendSettings);
      
      setSuccess(true);
      toast.success('Settings saved successfully!');
      
      // Hide success message after 3 seconds
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error('Error saving settings:', err);
      setError('Failed to save settings. Please try again.');
      toast.error('Failed to save settings. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetSettings = () => {
    if (window.confirm('Are you sure you want to reset all settings to default values?')) {
      setSettings({
        theme: 'light',
        emailNotifications: true,
        smsNotifications: false,
        twoFactorAuth: false,
        maintenanceMode: false,
        registrationEnabled: true,
        autoApproveUsers: false,
        sessionTimeout: 30,
        systemName: 'Internship Connect Rwanda',
        systemEmail: 'admin@internshipconnect.rw',
        maxFileSize: 5,
        allowedFileTypes: ['jpg', 'jpeg', 'png', 'pdf', 'doc', 'docx']
      });
      setSuccess(false);
      setError(null);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <LoadingSpinner size="lg" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center">
              <CogIcon className="w-8 h-8 text-primary-600 mr-3" />
              System Settings
            </h1>
            <p className="text-gray-600 mt-2">
              Manage system configuration and preferences
            </p>
          </div>
          <div className="flex space-x-3">
            <button
              onClick={handleResetSettings}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              Reset to Default
            </button>
            <button
              onClick={handleSaveSettings}
              disabled={saving}
              className="px-4 py-2 text-sm font-medium text-white bg-primary-600 border border-transparent rounded-lg hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? (
                <div className="flex items-center">
                  <LoadingSpinner size="sm" className="mr-2" />
                  Saving...
                </div>
              ) : (
                'Save Settings'
              )}
            </button>
          </div>
        </div>

        {/* Success Message */}
        {success && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex">
              <CheckCircleIcon className="w-5 h-5 text-green-400" />
              <div className="ml-3">
                <h3 className="text-sm font-medium text-green-800">Settings Saved</h3>
                <div className="mt-2 text-sm text-green-700">
                  <p>Your settings have been saved successfully.</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex">
              <ExclamationTriangleIcon className="w-5 h-5 text-red-400" />
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Error</h3>
                <div className="mt-2 text-sm text-red-700">
                  <p>{error}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* General Settings */}
        <div className="bg-white shadow-sm rounded-lg p-6 border border-gray-200">
          <div className="flex items-center mb-4">
            <ComputerDesktopIcon className="w-6 h-6 text-primary-600 mr-2" />
            <h2 className="text-xl font-semibold text-gray-900">General Settings</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="theme" className="block text-sm font-medium text-gray-700 mb-2">
                Theme
              </label>
              <select
                name="theme"
                id="theme"
                value={settings.theme}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="light">Light</option>
                <option value="dark">Dark</option>
                <option value="auto">Auto</option>
              </select>
            </div>
            <div>
              <label htmlFor="systemName" className="block text-sm font-medium text-gray-700 mb-2">
                System Name
              </label>
              <input
                type="text"
                name="systemName"
                id="systemName"
                value={settings.systemName}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
            <div>
              <label htmlFor="systemEmail" className="block text-sm font-medium text-gray-700 mb-2">
                System Email
              </label>
              <input
                type="email"
                name="systemEmail"
                id="systemEmail"
                value={settings.systemEmail}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
            <div>
              <label htmlFor="sessionTimeout" className="block text-sm font-medium text-gray-700 mb-2">
                Session Timeout (minutes)
              </label>
              <input
                type="number"
                name="sessionTimeout"
                id="sessionTimeout"
                value={settings.sessionTimeout}
                onChange={handleChange}
                min="5"
                max="480"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
          </div>
        </div>

        {/* Notification Settings */}
        <div className="bg-white shadow-sm rounded-lg p-6 border border-gray-200">
          <div className="flex items-center mb-4">
            <BellIcon className="w-6 h-6 text-primary-600 mr-2" />
            <h2 className="text-xl font-semibold text-gray-900">Notification Settings</h2>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <EnvelopeIcon className="w-5 h-5 text-gray-400 mr-3" />
                <div>
                  <label htmlFor="emailNotifications" className="text-sm font-medium text-gray-900">
                    Email Notifications
                  </label>
                  <p className="text-sm text-gray-500">Send email notifications for important events</p>
                </div>
              </div>
              <input
                type="checkbox"
                name="emailNotifications"
                id="emailNotifications"
                checked={settings.emailNotifications}
                onChange={handleChange}
                className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <DevicePhoneMobileIcon className="w-5 h-5 text-gray-400 mr-3" />
                <div>
                  <label htmlFor="smsNotifications" className="text-sm font-medium text-gray-900">
                    SMS Notifications
                  </label>
                  <p className="text-sm text-gray-500">Send SMS notifications for urgent events</p>
                </div>
              </div>
              <input
                type="checkbox"
                name="smsNotifications"
                id="smsNotifications"
                checked={settings.smsNotifications}
                onChange={handleChange}
                className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
              />
            </div>
          </div>
        </div>

        {/* Security Settings */}
        <div className="bg-white shadow-sm rounded-lg p-6 border border-gray-200">
          <div className="flex items-center mb-4">
            <ShieldCheckIcon className="w-6 h-6 text-primary-600 mr-2" />
            <h2 className="text-xl font-semibold text-gray-900">Security Settings</h2>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <KeyIcon className="w-5 h-5 text-gray-400 mr-3" />
                <div>
                  <label htmlFor="twoFactorAuth" className="text-sm font-medium text-gray-900">
                    Two-Factor Authentication (2FA)
                  </label>
                  <p className="text-sm text-gray-500">Require 2FA for admin accounts</p>
                </div>
              </div>
              <input
                type="checkbox"
                name="twoFactorAuth"
                id="twoFactorAuth"
                checked={settings.twoFactorAuth}
                onChange={handleChange}
                className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
              />
            </div>
          </div>
        </div>

        {/* System Settings */}
        <div className="bg-white shadow-sm rounded-lg p-6 border border-gray-200">
          <div className="flex items-center mb-4">
            <CogIcon className="w-6 h-6 text-primary-600 mr-2" />
            <h2 className="text-xl font-semibold text-gray-900">System Configuration</h2>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <label htmlFor="maintenanceMode" className="text-sm font-medium text-gray-900">
                  Maintenance Mode
                </label>
                <p className="text-sm text-gray-500">Put the system in maintenance mode</p>
              </div>
              <input
                type="checkbox"
                name="maintenanceMode"
                id="maintenanceMode"
                checked={settings.maintenanceMode}
                onChange={handleChange}
                className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <label htmlFor="registrationEnabled" className="text-sm font-medium text-gray-900">
                  User Registration
                </label>
                <p className="text-sm text-gray-500">Allow new user registrations</p>
              </div>
              <input
                type="checkbox"
                name="registrationEnabled"
                id="registrationEnabled"
                checked={settings.registrationEnabled}
                onChange={handleChange}
                className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <label htmlFor="autoApproveUsers" className="text-sm font-medium text-gray-900">
                  Auto-approve Users
                </label>
                <p className="text-sm text-gray-500">Automatically approve new user registrations</p>
              </div>
              <input
                type="checkbox"
                name="autoApproveUsers"
                id="autoApproveUsers"
                checked={settings.autoApproveUsers}
                onChange={handleChange}
                className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
              />
            </div>
          </div>
        </div>

        {/* File Upload Settings */}
        <div className="bg-white shadow-sm rounded-lg p-6 border border-gray-200">
          <div className="flex items-center mb-4">
            <ComputerDesktopIcon className="w-6 h-6 text-primary-600 mr-2" />
            <h2 className="text-xl font-semibold text-gray-900">File Upload Settings</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="maxFileSize" className="block text-sm font-medium text-gray-700 mb-2">
                Maximum File Size (MB)
              </label>
              <input
                type="number"
                name="maxFileSize"
                id="maxFileSize"
                value={settings.maxFileSize}
                onChange={handleChange}
                min="1"
                max="50"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
            <div>
              <label htmlFor="allowedFileTypes" className="block text-sm font-medium text-gray-700 mb-2">
                Allowed File Types
              </label>
              <input
                type="text"
                name="allowedFileTypes"
                id="allowedFileTypes"
                value={settings.allowedFileTypes.join(', ')}
                onChange={(e) => {
                  const types = e.target.value.split(',').map(type => type.trim()).filter(type => type);
                  setSettings(prev => ({ ...prev, allowedFileTypes: types }));
                }}
                placeholder="jpg, jpeg, png, pdf, doc, docx"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default AdminSettings;