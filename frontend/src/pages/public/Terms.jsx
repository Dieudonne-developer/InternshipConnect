import React from 'react';

const Terms = () => {
  return (
    <div className="min-h-screen bg-white">
      <section className="bg-gradient-to-br from-blue-50 to-indigo-100 py-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-2">Terms of Service</h1>
          <p className="text-gray-600 max-w-3xl mx-auto">By using Internship Connect Rwanda, you agree to the following terms.</p>
        </div>
      </section>

      <section className="py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 text-gray-800 text-sm">
          <p>Use the platform responsibly. Do not upload unlawful content. Respect privacy, intellectual property, and applicable laws.</p>
          <p>We may update these terms and will notify users of significant changes. Continued use constitutes acceptance of updated terms.</p>
          <p>For support or questions, contact our admin at admin@internshipconnect.rw.</p>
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

export default Terms;


