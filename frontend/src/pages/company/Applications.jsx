import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import { toast } from 'react-toastify';

const Applications = () => {
  const { user } = useAuth();
  const { internshipId } = useParams();
  const [applications, setApplications] = useState([]);
  const [internship, setInternship] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    status: '',
    search: ''
  });
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    total: 0
  });

  useEffect(() => {
    if (internshipId) {
      fetchApplications();
    } else {
      fetchAllApplications();
    }
  }, [internshipId, filters.status, filters.search]);

  const fetchApplications = async (page = 1) => {
    try {
      setLoading(true);
      setError(null);
      
      const params = {
        page,
        limit: 10,
        ...(filters.status && { status: filters.status }),
        ...(filters.search && { search: filters.search })
      };

      const response = await api.get(`/applications/internship/${internshipId}`, { params });
      
      if (response && Array.isArray(response.applications)) {
        setApplications(response.applications);
        setInternship(response.internship);
        setPagination({
          currentPage: response.currentPage || 1,
          totalPages: response.totalPages || 1,
          total: response.total || 0
        });
      } else {
        console.warn('Invalid API response for applications:', response);
        setApplications([]);
        setPagination({ currentPage: 1, totalPages: 1, total: 0 });
      }
    } catch (error) {
      console.error('Error fetching applications:', error);
      setError('Failed to load applications. Please try again.');
      toast.error('Failed to load applications.');
      setApplications([]);
      setPagination({ currentPage: 1, totalPages: 1, total: 0 });
    } finally {
      setLoading(false);
    }
  };

  const fetchAllApplications = async (page = 1) => {
    try {
      setLoading(true);
      setError(null);
      
      const params = {
        page,
        limit: 10,
        ...(filters.status && { status: filters.status }),
        ...(filters.search && { search: filters.search })
      };

      const response = await api.get('/applications/company', { params });
      
      if (response && Array.isArray(response.applications)) {
        setApplications(response.applications);
        setPagination({
          currentPage: response.currentPage || 1,
          totalPages: response.totalPages || 1,
          total: response.total || 0
        });
      } else {
        console.warn('Invalid API response for applications:', response);
        setApplications([]);
        setPagination({ currentPage: 1, totalPages: 1, total: 0 });
      }
    } catch (error) {
      console.error('Error fetching applications:', error);
      setError('Failed to load applications. Please try again.');
      toast.error('Failed to load applications.');
      setApplications([]);
      setPagination({ currentPage: 1, totalPages: 1, total: 0 });
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (applicationId, newStatus) => {
    try {
      await api.put(`/applications/${applicationId}/status`, { status: newStatus });
      toast.success(`Application ${newStatus.toLowerCase()} successfully`);
      
      if (internshipId) {
        fetchApplications(pagination.currentPage);
      } else {
        fetchAllApplications(pagination.currentPage);
      }
    } catch (error) {
      console.error('Error updating application status:', error);
      toast.error('Failed to update application status');
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'under review':
      case 'shortlisted':
        return 'bg-yellow-100 text-yellow-800';
      case 'interview scheduled':
      case 'interview completed':
        return 'bg-purple-100 text-purple-800';
      case 'offer extended':
      case 'hired':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading && applications.length === 0) {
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
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                {internshipId ? `Applications for ${internship?.title || 'Internship'}` : 'All Applications'}
              </h1>
              <p className="text-gray-600">
                {internshipId 
                  ? 'Review and manage applications for this internship'
                  : 'Review and manage all applications across your internships'
                }
              </p>
              {internshipId && (
                <div className="mt-2">
                  <Link
                    to="/company/manage-internships"
                    className="text-sm text-blue-600 hover:text-blue-500"
                  >
                    ← Back to Manage Internships
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-2">
                Search
              </label>
              <input
                type="text"
                id="search"
                value={filters.search}
                onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                placeholder="Search by student name..."
              />
            </div>

            <div>
              <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                id="status"
                value={filters.status}
                onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
              >
                <option value="">All Statuses</option>
                <option value="Under Review">Under Review</option>
                <option value="Shortlisted">Shortlisted</option>
                <option value="Interview Scheduled">Interview Scheduled</option>
                <option value="Interview Completed">Interview Completed</option>
                <option value="Offer Extended">Offer Extended</option>
                <option value="Hired">Hired</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>

            <div className="flex items-end">
              <button
                onClick={() => setFilters({ status: '', search: '' })}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500"
              >
                Clear Filters
              </button>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-4">
            <div className="flex">
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Error</h3>
                <div className="mt-2 text-sm text-red-700">
                  <p>{error}</p>
                </div>
                <div className="mt-4">
                  <button
                    onClick={() => internshipId ? fetchApplications() : fetchAllApplications()}
                    className="text-sm text-red-600 hover:text-red-500 underline"
                  >
                    Try again
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Applications List */}
        <div className="bg-white rounded-lg shadow-sm border">
          {applications.length > 0 ? (
            <>
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">
                  Applications ({pagination.total})
                </h2>
              </div>
              
              <div className="divide-y divide-gray-200">
                {applications.map((application) => (
                  <div key={application._id} className="p-6 hover:bg-gray-50">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-4">
                        <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                          <span className="text-sm font-semibold text-gray-600">
                            {(application.studentId?.userId?.firstName || application.studentId?.firstName || '')?.[0]}
                            {(application.studentId?.userId?.lastName || application.studentId?.lastName || '')?.[0]}
                          </span>
                        </div>
                        
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className="text-lg font-medium text-gray-900">
                              {(application.studentId?.userId?.firstName || application.studentId?.firstName) || ''} {(application.studentId?.userId?.lastName || application.studentId?.lastName) || ''}
                            </h3>
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(application.status)}`}>
                              {application.status}
                            </span>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600 mb-3">
                            <div>
                              <span className="font-medium">Email:</span> {application.studentId?.userId?.email || application.studentId?.email}
                            </div>
                            <div>
                              <span className="font-medium">Phone:</span> {application.studentId?.userId?.phoneNumber || application.studentId?.phoneNumber || 'Not provided'}
                            </div>
                            <div>
                              <span className="font-medium">Applied:</span> {formatDate(application.createdAt)}
                            </div>
                          </div>

                          {!internshipId && (
                            <div className="text-sm text-gray-600 mb-2">
                              <span className="font-medium">Position:</span> {application.internshipId?.title}
                            </div>
                          )}
                          
                          {application.coverLetter && (
                            <div className="mt-3">
                              <p className="text-sm text-gray-600 line-clamp-3">
                                <span className="font-medium">Cover Letter:</span> {application.coverLetter}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex flex-col space-y-2 ml-4">
                        {/* Status Actions */}
                        {application.status === 'Pending' && (
                          <>
                            <button
                              onClick={() => handleStatusChange(application._id, 'Reviewing')}
                              className="px-3 py-1 text-xs font-medium text-yellow-700 bg-yellow-100 rounded-md hover:bg-yellow-200"
                            >
                              Start Review
                            </button>
                            <button
                              onClick={() => handleStatusChange(application._id, 'Rejected')}
                              className="px-3 py-1 text-xs font-medium text-red-700 bg-red-100 rounded-md hover:bg-red-200"
                            >
                              Reject
                            </button>
                          </>
                        )}
                        
                        {application.status === 'Reviewing' && (
                          <>
                            <button
                              onClick={() => handleStatusChange(application._id, 'Interview Scheduled')}
                              className="px-3 py-1 text-xs font-medium text-purple-700 bg-purple-100 rounded-md hover:bg-purple-200"
                            >
                              Schedule Interview
                            </button>
                            <button
                              onClick={() => handleStatusChange(application._id, 'Rejected')}
                              className="px-3 py-1 text-xs font-medium text-red-700 bg-red-100 rounded-md hover:bg-red-200"
                            >
                              Reject
                            </button>
                          </>
                        )}
                        
                        {application.status === 'Interview Scheduled' && (
                          <>
                            <button
                              onClick={() => handleStatusChange(application._id, 'Accepted')}
                              className="px-3 py-1 text-xs font-medium text-green-700 bg-green-100 rounded-md hover:bg-green-200"
                            >
                              Accept
                            </button>
                            <button
                              onClick={() => handleStatusChange(application._id, 'Rejected')}
                              className="px-3 py-1 text-xs font-medium text-red-700 bg-red-100 rounded-md hover:bg-red-200"
                            >
                              Reject
                            </button>
                          </>
                        )}

                        {/* View Details */}
                        <Link
                          to={`/company/applications/${application._id}`}
                          className="px-3 py-1 text-xs font-medium text-blue-700 bg-blue-100 rounded-md hover:bg-blue-200 text-center"
                        >
                          View Details
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="px-6 py-4 border-t border-gray-200">
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-700">
                      Showing {((pagination.currentPage - 1) * 10) + 1} to {Math.min(pagination.currentPage * 10, pagination.total)} of {pagination.total} results
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => internshipId ? fetchApplications(pagination.currentPage - 1) : fetchAllApplications(pagination.currentPage - 1)}
                        disabled={pagination.currentPage === 1}
                        className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Previous
                      </button>
                      <span className="px-3 py-1 text-sm text-gray-700">
                        Page {pagination.currentPage} of {pagination.totalPages}
                      </span>
                      <button
                        onClick={() => internshipId ? fetchApplications(pagination.currentPage + 1) : fetchAllApplications(pagination.currentPage + 1)}
                        disabled={pagination.currentPage === pagination.totalPages}
                        className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-12">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <h3 className="mt-2 text-sm font-medium text-gray-900">No applications found</h3>
              <p className="mt-1 text-sm text-gray-500">
                {filters.search || filters.status 
                  ? 'Try adjusting your filters or search terms.'
                  : internshipId 
                    ? 'No applications have been submitted for this internship yet.'
                    : 'No applications have been submitted to any of your internships yet.'
                }
              </p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default Applications;

