import React, { useState } from 'react';
import Layout from '../../components/layout/Layout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import api from '../../services/api';

const RegisterInvite = () => {
  const [form, setForm] = useState({
    role: 'Company',
    email: '',
    firstName: '',
    lastName: '',
    phoneNumber: '',
    companyName: '',
    industry: '',
    companySize: '1-10',
    website: '',
    officialName: '',
    schoolType: 'Other',
    location: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const onChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    if (message.text) setMessage({ type: '', text: '' });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });
    try {
      await api.post('/admin/register-user', form);
      setMessage({ type: 'success', text: 'Invitation sent. The recipient will receive a password setup link.' });
      setForm(prev => ({ ...prev, email: '', firstName: '', lastName: '', phoneNumber: '' }));
    } catch (err) {
      setMessage({ type: 'error', text: err?.message || 'Failed to send invitation' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Invite Company/School Admin</h1>
          <p className="text-gray-600">Send an invitation email to create an account. A 24-hour password setup link will be included.</p>
        </div>

        {message.text && (
          <div className={`p-4 rounded border ${message.type === 'success' ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'}`}>
            {message.text}
          </div>
        )}

        <form onSubmit={onSubmit} className="bg-white rounded-lg shadow-sm border p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
            <select name="role" value={form.role} onChange={onChange} className="w-full border rounded px-3 py-2">
              <option value="Company">Company</option>
              <option value="School">School</option>
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
              <input name="firstName" value={form.firstName} onChange={onChange} className="w-full border rounded px-3 py-2" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
              <input name="lastName" value={form.lastName} onChange={onChange} className="w-full border rounded px-3 py-2" required />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Email (Gmail preferred)</label>
              <input type="email" name="email" value={form.email} onChange={onChange} className="w-full border rounded px-3 py-2" required />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
              <input name="phoneNumber" value={form.phoneNumber} onChange={onChange} className="w-full border rounded px-3 py-2" required />
            </div>
          </div>

          {form.role === 'Company' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Company Name</label>
                <input name="companyName" value={form.companyName} onChange={onChange} className="w-full border rounded px-3 py-2" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Industry</label>
                <input name="industry" value={form.industry} onChange={onChange} className="w-full border rounded px-3 py-2" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Company Size</label>
                <select name="companySize" value={form.companySize} onChange={onChange} className="w-full border rounded px-3 py-2">
                  {['1-10','11-50','51-200','201-500','500+'].map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Website (optional)</label>
                <input name="website" value={form.website} onChange={onChange} className="w-full border rounded px-3 py-2" />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Official Name</label>
                <input name="officialName" value={form.officialName} onChange={onChange} className="w-full border rounded px-3 py-2" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">School Type</label>
                <select name="schoolType" value={form.schoolType} onChange={onChange} className="w-full border rounded px-3 py-2">
                  {['University','Polytechnic','TVET','High School','Other'].map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                <input name="location" value={form.location} onChange={onChange} className="w-full border rounded px-3 py-2" />
              </div>
            </div>
          )}

          <div className="flex justify-end">
            <button type="submit" disabled={loading} className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 flex items-center">
              {loading && <LoadingSpinner size="sm" />}<span className="ml-2">Send Invitation</span>
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
};

export default RegisterInvite;










