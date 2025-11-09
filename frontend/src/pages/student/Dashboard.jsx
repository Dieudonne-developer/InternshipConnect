import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import { 
  DocumentTextIcon, 
  ChatBubbleLeftRightIcon, 
  CheckCircleIcon, 
  HeartIcon,
  MagnifyingGlassIcon,
  UserIcon,
  BriefcaseIcon,
  ClockIcon,
  MapPinIcon,
  StarIcon,
  ArrowRightIcon
} from '@heroicons/react/24/outline';
import {
  HeartIcon as HeartSolidIcon,
  StarIcon as StarSolidIcon
} from '@heroicons/react/24/solid';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    applications: 0,
    interviews: 0,
    offers: 0,
    savedInternships: 0
  });
  const [recentApplications, setRecentApplications] = useState([]);
  const [recommendedInternships, setRecommendedInternships] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch dashboard data from API
      const response = await api.get('/students/dashboard');
      
      if (response && response.data) {
        const { stats, recentApplications, recommendedInternships } = response.data;
        
        setStats({
          applications: stats?.applications || 0,
          interviews: stats?.interviews || 0,
          offers: stats?.offers || 0,
          savedInternships: stats?.savedInternships || 0
        });

        setRecentApplications(recentApplications || []);
        setRecommendedInternships(recommendedInternships || []);
      } else {
        // Fallback to mock data if API response is empty
        setStats({
          applications: 0,
          interviews: 0,
          offers: 0,
          savedInternships: 0
        });
        setRecentApplications([]);
        setRecommendedInternships([]);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      
      // Fallback to mock data on error
      setStats({
        applications: 0,
        interviews: 0,
        offers: 0,
        savedInternships: 0
      });
      setRecentApplications([]);
      setRecommendedInternships([]);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status.toLowerCase()) {
      case 'accepted':
        return 'badge-success';
      case 'interview scheduled':
        return 'badge-primary';
      case 'under review':
        return 'badge-warning';
      case 'rejected':
        return 'badge-error';
      default:
        return 'badge bg-gray-100 text-gray-800';
    }
  };

  const toggleSaveInternship = async (id) => {
    try {
      const response = await api.post(`/students/internships/${id}/save`);
      
      if (response) {
        // Update local state
        setRecommendedInternships(prev => 
          prev.map(internship => 
            internship.id === id || internship.internshipId === id
              ? { ...internship, saved: response.saved }
              : internship
          )
        );
        
        // Update saved internships count
        setStats(prev => ({
          ...prev,
          savedInternships: response.totalSaved || prev.savedInternships
        }));
        
        // Show success message
        const message = response.saved ? 'Internship saved successfully!' : 'Internship removed from saved list!';
        console.log(message);
      }
    } catch (error) {
      console.error('Error toggling save internship:', error);
      // Optionally show error message to user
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
      <div className="space-y-8">
        {/* Welcome Section */}
        <div className="card gradient-primary text-white overflow-hidden relative">
          <div className="absolute inset-0 bg-gradient-to-br from-primary-600/20 to-primary-800/20"></div>
          <div className="card-body relative z-10">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold mb-2">
                  Welcome back, {user?.firstName}! 👋
                </h1>
                <p className="text-primary-100 text-lg">
                  Ready to take the next step in your career journey? Check out your latest updates and new opportunities below.
                </p>
              </div>
              <div className="hidden lg:block">
                <div className="w-24 h-24 bg-white/10 rounded-full flex items-center justify-center">
                  <BriefcaseIcon className="w-12 h-12 text-white" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Link to="/dashboard/my-applications" className="card hover:shadow-medium transition-shadow duration-200 block">
            <div className="card-body">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">Applications</p>
                  <p className="text-3xl font-bold text-gray-900">{stats.applications}</p>
                  <p className="text-xs text-success-600 mt-1">+{stats.weeklyChanges?.applications || 0} this week</p>
                </div>
                <div className="p-3 bg-primary-100 rounded-xl">
                  <DocumentTextIcon className="w-6 h-6 text-primary-600" />
                </div>
              </div>
            </div>
          </Link>

          <Link to="/dashboard/my-applications?status=Interview%20Scheduled" className="card hover:shadow-medium transition-shadow duration-200 block">
            <div className="card-body">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">Interviews</p>
                  <p className="text-3xl font-bold text-gray-900">{stats.interviews}</p>
                  <p className="text-xs text-success-600 mt-1">+{stats.weeklyChanges?.interviews || 0} scheduled</p>
                </div>
                <div className="p-3 bg-success-100 rounded-xl">
                  <ChatBubbleLeftRightIcon className="w-6 h-6 text-success-600" />
                </div>
              </div>
            </div>
          </Link>

          <Link to="/dashboard/my-applications?status=Offer%20Extended" className="card hover:shadow-medium transition-shadow duration-200 block">
            <div className="card-body">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">Offers</p>
                  <p className="text-3xl font-bold text-gray-900">{stats.offers}</p>
                  <p className="text-xs text-warning-600 mt-1">{stats.offers > 0 ? 'Pending response' : 'No offers yet'}</p>
                </div>
                <div className="p-3 bg-warning-100 rounded-xl">
                  <CheckCircleIcon className="w-6 h-6 text-warning-600" />
                </div>
              </div>
            </div>
          </Link>

          <Link to="/dashboard/recommendations?saved=1" className="card hover:shadow-medium transition-shadow duration-200 block">
            <div className="card-body">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">Saved</p>
                  <p className="text-3xl font-bold text-gray-900">{stats.savedInternships}</p>
                  <p className="text-xs text-gray-500 mt-1">Internships</p>
                </div>
                <div className="p-3 bg-error-100 rounded-xl">
                  <HeartIcon className="w-6 h-6 text-error-600" />
                </div>
              </div>
            </div>
          </Link>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          {/* Recent Applications */}
          <div className="card">
            <div className="card-header">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-900">Recent Applications</h2>
                <Link
                  to="/dashboard/my-applications"
                  className="text-sm text-primary-600 hover:text-primary-700 font-medium flex items-center space-x-1 transition-colors"
                >
                  <span>View all</span>
                  <ArrowRightIcon className="w-4 h-4" />
                </Link>
              </div>
            </div>
            <div className="card-body">
              <div className="space-y-4">
                {recentApplications.map((application) => (
                  <div key={application.id} className="flex items-center space-x-4 p-4 rounded-xl border border-gray-100 hover:border-gray-200 hover:bg-gray-50 transition-all duration-200">
                    <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
                      <span className="text-sm font-semibold text-primary-600">
                        {application.company.split(' ').map(word => word[0]).join('')}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900 truncate">
                        {application.position}
                      </p>
                      <p className="text-sm text-gray-600 truncate">
                        {application.company}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        Applied {new Date(application.appliedDate).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className={`${getStatusBadgeClass(application.status)}`}>
                        {application.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Recommended Internships */}
          <div className="card">
            <div className="card-header">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-900">Recommended for You</h2>
                <Link
                  to="/dashboard/recommendations"
                  className="text-sm text-primary-600 hover:text-primary-700 font-medium flex items-center space-x-1 transition-colors"
                >
                  <span>View all</span>
                  <ArrowRightIcon className="w-4 h-4" />
                </Link>
              </div>
            </div>
            <div className="card-body">
              <div className="space-y-4">
                {recommendedInternships.map((internship) => (
                  <div key={internship.id} className="border border-gray-200 rounded-xl p-4 hover:border-primary-300 hover:shadow-soft transition-all duration-200">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-start space-x-3">
                        <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
                          <span className="text-sm font-semibold text-primary-600">
                            {internship.company.split(' ').map(word => word[0]).join('')}
                          </span>
                        </div>
                        <div>
                          <h3 className="text-sm font-semibold text-gray-900">
                            {internship.position}
                          </h3>
                          <p className="text-sm text-gray-600">{internship.company}</p>
                          <div className="flex items-center space-x-4 mt-2">
                            <div className="flex items-center space-x-1">
                              <MapPinIcon className="w-3 h-3 text-gray-400" />
                              <span className="text-xs text-gray-500">{internship.location}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <ClockIcon className="w-3 h-3 text-gray-400" />
                              <span className="text-xs text-gray-500">{internship.duration}</span>
                            </div>
                            <span className="badge badge-primary text-xs">
                              {internship.type}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="flex items-center space-x-1">
                          <StarSolidIcon className="w-4 h-4 text-success-500" />
                          <span className="text-sm font-semibold text-success-600">{internship.matchScore}%</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button className="btn-primary flex-1 text-sm">
                        Apply Now
                      </button>
                      <button 
                        onClick={() => toggleSaveInternship(internship.id || internship.internshipId)}
                        className="p-2 rounded-lg border border-gray-300 hover:border-error-300 hover:bg-error-50 transition-colors focus:outline-none focus:ring-2 focus:ring-error-500 focus:ring-offset-2"
                      >
                        {internship.saved ? (
                          <HeartSolidIcon className="w-4 h-4 text-error-500" />
                        ) : (
                          <HeartIcon className="w-4 h-4 text-gray-400" />
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="card">
          <div className="card-header">
            <h2 className="text-xl font-semibold text-gray-900">Quick Actions</h2>
          </div>
          <div className="card-body">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Link
                to="/dashboard/find-internships"
                className="flex items-center p-4 border border-gray-200 rounded-xl hover:border-primary-300 hover:bg-primary-50 transition-all duration-200 group"
              >
                <div className="p-3 bg-primary-100 rounded-xl group-hover:bg-primary-200 transition-colors">
                  <MagnifyingGlassIcon className="w-6 h-6 text-primary-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-semibold text-gray-900">Search Internships</p>
                  <p className="text-xs text-gray-500">Find new opportunities</p>
                </div>
              </Link>

              <Link
                to="/dashboard/profile"
                className="flex items-center p-4 border border-gray-200 rounded-xl hover:border-success-300 hover:bg-success-50 transition-all duration-200 group"
              >
                <div className="p-3 bg-success-100 rounded-xl group-hover:bg-success-200 transition-colors">
                  <UserIcon className="w-6 h-6 text-success-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-semibold text-gray-900">Update Profile</p>
                  <p className="text-xs text-gray-500">Keep your profile current</p>
                </div>
              </Link>

              <Link
                to="/dashboard/messages"
                className="flex items-center p-4 border border-gray-200 rounded-xl hover:border-warning-300 hover:bg-warning-50 transition-all duration-200 group"
              >
                <div className="p-3 bg-warning-100 rounded-xl group-hover:bg-warning-200 transition-colors">
                  <ChatBubbleLeftRightIcon className="w-6 h-6 text-warning-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-semibold text-gray-900">Messages</p>
                  <p className="text-xs text-gray-500">Check your messages</p>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;

