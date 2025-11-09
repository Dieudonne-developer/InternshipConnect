import React from 'react';

const About = () => {
  return (
    <div className="min-h-screen bg-white">
      <section className="bg-gradient-to-br from-blue-50 to-indigo-100 py-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-2">About Internship Connect Rwanda</h1>
          <p className="text-gray-600 max-w-3xl mx-auto">A nationwide platform bridging students, companies, and schools to streamline internships and early career opportunities.</p>
        </div>
      </section>

      <section className="py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 text-gray-800">
          <p>Internship Connect Rwanda provides a centralized system for discovering internships, managing applications, and tracking student progress. The platform supports Students, Companies, Schools/Universities, and Admins with tailored workflows and secure access.</p>
          <p>Key capabilities include AI-powered matching, real-time messaging, fraud detection, comprehensive analytics, and a modern, responsive UI built on React and Node.js.</p>
          <p>We are inspired by the broader national vision to build a skilled workforce and to strengthen collaboration between education and industry across Rwanda.</p>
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

export default About;


