import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import api from '../../services/api';
import { toast } from 'react-toastify';

const statusOptions = [
  'Under Review',
  'Shortlisted',
  'Interview Scheduled',
  'Interview Completed',
  'Offer Extended',
  'Hired',
  'Rejected'
];

const ApplicationDetail = () => {
  const { id } = useParams();
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [comment, setComment] = useState('');

  const downloadFile = async (fileUrl, fileName) => {
    try {
      if (!fileUrl) {
        toast.error('File URL is missing');
        return;
      }

      // If it's a data URL, we can download directly
      if (fileUrl.startsWith('data:')) {
        const a = document.createElement('a');
        a.href = fileUrl;
        a.download = fileName || 'document';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        return;
      }

      // Otherwise, fetch as blob then download
      const response = await fetch(fileUrl, { credentials: 'include' });
      if (!response.ok) {
        throw new Error('Failed to fetch file');
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName || 'document';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error('Download error:', e);
      toast.error('Failed to download document');
    }
  };

  useEffect(() => {
    fetchApplication();
  }, [id]);

  const fetchApplication = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.get(`/applications/${id}`);
      setApplication(data);
      setNewStatus(data?.status || '');
    } catch (e) {
      setError('Failed to load application');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async () => {
    if (!newStatus) return;
    try {
      setUpdating(true);
      // Auto-append the position applied for to the comment
      const position = application?.internshipId?.title || application?.internship?.title;
      const baseComment = (comment || '').trim();
      const positionNote = position ? `Position: ${position}` : '';
      const combined = [baseComment, positionNote].filter(Boolean).join('\n');
      await api.put(`/applications/${id}/status`, { status: newStatus, notes: combined || undefined });
      toast.success('Status updated and notification sent');
      setComment('');
      await fetchApplication();
    } catch (e) {
      toast.error('Failed to update status');
    } finally {
      setUpdating(false);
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
        <div className="p-6">{error}</div>
      </Layout>
    );
  }

  const student = application?.studentId;
  const user = student?.userId || {};
  const internship = application?.internshipId;

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Application Details</h1>
          <Link to="/company/applications" className="text-blue-600 hover:text-blue-500">← Back</Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h2 className="text-lg font-semibold mb-4">Internship</h2>
              <div className="space-y-2 text-sm text-gray-800">
                <div><span className="font-medium">Title:</span> {internship?.title}</div>
                <div><span className="font-medium">Location:</span> {internship?.location?.specificLocation || internship?.location?.city || internship?.location?.district || '—'}</div>
                <div><span className="font-medium">Type:</span> {internship?.location?.type || internship?.type || '—'}</div>
                <div><span className="font-medium">Duration:</span> {internship?.duration?.months ? `${internship.duration.months} months` : '—'}</div>
              </div>
              <div className="mt-4">
                <Link
                  to={internship?._id ? `/dashboard/internships/${internship._id}` : '#'}
                  className={`inline-flex items-center px-4 py-2 rounded-md text-white ${internship?._id ? 'bg-blue-600 hover:bg-blue-700' : 'bg-gray-400 cursor-not-allowed'}`}
                >
                  View Internship
                </Link>
              </div>
              <p className="mt-3 text-xs text-gray-500">Applying requires a student login; unauthenticated users will be redirected to login.</p>
            </div>
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h2 className="text-lg font-semibold mb-4">Student</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div><span className="font-medium">Name:</span> {user.firstName} {user.lastName}</div>
                <div><span className="font-medium">Email:</span> {user.email || student?.email}</div>
                <div><span className="font-medium">Phone:</span> {user.phoneNumber || student?.phoneNumber || 'Not provided'}</div>
                <div><span className="font-medium">Program:</span> {student?.academic?.programOfStudy}</div>
                <div><span className="font-medium">Institution:</span> {student?.academic?.institutionName}</div>
                <div><span className="font-medium">Year:</span> {student?.academic?.yearOfStudy}</div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h2 className="text-lg font-semibold mb-4">Application</h2>
              <div className="text-sm space-y-2">
                <div><span className="font-medium">Internship:</span> {application?.internshipId?.title}</div>
                <div><span className="font-medium">Submitted:</span> {new Date(application?.submittedAt || application?.createdAt).toLocaleString()}</div>
                {application?.coverLetter && (
                  <div>
                    <div className="font-medium">Cover Letter</div>
                    <p className="mt-1 text-gray-700 whitespace-pre-wrap">{application.coverLetter}</p>
                  </div>
                )}
              </div>
            </div>

            {Array.isArray(application?.attachedDocuments) && application.attachedDocuments.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <h2 className="text-lg font-semibold mb-4">Documents</h2>
                <ul className="text-sm divide-y divide-gray-100">
                  {application.attachedDocuments.map((doc, idx) => {
                    const safeName = doc.fileName || `${doc.type || 'document'}-${idx}`;
                    return (
                      <li key={`${safeName}-${idx}`} className="py-2 flex items-center justify-between">
                        <div className="min-w-0 pr-4">
                          <div className="font-medium text-gray-900 truncate">{doc.type || 'Document'}</div>
                          <div className="text-gray-600 truncate">
                            <a className="text-blue-600 hover:underline" href={doc.fileUrl} target="_blank" rel="noreferrer">{safeName}</a>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <button
                            type="button"
                            onClick={() => downloadFile(doc.fileUrl, safeName)}
                            className="inline-flex items-center px-3 py-1.5 rounded-md border border-gray-300 text-gray-700 hover:bg-gray-50"
                            title="Download"
                          >
                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5m0 0l5-5m-5 5V4" />
                            </svg>
                            Download
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h2 className="text-lg font-semibold mb-4">Status</h2>
              <div className="space-y-3">
                <select value={newStatus} onChange={(e) => setNewStatus(e.target.value)} className="w-full border rounded-md px-3 py-2">
                  <option value="">Select status</option>
                  {statusOptions.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Comment to student (emailed and sent in chat)</label>
                  <textarea
                    className="w-full border rounded-md px-3 py-2 min-h-[96px]"
                    placeholder="Add a short note for the student..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    maxLength={1000}
                  />
                  <div className="text-xs text-gray-500 mt-1">{comment.length}/1000</div>
                </div>
                <button onClick={handleUpdateStatus} disabled={!newStatus || updating} className="w-full px-4 py-2 bg-green-600 text-white rounded-md disabled:opacity-50">
                  {updating ? 'Updating...' : 'Update Status'}
                </button>
              </div>
            </div>

            {Array.isArray(application?.timeline) && application.timeline.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <h2 className="text-lg font-semibold mb-4">Timeline</h2>
                <ul className="space-y-2 text-sm">
                  {application.timeline.slice().reverse().map((t, idx) => (
                    <li key={idx} className="flex items-center justify-between">
                      <span>{t.status}</span>
                      <span className="text-gray-500">{new Date(t.date).toLocaleString()}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ApplicationDetail;



