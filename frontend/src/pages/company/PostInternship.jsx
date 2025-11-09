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
  
  // Initialize form data to match backend Internship schema exactly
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
      requiredDocuments: [],
      questions: []
    },
    status: "Draft",
    visibility: "Public",
    featured: false,
    tags: [],
    targetSchools: []
  });

  // Temporary input states for comma-separated fields
  const [skillsInput, setSkillsInput] = useState("");
  const [fieldOfStudyInput, setFieldOfStudyInput] = useState("");
  const [languagesInput, setLanguagesInput] = useState("");
  const [benefitsInput, setBenefitsInput] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [otherRequirementsInput, setOtherRequirementsInput] = useState("");

  // Constants matching backend enums
  const educationLevels = ['High School', 'Certificate', 'Diploma', 'Bachelor', 'Master', 'PhD'];
  const locationTypes = ['On-site', 'Remote', 'Hybrid'];
  const compensationTypes = ['Paid', 'Unpaid', 'Stipend', 'Commission'];
  const frequencies = ['Hourly', 'Daily', 'Weekly', 'Monthly', 'One-time'];
  const skillLevels = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];
  const languageProficiencies = ['Basic', 'Conversational', 'Fluent', 'Native'];
  const visibilityOptions = ['Public', 'School Specific', 'Invitation Only'];
  const requiredDocumentOptions = ['CV', 'Cover Letter', 'Transcript', 'Portfolio', 'References', 'Recommendation Letter', 'Other'];
  
  const provinces = [
    'Kigali City',
    'Eastern Province',
    'Northern Province',
    'Southern Province',
    'Western Province'
  ];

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

  // Handle basic input changes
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

  // Handle skills input - convert to array of skill objects
  const handleSkillsInput = (value) => {
    setSkillsInput(value);
    const skillsArray = value.split(',')
      .map(skill => skill.trim())
      .filter(skill => skill)
      .map(skill => ({
        name: skill,
        level: 'Beginner',
        required: false
      }));
    
    setFormData(prev => ({
      ...prev,
      requirements: {
        ...prev.requirements,
        skills: skillsArray
      }
    }));
  };

  // Handle field of study input - convert to array
  const handleFieldOfStudyInput = (value) => {
    setFieldOfStudyInput(value);
    const fieldsArray = value.split(',')
      .map(field => field.trim())
      .filter(field => field);
    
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

  // Handle languages input - convert to array of language objects
  const handleLanguagesInput = (value) => {
    setLanguagesInput(value);
    const languagesArray = value.split(',')
      .map(lang => lang.trim())
      .filter(lang => lang)
      .map(lang => ({
        name: lang,
        proficiency: 'Basic'
      }));
    
    setFormData(prev => ({
      ...prev,
      requirements: {
        ...prev.requirements,
        languages: languagesArray
      }
    }));
  };

  // Handle benefits input - convert to array
  const handleBenefitsInput = (value) => {
    setBenefitsInput(value);
    const benefitsArray = value.split(',')
      .map(benefit => benefit.trim())
      .filter(benefit => benefit);
    
    setFormData(prev => ({
      ...prev,
      compensation: {
        ...prev.compensation,
        benefits: benefitsArray
      }
    }));
  };

  // Handle tags input - convert to array
  const handleTagsInput = (value) => {
    setTagsInput(value);
    const tagsArray = value.split(',')
      .map(tag => tag.trim())
      .filter(tag => tag);
    
    setFormData(prev => ({
      ...prev,
      tags: tagsArray
    }));
  };

  // Handle other requirements input - convert to array
  const handleOtherRequirementsInput = (value) => {
    setOtherRequirementsInput(value);
    const otherArray = value.split('\n')
      .map(req => req.trim())
      .filter(req => req);
    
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
    
    // Required fields validation
    if (!formData.title.trim()) errors.push("Title is required");
    if (!formData.description.trim()) errors.push("Description is required");
    if (!formData.applicationProcess.deadline) errors.push("Application deadline is required");
    if (formData.duration.months < 1 || formData.duration.months > 12) {
      errors.push("Duration must be between 1 and 12 months");
    }
    
    // Date validations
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

    // GPA validation
    if (formData.requirements.education.minimumGPA < 0 || formData.requirements.education.minimumGPA > 4) {
      errors.push("Minimum GPA must be between 0 and 4.0");
    }

    // Experience validation
    if (formData.requirements.experience.minimumYears < 0) {
      errors.push("Minimum years of experience cannot be negative");
    }

    // Compensation validation
    if (formData.compensation.type !== 'Unpaid' && formData.compensation.amount < 0) {
      errors.push("Compensation amount cannot be negative");
    }
    
    return errors;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const errors = validateForm();
    if (errors.length > 0) {
      // Show validation errors with detailed popup messages
      toast.error('Please fix the following errors:', {
        position: "top-right",
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
      });
      
      errors.forEach((error, index) => {
        setTimeout(() => {
          toast.error(`❌ ${error}`, {
            position: "top-right",
            autoClose: 4000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
          });
        }, index * 500); // Stagger error messages
      });
      return;
    }
    
    setLoading(true);
    
    // Show loading popup
    const loadingToast = toast.loading('🚀 Creating your internship posting...', {
      position: "top-center",
      autoClose: false,
      hideProgressBar: false,
      closeOnClick: false,
      pauseOnHover: false,
      draggable: false,
    });
    
    try {
      // Prepare submission data with proper data transformation
      const submissionData = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        requirements: {
          education: {
            level: formData.requirements.education.level,
            // Ensure fieldOfStudy is always an array
            fieldOfStudy: Array.isArray(formData.requirements.education.fieldOfStudy) 
              ? formData.requirements.education.fieldOfStudy 
              : (typeof formData.requirements.education.fieldOfStudy === 'string' && formData.requirements.education.fieldOfStudy.trim())
                ? formData.requirements.education.fieldOfStudy.split(',').map(s => s.trim()).filter(s => s)
                : [],
            minimumGPA: formData.requirements.education.minimumGPA
          },
          skills: formData.requirements.skills,
          languages: formData.requirements.languages,
          experience: {
            required: formData.requirements.experience.required,
            minimumYears: formData.requirements.experience.minimumYears
          },
          other: formData.requirements.other
        },
        location: {
          type: formData.location.type,
          province: formData.location.province,
          district: formData.location.district,
          specificLocation: formData.location.specificLocation,
          remotePolicy: formData.location.remotePolicy
        },
        duration: {
          months: formData.duration.months,
          startDate: formData.duration.startDate ? 
            new Date(formData.duration.startDate) : 
            new Date(),
          endDate: formData.duration.endDate ? 
            new Date(formData.duration.endDate) : 
            new Date(Date.now() + (formData.duration.months * 30 * 24 * 60 * 60 * 1000)),
          flexible: formData.duration.flexible
        },
        compensation: {
          type: formData.compensation.type,
          amount: formData.compensation.amount,
          currency: formData.compensation.currency,
          frequency: formData.compensation.frequency,
          benefits: formData.compensation.benefits
        },
        applicationProcess: {
          deadline: new Date(formData.applicationProcess.deadline),
          instructions: formData.applicationProcess.instructions,
          // Ensure requiredDocuments is always an array
          requiredDocuments: Array.isArray(formData.applicationProcess.requiredDocuments) 
            ? formData.applicationProcess.requiredDocuments 
            : (typeof formData.applicationProcess.requiredDocuments === 'string' && formData.applicationProcess.requiredDocuments.trim())
              ? formData.applicationProcess.requiredDocuments.split(',').map(s => s.trim()).filter(s => s)
              : [],
          questions: formData.applicationProcess.questions
        },
        status: "Pending Approval", // Always set to pending approval for new internships
        visibility: formData.visibility,
        featured: formData.featured,
        tags: formData.tags,
        targetSchools: formData.targetSchools
      };
      
      console.log('Submitting internship data:', JSON.stringify(submissionData, null, 2));
      
      const response = await api.post('/internships', submissionData);
      
      // Dismiss loading toast
      toast.dismiss(loadingToast);
      
      // Show success popup with detailed information
      toast.success(
        `🎉 Internship "${formData.title}" has been successfully created! 
        📋 Status: Pending Admin Approval
        📧 You will be notified once it's approved and published.`, 
        {
          position: "top-center",
          autoClose: 6000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          style: {
            background: '#10B981',
            color: 'white',
            fontSize: '16px',
            borderRadius: '8px',
            padding: '16px',
            maxWidth: '500px'
          }
        }
      );
      
      // Additional success notification
      setTimeout(() => {
        toast.info('💡 Tip: You can manage your internships from the "Manage Internships" page.', {
          position: "bottom-right",
          autoClose: 4000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
        });
      }, 1000);
      
      // Navigate after a short delay to allow user to see the success message
      setTimeout(() => {
        navigate('/company/manage-internships');
      }, 2000);
      
    } catch (error) {
      console.error('Error posting internship:', error);
      // Our api client wraps errors as Error with status and responseData
      const responseData = error.response?.data || error.responseData;
      console.error('Error response:', responseData);
      
      // Dismiss loading toast
      toast.dismiss(loadingToast);
      
      // Show detailed error popup based on error type
      if (error.response?.status === 500) {
        toast.error(
          `🚨 Server Error: Failed to create internship
          💡 This might be a temporary issue. Please try again in a few moments.
          📞 If the problem persists, contact support.`, 
          {
            position: "top-center",
            autoClose: 8000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            style: {
              background: '#EF4444',
              color: 'white',
              fontSize: '16px',
              borderRadius: '8px',
              padding: '16px',
              maxWidth: '500px'
            }
          }
        );
      } else if (error.status === 403 || error.response?.status === 403) {
        toast.error(
          `🔒 Access Denied: Your company account needs approval
          📋 Please ensure your company profile is complete and approved.
          📞 Contact admin if you believe this is an error.`, 
          {
            position: "top-center",
            autoClose: 8000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            style: {
              background: '#F59E0B',
              color: 'white',
              fontSize: '16px',
              borderRadius: '8px',
              padding: '16px',
              maxWidth: '500px'
            }
          }
        );
      } else if (responseData?.details) {
        // Handle validation errors from backend
        toast.error('❌ Validation Errors Found:', {
          position: "top-right",
          autoClose: 5000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
        });
        
        responseData.details.forEach((detail, index) => {
          setTimeout(() => {
            toast.error(`🔍 ${detail.field}: ${detail.message}`, {
              position: "top-right",
              autoClose: 6000,
              hideProgressBar: false,
              closeOnClick: true,
              pauseOnHover: true,
              draggable: true,
            });
          }, index * 500);
        });
      } else if (responseData?.message) {
        toast.error(
          `❌ Error: ${responseData.message}
          💡 Please check your input and try again.`, 
          {
            position: "top-center",
            autoClose: 6000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            style: {
              background: '#EF4444',
              color: 'white',
              fontSize: '16px',
              borderRadius: '8px',
              padding: '16px',
              maxWidth: '500px'
            }
          }
        );
      } else if (error.code === 'NETWORK_ERROR' || !error.response) {
        toast.error(
          `🌐 Network Error: Unable to connect to server
          📡 Please check your internet connection and try again.
          🔄 If the problem persists, the server might be temporarily unavailable.`, 
          {
            position: "top-center",
            autoClose: 8000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            style: {
              background: '#6B7280',
              color: 'white',
              fontSize: '16px',
              borderRadius: '8px',
              padding: '16px',
              maxWidth: '500px'
            }
          }
        );
      } else {
        toast.error(
          `❌ Unexpected Error: Failed to create internship
          💡 Please check all fields and try again.
          📞 Contact support if the issue continues.`, 
          {
            position: "top-center",
            autoClose: 6000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            style: {
              background: '#EF4444',
              color: 'white',
              fontSize: '16px',
              borderRadius: '8px',
              padding: '16px',
              maxWidth: '500px'
            }
          }
        );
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
            <div className="bg-gray-50 rounded-lg p-6">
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
                    maxLength={100}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., Software Development Intern"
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
                    rows={6}
                    required
                    maxLength={5000}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Describe the internship opportunity, what the intern will learn, responsibilities, and company culture..."
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    {formData.description.length}/5000 characters
                  </p>
                </div>
              </div>
            </div>

            {/* Requirements */}
            <div className="bg-gray-50 rounded-lg p-6">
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
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
                    value={fieldOfStudyInput}
                    onChange={(e) => handleFieldOfStudyInput(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., Computer Science, Business Administration"
                  />
                </div>

                <div>
                  <label htmlFor="requirements.education.minimumGPA" className="block text-sm font-medium text-gray-700 mb-2">
                    Minimum GPA (0-4.0)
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
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div className="md:col-span-2">
                  <label htmlFor="skills" className="block text-sm font-medium text-gray-700 mb-2">
                    Required Skills (comma-separated)
                  </label>
                  <input
                    type="text"
                    id="skills"
                    value={skillsInput}
                    onChange={(e) => handleSkillsInput(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., JavaScript, React, Communication, Problem Solving"
                  />
                </div>

                <div className="md:col-span-2">
                  <label htmlFor="languages" className="block text-sm font-medium text-gray-700 mb-2">
                    Languages (comma-separated)
                  </label>
                  <input
                    type="text"
                    id="languages"
                    value={languagesInput}
                    onChange={(e) => handleLanguagesInput(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., English, French, Kinyarwanda"
                  />
                </div>

                <div className="md:col-span-2">
                  <label htmlFor="otherRequirements" className="block text-sm font-medium text-gray-700 mb-2">
                    Additional Requirements (one per line)
                  </label>
                  <textarea
                    id="otherRequirements"
                    value={otherRequirementsInput}
                    onChange={(e) => handleOtherRequirementsInput(e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <label htmlFor="requirements.experience.required" className="ml-2 block text-sm text-gray-900">
                      Previous experience required
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* Location */}
            <div className="bg-gray-50 rounded-lg p-6">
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
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Describe your remote work policy..."
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Duration */}
            <div className="bg-gray-50 rounded-lg p-6">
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
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="duration.flexible"
                    name="duration.flexible"
                    checked={formData.duration.flexible}
                    onChange={handleInputChange}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label htmlFor="duration.flexible" className="ml-2 block text-sm text-gray-900">
                    Flexible duration
                  </label>
                </div>
              </div>
            </div>

            {/* Compensation */}
            <div className="bg-gray-50 rounded-lg p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Compensation</h2>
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
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
                    value={benefitsInput}
                    onChange={(e) => handleBenefitsInput(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., Health insurance, Transport allowance, Lunch"
                  />
                </div>
              </div>
            </div>

            {/* Application Process */}
            <div className="bg-gray-50 rounded-lg p-6">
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
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
                          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                        />
                        <label htmlFor={`doc-${doc}`} className="ml-2 block text-sm text-gray-900">
                          {doc}
                        </label>
                      </div>
                    ))}
                  </div>
                  {formData.applicationProcess.requiredDocuments.includes('Recommendation Letter') && (
                    <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-md">
                      <div className="flex">
                        <div className="flex-shrink-0">
                          <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                          </svg>
                        </div>
                        <div className="ml-3">
                          <h3 className="text-sm font-medium text-blue-800">
                            Recommendation Letter Information
                          </h3>
                          <div className="mt-2 text-sm text-blue-700">
                            <p>
                              If students have uploaded a recommendation letter to their profile, it will be automatically attached to their application. 
                              Students can upload recommendation letters in their profile settings.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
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
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Provide specific instructions for applicants..."
                  />
                </div>
              </div>
            </div>

            {/* Additional Settings */}
            <div className="bg-gray-50 rounded-lg p-6">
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
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    {visibilityOptions.map(option => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="tags" className="block text-sm font-medium text-gray-700 mb-2">
                    Tags (comma-separated)
                  </label>
                  <input
                    type="text"
                    id="tags"
                    value={tagsInput}
                    onChange={(e) => handleTagsInput(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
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
                className="px-6 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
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

