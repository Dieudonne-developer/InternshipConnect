import React, { useEffect, useState } from 'react';
import Layout from '../../components/layout/Layout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import api from '../../services/api';
import { Link } from 'react-router-dom';

const SchoolApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');

  const fetchApplications = async (pageNum = 1) => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      params.set('page', String(pageNum));
      params.set('limit', '10');
      if (status) params.set('status', status);
      if (search) params.set('search', search);
      const searchParams = new URLSearchParams(window.location.search);
      const internshipId = searchParams.get('internshipId');
      if (internshipId) params.set('internshipId', internshipId);
      const response = await api.get(`/schools/applications?${params.toString()}`);
      const data = response?.data;
      setApplications(data?.applications || []);
      setTotalPages(data?.totalPages || 1);
      setPage(data?.currentPage || pageNum);
    } catch (err) {
      console.error('Fetch school applications error:', err);
      setError(err.message || 'Failed to load applications');
      setApplications([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleApplyForStudent = async (studentId, internshipId) => {
    try {
      const payload = { studentId, internshipId };
      const response = await api.post('/schools/applications', payload);
      if (response && response.data) {
        fetchApplications(page);
      }
    } catch (err) {
      console.error('Create application error:', err);
      setError(err.response?.data?.message || 'Failed to create application');
    }
  };

  const onFilter = () => fetchApplications(1);

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <LoadingSpinner size="lg" />
        </div>
      </Layout>
    );
  }

  const internshipIdInQuery = new URLSearchParams(window.location.search).get('internshipId');

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Applications</h1>
            <p className="text-gray-600">Manage internship applications for your students</p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white p-4 rounded-lg shadow flex items-end gap-4 flex-wrap">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-56 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">All</option>
              <option value="Submitted">Submitted</option>
              <option value="Under Review">Under Review</option>
              <option value="Interview Scheduled">Interview Scheduled</option>
              <option value="Offer Extended">Offer Extended</option>
              <option value="Offer Accepted">Offer Accepted</option>
              <option value="Hired">Hired</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search cover letter..." className="w-64 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <button onClick={onFilter} className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Apply Filters</button>
          <button onClick={() => { setStatus(''); setSearch(''); fetchApplications(1); }} className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200">Clear</button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-3 text-sm text-red-700">{error}</div>
        )}

        {/* List */}
        {internshipIdInQuery ? (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="divide-y">
              {applications.length === 0 ? (
                <div className="p-6 text-center text-gray-500">No applications found.</div>
              ) : (
                applications.map((app) => (
                  <div key={app._id} className="p-4 flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="text-sm text-gray-600">{new Date(app.submittedAt || app.createdAt).toLocaleString()}</div>
                      <div className="text-gray-900 font-medium">
                        {app.internshipId?.title || 'Internship'}
                      </div>
                      <div className="text-gray-600 text-sm">
                        {app.studentId?.userId?.firstName} {app.studentId?.userId?.lastName} • {app.studentId?.academic?.programOfStudy}
                      </div>
                      <div className="text-xs text-gray-500">
                        {app.internshipId?.companyId?.companyName}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-700">{app.status}</span>
                      <Link
                        to={`/school/applications/${app._id}`}
                        className="px-3 py-1.5 rounded-md text-xs bg-blue-600 text-white hover:bg-blue-700"
                      >
                        View details
                      </Link>
                    </div>
                  </div>
                ))
              )}
            </div>
            {/* Pagination */}
            <div className="p-3 flex items-center justify-between bg-gray-50">
              <button disabled={page <= 1} onClick={() => fetchApplications(page - 1)} className="px-3 py-1.5 rounded border bg-white disabled:opacity-50">Previous</button>
              <div className="text-sm text-gray-600">Page {page} of {totalPages}</div>
              <button disabled={page >= totalPages} onClick={() => fetchApplications(page + 1)} className="px-3 py-1.5 rounded border bg-white disabled:opacity-50">Next</button>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            {applications.length === 0 ? (
              <div className="p-6 text-center text-gray-500">No applications found.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Program</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Internship</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Company</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {applications.map((app) => (
                      <tr key={app._id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">{new Date(app.submittedAt || app.createdAt).toLocaleString()}</td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">{app.studentId?.userId?.firstName} {app.studentId?.userId?.lastName}</td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">{app.studentId?.academic?.programOfStudy || '—'}</td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-blue-700"><Link to={`/school/internships/${app.internshipId?._id || app.internshipId}`}>{app.internshipId?.title || 'Internship'}</Link></td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">{app.internshipId?.companyId?.companyName || '—'}</td>
                        <td className="px-4 py-3 whitespace-nowrap text-xs"><span className="px-2 py-1 rounded-full bg-gray-100 text-gray-700">{app.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {/* Pagination */}
            <div className="p-3 flex items-center justify-between bg-gray-50">
              <button disabled={page <= 1} onClick={() => fetchApplications(page - 1)} className="px-3 py-1.5 rounded border bg-white disabled:opacity-50">Previous</button>
              <div className="text-sm text-gray-600">Page {page} of {totalPages}</div>
              <button disabled={page >= totalPages} onClick={() => fetchApplications(page + 1)} className="px-3 py-1.5 rounded border bg-white disabled:opacity-50">Next</button>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default SchoolApplications;


