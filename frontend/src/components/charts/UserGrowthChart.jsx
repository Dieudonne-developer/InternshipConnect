import React, { useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import {
  ChartBarIcon,
  CalendarIcon,
  ClockIcon,
  UserGroupIcon,
  AcademicCapIcon,
  BuildingOfficeIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon
} from '@heroicons/react/24/outline';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const UserGrowthChart = ({ data, loading = false }) => {
  const [chartType, setChartType] = useState('line');
  const [timeRange, setTimeRange] = useState('monthly');
  const [selectedRoles, setSelectedRoles] = useState(['totalUsers', 'newUsers']);

  const roleOptions = [
    { key: 'totalUsers', label: 'Total Users', color: '#3B82F6', icon: UserGroupIcon },
    { key: 'totalStudents', label: 'Students', color: '#10B981', icon: AcademicCapIcon },
    { key: 'totalCompanies', label: 'Companies', color: '#F59E0B', icon: BuildingOfficeIcon },
    { key: 'totalSchools', label: 'Schools', color: '#8B5CF6', icon: BuildingOfficeIcon },
    { key: 'newUsers', label: 'New Users', color: '#EF4444', icon: ArrowTrendingUpIcon },
    { key: 'newStudents', label: 'New Students', color: '#06B6D4', icon: AcademicCapIcon },
    { key: 'newCompanies', label: 'New Companies', color: '#84CC16', icon: BuildingOfficeIcon },
    { key: 'newSchools', label: 'New Schools', color: '#F97316', icon: BuildingOfficeIcon }
  ];

  const getChartData = () => {
    if (!data || !data[timeRange]) return { labels: [], datasets: [] };

    const timeData = data[timeRange];
    const labels = timeData.map(item => 
      timeRange === 'daily' ? item.date : 
      timeRange === 'weekly' ? item.week : 
      item.month
    );

    const datasets = selectedRoles.map(roleKey => {
      const role = roleOptions.find(r => r.key === roleKey);
      if (!role) return null;

      return {
        label: role.label,
        data: timeData.map(item => item[roleKey] || 0),
        borderColor: role.color,
        backgroundColor: chartType === 'bar' ? role.color + '40' : role.color + '20',
        borderWidth: 2,
        fill: chartType === 'line' && roleKey.includes('total'),
        tension: 0.4,
        pointBackgroundColor: role.color,
        pointBorderColor: role.color,
        pointRadius: 4,
        pointHoverRadius: 6,
      };
    }).filter(Boolean);

    return { labels, datasets };
  };

  const getChartOptions = () => {
    const isNewData = selectedRoles.some(role => role.includes('new'));
    
    return {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'top',
          labels: {
            usePointStyle: true,
            padding: 20,
            font: {
              size: 12
            }
          }
        },
        title: {
          display: false
        },
        tooltip: {
          mode: 'index',
          intersect: false,
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          titleColor: 'white',
          bodyColor: 'white',
          borderColor: 'rgba(255, 255, 255, 0.1)',
          borderWidth: 1,
          cornerRadius: 8,
          displayColors: true,
          callbacks: {
            title: function(context) {
              return context[0].label;
            },
            label: function(context) {
              const label = context.dataset.label || '';
              const value = context.parsed.y;
              return `${label}: ${value.toLocaleString()}`;
            }
          }
        }
      },
      scales: {
        x: {
          display: true,
          title: {
            display: true,
            text: timeRange === 'daily' ? 'Date' : 
                  timeRange === 'weekly' ? 'Week' : 'Month',
            font: {
              size: 12,
              weight: 'bold'
            }
          },
          grid: {
            display: false
          },
          ticks: {
            maxRotation: timeRange === 'daily' ? 45 : 0,
            font: {
              size: 11
            }
          }
        },
        y: {
          display: true,
          title: {
            display: true,
            text: isNewData ? 'New Users' : 'Total Users',
            font: {
              size: 12,
              weight: 'bold'
            }
          },
          beginAtZero: true,
          grid: {
            color: 'rgba(0, 0, 0, 0.05)'
          },
          ticks: {
            font: {
              size: 11
            },
            callback: function(value) {
              return value.toLocaleString();
            }
          }
        }
      },
      interaction: {
        mode: 'nearest',
        axis: 'x',
        intersect: false
      }
    };
  };

  const handleRoleToggle = (roleKey) => {
    setSelectedRoles(prev => 
      prev.includes(roleKey) 
        ? prev.filter(role => role !== roleKey)
        : [...prev, roleKey]
    );
  };

  const getTotalGrowth = () => {
    if (!data || !data[timeRange]) return { total: 0, growth: 0 };
    
    const timeData = data[timeRange];
    if (timeData.length < 2) return { total: 0, growth: 0 };
    
    const firstPeriod = timeData[0];
    const lastPeriod = timeData[timeData.length - 1];
    
    const total = lastPeriod.totalUsers || 0;
    const previousTotal = firstPeriod.totalUsers || 0;
    const growth = previousTotal > 0 ? ((total - previousTotal) / previousTotal) * 100 : 0;
    
    return { total, growth };
  };

  const chartData = getChartData();
  const chartOptions = getChartOptions();
  const { total, growth } = getTotalGrowth();

  if (loading) {
    return (
      <div className="h-64 bg-gray-50 flex items-center justify-center rounded-lg">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto mb-2"></div>
          <p className="text-gray-500">Loading chart data...</p>
        </div>
      </div>
    );
  }

  if (!data || !data[timeRange] || data[timeRange].length === 0) {
    return (
      <div className="h-64 bg-gray-50 flex items-center justify-center rounded-lg">
        <div className="text-center">
          <ChartBarIcon className="w-12 h-12 text-gray-400 mx-auto mb-2" />
          <p className="text-gray-500">No growth data available</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header with Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">User Growth Over Time</h3>
          <p className="text-sm text-gray-600">
            Total Users: {total.toLocaleString()} 
            {growth !== 0 && (
              <span className={`ml-2 flex items-center inline-flex ${
                growth > 0 ? 'text-green-600' : 'text-red-600'
              }`}>
                {growth > 0 ? (
                  <ArrowTrendingUpIcon className="w-4 h-4 mr-1" />
                ) : (
                  <ArrowTrendingDownIcon className="w-4 h-4 mr-1" />
                )}
                {Math.abs(growth).toFixed(1)}%
              </span>
            )}
          </p>
        </div>
        
        <div className="flex items-center space-x-4">
          {/* Chart Type Toggle */}
          <div className="flex bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setChartType('line')}
              className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                chartType === 'line' 
                  ? 'bg-white text-gray-900 shadow-sm' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Line
            </button>
            <button
              onClick={() => setChartType('bar')}
              className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                chartType === 'bar' 
                  ? 'bg-white text-gray-900 shadow-sm' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Bar
            </button>
          </div>

          {/* Time Range Toggle */}
          <div className="flex bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setTimeRange('daily')}
              className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                timeRange === 'daily' 
                  ? 'bg-white text-gray-900 shadow-sm' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <ClockIcon className="w-4 h-4" />
            </button>
            <button
              onClick={() => setTimeRange('weekly')}
              className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                timeRange === 'weekly' 
                  ? 'bg-white text-gray-900 shadow-sm' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <CalendarIcon className="w-4 h-4" />
            </button>
            <button
              onClick={() => setTimeRange('monthly')}
              className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                timeRange === 'monthly' 
                  ? 'bg-white text-gray-900 shadow-sm' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <ChartBarIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Role Selection */}
      <div className="flex flex-wrap gap-2">
        {roleOptions.map(role => (
          <button
            key={role.key}
            onClick={() => handleRoleToggle(role.key)}
            className={`inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
              selectedRoles.includes(role.key)
                ? 'bg-primary-100 text-primary-800 border border-primary-200'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200 border border-gray-200'
            }`}
          >
            <role.icon className="w-4 h-4 mr-1.5" style={{ color: role.color }} />
            {role.label}
          </button>
        ))}
      </div>

      {/* Chart */}
      <div className="bg-white p-4 rounded-lg border border-gray-200">
        <div className="h-80">
          {chartType === 'line' ? (
            <Line data={chartData} options={chartOptions} />
          ) : (
            <Bar data={chartData} options={chartOptions} />
          )}
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {selectedRoles.map(roleKey => {
          const role = roleOptions.find(r => r.key === roleKey);
          if (!role) return null;
          
          const timeData = data[timeRange];
          const currentValue = timeData[timeData.length - 1]?.[roleKey] || 0;
          const previousValue = timeData[timeData.length - 2]?.[roleKey] || 0;
          const change = previousValue > 0 ? ((currentValue - previousValue) / previousValue) * 100 : 0;
          
          return (
            <div key={roleKey} className="bg-white p-4 rounded-lg border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{role.label}</p>
                  <p className="text-2xl font-bold text-gray-900">{currentValue.toLocaleString()}</p>
                </div>
                <div className={`p-2 rounded-full`} style={{ backgroundColor: role.color + '20' }}>
                  <role.icon className="w-5 h-5" style={{ color: role.color }} />
                </div>
              </div>
              {change !== 0 && (
                <div className={`mt-2 flex items-center text-sm ${
                  change > 0 ? 'text-green-600' : 'text-red-600'
                }`}>
                  {change > 0 ? (
                    <ArrowTrendingUpIcon className="w-4 h-4 mr-1" />
                  ) : (
                    <ArrowTrendingDownIcon className="w-4 h-4 mr-1" />
                  )}
                  {Math.abs(change).toFixed(1)}%
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default UserGrowthChart;
