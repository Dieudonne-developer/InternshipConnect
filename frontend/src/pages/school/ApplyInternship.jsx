import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import { toast } from 'react-toastify';
import {
  ArrowLeftIcon,
  UserGroupIcon,
  DocumentTextIcon,
  CalendarIcon,
  MapPinIcon,
  ClockIcon,
  BuildingOfficeIcon,
  AcademicCapIcon,
  CheckCircleIcon,
  XCircleIcon
} from '@heroicons/react/24/outline';

const ApplyInternship = () => {
  const { id: internshipId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [internship, setInternship] = useState(null);
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [documents, setDocuments] = useState([]);
  const [docType, setDocType] = useState('CV');
  const [docUploading, setDocUploading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchData();
  }, [internshipId]);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch internship details
      const internshipResponse = await api.get(`/schools/internships/${internshipId}`);
      setInternship(internshipResponse.data.internship);

      // Fetch school students
      const studentsResponse = await api.get('/schools/students');
      setStudents(studentsResponse.data.students || []);

    } catch (err) {
      console.error('Error fetching data:', err);
      setError('Failed to load internship details or students.');
    } finally {
      setLoading(false);
    }
  };

  const deadlinePassed = internship?.applicationProcess?.deadline && 
    new Date(internship.applicationProcess.deadline) < new Date();

  const handleApply = async () => {
    if (!selectedStudent) {
      toast.error('Please select a student to apply on behalf of.');
      return;
    }

    if (!user || user.role !== 'School') {
      toast.error('You must be logged in as a school to apply.');
      navigate('/auth/login');
      return;
    }

    try {
      setSubmitting(true);
      
      const response = await api.post(`/schools/internships/${internshipId}/apply`, {
        studentId: selectedStudent,
        contactEmail: contactEmail || undefined,
        contactPhone: contactPhone || undefined,
        coverLetter: coverLetter || undefined,
        attachedDocuments: documents
      });

      toast.success('Application submitted successfully on behalf of student');
      navigate('/school/internships');
    } catch (err) {
      console.error('Apply error:', err);
      toast.error(err.response?.data?.message || 'Failed to submit application');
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
      toast.success('Document added successfully');
    } catch (e) {
      toast.error('Failed to add document');
    } finally {
      setDocUploading(false);
    }
  };

  const handleRemoveDocument = (index) => {
    setDocuments(prev => prev.filter((_, i) => i !== index));
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatCurrency = (amount, currency = 'RWF') => {
    if (!amount) return 'Not specified';
    return new Intl.NumberFormat('en-RW', {
      style: 'currency',
      currency: currency
    }).format(amount);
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
          <div className="text-center">
            <XCircleIcon className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Error Loading Internship</h3>
            <p className="text-gray-500 mb-4">{error || 'Internship not found.'}</p>
            <Link 
              to="/school/internships" 
              className="inline-flex items-center text-blue-600 hover:text-blue-700"
            >
              <ArrowLeftIcon className="w-4 h-4 mr-1" />
              Back to Internships
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-5xl mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link
              to="/school/internships"
              className="inline-flex items-center text-gray-600 hover:text-gray-900"
            >
              <ArrowLeftIcon className="w-5 h-5 mr-1" />
              Back to Internships
            </Link>
            <div className="h-6 w-px bg-gray-300"></div>
            <h1 className="text-3xl font-bold text-gray-900">Apply for Internship</h1>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-600">
              Deadline: {formatDate(internship.applicationProcess?.deadline)}
            </p>
            {deadlinePassed && (
              <p className="text-sm text-red-600 font-medium">Deadline Passed</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Internship Details */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <div className="flex items-start space-x-4 mb-6">
                <div className="w-16 h-16 bg-blue-100 rounded-xl flex items-center justify-center">
                  <span className="text-xl font-semibold text-blue-600">
                    {internship.companyId?.companyName?.charAt(0)?.toUpperCase() || 'C'}
                  </span>
                </div>
                <div className="flex-1">
                  <h2 className="text-2xl font-bold text-gray-900">{internship.title}</h2>
                  <p className="text-gray-600 mt-1">{internship.companyId?.companyName || 'N/A'}</p>
                  <div className="flex items-center space-x-4 mt-2">
                    <div className="flex items-center space-x-1">
                      <MapPinIcon className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-500">
                        {internship.location?.specificLocation || internship.location?.city || 'Remote'}
                      </span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <ClockIcon className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-500">
                        {internship.duration?.months} months
                      </span>
                    </div>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {internship.location?.type || 'N/A'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="prose max-w-none">
                <p className="text-gray-800 whitespace-pre-wrap">{internship.description}</p>
              </div>

              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-900 mb-3">Requirements</h3>
                  <ul className="list-disc list-inside text-gray-800 space-y-1">
                    {internship.requirements?.skills?.map((skill, idx) => (
                      <li key={idx}>{skill.name} {skill.level ? `(${skill.level})` : ''}</li>
                    ))}
                    {internship.requirements?.education?.fieldOfStudy?.map((field, idx) => (
                      <li key={`field-${idx}`}>Field: {field}</li>
                    ))}
                    {internship.requirements?.languages?.map((lang, idx) => (
                      <li key={`lang-${idx}`}>{lang.name} {lang.proficiency ? `(${lang.proficiency})` : ''}</li>
                    ))}
                  </ul>
                </div>
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-900 mb-3">Details</h3>
                  <div className="text-gray-800 space-y-1">
                    <p><span className="font-medium">Type:</span> {internship.location?.type || internship.type || '—'}</p>
                    <p><span className="font-medium">Location:</span> {internship.location?.specificLocation || internship.location?.city || '—'}</p>
                    <p><span className="font-medium">Duration:</span> {internship.duration?.months ? `${internship.duration.months} months` : '—'}</p>
                    <p><span className="font-medium">Compensation:</span> {formatCurrency(internship.compensation?.amount, internship.compensation?.currency)}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Student Selection */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <UserGroupIcon className="w-5 h-5 mr-2" />
                Select Student
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Choose a student to apply on behalf of
                  </label>
                  <select
                    value={selectedStudent}
                    onChange={(e) => setSelectedStudent(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select a student...</option>
                    {students.map((student) => (
                      <option key={student._id} value={student._id}>
                        {student.userId?.firstName} {student.userId?.lastName} - {student.academic?.programOfStudy} ({student.academic?.yearOfStudy} year)
                      </option>
                    ))}
                  </select>
                </div>
                {selectedStudent && (
                  <div className="bg-blue-50 rounded-lg p-4">
                    <div className="flex items-center space-x-2">
                      <CheckCircleIcon className="w-5 h-5 text-blue-600" />
                      <span className="text-sm font-medium text-blue-900">
                        Selected: {students.find(s => s._id === selectedStudent)?.userId?.firstName} {students.find(s => s._id === selectedStudent)?.userId?.lastName}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Contact Information */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email (optional)</label>
                  <input
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="student@example.com"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone (optional)</label>
                  <input
                    type="tel"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="+2507XXXXXXXX"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>

            {/* Cover Letter */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Cover Letter (optional)</h3>
              <textarea
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                rows={5}
                placeholder="Write a cover letter on behalf of the student..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Document Upload */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <DocumentTextIcon className="w-5 h-5 mr-2" />
                Upload Documents (optional)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Document Type</label>
                  <select
                    value={docType}
                    onChange={(e) => setDocType(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
                  <h4 className="font-medium mb-2">Attached Documents</h4>
                  <ul className="divide-y divide-gray-200">
                    {documents.map((doc, idx) => (
                      <li key={`${doc.fileName}-${idx}`} className="py-2 flex items-center justify-between">
                        <div className="text-sm text-gray-800">
                          <span className="font-medium">{doc.type}:</span> {doc.fileName}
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

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Application Summary */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Application Summary</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Internship:</span>
                  <span className="text-sm font-medium text-gray-900">{internship.title}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Company:</span>
                  <span className="text-sm font-medium text-gray-900">{internship.companyId?.companyName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Student:</span>
                  <span className="text-sm font-medium text-gray-900">
                    {selectedStudent ? 
                      `${students.find(s => s._id === selectedStudent)?.userId?.firstName} ${students.find(s => s._id === selectedStudent)?.userId?.lastName}` : 
                      'Not selected'
                    }
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Documents:</span>
                  <span className="text-sm font-medium text-gray-900">{documents.length}</span>
                </div>
              </div>
            </div>

            {/* Required Documents */}
            {internship.applicationProcess?.requiredDocuments?.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Required Documents</h3>
                <ul className="list-disc list-inside text-sm text-gray-800 space-y-1">
                  {internship.applicationProcess.requiredDocuments.map((doc, idx) => (
                    <li key={idx}>{doc}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Apply Button */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <button
                onClick={handleApply}
                disabled={submitting || !selectedStudent || deadlinePassed}
                className={`w-full px-4 py-3 rounded-md text-white font-medium ${
                  deadlinePassed 
                    ? 'bg-gray-400 cursor-not-allowed' 
                    : !selectedStudent 
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-blue-600 hover:bg-blue-700'
                } disabled:opacity-60`}
              >
                {deadlinePassed 
                  ? 'Deadline Passed' 
                  : !selectedStudent 
                  ? 'Select Student First'
                  : submitting 
                  ? 'Submitting Application...' 
                  : 'Apply on Behalf of Student'
                }
              </button>
              {deadlinePassed && (
                <p className="text-sm text-red-600 mt-2 text-center">
                  The application deadline has passed
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ApplyInternship;
