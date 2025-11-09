import React from 'react';
import { Link } from 'react-router-dom';

const Features = () => {
  return (
    <div className="min-h-screen bg-white">
      <section className="bg-gradient-to-br from-blue-50 to-indigo-100 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-2">Platform Features</h1>
          <p className="text-gray-600 max-w-2xl mx-auto">A modern internship platform with AI matching, messaging, analytics, and role-based workflows.</p>
        </div>
      </section>

      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { title: 'AI Matching', desc: 'Intelligent recommendations for students and companies.' },
            { title: 'Real-time Messaging', desc: 'Chat and notifications across roles.' },
            { title: 'Analytics', desc: 'Dashboards for students, schools, and companies.' },
            { title: 'RBAC Security', desc: 'Role-based access with JWT authentication.' },
            { title: 'File Uploads', desc: 'CV, transcripts, recommendation letters.' },
            { title: 'Responsive UI', desc: 'Great on desktop and mobile.' }
          ].map((f, idx) => (
            <div key={idx} className="border rounded-xl p-6 bg-white shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900">{f.title}</h3>
              <p className="mt-2 text-gray-700 text-sm">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="bg-gray-900 text-white py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-gray-400 text-sm">
          <p>&copy; 2025 Internship Connect Rwanda. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Features;


