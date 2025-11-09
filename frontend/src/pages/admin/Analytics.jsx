import React, { useEffect, useState } from 'react';
import Layout from '../../components/layout/Layout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import api from '../../services/api';
import { toast } from 'react-toastify';

const AdminAnalytics = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [overview, setOverview] = useState({
    userRegistrations: [],
    applicationTrends: [],
    topCompanies: [],
    topSchools: [],
    dateRange: null
  });

  const fetchOverview = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
      const data = await api.get('/admin/reports/overview', { params });
      setOverview({
        userRegistrations: data.userRegistrations || [],
        applicationTrends: data.applicationTrends || [],
        topCompanies: data.topCompanies || [],
        topSchools: data.topSchools || [],
        dateRange: data.dateRange || null
      });
    } catch (err) {
      console.error('Fetch analytics overview error:', err);
      setError('Failed to load analytics overview');
      toast.error('Failed to load analytics overview');
      setOverview({ userRegistrations: [], applicationTrends: [], topCompanies: [], topSchools: [], dateRange: null });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startDate, endDate]);

  const formatMonthKey = (key) => {
    if (!key || typeof key !== 'object') return '';
    const year = key.year;
    const month = key.month;
    if (!year || !month) return '';
    const d = new Date(year, month - 1, 1);
    return d.toLocaleString(undefined, { month: 'short', year: 'numeric' });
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
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900">System Analytics</h1>
          <div className="flex items-center space-x-2">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="border border-gray-300 rounded-md py-2 px-3"
            />
            <span className="text-gray-500">to</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="border border-gray-300 rounded-md py-2 px-3"
            />
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-md bg-red-50 border border-red-200 text-red-700">{error}</div>
        )}

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white shadow-sm rounded-lg p-6 border">
            <p className="text-sm text-gray-600">User Registrations (selected range)</p>
            <p className="text-2xl font-semibold text-gray-900 mt-1">
              {overview.userRegistrations.reduce((sum, row) => sum + (row.count || 0), 0)}
            </p>
          </div>
          <div className="bg-white shadow-sm rounded-lg p-6 border">
            <p className="text-sm text-gray-600">Applications (selected range)</p>
            <p className="text-2xl font-semibold text-gray-900 mt-1">
              {overview.applicationTrends.reduce((sum, row) => sum + (row.count || 0), 0)}
            </p>
          </div>
          <div className="bg-white shadow-sm rounded-lg p-6 border">
            <p className="text-sm text-gray-600">Top Company (by applications)</p>
            <p className="text-lg font-semibold text-gray-900 mt-1 truncate">
              {overview.topCompanies?.[0]?.company?.companyName || overview.topCompanies?.[0]?.company?.firstName || '—'}
            </p>
          </div>
        </div>

        {/* Time Series Tables (simple textual summaries) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white shadow-sm rounded-lg p-6 border">
            <h2 className="text-lg font-semibold text-gray-900">User Registrations Over Time</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Month</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Count</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {overview.userRegistrations.map((row, idx) => (
                    <tr key={idx}>
                      <td className="px-4 py-2 text-sm text-gray-900">{formatMonthKey(row._id)}</td>
                      <td className="px-4 py-2 text-sm text-gray-900">{row.count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="bg-white shadow-sm rounded-lg p-6 border">
            <h2 className="text-lg font-semibold text-gray-900">Application Trends</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Month</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Count</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {overview.applicationTrends.map((row, idx) => (
                    <tr key={idx}>
                      <td className="px-4 py-2 text-sm text-gray-900">{formatMonthKey(row._id)}</td>
                      <td className="px-4 py-2 text-sm text-gray-900">{row._id?.status || '-'}</td>
                      <td className="px-4 py-2 text-sm text-gray-900">{row.count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Top Entities */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white shadow-sm rounded-lg p-6 border">
            <h2 className="text-lg font-semibold text-gray-900">Top Companies by Applications</h2>
            <ul className="mt-4 divide-y divide-gray-200">
              {overview.topCompanies.map((c) => (
                <li key={c._id} className="py-3 flex items-center justify-between">
                  <span className="text-sm text-gray-800 truncate">
                    {c.company?.companyName || c.company?.firstName || 'Company'}
                  </span>
                  <span className="text-sm text-gray-600">{c.applicationCount}</span>
                </li>
              ))}
              {overview.topCompanies.length === 0 && (
                <li className="py-3 text-sm text-gray-500">No data</li>
              )}
            </ul>
          </div>
          <div className="bg-white shadow-sm rounded-lg p-6 border">
            <h2 className="text-lg font-semibold text-gray-900">Top Schools by Placements</h2>
            <ul className="mt-4 divide-y divide-gray-200">
              {overview.topSchools.map((s, idx) => (
                <li key={idx} className="py-3 flex items-center justify-between">
                  <span className="text-sm text-gray-800 truncate">
                    {s._id || s.school?.officialName || 'School'}
                  </span>
                  <span className="text-sm text-gray-600">{s.placementCount}</span>
                </li>
              ))}
              {overview.topSchools.length === 0 && (
                <li className="py-3 text-sm text-gray-500">No data</li>
              )}
            </ul>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default AdminAnalytics;


