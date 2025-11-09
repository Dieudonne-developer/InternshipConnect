import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useLocation, Link } from 'react-router-dom';
import { 
  HomeIcon, 
  UserIcon, 
  BriefcaseIcon, 
  DocumentTextIcon, 
  ChatBubbleLeftIcon,
  BuildingOfficeIcon,
  AcademicCapIcon,
  Cog6ToothIcon,
  ArrowRightOnRectangleIcon,
  ChartBarIcon,
  UserGroupIcon,
  ClipboardDocumentListIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';

const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setIsLoggingOut(false);
    }
  };

  const getMenuItems = () => {
    const baseItems = [
      { name: 'Dashboard', href: '/dashboard', icon: HomeIcon },
      { name: 'Profile', href: '/dashboard/profile', icon: UserIcon },
      { name: 'Messages', href: '/dashboard/messages', icon: ChatBubbleLeftIcon },
    ];

    switch (user?.role) {
      case 'Student':
          return [
            ...baseItems,
            { name: 'Find Internships', href: '/dashboard/find-internships', icon: BriefcaseIcon },
            { name: 'My Applications', href: '/dashboard/my-applications', icon: ClipboardDocumentListIcon },
          ];
      case 'Company':
        return [
          ...baseItems,
          { name: 'Post Internships', href: '/dashboard/post-internship', icon: BriefcaseIcon },
          { name: 'Manage Internships', href: '/dashboard/manage-internships', icon: ClipboardDocumentListIcon },
          { name: 'Applications', href: '/dashboard/applications', icon: ClipboardDocumentListIcon },
          { name: 'Team Members', href: '/dashboard/team', icon: UserGroupIcon },
          { name: 'Analytics', href: '/dashboard/analytics', icon: ChartBarIcon },
        ];
      case 'School':
        return [
          ...baseItems,
          { name: 'Students', href: '/school/students', icon: AcademicCapIcon },
          { name: 'Internships', href: '/school/internships', icon: BriefcaseIcon },
          { name: 'Applications', href: '/school/applications', icon: ClipboardDocumentListIcon },
          { name: 'Reports', href: '/school/reports', icon: DocumentTextIcon },
          { name: 'Analytics', href: '/school/analytics', icon: ChartBarIcon },
        ];
      case 'Admin':
        return [
          ...baseItems,
          { name: 'User Management', href: '/dashboard/users', icon: UserGroupIcon },
          { name: 'Invite Company/School', href: '/admin/register-invite', icon: BuildingOfficeIcon },
          { name: 'All Internships', href: '/dashboard/internships', icon: BriefcaseIcon },
          { name: 'System Reports', href: '/dashboard/reports', icon: DocumentTextIcon },
          { name: 'Support Center', href: '/dashboard/support', icon: ChatBubbleLeftIcon },
          { name: 'Analytics', href: '/dashboard/analytics', icon: ChartBarIcon },
        ];
      default:
        return baseItems;
    }
  };

  const menuItems = getMenuItems();

  const isActiveRoute = (href) => {
    return location.pathname === href || location.pathname.startsWith(href + '/');
  };

  return (
    <>
      {/* Mobile sidebar overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-gray-900 bg-opacity-50 backdrop-blur-sm lg:hidden transition-opacity duration-300"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed inset-y-0 left-0 z-50 w-72 bg-white shadow-strong transform transition-transform duration-300 ease-in-out
        lg:static lg:translate-x-0 lg:shadow-soft lg:border-r lg:border-gray-200
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between h-16 px-6 gradient-primary">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">IC</span>
              </div>
              <div>
                <h1 className="text-lg font-bold text-white">Internship Connect</h1>
                <p className="text-xs text-primary-100">Rwanda</p>
              </div>
            </div>
            
            {/* Close button for mobile */}
            <button
              onClick={onClose}
              className="lg:hidden p-1.5 rounded-lg text-white hover:bg-white hover:bg-opacity-20 transition-colors focus:outline-none focus:ring-2 focus:ring-white focus:ring-opacity-50"
              aria-label="Close sidebar"
            >
              <XMarkIcon className="w-5 h-5" />
            </button>
          </div>

          {/* User info */}
          {user && (
            <div className="p-6 border-b border-gray-100 bg-gray-50">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center ring-2 ring-white shadow-sm overflow-hidden">
                  {user.profilePicture ? (
                    <img
                      src={user.profilePicture}
                      alt={`${user.firstName} ${user.lastName}`}
                      className="w-12 h-12 rounded-xl object-cover"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center">
                      <span className="text-white font-semibold text-lg">
                        {user.firstName?.charAt(0)?.toUpperCase() || user.name?.charAt(0)?.toUpperCase() || 'U'}
                      </span>
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 truncate">
                    {user.firstName && user.lastName ? `${user.firstName} ${user.lastName}` : user.name}
                  </p>
                  <p className="text-xs text-gray-500 capitalize">{user.role}</p>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-success-100 text-success-800 mt-1">
                    Active
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
            <div className="space-y-1">
              {menuItems.map((item) => {
                const isActive = isActiveRoute(item.href);
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    onClick={onClose}
                    className={`
                      flex items-center px-3 py-2.5 text-sm font-medium rounded-xl transition-all duration-200
                      ${isActive 
                        ? 'bg-primary-50 text-primary-700 border-r-2 border-primary-600 shadow-sm' 
                        : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }
                      focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2
                    `}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <item.icon className={`w-5 h-5 mr-3 transition-colors ${
                      isActive ? 'text-primary-600' : 'text-gray-400'
                    }`} />
                    <span className="truncate">{item.name}</span>
                  </Link>
                );
              })}
            </div>
          </nav>

          {/* Settings and Logout */}
          <div className="p-4 border-t border-gray-100 bg-gray-50 space-y-1">
            <Link
              to={user?.role === 'School' ? '/school/settings' : '/dashboard/settings'}
              onClick={onClose}
              className={`
                flex items-center px-3 py-2.5 text-sm font-medium rounded-xl transition-all duration-200
                ${isActiveRoute(user?.role === 'School' ? '/school/settings' : '/dashboard/settings')
                  ? 'bg-primary-50 text-primary-700 shadow-sm'
                  : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                }
                focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2
              `}
            >
              <Cog6ToothIcon className={`w-5 h-5 mr-3 transition-colors ${
                isActiveRoute(user?.role === 'School' ? '/school/settings' : '/dashboard/settings') ? 'text-primary-600' : 'text-gray-400'
              }`} />
              Settings
            </Link>
            
            <button
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="flex items-center w-full px-3 py-2.5 text-sm font-medium text-gray-700 rounded-xl hover:bg-error-50 hover:text-error-700 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-error-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ArrowRightOnRectangleIcon className="w-5 h-5 mr-3 text-gray-400" />
              {isLoggingOut ? 'Signing Out...' : 'Sign Out'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;

