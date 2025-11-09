import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import {
  MapPinIcon,
  ClockIcon,
  UsersIcon,
  BuildingOfficeIcon,
  CalendarIcon,
  CurrencyDollarIcon,
  AcademicCapIcon,
  UserGroupIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon as PendingIcon,
  ArrowLeftIcon,
  EyeIcon,
  DocumentTextIcon
} from '@heroicons/react/24/outline';

const InternshipDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [internship, setInternship] = useState(null);
  const [schoolApplications, setSchoolApplications] = useState([]);
  const [schoolStats, setSchoolStats] = useState({
    totalStudents: 0,
    appliedStudents: 0,
    applicationRate: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const toText = (val) => {
    if (val == null) return '';
    if (typeof val === 'string' || typeof val === 'number') return String(val);
    if (Array.isArray(val)) return val.map(toText).filter(Boolean).join(', ');
    // object case: try common fields
    const { name, level, title, label } = val;
    if (name) return String(name);
    if (title) return String(title);
    if (label) return String(label);
    if (level) return String(level);
    // last resort
    return JSON.stringify(val);
  };

  const formatExperience = (exp) => {
    if (!exp) return '';
    if (typeof exp === 'string') return exp;
    const years = typeof exp.minimumYears === 'number' ? `${exp.minimumYears}+ years` : '';
    const req = exp.required === true ? 'Required' : (exp.required === false ? 'Preferred' : '');
    return [years, req].filter(Boolean).join(' • ');
  };

  useEffect(() => {
    fetchInternshipDetails();
  }, [id]);

  const fetchInternshipDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await api.get(`/schools/internships/${id}`);
      
      if (response?.data) {
        setInternship(response.data.internship);
        setSchoolApplications(response.data.schoolApplications || []);
        setSchoolStats(response.data.schoolStats || {
          totalStudents: 0,
          appliedStudents: 0,
          applicationRate: 0
        });
      } else {
        setError('Internship not found');
      }
    } catch (err) {
      console.error('Error fetching internship details:', err);
      setError('Failed to load internship details. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      'Accepted': { color: 'bg-green-100 text-green-800', icon: CheckCircleIcon },
      'Rejected': { color: 'bg-red-100 text-red-800', icon: XCircleIcon },
      'Pending': { color: 'bg-yellow-100 text-yellow-800', icon: PendingIcon },
      'Under Review': { color: 'bg-blue-100 text-blue-800', icon: ClockIcon },
      'Interview Scheduled': { color: 'bg-purple-100 text-purple-800', icon: ClockIcon },
      'Submitted': { color: 'bg-gray-100 text-gray-800', icon: DocumentTextIcon }
    };
    
    const config = statusConfig[status] || statusConfig['Pending'];
    const Icon = config.icon;
    
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
        <Icon className="w-3 h-3 mr-1" />
        {status}
      </span>
    );
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatCurrency = (amount, currency = 'RWF') => {
    if (!amount) return 'Not specified';
    return new Intl.NumberFormat('en-RW', {
      style: 'currency',
      currency: currency
    }).format(amount);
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

  if (error) {
    return (
      <Layout>
        <div className="text-center text-red-600 mt-8">
          <p>{error}</p>
          <Link
            to="/school/internships"
            className="mt-4 inline-flex items-center text-blue-600 hover:text-blue-700"
          >
            <ArrowLeftIcon className="w-4 h-4 mr-1" />
            Back to Internships
          </Link>
        </div>
      </Layout>
    );
  }

  if (!internship) {
    return (
      <Layout>
        <div className="text-center py-12">
          <h3 className="text-lg font-medium text-gray-900 mb-2">Internship not found</h3>
          <p className="text-gray-500 mb-4">The internship you're looking for doesn't exist or has been removed.</p>
          <Link
            to="/school/internships"
            className="inline-flex items-center text-blue-600 hover:text-blue-700"
          >
            <ArrowLeftIcon className="w-4 h-4 mr-1" />
            Back to Internships
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link
              to="/school/internships"
              className="inline-flex items-center text-gray-600 hover:text-gray-900"
            >
              <ArrowLeftIcon className="w-5 h-5 mr-1" />
              Back to Internships
            </Link>
            <div className="h-6 w-px bg-gray-300"></div>
            <h1 className="text-3xl font-bold text-gray-900">{internship.title}</h1>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Company Info */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <div className="flex items-start space-x-4">
                <div className="w-16 h-16 bg-blue-100 rounded-xl flex items-center justify-center">
                  <span className="text-xl font-semibold text-blue-600">
                    {internship.companyId?.companyName?.charAt(0)?.toUpperCase() || 'C'}
                  </span>
                </div>
                <div className="flex-1">
                  <h2 className="text-xl font-semibold text-gray-900">
                    {internship.companyId?.companyName || 'N/A'}
                  </h2>
                  <p className="text-gray-600 mt-1">
                    {internship.companyId?.industrySector || 'N/A'}
                  </p>
                  <div className="flex items-center space-x-4 mt-2">
                    <div className="flex items-center space-x-1">
                      <MapPinIcon className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-500">
                        {internship.location?.specificLocation || internship.location?.city || 'Remote'}
                      </span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <ClockIcon className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-500">
                        {internship.duration?.months} months
                      </span>
                    </div>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {internship.location?.type || 'N/A'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Description</h3>
              <div className="prose max-w-none">
                <p className="text-gray-700 whitespace-pre-wrap">{internship.description}</p>
              </div>
            </div>

            {/* Requirements */}
            {internship.requirements && (
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Requirements</h3>
                <div className="space-y-4">
                  {internship.requirements.education && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-900 mb-2">Education</h4>
                      <p className="text-sm text-gray-700">{toText(internship.requirements.education)}</p>
                    </div>
                  )}
                  {internship.requirements.skills && internship.requirements.skills.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-900 mb-2">Skills Required</h4>
                      <div className="flex flex-wrap gap-2">
                        {internship.requirements.skills.map((skill, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800"
                          >
                            {toText(skill)}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {internship.requirements.experience && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-900 mb-2">Experience</h4>
                      <p className="text-sm text-gray-700">{formatExperience(internship.requirements.experience)}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Compensation */}
            {internship.compensation && (
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Compensation</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center space-x-2">
                    <CurrencyDollarIcon className="w-5 h-5 text-gray-400" />
                    <span className="text-sm text-gray-700">
                      <span className="font-medium">Type:</span> {internship.compensation.type || 'N/A'}
                    </span>
                  </div>
                  {internship.compensation.amount && (
                    <div className="flex items-center space-x-2">
                      <CurrencyDollarIcon className="w-5 h-5 text-gray-400" />
                      <span className="text-sm text-gray-700">
                        <span className="font-medium">Amount:</span> {formatCurrency(internship.compensation.amount, internship.compensation.currency)}
                      </span>
                    </div>
                  )}
                  {internship.compensation.frequency && (
                    <div className="flex items-center space-x-2">
                      <ClockIcon className="w-5 h-5 text-gray-400" />
                      <span className="text-sm text-gray-700">
                        <span className="font-medium">Frequency:</span> {internship.compensation.frequency}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Application Process */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Application Process</h3>
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <CalendarIcon className="w-5 h-5 text-gray-400" />
                  <span className="text-sm text-gray-700">
                    <span className="font-medium">Deadline:</span> {formatDate(internship.applicationProcess?.deadline)}
                  </span>
                </div>
                {internship.applicationProcess?.requirements && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-900 mb-2">Required Documents</h4>
                    <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
                      {internship.applicationProcess.requirements.map((req, index) => (
                        <li key={index}>{toText(req)}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* School Application Stats */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Your School's Applications</h3>
              <div className="space-y-4">
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600">{schoolStats.appliedStudents}</div>
                  <div className="text-sm text-gray-600">of {schoolStats.totalStudents} students applied</div>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-blue-600 h-3 rounded-full transition-all duration-300"
                    style={{ width: `${schoolStats.applicationRate}%` }}
                  ></div>
                </div>
                <div className="text-center text-sm text-gray-600">
                  {schoolStats.applicationRate}% application rate
                </div>
              </div>
            </div>

            {/* Student Applications */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Student Applications</h3>
              {schoolApplications.length > 0 ? (
                <div className="space-y-3">
                  {schoolApplications.map((application, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                      <div className="flex-1">
                        <div className="text-sm font-medium text-gray-900">
                          {application.studentId?.userId?.firstName} {application.studentId?.userId?.lastName}
                        </div>
                        <div className="text-xs text-gray-500">
                          {application.studentId?.academic?.programOfStudy}
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        {getStatusBadge(application.status)}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4">
                  <UserGroupIcon className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-500">No applications from your students yet</p>
                </div>
              )}
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <Link
                  to={`/school/internships/${internship._id}/apply`}
                  className="w-full flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700"
                >
                  <UserGroupIcon className="w-4 h-4 mr-2" />
                  Apply for Student
                </Link>
                <Link
                  to="/school/students"
                  className="w-full flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                >
                  <UserGroupIcon className="w-4 h-4 mr-2" />
                  Manage Students
                </Link>
                <Link
                  to="/school/applications"
                  className="w-full flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                >
                  <DocumentTextIcon className="w-4 h-4 mr-2" />
                  View All Applications
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default InternshipDetail;
