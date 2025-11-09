const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const User = require('../models/User');
const Company = require('../models/Company');
const Internship = require('../models/Internship');
const Application = require('../models/Application');

// @route   GET /api/health
// @desc    Health check endpoint
// @access  Public
router.get('/', async (req, res) => {
  try {
    // Check database connection
    const dbStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
    
    // Check memory usage
    const memoryUsage = process.memoryUsage();
    const memoryUsageMB = {
      rss: Math.round(memoryUsage.rss / 1024 / 1024),
      heapTotal: Math.round(memoryUsage.heapTotal / 1024 / 1024),
      heapUsed: Math.round(memoryUsage.heapUsed / 1024 / 1024),
      external: Math.round(memoryUsage.external / 1024 / 1024)
    };

    // Check uptime
    const uptime = process.uptime();

    // Aggregate basic stats (best-effort; errors fall back to nulls)
    let stats = { students: null, companies: null, internships: null, successRate: null };
    try {
      const students = await User.countDocuments({ role: 'Student' });
      const companies = await Company.countDocuments({});
      const internships = await Internship.countDocuments({ status: 'Active' });
      // Success rate heuristic: hired applications / submitted applications (last 12 months)
      const since = new Date();
      since.setFullYear(since.getFullYear() - 1);
      const submittedCount = await Application.countDocuments({ submittedAt: { $gte: since } });
      const hiredCount = await Application.countDocuments({ status: 'Hired', submittedAt: { $gte: since } });
      const successRate = submittedCount > 0 ? Math.round((hiredCount / submittedCount) * 100) : 0;
      stats = { students, companies, internships, successRate };
    } catch (e) {
      // ignore and keep nulls
    }

    const healthData = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: `${Math.floor(uptime / 60)} minutes`,
      database: dbStatus,
      memory: memoryUsageMB,
      version: process.env.npm_package_version || '1.0.0',
      environment: process.env.NODE_ENV || 'development',
      stats
    };

    res.status(200).json(healthData);
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: error.message
    });
  }
});

module.exports = router;

