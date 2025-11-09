import React, { useEffect, useState } from 'react';
import Layout from '../../components/layout/Layout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import api from '../../services/api';

const Bar = ({ value, label }) => (
  <div className="space-y-1">
    <div className="flex items-center justify-between text-sm">
      <span className="text-gray-700 truncate mr-2">{label}</span>
      <span className="text-gray-500">{value}</span>
    </div>
    <div className="w-full bg-gray-200 rounded-full h-2">
      <div className="bg-indigo-600 h-2 rounded-full" style={{ width: `${Math.min(100, value)}%` }}></div>
    </div>
  </div>
);

const SchoolAnalytics = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [data, setData] = useState({
    studentsByProgram: [],
    applicationsTimeline: [],
    offerStats: [],
    verificationBreakdown: []
  });
  const [stats, setStats] = useState({
    activeInternships: 0,
    placedStudents: 0,
    partnerCompanies: 0
  });

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError(null);
      const [analyticsRes, dashboardRes] = await Promise.all([
        api.get('/schools/analytics'),
        api.get('/schools/dashboard')
      ]);

      // Normalize response shapes (either {data:{...}} or direct {...})
      const analyticsData = (analyticsRes && analyticsRes.data && analyticsRes.data.data) ? analyticsRes.data.data : (analyticsRes?.data || analyticsRes || {});
      setData({
        studentsByProgram: analyticsData.studentsByProgram || [],
        applicationsTimeline: analyticsData.applicationsTimeline || [],
        offerStats: analyticsData.offerStats || [],
        verificationBreakdown: analyticsData.verificationBreakdown || []
      });

      const d = (dashboardRes && dashboardRes.data && dashboardRes.data.data) ? dashboardRes.data.data : (dashboardRes?.data || dashboardRes || null);
      if (d) {
        setStats({
          activeInternships: Number(d.activeInternships) || 0,
          placedStudents: Number(d.placedStudents) || 0,
          partnerCompanies: Number(d.partnerCompanies) || 0
        });
      } else {
        setStats({ activeInternships: 0, placedStudents: 0, partnerCompanies: 0 });
      }
    } catch (err) {
      console.error('Analytics load error:', err);
      setError(err.message || 'Failed to load analytics');
      setStats({ activeInternships: 0, placedStudents: 0, partnerCompanies: 0 });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAnalytics(); }, []);

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64"><LoadingSpinner size="lg" /></div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
            <p className="text-gray-600">Insights across students and applications</p>
          </div>
          <button onClick={fetchAnalytics} className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700">Refresh</button>
        </div>

        {error && <div className="bg-red-50 border border-red-200 rounded p-3 text-sm text-red-700">{error}</div>}

        {/* Stats Header */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-4 rounded-lg border shadow-sm">
            <p className="text-sm text-gray-600">Active Internships</p>
            <p className="mt-1 text-2xl font-semibold text-gray-900">{stats.activeInternships}</p>
          </div>
          <div className="bg-white p-4 rounded-lg border shadow-sm">
            <p className="text-sm text-gray-600">Placed Students</p>
            <p className="mt-1 text-2xl font-semibold text-gray-900">{stats.placedStudents}</p>
          </div>
          <div className="bg-white p-4 rounded-lg border shadow-sm">
            <p className="text-sm text-gray-600">Partner Companies</p>
            <p className="mt-1 text-2xl font-semibold text-gray-900">{stats.partnerCompanies}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Students by Program</h2>
            <div className="space-y-3">
              {data.studentsByProgram.length === 0 ? (
                <div className="text-gray-500">No data</div>
              ) : (
                data.studentsByProgram.map((p) => (
                  <Bar key={p._id || 'unknown'} value={p.count} label={p._id || 'Unknown'} />
                ))
              )}
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Applications (Last 12 weeks)</h2>
            <div className="space-y-3">
              {data.applicationsTimeline.length === 0 ? (
                <div className="text-gray-500">No data</div>
              ) : (
                data.applicationsTimeline.map((w) => (
                  <Bar key={w._id} value={w.count} label={`Week ${w._id}`} />
                ))
              )}
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Offer Outcomes</h2>
            <div className="space-y-3">
              {data.offerStats.length === 0 ? (
                <div className="text-gray-500">No data</div>
              ) : (
                data.offerStats.map((o) => (
                  <Bar key={o._id} value={o.count} label={o._id} />
                ))
              )}
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Verification Breakdown</h2>
            <div className="space-y-3">
              {data.verificationBreakdown.length === 0 ? (
                <div className="text-gray-500">No data</div>
              ) : (
                data.verificationBreakdown.map((v) => (
                  <Bar key={String(v._id)} value={v.count} label={v._id ? 'Verified' : 'Pending'} />
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default SchoolAnalytics;


