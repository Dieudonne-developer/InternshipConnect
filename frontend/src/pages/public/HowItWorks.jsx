import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

const HowItWorks = () => {
  const [stats, setStats] = useState([
    { number: '—', label: 'Students Registered' },
    { number: '—', label: 'Companies' },
    { number: '—', label: 'Internships Posted' },
    { number: '—', label: 'Success Rate' }
  ]);

  useEffect(() => {
    const load = async () => {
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
        // leave defaults on failure
      }
    };
    load();
  }, []);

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
      name: 'NTARINDWA Jean Dieudonne',
      role: 'Information Technology Student',
      university: 'Rwanda Polytechnic',
      content: 'Thanks to Internship Connect Rwanda, I found an amazing internship at a tech startup. The platform made the whole process so much easier!'
    },
    {
      name: 'MUSABYIMANA Elysee',
      role: 'Information Technology Student',
      university: 'Rwanda Polytechnic',
      content: 'I discovered relevant internships quickly and could track my application status at every stage. Highly recommended!'
    },
    {
      name: 'Eric NKANGURA',
      role: 'Lecturer',
      university: 'RP Huye',
      content: 'The platform streamlines the pathway from classroom to industry. Our students benefit from structured opportunities and clear progress tracking.'
    },
    {
      name: 'Etienne NTAMBARA',
      role: 'Lecturer',
      university: 'RP Huye',
      content: 'This platform has revolutionized how our students find internships. The success rate has increased significantly since we started using it.'
    }
  ];

  const makeMeta = (t) => {
    const meta = [t.role, t.university, t.company].filter(Boolean).join(' • ');
    return `${t.name}${meta ? ' — ' + meta : ''}`;
  };

  const truncate = (text, maxChars = 220) => {
    if (!text || text.length <= maxChars) return text;
    return text.slice(0, maxChars).replace(/\s+\S*$/, '') + '…';
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <section className="bg-gradient-to-br from-blue-50 to-indigo-100 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-4">How It Works</h1>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            We provide comprehensive tools and features to make internship discovery and management seamless for everyone.
          </p>
        </div>
      </section>

      {/* Live Stats */}
      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-blue-600 mb-2">{stat.number}</div>
                <div className="text-gray-600 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-10 text-center">Why Choose Internship Connect Rwanda?</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="bg-white rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow">
                <div className="mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Steps */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">How It Works</h2>
            <p className="text-xl text-gray-600">Simple steps to connect students with their dream internships</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-blue-600">1</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Create Profile</h3>
              <p className="text-gray-600">Students and companies create detailed profiles showcasing skills, requirements, and opportunities.</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-green-600">2</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Smart Matching</h3>
              <p className="text-gray-600">Our AI algorithm matches students with the most suitable internship opportunities based on skills and preferences.</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-purple-600">3</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Connect & Grow</h3>
              <p className="text-gray-600">Students apply, get hired, and gain valuable experience while companies find talented interns.</p>
            </div>
          </div>
          {/* Admin Registration Info for Companies & Schools */}
          <div className="mt-16 max-w-4xl mx-auto bg-gray-50 border border-gray-200 rounded-xl p-6">
            <h3 className="text-2xl font-bold text-gray-900 mb-3">Company and School Accounts</h3>
            <p className="text-gray-700 mb-4">
              Company Admin and School Admin users are registered by our System Admin. If your organization would like an account, please contact the system administrator. You will receive an invitation email with a secure link to set your password.
            </p>
            <div className="grid md:grid-cols-2 gap-4 text-sm">
              <div className="bg-white rounded-lg p-4 border">
                <h4 className="text-gray-900 font-semibold mb-1">How Company Admin Registration Works</h4>
                <ul className="list-disc list-inside text-gray-700 space-y-1">
                  <li>System Admin creates your Company Admin account</li>
                  <li>You receive a 24-hour password setup link via email</li>
                  <li>After setup, you can post internships and manage applications</li>
                </ul>
              </div>
              <div className="bg-white rounded-lg p-4 border">
                <h4 className="text-gray-900 font-semibold mb-1">How School Admin Registration Works</h4>
                <ul className="list-disc list-inside text-gray-700 space-y-1">
                  <li>System Admin creates your School Admin account</li>
                  <li>You receive a 24-hour password setup link via email</li>
                  <li>After setup, you can register students and track applications</li>
                </ul>
              </div>
            </div>
            <div className="mt-4 bg-white rounded-lg p-4 border">
              <h4 className="text-gray-900 font-semibold mb-1">Contact System Admin</h4>
              <p className="text-gray-700">Email: <a href="mailto:admin@internshipconnect.rw" className="text-blue-600 hover:underline">admin@internshipconnect.rw</a></p>
              <p className="text-gray-700">Phone: <a href="tel:+250785544391" className="text-blue-600 hover:underline">0785544391</a></p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials (horizontal cards with single-paragraph content) */}
      <section className="py-12 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-6">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-1">What Our Users Say</h2>
            <p className="text-base text-gray-600">Success stories from students, companies, and educational institutions</p>
          </div>
          <div className="overflow-x-auto">
            <div className="flex items-stretch space-x-4 whitespace-nowrap min-w-full">
              {testimonials.map((t, idx) => (
                <div key={idx} className="bg-white rounded-md px-5 py-6 shadow-sm border flex items-start space-x-4 min-w-[400px] max-w-[520px] h-auto">
                  <div className="w-9 h-9 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-gray-700 text-xs font-semibold leading-none">{t.name.split(' ').map(n => n[0]).join('')}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-gray-900 text-sm font-medium leading-snug break-words">
                      {truncate(makeMeta(t), 160)}
                    </p>
                    <p className="text-gray-700 text-sm leading-relaxed break-words mt-2 italic">
                      "{truncate(t.content, 240)}"
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-blue-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Ready to Start Your Internship Journey?</h2>
          <p className="text-xl text-blue-100 mb-6 max-w-2xl mx-auto">Join thousands of students and companies already using Internship Connect Rwanda to build successful careers.</p>
          <div className="flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-4">
            <Link to="/auth/register" className="bg-white text-blue-600 hover:bg-gray-100 px-8 py-3 rounded-lg text-lg font-medium transition-colors">Get Started Today</Link>
            <Link to="/public/contact" className="border border-white text-white hover:bg-blue-700 px-8 py-3 rounded-lg text-lg font-medium transition-colors">Contact Us</Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HowItWorks;


