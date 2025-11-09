import React, { useState, useEffect } from 'react';
import Layout from '../../components/layout/Layout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import { toast } from 'react-toastify';
import {
  ChartBarIcon,
  EyeIcon,
  UserGroupIcon,
  BriefcaseIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  CalendarIcon,
  ArrowDownTrayIcon
} from '@heroicons/react/24/outline';

const CompanyAnalytics = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('30'); // days
  const [analytics, setAnalytics] = useState({
    overview: {
      totalInternships: 0,
      totalApplications: 0,
      totalViews: 0,
      hiredInterns: 0
    },
    trends: {
      internships: { current: 0, previous: 0, change: 0 },
      applications: { current: 0, previous: 0, change: 0 },
      views: { current: 0, previous: 0, change: 0 },
      hires: { current: 0, previous: 0, change: 0 }
    },
    internshipPerformance: [],
    applicationsByStatus: [],
    viewsOverTime: [],
    topPerformingInternships: []
  });

  useEffect(() => {
    fetchAnalytics();
  }, [dateRange]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/companies/analytics?days=${dateRange}`);
      
      if (response.data) {
        setAnalytics(response.data);
      } else {
        // Mock data for demonstration
        const mockAnalytics = {
          overview: {
            totalInternships: 12,
            totalApplications: 156,
            totalViews: 2340,
            hiredInterns: 8
          },
          trends: {
            internships: { current: 12, previous: 8, change: 50 },
            applications: { current: 156, previous: 120, change: 30 },
            views: { current: 2340, previous: 1890, change: 23.8 },
            hires: { current: 8, previous: 5, change: 60 }
          },
          internshipPerformance: [
            { name: 'Software Development Internship', applications: 45, views: 320, hires: 3 },
            { name: 'Marketing Internship', applications: 32, views: 280, hires: 2 },
            { name: 'Data Science Internship', applications: 28, views: 250, hires: 2 },
            { name: 'UI/UX Design Internship', applications: 25, views: 200, hires: 1 },
            { name: 'Business Analysis Internship', applications: 26, views: 190, hires: 0 }
          ],
          applicationsByStatus: [
            { status: 'Pending', count: 45, percentage: 28.8 },
            { status: 'Under Review', count: 38, percentage: 24.4 },
            { status: 'Shortlisted', count: 32, percentage: 20.5 },
            { status: 'Interviewed', count: 25, percentage: 16.0 },
            { status: 'Hired', count: 8, percentage: 5.1 },
            { status: 'Rejected', count: 8, percentage: 5.1 }
          ],
          viewsOverTime: [
            { date: '2024-01-01', views: 45 },
            { date: '2024-01-02', views: 52 },
            { date: '2024-01-03', views: 48 },
            { date: '2024-01-04', views: 61 },
            { date: '2024-01-05', views: 55 },
            { date: '2024-01-06', views: 67 },
            { date: '2024-01-07', views: 73 }
          ],
          topPerformingInternships: [
            { 
              title: 'Software Development Internship',
              views: 320,
              applications: 45,
              conversionRate: 14.1,
              status: 'Active'
            },
            { 
              title: 'Marketing Internship',
              views: 280,
              applications: 32,
              conversionRate: 11.4,
              status: 'Active'
            },
            { 
              title: 'Data Science Internship',
              views: 250,
              applications: 28,
              conversionRate: 11.2,
              status: 'Active'
            }
          ]
        };
        
        setAnalytics(mockAnalytics);
      }
    } catch (error) {
      console.error('Error fetching analytics:', error);
      toast.error('Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };

  const exportData = async () => {
    try {
      const response = await api.get(`/companies/analytics/export?days=${dateRange}`, {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `analytics-${dateRange}days.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      toast.success('Analytics data exported successfully');
    } catch (error) {
      console.error('Error exporting data:', error);
      toast.error('Failed to export analytics data');
    }
  };

  const formatNumber = (num) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'under review':
        return 'bg-blue-100 text-blue-800';
      case 'shortlisted':
        return 'bg-purple-100 text-purple-800';
      case 'interviewed':
        return 'bg-indigo-100 text-indigo-800';
      case 'hired':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <Layout>
        <LoadingSpinner />
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 flex items-center">
                <ChartBarIcon className="w-8 h-8 mr-3" />
                Analytics Dashboard
              </h1>
              <p className="text-gray-600 mt-1">Track your internship program performance and insights</p>
            </div>
            <div className="flex items-center space-x-3">
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="7">Last 7 days</option>
                <option value="30">Last 30 days</option>
                <option value="90">Last 90 days</option>
                <option value="365">Last year</option>
              </select>
              <button
                onClick={exportData}
                className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <ArrowDownTrayIcon className="w-5 h-5 mr-2" />
                Export
              </button>
            </div>
          </div>
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Internships</p>
                <p className="text-2xl font-bold text-gray-900">{analytics.overview.totalInternships}</p>
                <div className="flex items-center mt-2">
                  {analytics.trends.internships.change >= 0 ? (
                    <ArrowTrendingUpIcon className="w-4 h-4 text-green-500 mr-1" />
                  ) : (
                    <ArrowTrendingDownIcon className="w-4 h-4 text-red-500 mr-1" />
                  )}
                  <span className={`text-sm font-medium ${
                    analytics.trends.internships.change >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {analytics.trends.internships.change > 0 ? '+' : ''}{analytics.trends.internships.change}%
                  </span>
                  <span className="text-sm text-gray-500 ml-1">vs previous period</span>
                </div>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <BriefcaseIcon className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Applications</p>
                <p className="text-2xl font-bold text-gray-900">{analytics.overview.totalApplications}</p>
                <div className="flex items-center mt-2">
                  {analytics.trends.applications.change >= 0 ? (
                    <ArrowTrendingUpIcon className="w-4 h-4 text-green-500 mr-1" />
                  ) : (
                    <ArrowTrendingDownIcon className="w-4 h-4 text-red-500 mr-1" />
                  )}
                  <span className={`text-sm font-medium ${
                    analytics.trends.applications.change >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {analytics.trends.applications.change > 0 ? '+' : ''}{analytics.trends.applications.change}%
                  </span>
                  <span className="text-sm text-gray-500 ml-1">vs previous period</span>
                </div>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <UserGroupIcon className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Views</p>
                <p className="text-2xl font-bold text-gray-900">{formatNumber(analytics.overview.totalViews)}</p>
                <div className="flex items-center mt-2">
                  {analytics.trends.views.change >= 0 ? (
                    <ArrowTrendingUpIcon className="w-4 h-4 text-green-500 mr-1" />
                  ) : (
                    <ArrowTrendingDownIcon className="w-4 h-4 text-red-500 mr-1" />
                  )}
                  <span className={`text-sm font-medium ${
                    analytics.trends.views.change >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {analytics.trends.views.change > 0 ? '+' : ''}{analytics.trends.views.change}%
                  </span>
                  <span className="text-sm text-gray-500 ml-1">vs previous period</span>
                </div>
              </div>
              <div className="p-3 bg-purple-100 rounded-lg">
                <EyeIcon className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Hired Interns</p>
                <p className="text-2xl font-bold text-gray-900">{analytics.overview.hiredInterns}</p>
                <div className="flex items-center mt-2">
                  {analytics.trends.hires.change >= 0 ? (
                    <ArrowTrendingUpIcon className="w-4 h-4 text-green-500 mr-1" />
                  ) : (
                    <ArrowTrendingDownIcon className="w-4 h-4 text-red-500 mr-1" />
                  )}
                  <span className={`text-sm font-medium ${
                    analytics.trends.hires.change >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {analytics.trends.hires.change > 0 ? '+' : ''}{analytics.trends.hires.change}%
                  </span>
                  <span className="text-sm text-gray-500 ml-1">vs previous period</span>
                </div>
              </div>
              <div className="p-3 bg-orange-100 rounded-lg">
                <UserGroupIcon className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Internship Performance */}
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Internship Performance</h3>
            <div className="space-y-4">
              {analytics.internshipPerformance.map((internship, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900 text-sm">{internship.name}</h4>
                    <div className="flex items-center space-x-4 mt-1 text-xs text-gray-500">
                      <span>{internship.views} views</span>
                      <span>{internship.applications} applications</span>
                      <span>{internship.hires} hires</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium text-gray-900">
                      {((internship.applications / internship.views) * 100).toFixed(1)}%
                    </div>
                    <div className="text-xs text-gray-500">conversion</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Applications by Status */}
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Applications by Status</h3>
            <div className="space-y-3">
              {analytics.applicationsByStatus.map((item, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(item.status)}`}>
                      {item.status}
                    </span>
                    <span className="text-sm text-gray-600">{item.count} applications</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-20 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full" 
                        style={{ width: `${item.percentage}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium text-gray-900 w-12 text-right">
                      {item.percentage}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Top Performing Internships */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Performing Internships</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Internship Title
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Views
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Applications
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Conversion Rate
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {analytics.topPerformingInternships.map((internship, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{internship.title}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{internship.views}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{internship.applications}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{internship.conversionRate}%</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        internship.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {internship.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default CompanyAnalytics;

