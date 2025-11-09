import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useNotifications } from '../../contexts/NotificationContext';
import api from '../../services/api';

const Contact = () => {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useNotifications();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setSubmitting(true);
    try {
      // Send via public API so unauthenticated users can submit; backend always emails admin@internshipconnect.rw
      const payload = {
        name: form.name,
        email: form.email,
        subject: form.subject,
        message: form.message
      };
      await api.post('/public/contact', payload);

      setSuccess('Message sent. We will get back to you shortly.');
      showToast('Message sent successfully.', 'success');
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || 'Failed to send your message.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Simple top bar */}
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
          <Link to="/" className="flex items-center">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">IC</span>
            </div>
            <span className="ml-2 text-lg font-bold text-gray-900">Internship Connect</span>
          </Link>
          <div className="text-sm">
            <Link to="/auth/login" className="text-gray-600 hover:text-gray-900">Sign In</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="bg-gradient-to-br from-blue-50 to-indigo-100 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-2">Contact Us</h1>
          <p className="text-gray-600 max-w-2xl mx-auto">Have questions, partnership ideas, or need support? Send us a message and our team will respond promptly.</p>
        </div>
      </section>

      {/* Content */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: Contact Info */}
          <div className="lg:col-span-1">
            <div className="border rounded-xl p-6 bg-white shadow-sm">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Contact Information</h2>
              <div className="space-y-3 text-gray-700">
                <div>
                  <div className="text-sm text-gray-500">Email</div>
                  <a href="mailto:admin@internshipconnect.rw" className="text-blue-600 hover:underline">admin@internshipconnect.rw</a>
                </div>
                <div>
                  <div className="text-sm text-gray-500">Phone</div>
                  <a href="tel:+250785544391" className="text-blue-600 hover:underline">+250 785 544 391</a>
                </div>
                <div>
                  <div className="text-sm text-gray-500">Support</div>
                  {user ? (
                    <span className="text-gray-800">Logged in as {user.email}. You can send a message using the form.</span>
                  ) : (
                    <span className="text-gray-800">Sign in for faster support, or email us directly.</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right: Form */}
          <div className="lg:col-span-2">
            <div className="border rounded-xl p-6 bg-white shadow-sm">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Send us a message</h2>

              {success && (
                <div className="mb-4 rounded-lg border border-green-200 bg-green-50 p-3 text-green-800 text-sm">
                  {success}
                </div>
              )}
              {error && (
                <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-red-800 text-sm">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Your Name</label>
                    <input
                      type="text"
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      className="block w-full px-3 py-3 border rounded-xl shadow-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-200 border-gray-300 focus:border-primary-500 focus:ring-primary-500"
                      placeholder="Enter your name"
                      required={!user}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Your Email</label>
                    <input
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      className="block w-full px-3 py-3 border rounded-xl shadow-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-200 border-gray-300 focus:border-primary-500 focus:ring-primary-500"
                      placeholder="Enter your email"
                      required={!user}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Subject</label>
                  <input
                    type="text"
                    name="subject"
                    value={form.subject}
                    onChange={handleChange}
                    className="block w-full px-3 py-3 border rounded-xl shadow-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-200 border-gray-300 focus:border-primary-500 focus:ring-primary-500"
                    placeholder="How can we help?"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Message</label>
                  <textarea
                    name="message"
                    rows="6"
                    value={form.message}
                    onChange={handleChange}
                    className="block w-full px-3 py-3 border rounded-xl shadow-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-200 border-gray-300 focus:border-primary-500 focus:ring-primary-500"
                    placeholder="Write your message here..."
                    required
                  />
                </div>
                <div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-primary px-6 py-3 text-base font-semibold shadow-medium hover:shadow-strong transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {submitting ? 'Sending…' : 'Send Message'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-gray-400 text-sm">
          <p>&copy; 2025 Internship Connect Rwanda. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Contact;


