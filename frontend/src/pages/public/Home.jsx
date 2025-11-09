import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import ChatbotWidget from '../../components/common/ChatbotWidget';

const Home = () => {
  const features = [
    {
      icon: (
        <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m8 0V6a2 2 0 00-2 2H8a2 2 0 00-2-2V6m8 0h2a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V8a2 2 0 012-2h2" />
        </svg>
      ),
      title: 'Find Internships',
      description: 'Browse thousands of internship opportunities from top companies across Rwanda.'
    },
    {
      icon: (
        <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      ),
      title: 'Connect Students',
      description: 'Bridge the gap between talented students and innovative companies.'
    },
    {
      icon: (
        <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
      title: 'Track Progress',
      description: 'Monitor application status and internship progress with real-time updates.'
    },
    {
      icon: (
        <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      ),
      title: 'AI Matching',
      description: 'Smart algorithms match students with the most suitable internship opportunities.'
    }
  ];

  const testimonials = [
    {
      name: 'Sarah Uwimana',
      role: 'Computer Science Student',
      university: 'RP Huye',
      content: 'Thanks to Internship Connect Rwanda, I found an amazing internship at a tech startup. The platform made the whole process so much easier!',
      avatar: '/api/placeholder/64/64'
    },
    {
      name: 'Jean Baptiste Nzeyimana',
      role: 'HR Manager',
      company: 'TechRwanda Ltd',
      content: 'We\'ve hired several talented interns through this platform. The quality of candidates and the streamlined process is impressive.',
      avatar: '/api/placeholder/64/64'
    },
    {
      name: 'Dr. Marie Mukamana',
      role: 'Career Services Director',
      university: 'KIST',
      content: 'This platform has revolutionized how our students find internships. The success rate has increased by 300% since we started using it.',
      avatar: '/api/placeholder/64/64'
    }
  ];

  const [stats, setStats] = useState([
    { number: '—', label: 'Students Registered' },
    { number: '—', label: 'Companies' },
    { number: '—', label: 'Internships Posted' },
    { number: '—', label: 'Success Rate' }
  ]);

  const [recentInternships, setRecentInternships] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get('/internships', { params: { page: 1, limit: 6, sortBy: 'createdAt', sortOrder: 'desc' } });
        setRecentInternships(Array.isArray(res.internships) ? res.internships : []);
      } catch (e) {
        setRecentInternships([]);
      }
      try {
        const health = await api.get('/health');
        const s = health?.stats || {};
        setStats([
          { number: s.students != null ? s.students.toLocaleString() : '—', label: 'Students Registered' },
          { number: s.companies != null ? s.companies.toLocaleString() : '—', label: 'Companies' },
          { number: s.internships != null ? s.internships.toLocaleString() : '—', label: 'Internships Posted' },
          { number: s.successRate != null ? `${s.successRate}%` : '—', label: 'Success Rate' }
        ]);
      } catch (e) {
        // leave defaults
      }
    };
    load();
  }, []);

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0 flex items-center">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-lg">IC</span>
                </div>
                <span className="ml-2 text-xl font-bold text-gray-900">Internship Connect</span>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Link
                to="/auth/login"
                className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium"
              >
                Sign In
              </Link>
              <Link
                to="/auth/register"
                className="bg-blue-600 text-white hover:bg-blue-700 px-4 py-2 rounded-md text-sm font-medium"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-50 to-indigo-100 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-4">
              Connect Your Future with
              <span className="text-blue-600 block">Internship Opportunities</span>
            </h1>
            <p className="text-lg text-gray-600 mb-6 max-w-3xl mx-auto">
              Rwanda's premier platform connecting students, companies, and educational institutions 
              to create meaningful internship experiences that shape careers.
            </p>
            <div className="flex flex-col sm:flex-row justify-center items-center space-y-3 sm:space-y-0 sm:space-x-3">
              <Link
                to="/auth/register"
                className="bg-blue-600 text-white hover:bg-blue-700 px-6 py-2.5 rounded-lg text-base font-medium transition-colors"
              >
                Start Your Journey
              </Link>
              <Link
                to="/public/how-it-works"
                className="border border-blue-600 text-blue-600 hover:bg-blue-50 px-6 py-2.5 rounded-lg text-base font-medium transition-colors"
              >
                Learn More
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Recent Internships */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900">Latest Internships</h2>
            <Link to="/auth/login" className="text-blue-600 hover:text-blue-500">See all</Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recentInternships.map((job) => (
              <div key={job._id} className="border rounded-lg p-5 bg-white shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{job.title}</h3>
                    <p className="text-sm text-gray-600">{job.companyId?.companyName || 'Company'}</p>
                  </div>
                </div>
                <div className="mt-3 text-sm text-gray-700 space-y-1">
                  <div><span className="font-medium">Location:</span> {job.location?.specificLocation || job.location?.city || job.location?.district || '—'}</div>
                  <div><span className="font-medium">Type:</span> {job.location?.type || job.type || '—'}</div>
                  <div><span className="font-medium">Duration:</span> {job.duration?.months ? `${job.duration.months} months` : '—'}</div>
                  <div>
                    <span className="font-medium">Deadline:</span>{' '}
                    {job.applicationProcess?.deadline
                      ? new Date(job.applicationProcess.deadline).toLocaleDateString()
                      : '—'}
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <Link to={`/dashboard/internships/${job._id}`} className="px-4 py-2 text-sm rounded-md bg-blue-600 text-white hover:bg-blue-700">
                    View
                  </Link>
                  <Link to="/auth/login" className="px-4 py-2 text-sm rounded-md border border-blue-600 text-blue-600 hover:bg-blue-50">
                    Apply
                  </Link>
                </div>
              </div>
            ))}
            {recentInternships.length === 0 && (
              <div className="text-gray-600">No internships available right now. Please check back later.</div>
            )}
          </div>
        </div>
      </section>

      

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center mb-4">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-lg">IC</span>
                </div>
                <span className="ml-2 text-xl font-bold">Internship Connect</span>
              </div>
              <p className="text-gray-400">
                Connecting Rwanda's future workforce with meaningful internship opportunities.
              </p>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">For Students</h3>
              <ul className="space-y-2 text-gray-400">
                <li><Link to="/auth/register" className="hover:text-white">Find Internships</Link></li>
                <li><Link to="/public/how-it-works" className="hover:text-white">How It Works</Link></li>
                <li><Link to="/public/features" className="hover:text-white">Features</Link></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">For Companies</h3>
              <ul className="space-y-2 text-gray-400">
                <li><Link to="/auth/register" className="hover:text-white">Post Internships</Link></li>
                <li><Link to="/public/features" className="hover:text-white">Find Talent</Link></li>
                <li><Link to="/public/contact" className="hover:text-white">Partner With Us</Link></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">Support</h3>
              <ul className="space-y-2 text-gray-400">
                <li><Link to="/public/contact" className="hover:text-white">Contact Us</Link></li>
                <li><Link to="/public/about" className="hover:text-white">About</Link></li>
                <li><Link to="/public/privacy" className="hover:text-white">Privacy Policy</Link></li>
                <li><Link to="/public/terms" className="hover:text-white">Terms of Service</Link></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2025 Internship Connect Rwanda. All rights reserved.</p>
          </div>
        </div>
      </footer>

      {/* Chatbot Widget - enhanced on Home for richer help */}
      <ChatbotWidget mode="enhanced" />
    </div>
  );
};

export default Home;

