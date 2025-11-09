import React, { useState, useRef, useEffect } from 'react';
import LoadingSpinner from './LoadingSpinner';
import { CameraIcon, XMarkIcon, UserIcon } from '@heroicons/react/24/outline';
import api from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { authService } from '../../services/authService';
import { toast } from 'react-toastify';

const PhotoUpload = ({ 
  currentPhoto, 
  onPhotoChange, 
  label = "Profile Photo",
  accept = "image/*",
  maxSize = 5 * 1024 * 1024, // 5MB
  className = "",
  circular = true,
  size = "large", // small, medium, large
  showRemove = true,
  userRole = "User"
}) => {
  const [preview, setPreview] = useState(currentPhoto);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);
  const { updateUser } = useAuth();

  useEffect(() => {
    setPreview(currentPhoto);
  }, [currentPhoto]);

  const sizeClasses = {
    small: circular ? 'w-16 h-16' : 'w-16 h-20',
    medium: circular ? 'w-24 h-24' : 'w-24 h-32',
    large: circular ? 'w-32 h-32' : 'w-32 h-40'
  };

  const getRoleIcon = () => {
    switch (userRole) {
      case 'Student':
        return '🎓';
      case 'Company':
        return '🏢';
      case 'School':
        return '🏫';
      case 'Admin':
        return '👨‍💼';
      default:
        return '👤';
    }
  };

  const validateFile = (file) => {
    if (!file) return false;

    // Check file type
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file');
      return false;
    }

    // Check file size
    if (file.size > maxSize) {
      setError(`File size must be less than ${Math.round(maxSize / (1024 * 1024))}MB`);
      return false;
    }

    setError('');
    return true;
  };

  const handleFileSelect = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (!validateFile(file)) return;

    setUploading(true);
    setError('');
    
    try {
      // Create FormData for file upload
      const formData = new FormData();
      formData.append('profilePicture', file);

      // Upload to backend
      const response = await api.post('/upload/profile-picture', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      // api interceptor returns response.data directly
      const uploadedUrl = response && response.profilePicture ? response.profilePicture : null;
      if (!uploadedUrl) {
        throw new Error('Upload succeeded but no image URL returned');
      }

      // Update preview
      setPreview(uploadedUrl);

      // Call parent callback with the uploaded image URL
      if (onPhotoChange) {
        await onPhotoChange(uploadedUrl, file);
      }

      // Update global auth user so the avatar updates everywhere without refresh
      try {
        // Prefer fetching the latest user from backend to keep state consistent
        const freshUser = await authService.getCurrentUser();
        updateUser(freshUser || { profilePicture: uploadedUrl });
      } catch (e) {
        // Fallback to local update if fetching fails
        updateUser({ profilePicture: uploadedUrl });
      }

      toast.success('Profile picture uploaded successfully!');
    } catch (error) {
      console.error('Error uploading photo:', error);
      const backendMsg = (error && error.responseData && error.responseData.message) || error.message;
      setError(backendMsg || 'Failed to upload photo. Please try again.');
      toast.error(backendMsg || 'Failed to upload profile picture');
    } finally {
      setUploading(false);
    }
  };

  const handleRemovePhoto = async () => {
    if (!currentPhoto) return;

    setUploading(true);
    try {
      await api.delete('/upload/profile-picture');
      setPreview(null);
      
      if (onPhotoChange) {
        await onPhotoChange(null, null);
      }

      toast.success('Profile picture removed successfully!');
    } catch (error) {
      console.error('Error removing photo:', error);
      toast.error('Failed to remove profile picture');
    } finally {
      setUploading(false);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className={`space-y-4 ${className}`}>
      <label className="block text-sm font-medium text-gray-700">
        {label}
      </label>
      
      <div className="flex items-center space-x-4">
        {/* Photo preview */}
        <div className={`relative ${sizeClasses[size]} ${circular ? 'rounded-full' : 'rounded-lg'} overflow-hidden bg-gray-100 border-2 border-dashed border-gray-300 group`}>
          {preview ? (
            <img
              src={preview}
              alt="Profile Preview"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
              <div className="text-2xl mb-1">{getRoleIcon()}</div>
              <UserIcon className="w-6 h-6" />
            </div>
          )}
          
          {/* Upload overlay */}
          <div 
            className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
            onClick={triggerFileInput}
          >
            <div className="text-center text-white">
              <CameraIcon className="w-6 h-6 mx-auto mb-1" />
              <span className="text-xs">Upload</span>
            </div>
          </div>

          {/* Loading overlay */}
          {uploading && (
            <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
              <LoadingSpinner size="sm" className="text-white" />
            </div>
          )}
        </div>

        {/* Upload controls */}
        <div className="space-y-2">
          <button
            type="button"
            onClick={triggerFileInput}
            disabled={uploading}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium transition-colors"
          >
            {uploading ? (
              <div className="flex items-center">
                <LoadingSpinner size="sm" className="mr-2" />
                Uploading...
              </div>
            ) : (
              'Upload Photo'
            )}
          </button>
          
          {preview && showRemove && (
            <button
              type="button"
              onClick={handleRemovePhoto}
              disabled={uploading}
              className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium transition-colors flex items-center"
            >
              <XMarkIcon className="w-4 h-4 mr-1" />
              Remove
            </button>
          )}
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-3">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      {/* File info */}
      <p className="text-xs text-gray-500">
        Supported formats: JPG, PNG, GIF. Max size: {Math.round(maxSize / (1024 * 1024))}MB
      </p>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        onChange={handleFileSelect}
        className="hidden"
      />
    </div>
  );
};

export default PhotoUpload;