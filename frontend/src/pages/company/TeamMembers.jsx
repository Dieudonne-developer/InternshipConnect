import React, { useState, useEffect } from 'react';
import Layout from '../../components/layout/Layout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import { toast } from 'react-toastify';
import {
  UserGroupIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  EllipsisVerticalIcon,
  PencilIcon,
  TrashIcon,
  EnvelopeIcon,
  PhoneIcon,
  UserCircleIcon,
  XMarkIcon,
  CheckIcon
} from '@heroicons/react/24/outline';

const TeamMembers = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [teamMembers, setTeamMembers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [newMember, setNewMember] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    position: '',
    department: '',
    role: 'Member',
    permissions: []
  });

  const roles = [
    { value: 'Admin', label: 'Admin', description: 'Full access to all company features' },
    { value: 'Manager', label: 'Manager', description: 'Can manage internships and applications' },
    { value: 'HR', label: 'HR', description: 'Can manage applications and team members' },
    { value: 'Member', label: 'Member', description: 'Basic access to view internships' }
  ];

  const departments = [
    'Human Resources',
    'Engineering',
    'Marketing',
    'Sales',
    'Finance',
    'Operations',
    'Product',
    'Design',
    'Customer Support',
    'Legal',
    'Other'
  ];

  const permissions = [
    { id: 'manage_internships', label: 'Manage Internships', description: 'Create, edit, and delete internship postings' },
    { id: 'view_applications', label: 'View Applications', description: 'View and review internship applications' },
    { id: 'manage_applications', label: 'Manage Applications', description: 'Accept, reject, and shortlist applications' },
    { id: 'manage_team', label: 'Manage Team', description: 'Add, edit, and remove team members' },
    { id: 'view_analytics', label: 'View Analytics', description: 'Access company analytics and reports' },
    { id: 'manage_settings', label: 'Manage Settings', description: 'Modify company settings and profile' }
  ];

  useEffect(() => {
    fetchTeamMembers();
  }, []);

  const fetchTeamMembers = async () => {
    try {
      setLoading(true);
      const response = await api.get('/companies/team-members');
      
      if (response && Array.isArray(response.teamMembers)) {
        setTeamMembers(response.teamMembers);
      } else {
        // Mock data for demonstration
        const mockTeamMembers = [
          {
            id: 1,
            firstName: 'John',
            lastName: 'Doe',
            email: 'john.doe@company.com',
            phone: '+250788123456',
            position: 'HR Manager',
            department: 'Human Resources',
            role: 'Manager',
            permissions: ['view_applications', 'manage_applications', 'manage_team'],
            avatar: null,
            status: 'Active',
            joinedDate: new Date('2023-01-15'),
            lastActive: new Date(Date.now() - 1000 * 60 * 30)
          },
          {
            id: 2,
            firstName: 'Jane',
            lastName: 'Smith',
            email: 'jane.smith@company.com',
            phone: '+250788654321',
            position: 'Software Engineer',
            department: 'Engineering',
            role: 'Member',
            permissions: ['manage_internships', 'view_applications'],
            avatar: null,
            status: 'Active',
            joinedDate: new Date('2023-03-20'),
            lastActive: new Date(Date.now() - 1000 * 60 * 60 * 2)
          },
          {
            id: 3,
            firstName: 'Mike',
            lastName: 'Johnson',
            email: 'mike.johnson@company.com',
            phone: '+250788987654',
            position: 'Marketing Coordinator',
            department: 'Marketing',
            role: 'Member',
            permissions: ['view_applications'],
            avatar: null,
            status: 'Inactive',
            joinedDate: new Date('2023-02-10'),
            lastActive: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7)
          }
        ];
        
        setTeamMembers(mockTeamMembers);
      }
    } catch (error) {
      console.error('Error fetching team members:', error);
      toast.error('Failed to load team members');
    } finally {
      setLoading(false);
    }
  };

  const handleAddMember = async () => {
    try {
      const response = await api.post('/companies/team-members', newMember);
      
      if (response && response.teamMember) {
        setTeamMembers(prev => [...prev, response.teamMember]);
        setShowAddModal(false);
        setNewMember({
          firstName: '',
          lastName: '',
          email: '',
          phone: '',
          position: '',
          department: '',
          role: 'Member',
          permissions: []
        });
        toast.success('Team member added successfully');
      }
    } catch (error) {
      console.error('Error adding team member:', error);
      toast.error(error.response?.data?.message || 'Failed to add team member');
    }
  };

  const handleEditMember = async (memberId, updatedData) => {
    try {
      const response = await api.put(`/companies/team-members/${memberId}`, updatedData);
      
      if (response && response.teamMember) {
        setTeamMembers(prev => prev.map(member => 
          member.id === memberId ? response.teamMember : member
        ));
        setEditingMember(null);
        toast.success('Team member updated successfully');
      }
    } catch (error) {
      console.error('Error updating team member:', error);
      toast.error(error.response?.data?.message || 'Failed to update team member');
    }
  };

  const handleDeleteMember = async (memberId) => {
    if (!window.confirm('Are you sure you want to remove this team member?')) {
      return;
    }

    try {
      await api.delete(`/companies/team-members/${memberId}`);
      setTeamMembers(prev => prev.filter(member => member.id !== memberId));
      toast.success('Team member removed successfully');
    } catch (error) {
      console.error('Error deleting team member:', error);
      toast.error(error.response?.data?.message || 'Failed to remove team member');
    }
  };

  const handlePermissionChange = (permissionId, checked) => {
    if (editingMember) {
      setEditingMember(prev => ({
        ...prev,
        permissions: checked 
          ? [...prev.permissions, permissionId]
          : prev.permissions.filter(p => p !== permissionId)
      }));
    } else {
      setNewMember(prev => ({
        ...prev,
        permissions: checked 
          ? [...prev.permissions, permissionId]
          : prev.permissions.filter(p => p !== permissionId)
      }));
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'Admin':
        return 'bg-red-100 text-red-800';
      case 'Manager':
        return 'bg-blue-100 text-blue-800';
      case 'HR':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status) => {
    return status === 'Active' 
      ? 'bg-green-100 text-green-800' 
      : 'bg-gray-100 text-gray-800';
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString();
  };

  const formatLastActive = (date) => {
    const now = new Date();
    const diffInMinutes = (now - new Date(date)) / (1000 * 60);
    
    if (diffInMinutes < 60) {
      return `${Math.floor(diffInMinutes)} minutes ago`;
    } else if (diffInMinutes < 1440) {
      return `${Math.floor(diffInMinutes / 60)} hours ago`;
    } else {
      return `${Math.floor(diffInMinutes / 1440)} days ago`;
    }
  };

  const filteredMembers = teamMembers.filter(member =>
    `${member.firstName} ${member.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    member.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    member.position.toLowerCase().includes(searchTerm.toLowerCase()) ||
    member.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <Layout>
        <LoadingSpinner />
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 flex items-center">
                <UserGroupIcon className="w-8 h-8 mr-3" />
                Team Members
              </h1>
              <p className="text-gray-600 mt-1">Manage your company team and their permissions</p>
            </div>
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <PlusIcon className="w-5 h-5 mr-2" />
              Add Member
            </button>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-lg shadow-sm border mb-6 p-4">
          <div className="flex items-center space-x-4">
            <div className="flex-1 relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search team members..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Team Members Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMembers.map((member) => (
            <div key={member.id} className="bg-white rounded-lg shadow-sm border p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  {member.avatar ? (
                    <img
                      src={member.avatar}
                      alt={`${member.firstName} ${member.lastName}`}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                  ) : (
                    <UserCircleIcon className="w-12 h-12 text-gray-400" />
                  )}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {member.firstName} {member.lastName}
                    </h3>
                    <p className="text-sm text-gray-600">{member.position}</p>
                  </div>
                </div>
                
                <div className="relative">
                  <button className="p-1 text-gray-400 hover:text-gray-600 rounded">
                    <EllipsisVerticalIcon className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <EnvelopeIcon className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-600">{member.email}</span>
                </div>
                
                {member.phone && (
                  <div className="flex items-center space-x-2">
                    <PhoneIcon className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-600">{member.phone}</span>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">Department:</span>
                  <span className="text-sm font-medium text-gray-900">{member.department}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">Role:</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRoleColor(member.role)}`}>
                    {member.role}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">Status:</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(member.status)}`}>
                    {member.status}
                  </span>
                </div>

                <div className="pt-3 border-t border-gray-100">
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>Joined: {formatDate(member.joinedDate)}</span>
                    <span>Active: {formatLastActive(member.lastActive)}</span>
                  </div>
                </div>

                <div className="flex space-x-2 pt-3">
                  <button
                    onClick={() => setEditingMember(member)}
                    className="flex-1 flex items-center justify-center px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <PencilIcon className="w-4 h-4 mr-1" />
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteMember(member.id)}
                    className="flex items-center justify-center px-3 py-2 text-sm text-red-600 border border-red-300 rounded-lg hover:bg-red-50 transition-colors"
                  >
                    <TrashIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredMembers.length === 0 && (
          <div className="text-center py-12">
            <UserGroupIcon className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No team members found</h3>
            <p className="text-gray-500 mb-4">Get started by adding your first team member</p>
            <button
              onClick={() => setShowAddModal(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Add Team Member
            </button>
          </div>
        )}

        {/* Add/Edit Member Modal */}
        {(showAddModal || editingMember) && (
          <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
              <div className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75" onClick={() => {
                setShowAddModal(false);
                setEditingMember(null);
              }}></div>

              <div className="inline-block w-full max-w-2xl p-6 my-8 overflow-hidden text-left align-middle transition-all transform bg-white shadow-xl rounded-lg">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {editingMember ? 'Edit Team Member' : 'Add Team Member'}
                  </h3>
                  <button
                    onClick={() => {
                      setShowAddModal(false);
                      setEditingMember(null);
                    }}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <XMarkIcon className="w-6 h-6" />
                  </button>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        First Name *
                      </label>
                      <input
                        type="text"
                        value={editingMember ? editingMember.firstName : newMember.firstName}
                        onChange={(e) => {
                          if (editingMember) {
                            setEditingMember(prev => ({ ...prev, firstName: e.target.value }));
                          } else {
                            setNewMember(prev => ({ ...prev, firstName: e.target.value }));
                          }
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Last Name *
                      </label>
                      <input
                        type="text"
                        value={editingMember ? editingMember.lastName : newMember.lastName}
                        onChange={(e) => {
                          if (editingMember) {
                            setEditingMember(prev => ({ ...prev, lastName: e.target.value }));
                          } else {
                            setNewMember(prev => ({ ...prev, lastName: e.target.value }));
                          }
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Email *
                      </label>
                      <input
                        type="email"
                        value={editingMember ? editingMember.email : newMember.email}
                        onChange={(e) => {
                          if (editingMember) {
                            setEditingMember(prev => ({ ...prev, email: e.target.value }));
                          } else {
                            setNewMember(prev => ({ ...prev, email: e.target.value }));
                          }
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Phone
                      </label>
                      <input
                        type="tel"
                        value={editingMember ? editingMember.phone : newMember.phone}
                        onChange={(e) => {
                          if (editingMember) {
                            setEditingMember(prev => ({ ...prev, phone: e.target.value }));
                          } else {
                            setNewMember(prev => ({ ...prev, phone: e.target.value }));
                          }
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Position *
                      </label>
                      <input
                        type="text"
                        value={editingMember ? editingMember.position : newMember.position}
                        onChange={(e) => {
                          if (editingMember) {
                            setEditingMember(prev => ({ ...prev, position: e.target.value }));
                          } else {
                            setNewMember(prev => ({ ...prev, position: e.target.value }));
                          }
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Department *
                      </label>
                      <select
                        value={editingMember ? editingMember.department : newMember.department}
                        onChange={(e) => {
                          if (editingMember) {
                            setEditingMember(prev => ({ ...prev, department: e.target.value }));
                          } else {
                            setNewMember(prev => ({ ...prev, department: e.target.value }));
                          }
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      >
                        <option value="">Select Department</option>
                        {departments.map(dept => (
                          <option key={dept} value={dept}>{dept}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Role *
                    </label>
                    <div className="space-y-2">
                      {roles.map(role => (
                        <label key={role.value} className="flex items-start space-x-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                          <input
                            type="radio"
                            name="role"
                            value={role.value}
                            checked={(editingMember ? editingMember.role : newMember.role) === role.value}
                            onChange={(e) => {
                              if (editingMember) {
                                setEditingMember(prev => ({ ...prev, role: e.target.value }));
                              } else {
                                setNewMember(prev => ({ ...prev, role: e.target.value }));
                              }
                            }}
                            className="mt-1"
                          />
                          <div>
                            <div className="font-medium text-gray-900">{role.label}</div>
                            <div className="text-sm text-gray-500">{role.description}</div>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Permissions
                    </label>
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {permissions.map(permission => (
                        <label key={permission.id} className="flex items-start space-x-3 p-2 hover:bg-gray-50 rounded cursor-pointer">
                          <input
                            type="checkbox"
                            checked={(editingMember ? editingMember.permissions : newMember.permissions).includes(permission.id)}
                            onChange={(e) => handlePermissionChange(permission.id, e.target.checked)}
                            className="mt-1"
                          />
                          <div>
                            <div className="font-medium text-gray-900 text-sm">{permission.label}</div>
                            <div className="text-xs text-gray-500">{permission.description}</div>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex justify-end space-x-3 mt-6 pt-6 border-t border-gray-200">
                  <button
                    onClick={() => {
                      setShowAddModal(false);
                      setEditingMember(null);
                    }}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      if (editingMember) {
                        handleEditMember(editingMember.id, editingMember);
                      } else {
                        handleAddMember();
                      }
                    }}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    {editingMember ? 'Update Member' : 'Add Member'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default TeamMembers;

