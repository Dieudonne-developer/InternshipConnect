import React from 'react';

const Privacy = () => {
  return (
    <div className="min-h-screen bg-white">
      <section className="bg-gradient-to-br from-blue-50 to-indigo-100 py-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-2">Privacy Policy</h1>
          <p className="text-gray-600 max-w-3xl mx-auto">How we collect, use, and protect your data on Internship Connect Rwanda.</p>
        </div>
      </section>

      <section className="py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 text-gray-800 text-sm">
          <p>We collect necessary information to provide our services, including account details and internship-related data. We implement role-based access control, encryption-in-transit, and other safeguards to protect your information.</p>
          <p>We do not sell personal data. We only share data with your consent or when required to provide platform functionality (e.g., applications to companies) or by law.</p>
          <p>You can request access, correction, or deletion of your personal data by contacting our support team.</p>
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

export default Privacy;


