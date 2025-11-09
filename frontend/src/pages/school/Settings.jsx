import React, { useEffect, useState } from 'react';
import Layout from '../../components/layout/Layout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import api from '../../services/api';

const Settings = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [form, setForm] = useState({
    website: '',
    logoUrl: '',
    contact: {
      primaryContactName: '',
      email: '',
      phoneNumber: '',
      alternativeEmail: '',
      alternativePhone: ''
    },
    address: {
      province: '',
      district: '',
      sector: '',
      physicalAddress: '',
      postalCode: ''
    },
    internshipPolicies: {
      requiresApproval: true,
      minimumGPA: '',
      minimumCredits: '',
      allowedSemesters: [],
      maxDuration: 6,
      requiresSupervisor: true
    }
  });

  const load = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get('/schools/settings');
      if (res && res.data && res.data.data) {
        setForm(prev => ({ ...prev, ...res.data.data }));
      }
    } catch (err) {
      console.error('Load settings error:', err);
      setError(err.message || 'Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const onChange = (path, value) => {
    setForm(curr => {
      const clone = { ...curr };
      const keys = path.split('.');
      let obj = clone;
      for (let i = 0; i < keys.length - 1; i++) {
        obj[keys[i]] = obj[keys[i]] || {};
        obj = obj[keys[i]];
      }
      obj[keys[keys.length - 1]] = value;
      return clone;
    });
  };

  const onSave = async () => {
    try {
      setSaving(true);
      setError(null);
      setSuccess(null);
      const payload = {
        website: form.website,
        logoUrl: form.logoUrl,
        contact: form.contact,
        address: form.address,
        internshipPolicies: form.internshipPolicies
      };
      const res = await api.put('/schools/settings', payload);
      if (res && res.data) {
        setSuccess('Settings updated successfully');
        await load();
      }
    } catch (err) {
      console.error('Save settings error:', err);
      setError(err.response?.data?.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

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
            <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
            <p className="text-gray-600">Manage school contact info, address, and policies</p>
          </div>
          <button onClick={onSave} disabled={saving} className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50">
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>

        {error && <div className="bg-red-50 border border-red-200 rounded p-3 text-sm text-red-700">{error}</div>}
        {success && <div className="bg-green-50 border border-green-200 rounded p-3 text-sm text-green-700">{success}</div>}

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-lg shadow space-y-4">
            <h2 className="text-lg font-semibold text-gray-900">General</h2>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Website</label>
              <input value={form.website || ''} onChange={(e) => onChange('website', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Logo URL</label>
              <input value={form.logoUrl || ''} onChange={(e) => onChange('logoUrl', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow space-y-4">
            <h2 className="text-lg font-semibold text-gray-900">Contact</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Primary Contact Name</label>
                <input value={form.contact?.primaryContactName || ''} onChange={(e) => onChange('contact.primaryContactName', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input value={form.contact?.email || ''} onChange={(e) => onChange('contact.email', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                <input value={form.contact?.phoneNumber || ''} onChange={(e) => onChange('contact.phoneNumber', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Alternative Email</label>
                <input value={form.contact?.alternativeEmail || ''} onChange={(e) => onChange('contact.alternativeEmail', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Alternative Phone</label>
                <input value={form.contact?.alternativePhone || ''} onChange={(e) => onChange('contact.alternativePhone', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow space-y-4">
            <h2 className="text-lg font-semibold text-gray-900">Address</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Province</label>
                <input value={form.address?.province || ''} onChange={(e) => onChange('address.province', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">District</label>
                <input value={form.address?.district || ''} onChange={(e) => onChange('address.district', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Sector</label>
                <input value={form.address?.sector || ''} onChange={(e) => onChange('address.sector', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Physical Address</label>
                <input value={form.address?.physicalAddress || ''} onChange={(e) => onChange('address.physicalAddress', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Postal Code</label>
                <input value={form.address?.postalCode || ''} onChange={(e) => onChange('address.postalCode', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow space-y-4">
            <h2 className="text-lg font-semibold text-gray-900">Internship Policies</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex items-center gap-2">
                <input id="requiresApproval" type="checkbox" checked={!!form.internshipPolicies?.requiresApproval} onChange={(e) => onChange('internshipPolicies.requiresApproval', e.target.checked)} />
                <label htmlFor="requiresApproval" className="text-sm text-gray-700">Requires Approval</label>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Minimum GPA</label>
                <input type="number" step="0.01" value={form.internshipPolicies?.minimumGPA ?? ''} onChange={(e) => onChange('internshipPolicies.minimumGPA', e.target.value ? Number(e.target.value) : '')} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Minimum Credits</label>
                <input type="number" value={form.internshipPolicies?.minimumCredits ?? ''} onChange={(e) => onChange('internshipPolicies.minimumCredits', e.target.value ? Number(e.target.value) : '')} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Max Duration (months)</label>
                <input type="number" value={form.internshipPolicies?.maxDuration ?? 6} onChange={(e) => onChange('internshipPolicies.maxDuration', e.target.value ? Number(e.target.value) : 6)} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
              </div>
              <div className="flex items-center gap-2">
                <input id="requiresSupervisor" type="checkbox" checked={!!form.internshipPolicies?.requiresSupervisor} onChange={(e) => onChange('internshipPolicies.requiresSupervisor', e.target.checked)} />
                <label htmlFor="requiresSupervisor" className="text-sm text-gray-700">Requires Supervisor</label>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Settings;


