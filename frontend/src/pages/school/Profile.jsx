import React, { useState, useEffect } from 'react';
import Layout from '../../components/layout/Layout';
import PhotoUpload from '../../components/common/PhotoUpload';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';

const Profile = () => {
  const { user, updateProfile } = useAuth();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    profilePicture: '',
    officialName: '',
    institutionType: '',
    description: '',
    website: '',
    establishedYear: '',
    accreditationStatus: '',
    totalStudents: '',
    facultyCount: '',
    programs: [],
    facilities: [],
    partnerships: [],
    contact: {
      primaryContactName: '',
      email: '',
      phoneNumber: ''
    },
    address: {
      province: '',
      district: '',
      sector: '',
      physicalAddress: ''
    },
    socialMedia: {
      facebook: '',
      twitter: '',
      linkedin: '',
      instagram: ''
    },
    departments: []
  });
  const [schoolProfile, setSchoolProfile] = useState(null);
  const [programs, setPrograms] = useState([]);
  const [facilities, setFacilities] = useState([]);
  const [partnerships, setPartnerships] = useState([]);
  const [newProgram, setNewProgram] = useState('');
  const [newFacility, setNewFacility] = useState('');
  const [newPartnership, setNewPartnership] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [activeTab, setActiveTab] = useState('basic');

  // Fetch school profile data on component mount
  useEffect(() => {
    const fetchSchoolProfile = async () => {
      try {
        setLoading(true);
        const response = await api.get('/schools/profile');
        const school = response;
        setSchoolProfile(school);
        
        // Populate form data with school profile information
        setFormData({
          firstName: school.userId?.firstName || '',
          lastName: school.userId?.lastName || '',
          email: school.userId?.email || '',
          phoneNumber: school.userId?.phoneNumber || '',
          profilePicture: school.userId?.profilePicture || '',
          officialName: school.officialName || '',
          institutionType: school.institutionType || '',
          description: school.description || '',
          website: school.website || '',
          establishedYear: school.establishedYear || '',
          accreditationStatus: school.accreditationStatus || '',
          totalStudents: school.totalStudents || '',
          facultyCount: school.facultyCount || '',
          programs: school.programs || [],
          facilities: school.facilities || [],
          partnerships: school.partnerships || [],
          contact: {
            primaryContactName: school.contact?.primaryContactName || '',
            email: school.contact?.email || '',
            phoneNumber: school.contact?.phoneNumber || ''
          },
          address: {
            province: school.address?.province || '',
            district: school.address?.district || '',
            sector: school.address?.sector || '',
            physicalAddress: school.address?.physicalAddress || ''
          },
          socialMedia: {
            facebook: school.socialMedia?.facebook || '',
            twitter: school.socialMedia?.twitter || '',
            linkedin: school.socialMedia?.linkedin || '',
            instagram: school.socialMedia?.instagram || ''
          },
          departments: school.departments || []
        });
        
        setPrograms(school.programs || []);
        setFacilities(school.facilities || []);
        setPartnerships(school.partnerships || []);
      } catch (error) {
        console.error('Error fetching school profile:', error);
        setMessage({ type: 'error', text: 'Failed to load school profile' });
      } finally {
        setLoading(false);
      }
    };

    fetchSchoolProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.startsWith('socialMedia.')) {
      const socialField = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        socialMedia: {
          ...prev.socialMedia,
          [socialField]: value
        }
      }));
    } else if (name.startsWith('contact.')) {
      const contactField = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        contact: {
          ...prev.contact,
          [contactField]: value
        }
      }));
    } else if (name.startsWith('address.')) {
      const addressField = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        address: {
          ...prev.address,
          [addressField]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handlePhotoChange = async (base64Data, file) => {
    setFormData(prev => ({
      ...prev,
      profilePicture: base64Data
    }));
  };

  const handleAddProgram = () => {
    if (newProgram.trim() && !programs.includes(newProgram.trim())) {
      const updatedPrograms = [...programs, newProgram.trim()];
      setPrograms(updatedPrograms);
      setFormData(prev => ({
        ...prev,
        programs: updatedPrograms
      }));
      setNewProgram('');
    }
  };

  const handleRemoveProgram = (programToRemove) => {
    const updatedPrograms = programs.filter(program => program !== programToRemove);
    setPrograms(updatedPrograms);
    setFormData(prev => ({
      ...prev,
      programs: updatedPrograms
    }));
  };

  const handleAddFacility = () => {
    if (newFacility.trim() && !facilities.includes(newFacility.trim())) {
      const updatedFacilities = [...facilities, newFacility.trim()];
      setFacilities(updatedFacilities);
      setFormData(prev => ({
        ...prev,
        facilities: updatedFacilities
      }));
      setNewFacility('');
    }
  };

  const handleRemoveFacility = (facilityToRemove) => {
    const updatedFacilities = facilities.filter(facility => facility !== facilityToRemove);
    setFacilities(updatedFacilities);
    setFormData(prev => ({
      ...prev,
      facilities: updatedFacilities
    }));
  };

  const handleAddPartnership = () => {
    if (newPartnership.trim() && !partnerships.includes(newPartnership.trim())) {
      const updatedPartnerships = [...partnerships, newPartnership.trim()];
      setPartnerships(updatedPartnerships);
      setFormData(prev => ({
        ...prev,
        partnerships: updatedPartnerships
      }));
      setNewPartnership('');
    }
  };

  const handleRemovePartnership = (partnershipToRemove) => {
    const updatedPartnerships = partnerships.filter(partnership => partnership !== partnershipToRemove);
    setPartnerships(updatedPartnerships);
    setFormData(prev => ({
      ...prev,
      partnerships: updatedPartnerships
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: '', text: '' });

    try {
      // Update the form data with current arrays
      const updatedFormData = {
        ...formData,
        programs,
        facilities,
        partnerships
      };

      const result = await updateProfile(updatedFormData);
      if (result.success) {
        setMessage({ type: 'success', text: 'School profile updated successfully!' });
        // Refresh the profile data
        const response = await api.get('/schools/profile');
        setSchoolProfile(response);
      } else {
        setMessage({ type: 'error', text: result.message || 'Failed to update profile' });
      }
    } catch (error) {
      console.error('Profile update error:', error);
      setMessage({ type: 'error', text: 'An error occurred while updating profile' });
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { id: 'basic', name: 'Basic Information', icon: '🏫' },
    { id: 'details', name: 'School Details', icon: '📋' },
    { id: 'programs', name: 'Programs & Facilities', icon: '🎓' },
    { id: 'contact', name: 'Contact & Social', icon: '📞' }
  ];

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <LoadingSpinner size="lg" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-sm border">
          {/* Header */}
          <div className="px-6 py-4 border-b border-gray-200">
            <h1 className="text-2xl font-bold text-gray-900">School Profile</h1>
            <p className="text-gray-600">Manage your school information and settings</p>
          </div>

          {/* Message */}
          {message.text && (
            <div className={`mx-6 mt-4 p-4 rounded-md ${
              message.type === 'success' 
                ? 'bg-green-50 border border-green-200 text-green-700' 
                : 'bg-red-50 border border-red-200 text-red-700'
            }`}>
              {message.text}
            </div>
          )}

          {/* Tabs */}
          <div className="px-6 pt-4">
            <div className="border-b border-gray-200">
              <nav className="-mb-px flex space-x-8">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`py-2 px-1 border-b-2 font-medium text-sm ${
                      activeTab === tab.id
                        ? 'border-purple-500 text-purple-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <span className="mr-2">{tab.icon}</span>
                    {tab.name}
                  </button>
                ))}
              </nav>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="p-6">
              {/* Basic Information Tab */}
              {activeTab === 'basic' && (
                <div className="space-y-6">
                  <PhotoUpload
                    currentPhoto={formData.profilePicture}
                    onPhotoChange={handlePhotoChange}
                    label="School Logo"
                    circular={false}
                    size="large"
                    userRole="School"
                    showRemove={true}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="firstName" className="block text-sm font-medium text-gray-700">
                        Administrator First Name *
                      </label>
                      <input
                        type="text"
                        id="firstName"
                        name="firstName"
                        required
                        value={formData.firstName}
                        onChange={handleChange}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                      />
                    </div>

                    <div>
                      <label htmlFor="lastName" className="block text-sm font-medium text-gray-700">
                        Administrator Last Name *
                      </label>
                      <input
                        type="text"
                        id="lastName"
                        name="lastName"
                        required
                        value={formData.lastName}
                        onChange={handleChange}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                      />
                    </div>

                    <div>
                      <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500 bg-gray-50"
                        disabled
                      />
                    </div>

                    <div>
                      <label htmlFor="phoneNumber" className="block text-sm font-medium text-gray-700">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        id="phoneNumber"
                        name="phoneNumber"
                        required
                        value={formData.phoneNumber}
                        onChange={handleChange}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                      />
                    </div>

                    <div>
                      <label htmlFor="officialName" className="block text-sm font-medium text-gray-700">
                        School Name *
                      </label>
                      <input
                        type="text"
                        id="officialName"
                        name="officialName"
                        required
                        value={formData.officialName}
                        onChange={handleChange}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                      />
                    </div>

                    <div>
                      <label htmlFor="institutionType" className="block text-sm font-medium text-gray-700">
                        Institution Type *
                      </label>
                      <select
                        id="institutionType"
                        name="institutionType"
                        required
                        value={formData.institutionType}
                        onChange={handleChange}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                      >
                        <option value="">Select institution type</option>
                        <option value="University">University</option>
                        <option value="College">College</option>
                        <option value="Technical School">Technical School</option>
                        <option value="Vocational School">Vocational School</option>
                        <option value="Community College">Community College</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                      Description
                    </label>
                    <textarea
                      id="description"
                      name="description"
                      rows={4}
                      value={formData.description}
                      onChange={handleChange}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                      placeholder="Brief description of your institution..."
                    />
                  </div>
                </div>
              )}

              {/* School Details Tab */}
              {activeTab === 'details' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="website" className="block text-sm font-medium text-gray-700">
                        Website
                      </label>
                      <input
                        type="url"
                        id="website"
                        name="website"
                        value={formData.website}
                        onChange={handleChange}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                        placeholder="https://www.yourschool.edu"
                      />
                    </div>

                    <div>
                      <label htmlFor="establishedYear" className="block text-sm font-medium text-gray-700">
                        Established Year
                      </label>
                      <input
                        type="number"
                        id="establishedYear"
                        name="establishedYear"
                        min="1800"
                        max={new Date().getFullYear()}
                        value={formData.establishedYear}
                        onChange={handleChange}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                      />
                    </div>

                    <div>
                      <label htmlFor="accreditationStatus" className="block text-sm font-medium text-gray-700">
                        Accreditation Status
                      </label>
                      <select
                        id="accreditationStatus"
                        name="accreditationStatus"
                        value={formData.accreditationStatus}
                        onChange={handleChange}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                      >
                        <option value="">Select status</option>
                        <option value="Accredited">Accredited</option>
                        <option value="Pending">Pending</option>
                        <option value="Not Accredited">Not Accredited</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="totalStudents" className="block text-sm font-medium text-gray-700">
                        Total Students
                      </label>
                      <input
                        type="number"
                        id="totalStudents"
                        name="totalStudents"
                        min="0"
                        value={formData.totalStudents}
                        onChange={handleChange}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                      />
                    </div>

                    <div>
                      <label htmlFor="facultyCount" className="block text-sm font-medium text-gray-700">
                        Faculty Count
                      </label>
                      <input
                        type="number"
                        id="facultyCount"
                        name="facultyCount"
                        min="0"
                        value={formData.facultyCount}
                        onChange={handleChange}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                      />
                    </div>
                  </div>

                  {/* Address Section */}
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Address Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label htmlFor="address.province" className="block text-sm font-medium text-gray-700">
                          Province *
                        </label>
                        <input
                          type="text"
                          id="address.province"
                          name="address.province"
                          required
                          value={formData.address.province}
                          onChange={handleChange}
                          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                        />
                      </div>

                      <div>
                        <label htmlFor="address.district" className="block text-sm font-medium text-gray-700">
                          District *
                        </label>
                        <input
                          type="text"
                          id="address.district"
                          name="address.district"
                          required
                          value={formData.address.district}
                          onChange={handleChange}
                          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                        />
                      </div>

                      <div>
                        <label htmlFor="address.sector" className="block text-sm font-medium text-gray-700">
                          Sector *
                        </label>
                        <input
                          type="text"
                          id="address.sector"
                          name="address.sector"
                          required
                          value={formData.address.sector}
                          onChange={handleChange}
                          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                        />
                      </div>

                      <div>
                        <label htmlFor="address.physicalAddress" className="block text-sm font-medium text-gray-700">
                          Physical Address
                        </label>
                        <input
                          type="text"
                          id="address.physicalAddress"
                          name="address.physicalAddress"
                          value={formData.address.physicalAddress}
                          onChange={handleChange}
                          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                          placeholder="Street address, building number, etc."
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Programs & Facilities Tab */}
              {activeTab === 'programs' && (
                <div className="space-y-6">
                  {/* Programs Section */}
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Academic Programs</h3>
                    <div className="space-y-4">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newProgram}
                          onChange={(e) => setNewProgram(e.target.value)}
                          placeholder="Add a new program"
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                        />
                        <button
                          type="button"
                          onClick={handleAddProgram}
                          className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
                        >
                          Add
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {programs.map((program, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800"
                          >
                            {program}
                            <button
                              type="button"
                              onClick={() => handleRemoveProgram(program)}
                              className="ml-2 text-blue-600 hover:text-blue-800"
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Facilities Section */}
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Facilities</h3>
                    <div className="space-y-4">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newFacility}
                          onChange={(e) => setNewFacility(e.target.value)}
                          placeholder="Add a new facility"
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                        />
                        <button
                          type="button"
                          onClick={handleAddFacility}
                          className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
                        >
                          Add
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {facilities.map((facility, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800"
                          >
                            {facility}
                            <button
                              type="button"
                              onClick={() => handleRemoveFacility(facility)}
                              className="ml-2 text-yellow-600 hover:text-yellow-800"
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Partnerships Section */}
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Partnerships</h3>
                    <div className="space-y-4">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newPartnership}
                          onChange={(e) => setNewPartnership(e.target.value)}
                          placeholder="Add a new partnership"
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                        />
                        <button
                          type="button"
                          onClick={handleAddPartnership}
                          className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
                        >
                          Add
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {partnerships.map((partnership, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800"
                          >
                            {partnership}
                            <button
                              type="button"
                              onClick={() => handleRemovePartnership(partnership)}
                              className="ml-2 text-green-600 hover:text-green-800"
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Contact & Social Tab */}
              {activeTab === 'contact' && (
                <div className="space-y-6">
                  {/* Contact Information */}
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Contact Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label htmlFor="contact.primaryContactName" className="block text-sm font-medium text-gray-700">
                          Primary Contact Name
                        </label>
                        <input
                          type="text"
                          id="contact.primaryContactName"
                          name="contact.primaryContactName"
                          value={formData.contact.primaryContactName}
                          onChange={handleChange}
                          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                        />
                      </div>

                      <div>
                        <label htmlFor="contact.email" className="block text-sm font-medium text-gray-700">
                          Contact Email
                        </label>
                        <input
                          type="email"
                          id="contact.email"
                          name="contact.email"
                          value={formData.contact.email}
                          onChange={handleChange}
                          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                        />
                      </div>

                      <div>
                        <label htmlFor="contact.phoneNumber" className="block text-sm font-medium text-gray-700">
                          Contact Phone
                        </label>
                        <input
                          type="tel"
                          id="contact.phoneNumber"
                          name="contact.phoneNumber"
                          value={formData.contact.phoneNumber}
                          onChange={handleChange}
                          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Social Media */}
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Social Media</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label htmlFor="socialMedia.facebook" className="block text-sm font-medium text-gray-700">
                          Facebook
                        </label>
                        <input
                          type="url"
                          id="socialMedia.facebook"
                          name="socialMedia.facebook"
                          value={formData.socialMedia.facebook}
                          onChange={handleChange}
                          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                          placeholder="https://facebook.com/yourschool"
                        />
                      </div>

                      <div>
                        <label htmlFor="socialMedia.twitter" className="block text-sm font-medium text-gray-700">
                          Twitter
                        </label>
                        <input
                          type="url"
                          id="socialMedia.twitter"
                          name="socialMedia.twitter"
                          value={formData.socialMedia.twitter}
                          onChange={handleChange}
                          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                          placeholder="https://twitter.com/yourschool"
                        />
                      </div>

                      <div>
                        <label htmlFor="socialMedia.linkedin" className="block text-sm font-medium text-gray-700">
                          LinkedIn
                        </label>
                        <input
                          type="url"
                          id="socialMedia.linkedin"
                          name="socialMedia.linkedin"
                          value={formData.socialMedia.linkedin}
                          onChange={handleChange}
                          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                          placeholder="https://linkedin.com/company/yourschool"
                        />
                      </div>

                      <div>
                        <label htmlFor="socialMedia.instagram" className="block text-sm font-medium text-gray-700">
                          Instagram
                        </label>
                        <input
                          type="url"
                          id="socialMedia.instagram"
                          name="socialMedia.instagram"
                          value={formData.socialMedia.instagram}
                          onChange={handleChange}
                          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                          placeholder="https://instagram.com/yourschool"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Submit Button */}
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="bg-purple-600 text-white px-6 py-2 rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
              >
                {saving ? (
                  <>
                    <LoadingSpinner size="sm" className="mr-2" />
                    Saving...
                  </>
                ) : (
                  'Save Changes'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
};

export default Profile;

