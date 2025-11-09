import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import api from '../../services/api';

const StudentDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [student, setStudent] = useState(null);
  const [applications, setApplications] = useState([]);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get(`/schools/students/${id}`);
      const data = response?.data || response; // Be resilient to server shape
      setStudent(data?.student || null);
      setApplications(data?.applications || []);
    } catch (err) {
      setError(err.message || 'Failed to load student details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const getStatus = () => {
    const v = student?.verificationStatus || {};
    if (v.schoolVerified) return 'Verified';
    if (v.profileVerified === false) return 'Rejected';
    return 'Pending';
  };

  const onVerify = async () => {
    try {
      await api.put(`/schools/students/${student._id}/verify`);
      await fetchData();
    } catch (err) {
      setError(err.message || 'Failed to verify student');
    }
  };

  const onReject = async () => {
    try {
      await api.put(`/schools/students/${student._id}/reject`);
      await fetchData();
    } catch (err) {
      setError(err.message || 'Failed to reject student');
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <LoadingSpinner size="lg" />
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div className="max-w-5xl mx-auto p-4">
          <button onClick={() => navigate(-1)} className="text-blue-600 hover:underline">Back</button>
          <div className="mt-4 bg-red-50 border border-red-200 rounded-md p-4">
            <p className="text-sm text-red-800">{error}</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (!student) {
    return (
      <Layout>
        <div className="max-w-5xl mx-auto p-4">
          <button onClick={() => navigate(-1)} className="text-blue-600 hover:underline">Back</button>
          <p className="mt-4 text-gray-700">Student not found.</p>
        </div>
      </Layout>
    );
  }

  const status = getStatus();
  const badgeClass = status === 'Verified' ? 'bg-green-100 text-green-800' : status === 'Rejected' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800';

  return (
    <Layout>
      <div className="max-w-6xl mx-auto p-4 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Student Details</h1>
            <p className="text-gray-600">View profile and application history</p>
          </div>
          <Link to="/school/students" className="text-blue-600 hover:text-blue-800">Back to Students</Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="h-16 w-16 rounded-full bg-gray-300 flex items-center justify-center text-xl font-semibold text-gray-700">
                {student?.userId?.firstName?.[0]}{student?.userId?.lastName?.[0]}
              </div>
              <div className="ml-4">
                <div className="flex items-center space-x-3">
                  <h2 className="text-xl font-semibold text-gray-900">
                    {student?.userId?.firstName} {student?.userId?.lastName}
                  </h2>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${badgeClass}`}>{status}</span>
                </div>
                <p className="text-sm text-gray-600">{student?.userId?.email}</p>
                {student?.userId?.phoneNumber && (
                  <p className="text-sm text-gray-600">{student.userId.phoneNumber}</p>
                )}
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-2">Academic Information</h3>
                <div className="space-y-1 text-sm text-gray-800">
                  <p><span className="text-gray-500">Student ID:</span> {student?.academic?.studentId || 'N/A'}</p>
                  <p><span className="text-gray-500">Program:</span> {student?.academic?.programOfStudy || 'N/A'}</p>
                  <p><span className="text-gray-500">Year of Study:</span> {student?.academic?.yearOfStudy || 'N/A'}</p>
                  <p><span className="text-gray-500">Expected Graduation:</span> {student?.academic?.expectedGraduation ? new Date(student.academic.expectedGraduation).toLocaleDateString() : 'N/A'}</p>
                  <p><span className="text-gray-500">Institution:</span> {student?.academic?.institutionId?.officialName || 'N/A'}</p>
                </div>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-2">Verification</h3>
                <div className="space-y-1 text-sm text-gray-800">
                  <p><span className="text-gray-500">School Verified:</span> {student?.verificationStatus?.schoolVerified ? 'Yes' : 'No'}</p>
                  {student?.verificationStatus?.verificationDate && (
                    <p><span className="text-gray-500">Verified On:</span> {new Date(student.verificationStatus.verificationDate).toLocaleString()}</p>
                  )}
                </div>
              </div>
            </div>

            {status === 'Pending' && (
              <div className="mt-6 flex space-x-3">
                <button onClick={onVerify} className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors">Verify Student</button>
                <button onClick={onReject} className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors">Reject</button>
              </div>
            )}
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900">Applications Summary</h3>
            <p className="text-sm text-gray-600 mt-1">Total applications: {applications.length}</p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Application History</h3>
          </div>
          {applications.length === 0 ? (
            <div className="p-6 text-sm text-gray-600">No applications yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Internship</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Company</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Submitted</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {applications.map((app) => (
                    <tr key={app._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{app.internshipId?.title || 'N/A'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{app.companyId?.companyName || 'N/A'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${app.status === 'Accepted' ? 'bg-green-100 text-green-800' : app.status === 'Rejected' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}`}>
                          {app.status || 'Pending'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{app.submittedAt ? new Date(app.submittedAt).toLocaleString() : 'N/A'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </Layout>
  );
};

export default StudentDetail;














