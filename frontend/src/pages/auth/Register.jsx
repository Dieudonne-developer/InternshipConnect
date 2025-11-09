import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import api from '../../services/api';
import { 
  UserPlusIcon, 
  EyeIcon, 
  EyeSlashIcon,
  EnvelopeIcon,
  PhoneIcon,
  ExclamationCircleIcon,
  CheckCircleIcon,
  ArrowRightIcon,
  ArrowLeftIcon,
  UserIcon,
  BuildingOfficeIcon,
  AcademicCapIcon,
  LockClosedIcon,
  IdentificationIcon,
  GlobeAltIcon
} from '@heroicons/react/24/outline';

const Register = () => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    password: '',
    confirmPassword: '',
    role: 'Student',
    // Student specific
    studentId: '',
    registrationNumber: '',
    nationalId: '',
    school: '',
    program: '',
    graduationYear: '',
    // Company specific
    companyName: '',
    industry: '',
    companySize: '',
    website: '',
    // School specific
    schoolName: '',
    schoolType: '',
    location: ''
  });
  const [errors, setErrors] = useState({});
  const [schools, setSchools] = useState([]);
  const [schoolsLoading, setSchoolsLoading] = useState(false);
  const [schoolsError, setSchoolsError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const loadSchools = async () => {
      setSchoolsLoading(true);
      setSchoolsError('');
      try {
        const resp = await api.get('/public/schools');
        // Our axios instance unwraps response.data already
        // Shape may be { data: { schools: [...] } } or { schools: [...] }
        const maybeWrapped = resp?.data ? resp.data : resp;
        const arr = maybeWrapped?.data?.schools || maybeWrapped?.schools || [];
        const normalized = Array.isArray(arr) ? arr : [];
        // Keep only entries with a clean officialName (no emails)
        const cleaned = normalized.filter(s => s && typeof s.officialName === 'string' && s.officialName.trim() && !/@/.test(s.officialName));
        setSchools(cleaned);
        if (normalized.length === 0) {
          setSchoolsError('No schools found from API');
        }
      } catch (e) {
        console.error('Failed to load schools', e);
        setSchools([]);
        setSchoolsError(e?.message || 'Failed to load schools');
      }
      setSchoolsLoading(false);
    };
    loadSchools();
  }, []);
  const handleChange = (e) => {
    const { name, value } = e.target;
    let nextValue = value;
    // Enforce numeric-only, max 16 for National ID
    if (name === 'nationalId') {
      nextValue = String(value).replace(/\D/g, '').slice(0, 16);
    }
    setFormData(prev => ({
      ...prev,
      [name]: nextValue
    }));
    
    // Clear errors for the field being changed
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateStep1 = () => {
    const newErrors = {};
    
    if (!formData.firstName) newErrors.firstName = 'First name is required';
    if (!formData.lastName) newErrors.lastName = 'Last name is required';
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@gmail\.com$/i.test(formData.email)) {
      newErrors.email = 'Email must be a Gmail address';
    }
    if (!formData.phoneNumber) newErrors.phoneNumber = 'Phone number is required';
    // role fixed to Student
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = () => {
    const newErrors = {};
    
    // Password will be set later via email link
    delete newErrors.password;
    delete newErrors.confirmPassword;

    // Role-specific validation
    // All student fields optional now
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep1()) {
      setStep(2);
    }
  };

  const handleBack = () => {
    setStep(1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateStep2()) return;
    
    setLoading(true);
    try {
      const payload = { ...formData };
      // Ensure only student role is sent
      payload.role = 'Student';
      // Do not send password fields
      delete payload.password;
      delete payload.confirmPassword;
      const result = await register(payload);
      if (result?.success) {
        navigate('/auth/login', { 
          state: { message: 'Registration submitted. You’ll receive a password setup email after admin approval.' }
        });
      } else {
        setErrors({ general: result?.message || 'Registration failed' });
      }
    } catch (error) {
      // Map server-side validation errors to fields when available
      const server = error?.responseData;
      if (server?.errors && Array.isArray(server.errors)) {
        const mapped = server.errors.reduce((acc, e) => {
          if (e?.param && e?.msg) acc[e.param] = e.msg;
          return acc;
        }, {});
        mapped.general = server.message || 'Registration failed';
        setErrors(mapped);
      } else {
        // Show first validation error from server if present
        const serverMsg = server?.message;
        const firstErr = server?.errors?.[0]?.msg;
        setErrors({ general: firstErr || serverMsg || 'An error occurred during registration' });
      }
    } finally {
      setLoading(false);
    }
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case 'Student':
        return <AcademicCapIcon className="w-5 h-5" />;
      case 'Company':
        return <BuildingOfficeIcon className="w-5 h-5" />;
      case 'School':
        return <UserIcon className="w-5 h-5" />;
      default:
        return <UserIcon className="w-5 h-5" />;
    }
  };

  const renderRoleSpecificFields = () => {
    switch (formData.role) {
      case 'Student':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
              <AcademicCapIcon className="w-5 h-5 text-primary-600" />
              <span>Student Information</span>
            </h3>
            
            <div>
              <label htmlFor="registrationNumber" className="block text-sm font-semibold text-gray-700 mb-2">
                Registration Number (optional)
              </label>
              <input
                id="registrationNumber"
                name="registrationNumber"
                type="text"
                value={formData.registrationNumber}
                onChange={handleChange}
                className={`block w-full px-3 py-3 border rounded-xl shadow-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-200 ${
                  errors.registrationNumber 
                    ? 'border-error-300 focus:border-error-500 focus:ring-error-500' 
                    : 'border-gray-300 focus:border-primary-500 focus:ring-primary-500'
                }`}
                placeholder="Enter your registration number"
              />
              {errors.registrationNumber && (
                <p className="mt-2 text-sm text-error-600 flex items-center space-x-1">
                  <ExclamationCircleIcon className="w-4 h-4" />
                  <span>{errors.registrationNumber}</span>
                </p>
              )}
            </div>
            

            <div>
              <label htmlFor="school" className="block text-sm font-semibold text-gray-700 mb-2">
                School/University (optional)
              </label>
              <select
                id="school"
                name="school"
                value={formData.school}
                onChange={handleChange}
                className={`block w-full px-3 py-3 border rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-200 ${
                  errors.school 
                    ? 'border-error-300 focus:border-error-500 focus:ring-error-500' 
                    : 'border-gray-300 focus:border-primary-500 focus:ring-primary-500'
                }`}
              >
                <option value="">Select school/university (optional)</option>
                {schools.map(s => (
                  <option key={s._id || s.officialName} value={s._id || s.officialName}>{s.officialName}</option>
                ))}
                {schoolsLoading && <option disabled>Loading schools...</option>}
                {!schoolsLoading && schools.length === 0 && <option disabled>No registered schools found</option>}
                <option value="Other">Other</option>
              </select>
              {schoolsError && (
                <p className="mt-2 text-xs text-warning-600">{schoolsError}</p>
              )}
              {errors.school && (
                <p className="mt-2 text-sm text-error-600 flex items-center space-x-1">
                  <ExclamationCircleIcon className="w-4 h-4" />
                  <span>{errors.school}</span>
                </p>
              )}
            </div>

            <div>
              <label htmlFor="program" className="block text-sm font-semibold text-gray-700 mb-2">
                Program/Major (optional)
              </label>
              <input
                id="program"
                name="program"
                type="text"
                value={formData.program}
                onChange={handleChange}
                className={`block w-full px-3 py-3 border rounded-xl shadow-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-200 ${
                  errors.program 
                    ? 'border-error-300 focus:border-error-500 focus:ring-error-500' 
                    : 'border-gray-300 focus:border-primary-500 focus:ring-primary-500'
                }`}
                placeholder="Enter your program/major"
              />
              {errors.program && (
                <p className="mt-2 text-sm text-error-600 flex items-center space-x-1">
                  <ExclamationCircleIcon className="w-4 h-4" />
                  <span>{errors.program}</span>
                </p>
              )}
            </div>

            <div>
              <label htmlFor="graduationYear" className="block text-sm font-semibold text-gray-700 mb-2">
                Expected Graduation Year (optional)
              </label>
              <select
                id="graduationYear"
                name="graduationYear"
                value={formData.graduationYear}
                onChange={handleChange}
                className={`block w-full px-3 py-3 border rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-200 ${
                  errors.graduationYear 
                    ? 'border-error-300 focus:border-error-500 focus:ring-error-500' 
                    : 'border-gray-300 focus:border-primary-500 focus:ring-primary-500'
                }`}
              >
                <option value="">Select graduation year</option>
                {Array.from({ length: 6 }, (_, i) => {
                  const year = new Date().getFullYear() + i;
                  return (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  );
                })}
              </select>
              {errors.graduationYear && (
                <p className="mt-2 text-sm text-error-600 flex items-center space-x-1">
                  <ExclamationCircleIcon className="w-4 h-4" />
                  <span>{errors.graduationYear}</span>
                </p>
              )}
            </div>
            
            <div>
              <label htmlFor="nationalId" className="block text-sm font-semibold text-gray-700 mb-2">
                National ID (optional)
              </label>
              <input
                id="nationalId"
                name="nationalId"
                type="text"
                value={formData.nationalId}
                onChange={handleChange}
                className={`block w-full px-3 py-3 border rounded-xl shadow-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-200 ${
                  errors.nationalId 
                    ? 'border-error-300 focus:border-error-500 focus:ring-error-500' 
                    : 'border-gray-300 focus:border-primary-500 focus:ring-primary-500'
                }`}
                placeholder="Enter your 16-digit National ID"
                inputMode="numeric"
                pattern="\d{16}"
                maxLength={16}
              />
              {errors.nationalId && (
                <p className="mt-2 text-sm text-error-600 flex items-center space-x-1">
                  <ExclamationCircleIcon className="w-4 h-4" />
                  <span>{errors.nationalId}</span>
                </p>
              )}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen gradient-hero flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl w-full space-y-8">
        {/* Header */}
        <div className="text-center">
          <div className="mx-auto h-16 w-16 gradient-primary rounded-2xl flex items-center justify-center shadow-medium">
            <UserPlusIcon className="h-8 w-8 text-white" />
          </div>
          <h2 className="mt-6 text-3xl font-bold text-gray-900">
            Create your account
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Join Internship Connect Rwanda and start your journey
          </p>
        </div>

        {/* Progress indicator */}
        <div className="flex items-center justify-center space-x-4">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-200 ${
            step >= 1 ? 'bg-primary-600 text-white shadow-medium' : 'bg-gray-200 text-gray-600'
          }`}>
            1
          </div>
          <div className={`w-20 h-1 rounded-full transition-all duration-200 ${step >= 2 ? 'bg-primary-600' : 'bg-gray-200'}`}></div>
          <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-200 ${
            step >= 2 ? 'bg-primary-600 text-white shadow-medium' : 'bg-gray-200 text-gray-600'
          }`}>
            2
          </div>
        </div>

        <form className="mt-8 space-y-6" onSubmit={step === 1 ? (e) => { e.preventDefault(); handleNext(); } : handleSubmit}>
          <div className="card shadow-medium">
            <div className="card-body space-y-6">
              {/* General Error */}
              {errors.general && (
                <div className="bg-error-50 border border-error-200 rounded-xl p-4 flex items-start space-x-3">
                  <ExclamationCircleIcon className="w-5 h-5 text-error-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-error-800">Registration failed</p>
                    <p className="text-sm text-error-700 mt-1">{errors.general}</p>
                  </div>
                </div>
              )}

              {step === 1 && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Personal Information</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="firstName" className="block text-sm font-semibold text-gray-700 mb-2">
                          First Name
                        </label>
                        <input
                          id="firstName"
                          name="firstName"
                          type="text"
                          value={formData.firstName}
                          onChange={handleChange}
                          className={`block w-full px-3 py-3 border rounded-xl shadow-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-200 ${
                            errors.firstName 
                              ? 'border-error-300 focus:border-error-500 focus:ring-error-500' 
                              : 'border-gray-300 focus:border-primary-500 focus:ring-primary-500'
                          }`}
                          placeholder="First name"
                        />
                        {errors.firstName && (
                          <p className="mt-2 text-sm text-error-600 flex items-center space-x-1">
                            <ExclamationCircleIcon className="w-4 h-4" />
                            <span>{errors.firstName}</span>
                          </p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="lastName" className="block text-sm font-semibold text-gray-700 mb-2">
                          Last Name
                        </label>
                        <input
                          id="lastName"
                          name="lastName"
                          type="text"
                          value={formData.lastName}
                          onChange={handleChange}
                          className={`block w-full px-3 py-3 border rounded-xl shadow-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-200 ${
                            errors.lastName 
                              ? 'border-error-300 focus:border-error-500 focus:ring-error-500' 
                              : 'border-gray-300 focus:border-primary-500 focus:ring-primary-500'
                          }`}
                          placeholder="Last name"
                        />
                        {errors.lastName && (
                          <p className="mt-2 text-sm text-error-600 flex items-center space-x-1">
                            <ExclamationCircleIcon className="w-4 h-4" />
                            <span>{errors.lastName}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">
                        Email Address
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <EnvelopeIcon className={`w-5 h-5 ${errors.email ? 'text-error-400' : 'text-gray-400'}`} />
                        </div>
                        <input
                          id="email"
                          name="email"
                          type="email"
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

                    <div>
                      <label htmlFor="phoneNumber" className="block text-sm font-semibold text-gray-700 mb-2">
                        Phone Number
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <PhoneIcon className={`w-5 h-5 ${errors.phoneNumber ? 'text-error-400' : 'text-gray-400'}`} />
                        </div>
                        <input
                          id="phoneNumber"
                          name="phoneNumber"
                          type="tel"
                          value={formData.phoneNumber}
                          onChange={handleChange}
                          className={`block w-full pl-10 pr-3 py-3 border rounded-xl shadow-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-200 ${
                            errors.phoneNumber 
                              ? 'border-error-300 focus:border-error-500 focus:ring-error-500' 
                              : 'border-gray-300 focus:border-primary-500 focus:ring-primary-500'
                          }`}
                          placeholder="Enter your phone number"
                        />
                      </div>
                      {errors.phoneNumber && (
                        <p className="mt-2 text-sm text-error-600 flex items-center space-x-1">
                          <ExclamationCircleIcon className="w-4 h-4" />
                          <span>{errors.phoneNumber}</span>
                        </p>
                      )}
                    </div>

                    <input type="hidden" name="role" value="Student" />
                  </div>

                  <button
                    type="submit"
                    className="btn-primary w-full py-3 text-base font-semibold shadow-medium hover:shadow-strong transition-all duration-200 flex items-center justify-center space-x-2"
                  >
                    <span>Continue</span>
                    <ArrowRightIcon className="w-4 h-4" />
                  </button>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Security & Additional Information</h3>
                    
                    <div className="mb-6">
                      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-start space-x-3">
                        <ExclamationCircleIcon className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                      <div>
                          <p className="text-sm font-medium text-blue-900">Password setup via secure email</p>
                          <p className="text-sm text-blue-800 mt-1">Your account will be created now. After admin verification, you will receive an email with a secure link to set your password. No password is required at this step.</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {renderRoleSpecificFields()}

                  <div className="flex space-x-4">
                    <button
                      type="button"
                      onClick={handleBack}
                      className="btn-secondary flex-1 py-3 text-base font-semibold transition-all duration-200 flex items-center justify-center space-x-2"
                    >
                      <ArrowLeftIcon className="w-4 h-4" />
                      <span>Back</span>
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="btn-primary flex-1 py-3 text-base font-semibold shadow-medium hover:shadow-strong transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-medium"
                    >
                      {loading ? (
                        <div className="flex items-center justify-center space-x-2">
                          <LoadingSpinner size="sm" />
                          <span>Creating...</span>
                        </div>
                      ) : (
                        <div className="flex items-center justify-center space-x-2">
                          <CheckCircleIcon className="w-4 h-4" />
                          <span>Create Account</span>
                        </div>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Login Link */}
          <div className="text-center">
            <p className="text-sm text-gray-600">
              Already have an account?{' '}
              <Link
                to="/auth/login"
                className="font-semibold text-primary-600 hover:text-primary-500 transition-colors"
              >
                Sign in here
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Register;

