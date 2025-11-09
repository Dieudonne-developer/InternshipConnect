import React, { useEffect, useState } from 'react';
import Layout from '../../components/layout/Layout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import api from '../../services/api';

const DownloadJSON = ({ filename, data }) => {
  const onClick = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };
  return <button onClick={onClick} className="px-3 py-1.5 bg-gray-100 text-gray-800 rounded hover:bg-gray-200 text-sm">Download JSON</button>;
};

const Reports = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [data, setData] = useState({ students: [], applications: [], partners: [] });

  const fetchReports = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get('/schools/reports');
      if (res && res.data && res.data.data) {
        setData(res.data.data);
      } else {
        setData({ students: [], applications: [], partners: [] });
      }
    } catch (err) {
      console.error('Reports load error:', err);
      setError(err.message || 'Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchReports(); }, []);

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
            <h1 className="text-2xl font-bold text-gray-900">Reports</h1>
            <p className="text-gray-600">Export-ready datasets for analysis</p>
          </div>
          <button onClick={fetchReports} className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Refresh</button>
        </div>

        {error && <div className="bg-red-50 border border-red-200 rounded p-3 text-sm text-red-700">{error}</div>}

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-semibold text-gray-900">Students</h2>
              <DownloadJSON filename="students.json" data={data.students} />
            </div>
            <div className="overflow-auto">
              <table className="min-w-full divide-y divide-gray-200 text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-3 py-2 text-left text-gray-600 font-medium">Name</th>
                    <th className="px-3 py-2 text-left text-gray-600 font-medium">Program</th>
                    <th className="px-3 py-2 text-left text-gray-600 font-medium">Year</th>
                    <th className="px-3 py-2 text-left text-gray-600 font-medium">Verified</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {data.students.slice(0, 10).map((s) => (
                    <tr key={s._id}>
                      <td className="px-3 py-2">{s.userId?.firstName} {s.userId?.lastName}</td>
                      <td className="px-3 py-2">{s.academic?.programOfStudy}</td>
                      <td className="px-3 py-2">{s.academic?.yearOfStudy || (s.academic?.expectedGraduation ? new Date(s.academic.expectedGraduation).getFullYear() : '')}</td>
                      <td className="px-3 py-2">{s.verificationStatus?.schoolVerified ? 'Yes' : 'No'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-gray-500 mt-2">Showing first 10 of {data.students.length}</p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-semibold text-gray-900">Applications</h2>
              <DownloadJSON filename="applications.json" data={data.applications} />
            </div>
            <div className="overflow-auto">
              <table className="min-w-full divide-y divide-gray-200 text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-3 py-2 text-left text-gray-600 font-medium">Student</th>
                    <th className="px-3 py-2 text-left text-gray-600 font-medium">Internship</th>
                    <th className="px-3 py-2 text-left text-gray-600 font-medium">Company</th>
                    <th className="px-3 py-2 text-left text-gray-600 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {data.applications.slice(0, 10).map((a) => (
                    <tr key={a._id}>
                      <td className="px-3 py-2">{a.studentId?.userId?.firstName} {a.studentId?.userId?.lastName}</td>
                      <td className="px-3 py-2">{a.internshipId?.title}</td>
                      <td className="px-3 py-2">{a.internshipId?.companyId?.companyName}</td>
                      <td className="px-3 py-2">{a.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-gray-500 mt-2">Showing first 10 of {data.applications.length}</p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow xl:col-span-2">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-semibold text-gray-900">Top Partners</h2>
              <DownloadJSON filename="partners.json" data={data.partners} />
            </div>
            <div className="space-y-2">
              {data.partners.length === 0 ? (
                <div className="text-gray-500">No data</div>
              ) : (
                data.partners.map((p) => (
                  <div key={p._id} className="flex items-center justify-between">
                    <span className="text-gray-800">{p._id}</span>
                    <span className="text-gray-600 text-sm">{p.count} placements</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Reports;


