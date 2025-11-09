import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import { toast } from 'react-toastify';

const InternshipDetail = () => {
  const { internshipId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [internship, setInternship] = useState(null);
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [error, setError] = useState(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [documents, setDocuments] = useState([]); // {type, fileName, fileUrl}
  const [docType, setDocType] = useState('CV');
  const [docUploading, setDocUploading] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await api.get(`/internships/${internshipId}`);
        const data = res?.internship || res;
        setInternship(data);
        // Fetch student's applications to determine if already applied
        try {
          const myAppsRes = await api.get('/applications/my');
          const myApps = myAppsRes?.applications || myAppsRes?.data?.applications || [];
          const alreadyApplied = Array.isArray(myApps) && myApps.some(app => (app.internshipId === internshipId) || (app.internshipId?._id === internshipId));
          if (isMounted) setHasApplied(!!alreadyApplied);
        } catch (appsErr) {
          // Non-fatal; leave hasApplied as false
          console.warn('Failed to check existing applications', appsErr);
        }
      } catch (err) {
        setError('Failed to load internship.');
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    load();
    // Pre-fill contact info from logged-in user if available
    if (user?.email) setContactEmail(user.email);
    if (user?.phoneNumber) setContactPhone(user.phoneNumber);
    return () => { isMounted = false; };
  }, [internshipId]);

  const deadlinePassed = useMemo(() => {
    const d = internship?.applicationProcess?.deadline;
    return d ? new Date(d).getTime() < Date.now() : false;
  }, [internship]);

  const handleApply = async () => {
    if (!user || user.role !== 'Student') {
      toast.error('You must be logged in as a student to apply.');
      navigate('/auth/login');
      return;
    }
    if (hasApplied) {
      toast.info('You have already applied to this internship.');
      return;
    }
    try {
      setSubmitting(true);
      const response = await api.post('/applications', {
        internshipId,
        contactEmail: contactEmail || undefined,
        contactPhone: contactPhone || undefined,
        coverLetter: coverLetter || undefined,
        attachedDocuments: documents
      });
      
      // Show success message with auto-attachment info
      if (response.autoAttachedDocuments && response.autoAttachedDocuments.length > 0) {
        const autoAttached = response.autoAttachedDocuments;
        toast.success(
          `Application submitted successfully! ${autoAttached.map(doc => doc.type).join(', ')} ${autoAttached.length > 1 ? 'were' : 'was'} automatically attached.`,
          { duration: 5000 }
        );
      } else {
        toast.success(response.message || 'Application submitted successfully');
      }
      
      setHasApplied(true);
      navigate('/student/dashboard');
    } catch (err) {
      toast.error(err.message || 'Failed to submit application');
    } finally {
      setSubmitting(false);
    }
  };

  const toBase64 = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = (e) => reject(e);
  });

  const handleAddDocument = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      setDocUploading(true);
      const fileUrl = await toBase64(file);
      setDocuments(prev => ([
        ...prev,
        {
          type: docType,
          fileName: file.name,
          fileUrl
        }
      ]));
      event.target.value = '';
    } catch (e) {
      toast.error('Failed to add document');
    } finally {
      setDocUploading(false);
    }
  };

  const handleRemoveDocument = (index) => {
    setDocuments(prev => prev.filter((_, i) => i !== index));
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

  if (error || !internship) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto p-6">
          <p className="text-red-600 mb-4">{error || 'Internship not found.'}</p>
          <Link to="/dashboard/find-internships" className="text-primary-600 hover:underline">Back to listings</Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-5xl mx-auto p-6 space-y-6">
        <div className="bg-white border rounded-lg p-6">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{internship.title}</h1>
              <p className="text-gray-600 mt-1">{internship.companyId?.companyName || internship.company?.companyName || 'Company'}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">Deadline: {internship.applicationProcess?.deadline ? new Date(internship.applicationProcess.deadline).toLocaleDateString() : '—'}</p>
              <button
                onClick={handleApply}
                disabled={submitting || deadlinePassed || hasApplied}
                className={`mt-2 px-4 py-2 rounded-md text-white ${deadlinePassed || hasApplied ? 'bg-gray-400' : 'bg-green-600 hover:bg-green-700'} disabled:opacity-60`}
              >
                {deadlinePassed ? 'Deadline Passed' : hasApplied ? 'Already Applied' : (submitting ? 'Applying…' : 'Apply Now')}
              </button>
            </div>
          </div>

          <div className="mt-6 prose max-w-none">
            <p className="text-gray-800 whitespace-pre-wrap">{internship.description}</p>
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-gray-50 border rounded-lg p-4">
              <h3 className="font-semibold text-gray-900 mb-3">Requirements</h3>
              <ul className="list-disc list-inside text-gray-800 space-y-1">
                {internship.requirements?.skills?.map((s, idx) => (
                  <li key={idx}>{s.name} {s.level ? `(${s.level})` : ''}</li>
                ))}
                {internship.requirements?.education?.fieldOfStudy?.map((f, idx) => (
                  <li key={`f-${idx}`}>Field: {f}</li>
                ))}
                {internship.requirements?.languages?.map((l, idx) => (
                  <li key={`l-${idx}`}>{l.name} {l.proficiency ? `(${l.proficiency})` : ''}</li>
                ))}
              </ul>
            </div>
            <div className="bg-gray-50 border rounded-lg p-4">
              <h3 className="font-semibold text-gray-900 mb-3">Details</h3>
              <div className="text-gray-800 space-y-1">
                <p><span className="font-medium">Type:</span> {internship.location?.type || internship.type || '—'}</p>
                <p><span className="font-medium">Location:</span> {internship.location?.specificLocation || internship.location?.city || internship.location?.district || '—'}</p>
                <p><span className="font-medium">Duration:</span> {internship.duration?.months ? `${internship.duration.months} months` : '—'}</p>
                <p><span className="font-medium">Stipend:</span> {internship.compensation?.amount ? `${internship.compensation.amount} ${internship.compensation.currency || ''}/${internship.compensation.frequency || ''}` : '—'}</p>
              </div>
            </div>
          </div>
          <div className="mt-6 bg-white border rounded-lg p-6">
            <h3 className="font-semibold text-gray-900 mb-3">Your Contact Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email (optional)</label>
                <input
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-600"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone (optional)</label>
                <input
                  type="tel"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="+2507XXXXXXXX"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-600"
                />
              </div>
            </div>
          </div>

          <div className="mt-6 bg-white border rounded-lg p-6">
            <h3 className="font-semibold text-gray-900 mb-3">Cover Letter (optional)</h3>
            <textarea
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              rows={5}
              placeholder="Write a brief cover letter to the company..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-600"
            />
          </div>

          <div className="mt-6 bg-white border rounded-lg p-6">
            <h3 className="font-semibold text-gray-900 mb-3">Upload Documents (CV, Transcript, etc.)</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Document Type</label>
                <select
                  value={docType}
                  onChange={(e) => setDocType(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-600"
                >
                  <option value="CV">CV</option>
                  <option value="Transcript">Transcript</option>
                  <option value="Certificate">Certificate</option>
                  <option value="Portfolio">Portfolio</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Select File</label>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                  onChange={handleAddDocument}
                  disabled={docUploading}
                  className="w-full"
                />
              </div>
            </div>

            {documents.length > 0 && (
              <div className="mt-4">
                <h4 className="font-medium mb-2">Attached</h4>
                <ul className="divide-y divide-gray-200">
                  {documents.map((d, idx) => (
                    <li key={`${d.fileName}-${idx}`} className="py-2 flex items-center justify-between">
                      <div className="text-sm text-gray-800">
                        <span className="font-medium">{d.type}:</span> {d.fileName}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveDocument(idx)}
                        className="text-red-600 text-sm hover:underline"
                      >
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {internship.applicationProcess?.requiredDocuments?.length > 0 && (
          <div className="bg-white border rounded-lg p-6">
            <h3 className="font-semibold text-gray-900 mb-3">Required Documents</h3>
            <ul className="list-disc list-inside text-gray-800">
              {internship.applicationProcess.requiredDocuments.map((d, idx) => (
                <li key={idx} className="flex items-center">
                  <span>{d}</span>
                  {d === 'Recommendation Letter' && (
                    <span className="ml-2 inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      Auto-attached from profile
                    </span>
                  )}
                </li>
              ))}
            </ul>
            {internship.applicationProcess.requiredDocuments.includes('Recommendation Letter') && (
              <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-blue-800">
                      Recommendation Letter Auto-Attachment
                    </h3>
                    <div className="mt-2 text-sm text-blue-700">
                      <p>
                        If you have uploaded a recommendation letter to your profile, it will be automatically attached to this application. 
                        You can upload or update your recommendation letter in your profile settings.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default InternshipDetail;


