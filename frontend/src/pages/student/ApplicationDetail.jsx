import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import api from '../../services/api';
import { toast } from 'react-toastify';

const statusColor = (status) => {
  switch ((status || '').toLowerCase()) {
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

const ApplicationDetail = () => {
  const { id } = useParams();
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [reply, setReply] = useState('');

  const downloadFile = async (fileUrl, fileName) => {
    try {
      if (!fileUrl) {
        toast.error('File URL is missing');
        return;
      }

      if (fileUrl.startsWith('data:')) {
        const a = document.createElement('a');
        a.href = fileUrl;
        a.download = fileName || 'document';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        return;
      }

      const response = await fetch(fileUrl, { credentials: 'include' });
      if (!response.ok) throw new Error('Failed to fetch file');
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
    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await api.get(`/applications/${id}`);
        setApplication(data);
        try {
          const convs = await api.get('/messages/conversations');
          const appConv = (convs?.conversations || []).find(c => c?.metadata?.applicationId === data._id);
          if (appConv) {
            setConversation(appConv);
            const msgs = await api.get(`/messages/conversations/${appConv.id}`);
            setMessages(msgs?.messages || []);
          }
        } catch {}
      } catch (e) {
        setError(e.message || 'Failed to load application');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const sendReply = async () => {
    if (!conversation || !reply.trim()) return;
    try {
      await api.post('/messages/send', {
        conversationId: conversation.id,
        content: reply.trim(),
        messageType: 'text',
        metadata: { applicationId: application._id }
      });
      setReply('');
      const msgs = await api.get(`/messages/conversations/${conversation.id}`);
      setMessages(msgs?.messages || []);
    } catch (e) {
      toast?.error?.('Failed to send reply');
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

  if (error || !application) {
    return (
      <Layout>
        <div className="max-w-3xl mx-auto p-6">
          <p className="text-red-600 mb-4">{error || 'Application not found.'}</p>
          <Link to="/dashboard/my-applications" className="text-primary-600 hover:underline">Back to My Applications</Link>
        </div>
      </Layout>
    );
  }

  const submittedAt = application.submittedAt || application.createdAt;

  return (
    <Layout>
      <div className="max-w-5xl mx-auto p-6 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Application Details</h1>
          <Link to="/dashboard/my-applications" className="text-blue-600 hover:text-blue-500">← Back</Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            <div className="bg-white rounded-lg border p-6">
              <h2 className="text-lg font-semibold mb-4">Internship</h2>
              <div className="space-y-1 text-sm text-gray-800">
                <div><span className="font-medium">Title:</span> {application.internshipId?.title}</div>
                <div><span className="font-medium">Company:</span> {application.companyId?.companyName}</div>
                <div><span className="font-medium">Submitted:</span> {submittedAt ? new Date(submittedAt).toLocaleString() : '—'}</div>
              </div>
            </div>

            {application.coverLetter && (
              <div className="bg-white rounded-lg border p-6">
                <h2 className="text-lg font-semibold mb-2">Cover Letter</h2>
                <p className="text-gray-800 text-sm whitespace-pre-wrap">{application.coverLetter}</p>
              </div>
            )}

            {Array.isArray(application.attachedDocuments) && application.attachedDocuments.length > 0 && (
              <div className="bg-white rounded-lg border p-6">
                <h2 className="text-lg font-semibold mb-2">Documents</h2>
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
            <div className="bg-white rounded-lg border p-6">
              <h2 className="text-lg font-semibold mb-4">Status</h2>
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColor(application.status)}`}>
                {application.status}
              </span>
            </div>

            {Array.isArray(application.timeline) && application.timeline.length > 0 && (
              <div className="bg-white rounded-lg border p-6">
                <h2 className="text-lg font-semibold mb-4">Timeline</h2>
                <ul className="space-y-3 text-sm">
                  {application.timeline.slice().reverse().map((t, idx) => (
                    <li key={`${t.status}-${t.date}-${idx}`} className="">
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{t.status}</span>
                        <span className="text-gray-500">{new Date(t.date).toLocaleString()}</span>
                      </div>
                      {t.notes && (
                        <div className="mt-1 text-gray-800 whitespace-pre-wrap bg-gray-50 border rounded px-3 py-2">
                          {t.notes}
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {conversation && (
              <div className="bg-white rounded-lg border p-6">
                <h2 className="text-lg font-semibold mb-4">Messages about this application</h2>
                <div className="max-h-64 overflow-y-auto border rounded mb-3 p-3 space-y-3 text-sm">
                  {messages.length === 0 ? (
                    <div className="text-gray-500">No messages yet.</div>
                  ) : (
                    messages.map(m => (
                      <div key={m.id} className={`flex ${m.isOwn ? 'justify-end' : 'justify-start'}`}>
                        <div className={`px-3 py-2 rounded-md ${m.isOwn ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-900'}`}>
                          {m.subject && <div className="text-xs font-semibold mb-1">{m.subject}</div>}
                          <div className="whitespace-pre-wrap">{m.content}</div>
                          <div className="text-[10px] opacity-75 mt-1">{new Date(m.createdAt).toLocaleString()}</div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
                <div className="space-y-2">
                  <textarea
                    className="w-full border rounded-md px-3 py-2 min-h-[80px]"
                    placeholder="Write a reply to the company..."
                    value={reply}
                    onChange={(e) => setReply(e.target.value)}
                    maxLength={2000}
                  />
                  <button
                    onClick={sendReply}
                    disabled={!reply.trim()}
                    className="w-full px-4 py-2 bg-blue-600 text-white rounded-md disabled:opacity-50"
                  >
                    Send Reply
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ApplicationDetail;







