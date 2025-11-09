import React, { useState, useEffect } from 'react';
import Layout from '../../components/layout/Layout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import api from '../../services/api';
import { toast } from 'react-toastify';
import { Bar, Line, Pie } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement, PointElement, LineElement } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement, PointElement, LineElement);

const SystemReports = () => {
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const fetchReportData = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const data = await api.get('/admin/reports/overview', { params });
      setReportData(data);
    } catch (err) {
      console.error('Error fetching report data:', err);
      setError('Failed to fetch report data. Please try again.');
      toast.error('Failed to fetch report data.');
      
      // Set fallback data to prevent blank page
      setReportData({
        userRegistrations: [],
        applicationTrends: [],
        topCompanies: [],
        topSchools: []
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportData();
  }, [startDate, endDate]);

  const handleExport = async (format) => {
    try {
      const params = new URLSearchParams();
      if (startDate) params.set('startDate', startDate);
      if (endDate) params.set('endDate', endDate);
      params.set('format', format.toLowerCase());
      const url = `/admin/reports/export?${params.toString()}`;

      // Use fetch to get blob and trigger download
      const res = await api.getRaw(url, { responseType: 'blob' });
      const blob = new Blob([res.data], { type: res.headers['content-type'] || (format === 'CSV' ? 'text/csv' : 'application/pdf') });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `system-report-${new Date().toISOString().slice(0,10)}.${format.toLowerCase()}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(link.href);
      toast.success(`Exported ${format} successfully`);
    } catch (err) {
      console.error('Export error:', err);
      toast.error(`Failed to export ${format}`);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <LoadingSpinner size="lg" />
        </div>
      </Layout>
    );
  }

  if (error && !reportData) {
    return (
      <Layout>
        <div className="text-center text-red-500 mt-8">{error}</div>
      </Layout>
    );
  }

  // Ensure reportData exists before rendering charts
  if (!reportData) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <p className="text-gray-500">No report data available.</p>
            <button 
              onClick={fetchReportData}
              className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              Retry
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  // Prepare chart data with fallbacks - moved inside render to ensure reportData exists
  const userRegistrationChartData = {
    labels: reportData?.userRegistrations?.length > 0 
      ? reportData.userRegistrations.map(item => `${item._id.month}/${item._id.year}`)
      : ['No Data'],
    datasets: [
      {
        label: 'Total Users',
        data: reportData?.userRegistrations?.length > 0 
          ? reportData.userRegistrations.map(item => item.count)
          : [0],
        backgroundColor: 'rgba(75, 192, 192, 0.6)',
      },
    ],
  };

  const applicationTrendsChartData = {
    labels: reportData?.applicationTrends?.length > 0 
      ? reportData.applicationTrends.map(item => `${item._id.month}/${item._id.year} (${item._id.status})`)
      : ['No Data'],
    datasets: [
      {
        label: 'Applications',
        data: reportData?.applicationTrends?.length > 0 
          ? reportData.applicationTrends.map(item => item.count)
          : [0],
        borderColor: 'rgba(153, 102, 255, 1)',
        backgroundColor: 'rgba(153, 102, 255, 0.2)',
        fill: true,
      },
    ],
  };

  const topCompaniesChartData = {
    labels: reportData?.topCompanies?.length > 0 
      ? reportData.topCompanies.map(item => item.company?.companyName || 'Unknown Company')
      : ['No Data'],
    datasets: [
      {
        label: 'Applications Received',
        data: reportData?.topCompanies?.length > 0 
          ? reportData.topCompanies.map(item => item.applicationCount)
          : [0],
        backgroundColor: 'rgba(255, 159, 64, 0.6)',
      },
      {
        label: 'Hired Count',
        data: reportData?.topCompanies?.length > 0 
          ? reportData.topCompanies.map(item => item.hiredCount)
          : [0],
        backgroundColor: 'rgba(54, 162, 235, 0.6)',
      },
    ],
  };

  const topSchoolsChartData = {
    labels: reportData?.topSchools?.length > 0 
      ? reportData.topSchools.map(item => item.school?.officialName || 'Unknown School')
      : ['No Data'],
    datasets: [
      {
        label: 'Placements',
        data: reportData?.topSchools?.length > 0 
          ? reportData.topSchools.map(item => item.placementCount)
          : [0],
        backgroundColor: 'rgba(255, 99, 132, 0.6)',
      },
    ],
  };

  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900">System Reports</h1>

        <div className="bg-white shadow-sm rounded-lg p-6 border">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Report Filters</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label htmlFor="startDate" className="block text-sm font-medium text-gray-700">Start Date</label>
              <input
                type="date"
                id="startDate"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            <div>
              <label htmlFor="endDate" className="block text-sm font-medium text-gray-700">End Date</label>
              <input
                type="date"
                id="endDate"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>
          <div className="flex justify-end space-x-2">
            <button
              onClick={() => handleExport('CSV')}
              className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
            >
              Export as CSV
            </button>
            <button
              onClick={() => handleExport('PDF')}
              className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
            >
              Export as PDF
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
            <div className="flex">
              <div className="ml-3">
                <h3 className="text-sm font-medium text-yellow-800">
                  Data Loading Issue
                </h3>
                <div className="mt-2 text-sm text-yellow-700">
                  <p>Some data may not be available. Showing available information with fallback data.</p>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white shadow-sm rounded-lg p-6 border">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">User Registrations Over Time</h3>
            <Bar data={userRegistrationChartData} />
          </div>
          <div className="bg-white shadow-sm rounded-lg p-6 border">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Application Trends</h3>
            <Line data={applicationTrendsChartData} />
          </div>
          <div className="bg-white shadow-sm rounded-lg p-6 border">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Companies by Applications</h3>
            <Bar data={topCompaniesChartData} />
          </div>
          <div className="bg-white shadow-sm rounded-lg p-6 border">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Schools by Placements</h3>
            <Pie data={topSchoolsChartData} />
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default SystemReports;


