import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import { toast } from 'react-toastify';

const PostInternship = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  
  // Initialize all form fields with proper default values to prevent uncontrolled input warnings
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    requirements: {
      education: {
        level: "Bachelor",
        fieldOfStudy: [],
        minimumGPA: 0,
      },
      skills: [],
      languages: [],
      experience: {
        required: false,
        minimumYears: 0,
      },
      other: [],
    },
    location: {
      type: "On-site",
      province: "",
      district: "",
      specificLocation: "",
      remotePolicy: "",
    },
    duration: {
      months: 3,
      startDate: "",
      endDate: "",
      flexible: false,
    },
    compensation: {
      type: "Stipend",
      amount: 0,
      currency: "RWF",
      frequency: "Monthly",
      benefits: [],
    },
    applicationProcess: {
      deadline: "",
      instructions: "",
      requiredDocuments: ["CV", "Cover Letter"],
      contactEmail: user?.email || "",
    },
    category: "",
    positions: 1,
    status: "Draft",
    featured: false,
    responsibilities: "",
    isPartTime: false,
    visibility: "Public",
    tags: [],
    targetSchools: []
  });

  // Temporary input states for array fields
  const [skillsInput, setSkillsInput] = useState("");
  const [fieldOfStudyInput, setFieldOfStudyInput] = useState("");
  const [languagesInput, setLanguagesInput] = useState("");
  const [benefitsInput, setBenefitsInput] = useState("");
  const [tagsInput, setTagsInput] = useState("");

  const categories = [
    'Technology',
    'Marketing',
    'Finance',
    'Human Resources',
    'Operations',
    'Sales',
    'Design',
    'Engineering',
    'Research',
    'Healthcare',
    'Education',
    'Legal',
    'Other'
  ];

  const provinces = [
    'Kigali City',
    'Eastern Province',
    'Northern Province',
    'Southern Province',
    'Western Province'
  ];

  const educationLevels = [
    'High School',
    'Certificate',
    'Diploma',
    'Bachelor',
    'Master',
    'PhD'
  ];

  const compensationTypes = [
    'Paid',
    'Unpaid',
    'Stipend',
    'Commission'
  ];

  const frequencies = [
    'Hourly',
    'Daily',
    'Weekly',
    'Monthly',
    'One-time'
  ];

  const locationTypes = [
    'On-site',
    'Remote',
    'Hybrid'
  ];

  const requiredDocumentOptions = [
    'CV',
    'Cover Letter',
    'Transcript',
    'Portfolio',
    'References',
    'Other'
  ];

  // Handle nested field updates
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (name.includes('.')) {
      const keys = name.split('.');
      setFormData(prev => {
        const newData = { ...prev };
        let current = newData;
        
        for (let i = 0; i < keys.length - 1; i++) {
          if (!current[keys[i]]) {
            current[keys[i]] = {};
          }
          current = current[keys[i]];
        }
        
        current[keys[keys.length - 1]] = type === 'checkbox' ? checked : 
                                        type === 'number' ? Number(value) : value;
        return newData;
      });
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : 
                type === 'number' ? Number(value) : value
      }));
    }
  };

  // Handle skills input
  const handleSkillsInput = (value) => {
    setSkillsInput(value);
    const skillsArray = value.split(',').map(skill => ({
      name: skill.trim(),
      level: 'Beginner',
      required: false
    })).filter(skill => skill.name);
    
    setFormData(prev => ({
      ...prev,
      requirements: {
        ...prev.requirements,
        skills: skillsArray
      }
    }));
  };

  // Handle field of study input
  const handleFieldOfStudyInput = (value) => {
    setFieldOfStudyInput(value);
    const fieldsArray = value.split(',').map(field => field.trim()).filter(field => field);
    
    setFormData(prev => ({
      ...prev,
      requirements: {
        ...prev.requirements,
        education: {
          ...prev.requirements.education,
          fieldOfStudy: fieldsArray
        }
      }
    }));
  };

  // Handle languages input
  const handleLanguagesInput = (value) => {
    setLanguagesInput(value);
    const languagesArray = value.split(',').map(lang => ({
      name: lang.trim(),
      proficiency: 'Basic'
    })).filter(lang => lang.name);
    
    setFormData(prev => ({
      ...prev,
      requirements: {
        ...prev.requirements,
        languages: languagesArray
      }
    }));
  };

  // Handle benefits input
  const handleBenefitsInput = (value) => {
    setBenefitsInput(value);
    const benefitsArray = value.split(',').map(benefit => benefit.trim()).filter(benefit => benefit);
    
    setFormData(prev => ({
      ...prev,
      compensation: {
        ...prev.compensation,
        benefits: benefitsArray
      }
    }));
  };

  // Handle tags input
  const handleTagsInput = (value) => {
    setTagsInput(value);
    const tagsArray = value.split(',').map(tag => tag.trim()).filter(tag => tag);
    
    setFormData(prev => ({
      ...prev,
      tags: tagsArray
    }));
  };

  // Handle other requirements input
  const handleOtherRequirementsInput = (value) => {
    const otherArray = value.split('\n').map(req => req.trim()).filter(req => req);
    
    setFormData(prev => ({
      ...prev,
      requirements: {
        ...prev.requirements,
        other: otherArray
      }
    }));
  };

  // Handle required documents change
  const handleRequiredDocumentsChange = (e) => {
    const { value, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      applicationProcess: {
        ...prev.applicationProcess,
        requiredDocuments: checked 
          ? [...prev.applicationProcess.requiredDocuments, value]
          : prev.applicationProcess.requiredDocuments.filter(doc => doc !== value)
      }
    }));
  };

  // Validate form data
  const validateForm = () => {
    const errors = [];
    
    if (!formData.title.trim()) errors.push("Title is required");
    if (!formData.description.trim()) errors.push("Description is required");
    if (!formData.category) errors.push("Category is required");
    if (!formData.applicationProcess.deadline) errors.push("Application deadline is required");
    if (formData.positions < 1) errors.push("Number of positions must be at least 1");
    
    // Validate dates
    const now = new Date();
    const deadline = new Date(formData.applicationProcess.deadline);
    
    if (deadline <= now) {
      errors.push("Application deadline must be in the future");
    }
    
    if (formData.duration.startDate) {
      const startDate = new Date(formData.duration.startDate);
      if (startDate < now) {
        errors.push("Start date cannot be in the past");
      }
    }
    
    if (formData.duration.endDate && formData.duration.startDate) {
      const startDate = new Date(formData.duration.startDate);
      const endDate = new Date(formData.duration.endDate);
      if (endDate <= startDate) {
        errors.push("End date must be after start date");
      }
    }
    
    return errors;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const errors = validateForm();
    if (errors.length > 0) {
      errors.forEach(error => toast.error(error));
      return;
    }
    
    setLoading(true);
    
    try {
      // Prepare submission data with proper date handling
      const submissionData = {
        ...formData,
        duration: {
          ...formData.duration,
          startDate: formData.duration.startDate ? new Date(formData.duration.startDate) : new Date(),
          endDate: formData.duration.endDate ? new Date(formData.duration.endDate) : new Date(Date.now() + (formData.duration.months * 30 * 24 * 60 * 60 * 1000))
        },
        applicationProcess: {
          ...formData.applicationProcess,
          deadline: new Date(formData.applicationProcess.deadline)
        }
      };
      
      console.log('Submitting internship data:', submissionData);
      
      const response = await api.post('/internships', submissionData);
      
      toast.success('Internship posted successfully! Pending admin approval.');
      navigate('/company/manage-internships');
      
    } catch (error) {
      console.error('Error posting internship:', error);
      console.error('Error details:', error.response?.data);
      
      if (error.response?.data?.details) {
        error.response.data.details.forEach(detail => {
          toast.error(`${detail.field}: ${detail.message}`);
        });
      } else {
        toast.error(error.response?.data?.message || 'Failed to post internship. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <LoadingSpinner />
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="border-b border-gray-200 p-6">
            <h1 className="text-2xl font-bold text-gray-900">Post New Internship</h1>
            <p className="text-gray-600 mt-2">Create a new internship opportunity for students</p>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-8">
            {/* Basic Information */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                    Internship Title *
                  </label>
                  <input
                    type="text"
                    id="title"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    placeholder="e.g., Software Development Intern"
                  />
                </div>

                <div>
                  <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
                    Category *
                  </label>
                  <select
                    id="category"
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  >
                    <option value="">Select a category</option>
                    {categories.map(category => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="positions" className="block text-sm font-medium text-gray-700 mb-2">
                    Number of Positions *
                  </label>
                  <input
                    type="number"
                    id="positions"
                    name="positions"
                    value={formData.positions}
                    onChange={handleInputChange}
                    min="1"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  />
                </div>

                <div className="md:col-span-2">
                  <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                    Description *
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows={4}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    placeholder="Describe the internship opportunity, what the intern will learn, and the company culture..."
                  />
                </div>

                <div className="md:col-span-2">
                  <label htmlFor="responsibilities" className="block text-sm font-medium text-gray-700 mb-2">
                    Responsibilities
                  </label>
                  <textarea
                    id="responsibilities"
                    name="responsibilities"
                    value={formData.responsibilities}
                    onChange={handleInputChange}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    placeholder="Describe what the intern will be doing day-to-day..."
                  />
                </div>
              </div>
            </div>

            {/* Requirements */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Requirements</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="requirements.education.level" className="block text-sm font-medium text-gray-700 mb-2">
                    Education Level *
                  </label>
                  <select
                    id="requirements.education.level"
                    name="requirements.education.level"
                    value={formData.requirements.education.level}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  >
                    {educationLevels.map(level => (
                      <option key={level} value={level}>{level}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="fieldOfStudy" className="block text-sm font-medium text-gray-700 mb-2">
                    Field of Study (comma-separated)
                  </label>
                  <input
                    type="text"
                    id="fieldOfStudy"
                    name="fieldOfStudy"
                    value={fieldOfStudyInput}
                    onChange={(e) => handleFieldOfStudyInput(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    placeholder="e.g., Computer Science, Business Administration"
                  />
                </div>

                <div>
                  <label htmlFor="requirements.education.minimumGPA" className="block text-sm font-medium text-gray-700 mb-2">
                    Minimum GPA (Optional)
                  </label>
                  <input
                    type="number"
                    id="requirements.education.minimumGPA"
                    name="requirements.education.minimumGPA"
                    value={formData.requirements.education.minimumGPA}
                    onChange={handleInputChange}
                    min="0"
                    max="4"
                    step="0.1"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  />
                </div>

                <div>
                  <label htmlFor="skills" className="block text-sm font-medium text-gray-700 mb-2">
                    Required Skills (comma-separated)
                  </label>
                  <input
                    type="text"
                    id="skills"
                    name="skills"
                    value={skillsInput}
                    onChange={(e) => handleSkillsInput(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    placeholder="e.g., JavaScript, React, Communication"
                  />
                </div>

                <div>
                  <label htmlFor="languages" className="block text-sm font-medium text-gray-700 mb-2">
                    Languages (comma-separated)
                  </label>
                  <input
                    type="text"
                    id="languages"
                    name="languages"
                    value={languagesInput}
                    onChange={(e) => handleLanguagesInput(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    placeholder="e.g., English, French, Kinyarwanda"
                  />
                </div>

                <div>
                  <label htmlFor="requirements.experience.minimumYears" className="block text-sm font-medium text-gray-700 mb-2">
                    Minimum Years of Experience
                  </label>
                  <input
                    type="number"
                    id="requirements.experience.minimumYears"
                    name="requirements.experience.minimumYears"
                    value={formData.requirements.experience.minimumYears}
                    onChange={handleInputChange}
                    min="0"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  />
                </div>

                <div className="md:col-span-2">
                  <label htmlFor="requirements.other" className="block text-sm font-medium text-gray-700 mb-2">
                    Additional Requirements (one per line)
                  </label>
                  <textarea
                    id="requirements.other"
                    name="requirements.other"
                    value={formData.requirements.other.join('\n')}
                    onChange={(e) => handleOtherRequirementsInput(e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    placeholder="Enter additional requirements, one per line..."
                  />
                </div>

                <div className="md:col-span-2">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="requirements.experience.required"
                      name="requirements.experience.required"
                      checked={formData.requirements.experience.required}
                      onChange={handleInputChange}
                      className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                    />
                    <label htmlFor="requirements.experience.required" className="ml-2 block text-sm text-gray-900">
                      Previous experience required
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* Location */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Location</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="location.type" className="block text-sm font-medium text-gray-700 mb-2">
                    Work Type *
                  </label>
                  <select
                    id="location.type"
                    name="location.type"
                    value={formData.location.type}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  >
                    {locationTypes.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="location.province" className="block text-sm font-medium text-gray-700 mb-2">
                    Province
                  </label>
                  <select
                    id="location.province"
                    name="location.province"
                    value={formData.location.province}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  >
                    <option value="">Select a province</option>
                    {provinces.map(province => (
                      <option key={province} value={province}>{province}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="location.district" className="block text-sm font-medium text-gray-700 mb-2">
                    District
                  </label>
                  <input
                    type="text"
                    id="location.district"
                    name="location.district"
                    value={formData.location.district}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    placeholder="e.g., Gasabo"
                  />
                </div>

                <div>
                  <label htmlFor="location.specificLocation" className="block text-sm font-medium text-gray-700 mb-2">
                    Specific Location
                  </label>
                  <input
                    type="text"
                    id="location.specificLocation"
                    name="location.specificLocation"
                    value={formData.location.specificLocation}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    placeholder="e.g., Kigali Heights, Kimihurura"
                  />
                </div>

                {(formData.location.type === 'Remote' || formData.location.type === 'Hybrid') && (
                  <div className="md:col-span-2">
                    <label htmlFor="location.remotePolicy" className="block text-sm font-medium text-gray-700 mb-2">
                      Remote Work Policy
                    </label>
                    <textarea
                      id="location.remotePolicy"
                      name="location.remotePolicy"
                      value={formData.location.remotePolicy}
                      onChange={handleInputChange}
                      rows={2}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      placeholder="Describe your remote work policy..."
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Duration */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Duration</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="duration.months" className="block text-sm font-medium text-gray-700 mb-2">
                    Duration (months) *
                  </label>
                  <input
                    type="number"
                    id="duration.months"
                    name="duration.months"
                    value={formData.duration.months}
                    onChange={handleInputChange}
                    min="1"
                    max="12"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  />
                </div>

                <div>
                  <label htmlFor="duration.startDate" className="block text-sm font-medium text-gray-700 mb-2">
                    Start Date
                  </label>
                  <input
                    type="date"
                    id="duration.startDate"
                    name="duration.startDate"
                    value={formData.duration.startDate}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  />
                </div>

                <div>
                  <label htmlFor="duration.endDate" className="block text-sm font-medium text-gray-700 mb-2">
                    End Date
                  </label>
                  <input
                    type="date"
                    id="duration.endDate"
                    name="duration.endDate"
                    value={formData.duration.endDate}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  />
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="duration.flexible"
                    name="duration.flexible"
                    checked={formData.duration.flexible}
                    onChange={handleInputChange}
                    className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                  />
                  <label htmlFor="duration.flexible" className="ml-2 block text-sm text-gray-900">
                    Flexible start date
                  </label>
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="isPartTime"
                    name="isPartTime"
                    checked={formData.isPartTime}
                    onChange={handleInputChange}
                    className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                  />
                  <label htmlFor="isPartTime" className="ml-2 block text-sm text-gray-900">
                    Part-time position
                  </label>
                </div>
              </div>
            </div>

            {/* Compensation */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Compensation & Benefits</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="compensation.type" className="block text-sm font-medium text-gray-700 mb-2">
                    Compensation Type *
                  </label>
                  <select
                    id="compensation.type"
                    name="compensation.type"
                    value={formData.compensation.type}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  >
                    {compensationTypes.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>

                {formData.compensation.type !== 'Unpaid' && (
                  <>
                    <div>
                      <label htmlFor="compensation.amount" className="block text-sm font-medium text-gray-700 mb-2">
                        Amount
                      </label>
                      <input
                        type="number"
                        id="compensation.amount"
                        name="compensation.amount"
                        value={formData.compensation.amount}
                        onChange={handleInputChange}
                        min="0"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      />
                    </div>

                    <div>
                      <label htmlFor="compensation.currency" className="block text-sm font-medium text-gray-700 mb-2">
                        Currency
                      </label>
                      <select
                        id="compensation.currency"
                        name="compensation.currency"
                        value={formData.compensation.currency}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      >
                        <option value="RWF">RWF</option>
                        <option value="USD">USD</option>
                        <option value="EUR">EUR</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="compensation.frequency" className="block text-sm font-medium text-gray-700 mb-2">
                        Frequency
                      </label>
                      <select
                        id="compensation.frequency"
                        name="compensation.frequency"
                        value={formData.compensation.frequency}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      >
                        {frequencies.map(freq => (
                          <option key={freq} value={freq}>{freq}</option>
                        ))}
                      </select>
                    </div>
                  </>
                )}

                <div className="md:col-span-2">
                  <label htmlFor="benefits" className="block text-sm font-medium text-gray-700 mb-2">
                    Benefits (comma-separated)
                  </label>
                  <input
                    type="text"
                    id="benefits"
                    name="benefits"
                    value={benefitsInput}
                    onChange={(e) => handleBenefitsInput(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    placeholder="e.g., Health insurance, Transport allowance, Lunch"
                  />
                </div>
              </div>
            </div>

            {/* Application Process */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Application Process</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="applicationProcess.deadline" className="block text-sm font-medium text-gray-700 mb-2">
                    Application Deadline *
                  </label>
                  <input
                    type="date"
                    id="applicationProcess.deadline"
                    name="applicationProcess.deadline"
                    value={formData.applicationProcess.deadline}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  />
                </div>

                <div>
                  <label htmlFor="applicationProcess.contactEmail" className="block text-sm font-medium text-gray-700 mb-2">
                    Contact Email
                  </label>
                  <input
                    type="email"
                    id="applicationProcess.contactEmail"
                    name="applicationProcess.contactEmail"
                    value={formData.applicationProcess.contactEmail}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Required Documents
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {requiredDocumentOptions.map(doc => (
                      <div key={doc} className="flex items-center">
                        <input
                          type="checkbox"
                          id={`doc-${doc}`}
                          value={doc}
                          checked={formData.applicationProcess.requiredDocuments.includes(doc)}
                          onChange={handleRequiredDocumentsChange}
                          className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                        />
                        <label htmlFor={`doc-${doc}`} className="ml-2 block text-sm text-gray-900">
                          {doc}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label htmlFor="applicationProcess.instructions" className="block text-sm font-medium text-gray-700 mb-2">
                    Application Instructions
                  </label>
                  <textarea
                    id="applicationProcess.instructions"
                    name="applicationProcess.instructions"
                    value={formData.applicationProcess.instructions}
                    onChange={handleInputChange}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    placeholder="Provide specific instructions for applicants..."
                  />
                </div>
              </div>
            </div>

            {/* Additional Settings */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Additional Settings</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="visibility" className="block text-sm font-medium text-gray-700 mb-2">
                    Visibility
                  </label>
                  <select
                    id="visibility"
                    name="visibility"
                    value={formData.visibility}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  >
                    <option value="Public">Public</option>
                    <option value="School Specific">School Specific</option>
                    <option value="Invitation Only">Invitation Only</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="tags" className="block text-sm font-medium text-gray-700 mb-2">
                    Tags (comma-separated)
                  </label>
                  <input
                    type="text"
                    id="tags"
                    name="tags"
                    value={tagsInput}
                    onChange={(e) => handleTagsInput(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    placeholder="e.g., tech, startup, innovation"
                  />
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="featured"
                    name="featured"
                    checked={formData.featured}
                    onChange={handleInputChange}
                    className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                  />
                  <label htmlFor="featured" className="ml-2 block text-sm text-gray-900">
                    Featured internship (additional cost may apply)
                  </label>
                </div>
              </div>
            </div>

            {/* Submit Buttons */}
            <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={() => navigate('/company/dashboard')}
                className="px-6 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Posting...' : 'Post Internship'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
};

export default PostInternship;

