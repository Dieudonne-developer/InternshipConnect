import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import LoadingSpinner from './components/common/LoadingSpinner';

// Import our new pages
import Home from './pages/public/Home';
import HowItWorks from './pages/public/HowItWorks';
import Contact from './pages/public/Contact';
import Features from './pages/public/Features';
import About from './pages/public/About';
import Privacy from './pages/public/Privacy';
import Terms from './pages/public/Terms';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import SetPassword from './pages/auth/SetPassword';
import StudentDashboard from './pages/student/Dashboard';
import StudentProfile from './pages/student/Profile';
import CompanyDashboard from './pages/company/Dashboard';
import CompanyProfile from './pages/company/Profile';
import CompanyMessages from './pages/company/Messages';
import StudentMessages from './pages/student/Messages';
import SchoolMessages from './pages/school/Messages';
import CompanyTeamMembers from './pages/company/TeamMembers';
import CompanyAnalytics from './pages/company/Analytics';
import CompanySettings from './pages/company/Settings';
import PostInternship from './pages/company/PostInternship';
import ManageInternships from './pages/company/ManageInternships';
import Applications from './pages/company/Applications';
import ApplicationDetail from './pages/company/ApplicationDetail';
import SchoolDashboard from './pages/school/Dashboard';
import SchoolProfile from './pages/school/Profile';
import SchoolStudents from './pages/school/Students';
import SchoolStudentDetail from './pages/school/StudentDetail';
import RegisterStudent from './pages/school/RegisterStudent';
import SchoolInternships from './pages/school/Internships';
import SchoolInternshipDetail from './pages/school/InternshipDetail';
import SchoolApplyInternship from './pages/school/ApplyInternship';
import SchoolApplications from './pages/school/Applications';
import SchoolApplicationDetail from './pages/school/ApplicationDetail';
import SchoolReports from './pages/school/Reports';
import SchoolAnalytics from './pages/school/Analytics';
import SchoolSettings from './pages/school/Settings';
import AdminDashboard from './pages/admin/Dashboard';
import AdminUserManagement from './pages/admin/UserManagement';
import AdminUserRegistrations from './pages/admin/UserRegistrations';
import AdminProfile from './pages/admin/Profile';
import AdminMessages from './pages/admin/Messages';
import AdminAllInternships from './pages/admin/AllInternships';
import AdminSystemReports from './pages/admin/SystemReports';
import AdminSettings from './pages/admin/Settings';
import AdminAnalytics from './pages/admin/Analytics';
import AdminSupport from './pages/admin/Support'; // Import the new Support page
import AdminRegisterInvite from './pages/admin/RegisterInvite';
import NotFound from './pages/error/NotFound';
import FindInternships from './pages/student/FindInternships'; // Import the new page
import MyApplications from './pages/student/MyApplications'; // Import the student applications page
import InternshipDetail from './pages/student/InternshipDetail';
import StudentApplicationDetail from './pages/student/ApplicationDetail';
import Recommendations from './pages/student/Recommendations';

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Home />} />
        <Route path="/public/how-it-works" element={<HowItWorks />} />
        <Route path="/public/contact" element={<Contact />} />
        <Route path="/public/features" element={<Features />} />
        <Route path="/public/about" element={<About />} />
        <Route path="/public/privacy" element={<Privacy />} />
        <Route path="/public/terms" element={<Terms />} />
        <Route path="/public/contact" element={<Contact />} />
        <Route path="/auth/login" element={<Login />} />
        <Route path="/auth/register" element={<Register />} />
        <Route path="/auth/forgot-password" element={<ForgotPassword />} />
        <Route path="/auth/set-password" element={<SetPassword />} />

        {/* Student routes */}
        <Route path="/student/dashboard" element={
          <ProtectedRoute allowedRoles={['Student']}>
            <StudentDashboard />
          </ProtectedRoute>
        } />
        <Route path="/student/profile" element={
          <ProtectedRoute allowedRoles={['Student']}>
            <StudentProfile />
          </ProtectedRoute>
        } />

        {/* Company routes */}
        <Route path="/company/dashboard" element={
          <ProtectedRoute allowedRoles={['Company']}>
            <CompanyDashboard />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/profile" element={
          <ProtectedRoute allowedRoles={['Company', 'Student', 'School', 'Admin']}>
            {user?.role === 'Company' && <CompanyProfile />}
            {user?.role === 'Student' && <StudentProfile />}
            {user?.role === 'School' && <SchoolProfile />}
            {user?.role === 'Admin' && <AdminProfile />}
          </ProtectedRoute>
        } />
        <Route path="/dashboard/messages" element={
          <ProtectedRoute allowedRoles={['Company', 'Student', 'School', 'Admin']}>
            {user?.role === 'Company' && <CompanyMessages />}
            {user?.role === 'Student' && <StudentMessages />}
            {user?.role === "School" && <SchoolMessages />}
            {user?.role === "Admin" && <AdminMessages />}
          </ProtectedRoute>
        } />
        <Route path="/dashboard/post-internship" element={
          <ProtectedRoute allowedRoles={['Company']}>
            <PostInternship />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/manage-internships" element={
          <ProtectedRoute allowedRoles={['Company']}>
            <ManageInternships />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/find-internships" element={
          <ProtectedRoute allowedRoles={["Student"]}>
            <FindInternships />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/recommendations" element={
          <ProtectedRoute allowedRoles={["Student"]}>
            <Recommendations />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/internships/:internshipId" element={
          <ProtectedRoute allowedRoles={["Student"]}>
            <InternshipDetail />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/my-applications" element={
          <ProtectedRoute allowedRoles={["Student"]}>
            <MyApplications />
          </ProtectedRoute>
        } />
        <Route path="/student/applications/:id" element={
          <ProtectedRoute allowedRoles={["Student"]}>
            <StudentApplicationDetail />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/team" element={
          <ProtectedRoute allowedRoles={['Company']}>
            <CompanyTeamMembers />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/analytics" element={
          <ProtectedRoute allowedRoles={['Company', 'Admin']}>
            {user?.role === 'Company' && <CompanyAnalytics />}
            {user?.role === 'Admin' && <AdminAnalytics />}
          </ProtectedRoute>
        } />
        <Route path="/dashboard/settings" element={
          <ProtectedRoute allowedRoles={['Company', 'Admin']}>
            {user?.role === 'Company' && <CompanySettings />}
            {user?.role === 'Admin' && <AdminSettings />}
          </ProtectedRoute>
        } />
        <Route path="/company/post-internship" element={
          <ProtectedRoute allowedRoles={['Company']}>
            <PostInternship />
          </ProtectedRoute>
        } />
        <Route path="/company/manage-internships" element={
          <ProtectedRoute allowedRoles={['Company']}>
            <ManageInternships />
          </ProtectedRoute>
        } />
        <Route path="/company/applications" element={
          <ProtectedRoute allowedRoles={['Company']}>
            <Applications />
          </ProtectedRoute>
        } />
        <Route path="/company/applications/:id" element={
          <ProtectedRoute allowedRoles={['Company']}>
            <ApplicationDetail />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/applications" element={
          <ProtectedRoute allowedRoles={['Company']}>
            <Applications />
          </ProtectedRoute>
        } />
        <Route path="/company/internships/:internshipId/applications" element={
          <ProtectedRoute allowedRoles={['Company']}>
            <Applications />
          </ProtectedRoute>
        } />

        {/* School routes */}
        <Route path="/school/dashboard" element={
          <ProtectedRoute allowedRoles={['School']}>
            <SchoolDashboard />
          </ProtectedRoute>
        } />
        <Route path="/school/profile" element={
          <ProtectedRoute allowedRoles={['School']}>
            <SchoolProfile />
          </ProtectedRoute>
        } />
        <Route path="/school/students" element={
          <ProtectedRoute allowedRoles={['School']}>
            <SchoolStudents />
          </ProtectedRoute>
        } />
        <Route path="/school/students/:id" element={
          <ProtectedRoute allowedRoles={['School']}>
            <SchoolStudentDetail />
          </ProtectedRoute>
        } />
        <Route path="/school/internships" element={
          <ProtectedRoute allowedRoles={['Student', 'School']}>
            <SchoolInternships />
          </ProtectedRoute>
        } />
        <Route path="/school/internships/:id" element={
          <ProtectedRoute allowedRoles={['Student', 'School']}>
            <SchoolInternshipDetail />
          </ProtectedRoute>
        } />
        <Route path="/school/internships/:id/apply" element={
          <ProtectedRoute allowedRoles={['School']}>
            <SchoolApplyInternship />
          </ProtectedRoute>
        } />
        <Route path="/school/applications" element={
          <ProtectedRoute allowedRoles={['School']}>
            <SchoolApplications />
          </ProtectedRoute>
        } />
        <Route path="/school/applications/:id" element={
          <ProtectedRoute allowedRoles={['School']}>
            <SchoolApplicationDetail />
          </ProtectedRoute>
        } />
        <Route path="/school/register-student" element={
          <ProtectedRoute allowedRoles={['School']}>
            <RegisterStudent />
          </ProtectedRoute>
        } />
        <Route path="/school/reports" element={
          <ProtectedRoute allowedRoles={['School']}>
            <SchoolReports />
          </ProtectedRoute>
        } />
        <Route path="/school/analytics" element={
          <ProtectedRoute allowedRoles={['School']}>
            <SchoolAnalytics />
          </ProtectedRoute>
        } />
        <Route path="/school/settings" element={
          <ProtectedRoute allowedRoles={['School']}>
            <SchoolSettings />
          </ProtectedRoute>
        } />

        {/* Admin routes */}
        <Route path="/admin/dashboard" element={
          <ProtectedRoute allowedRoles={['Admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/users" element={
          <ProtectedRoute allowedRoles={['Admin']}>
            <AdminUserManagement />
          </ProtectedRoute>
        } />
        <Route path="/admin/register-invite" element={
          <ProtectedRoute allowedRoles={['Admin']}>
            <AdminRegisterInvite />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/register-invite" element={
          <ProtectedRoute allowedRoles={['Admin']}>
            <AdminRegisterInvite />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/user-registrations" element={
          <ProtectedRoute allowedRoles={['Admin']}>
            <AdminUserRegistrations />
          </ProtectedRoute>
        } />
        <Route path="/admin/user-registrations" element={
          <ProtectedRoute allowedRoles={['Admin']}>
            <AdminUserRegistrations />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/internships" element={
          <ProtectedRoute allowedRoles={['Admin']}>
            <AdminAllInternships />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/reports" element={
          <ProtectedRoute allowedRoles={['Admin']}>
            <AdminSystemReports />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/settings" element={
          <ProtectedRoute allowedRoles={['Admin']}>
            <AdminSettings />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/analytics" element={(
          <ProtectedRoute allowedRoles={['Admin']}>
            <AdminAnalytics />
          </ProtectedRoute>
        )} />
        <Route path="/dashboard/support" element={(
          <ProtectedRoute allowedRoles={['Admin']}>
            <AdminSupport />
          </ProtectedRoute>
        )} />

        {/* Legacy redirect */}
        <Route path="/dashboard" element={
          <Navigate to={
            user?.role === 'Student' ? '/student/dashboard' :
            user?.role === 'Company' ? '/company/dashboard' :
            user?.role === 'School' ? '/school/dashboard' :
            user?.role === 'Admin' ? '/admin/dashboard' :
            '/auth/login'
          } replace />
        } />

        {/* Legacy redirects */}
        <Route path="/login" element={<Navigate to="/auth/login" replace />} />
        <Route path="/register" element={<Navigate to="/auth/register" replace />} />

        {/* 404 page */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  );
}

export default App;


