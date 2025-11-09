import React, { useState, useEffect } from 'react';
import Layout from '../../components/layout/Layout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import {
  BriefcaseIcon,
  MapPinIcon,
  ClockIcon,
  HeartIcon as HeartOutlineIcon,
  ArrowRightIcon
} from '@heroicons/react/24/outline';
import {
  HeartIcon as HeartSolidIcon
} from '@heroicons/react/24/solid';

const FindInternships = () => {
  const { user } = useAuth();
  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchInternships();
  }, []);

  const fetchInternships = async () => {
    try {
      setLoading(true);
      const response = await api.get('/internships'); // This endpoint should return approved internships
      console.log('API response received:', response);
      // The api service already returns response.data, so response is the actual data
      if (response && response.internships) {
        setInternships(response.internships);
        console.log('Internships set:', response.internships.length);
      } else {
        setInternships([]);
        console.warn('No internships data received from API', response);
      }
    } catch (err) {
      console.error('Error fetching internships:', err);
      setError('Failed to load internships. Please try again later.');
      setInternships([]);
    } finally {
      setLoading(false);
    }
  };

  const toggleSaveInternship = async (id) => {
    try {
      const response = await api.post(`/students/internships/${id}/save`);
      if (response.data) {
        setInternships(prev =>
          prev.map(internship =>
            internship._id === id
              ? { ...internship, saved: response.data.saved }
              : internship
          )
        );
        console.log(response.data.saved ? 'Internship saved!' : 'Internship unsaved!');
      }
    } catch (err) {
      console.error('Error toggling save status:', err);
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

  if (error) {
    return (
      <Layout>
        <div className="text-center text-error-600 mt-8">
          <p>{error}</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900">Find Internships</h1>
        <p className="text-gray-600">Explore available internship opportunities and apply to your dream role.</p>

        {internships.length === 0 ? (
          <div className="text-center py-10 border border-gray-200 rounded-xl bg-gray-50">
            <p className="text-lg text-gray-600">No internships found at the moment. Please check back later!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {internships.map((internship) => (
              <div key={internship._id} className="card hover:shadow-medium transition-shadow duration-200">
                <div className="card-body flex flex-col">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-start space-x-3">
                      <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
                        <span className="text-sm font-semibold text-primary-600">
                          {internship.companyId?.companyName?.charAt(0)?.toUpperCase() || 'C'}
                        </span>
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                          {internship.title}
                        </h3>
                        <p className="text-sm text-gray-600">{internship.companyId?.companyName || 'N/A'}</p>
                        <div className="flex items-center space-x-4 mt-2">
                          <div className="flex items-center space-x-1">
                            <MapPinIcon className="w-4 h-4 text-gray-400" />
                            <span className="text-xs text-gray-500">{internship.location?.specificLocation || 'Remote'}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <ClockIcon className="w-4 h-4 text-gray-400" />
                            <span className="text-xs text-gray-500">{internship.duration?.months} months</span>
                          </div>
                          <span className="badge badge-primary text-xs">
                            {internship.location?.type || 'N/A'}
                          </span>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => toggleSaveInternship(internship._id)}
                      className="p-2 rounded-lg border border-gray-300 hover:border-error-300 hover:bg-error-50 transition-colors focus:outline-none focus:ring-2 focus:ring-error-500 focus:ring-offset-2"
                    >
                      {internship.saved ? (
                        <HeartSolidIcon className="w-5 h-5 text-error-500" />
                      ) : (
                        <HeartOutlineIcon className="w-5 h-5 text-gray-400" />
                      )}
                    </button>
                  </div>
                  <p className="text-gray-700 text-sm mb-4 line-clamp-3">{internship.description}</p>
                  <div className="flex justify-between items-center mt-auto pt-4 border-t border-gray-100">
                    <span className="text-sm font-medium text-primary-600">
                      Deadline: {new Date(internship.applicationProcess?.deadline).toLocaleDateString()}
                    </span>
                    <a
                      href={`/dashboard/internships/${internship._id}`}
                      className="btn btn-primary btn-sm flex items-center space-x-1"
                    >
                      <span>View Details</span>
                      <ArrowRightIcon className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default FindInternships;


