import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { SimpleDateRangePicker } from '../components/UI/SimpleDateRangePicker';
import { LoadingSpinner } from '../components/UI/LoadingSpinner';
import { Breadcrumb } from '../components/UI/Breadcrumb';
import { ApiService } from '../services/api';
import { formatDate } from '../utils/dateHelpers';

export const Dashboard: React.FC = () => {
  const [startDate, setStartDate] = useState(() => {
    const today = new Date();
    return today;
  });
  const [endDate, setEndDate] = useState(() => {
    const today = new Date();
    return today;
  });
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const breadcrumbItems = [
    { label: 'Dashboard', current: true }
  ];

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const startDateStr = formatDate(startDate);
      const endDateStr = formatDate(endDate);
      
      console.log('Fetching dashboard data with dates:', { startDateStr, endDateStr });
      console.log('Date range:', { startDate, endDate });
      
      const result = await ApiService.getDashboardData(startDateStr, endDateStr);
      
      console.log('Raw API Response:', result);
      console.log('Result type:', typeof result);
      console.log('Is Array:', Array.isArray(result));
      console.log('Result keys:', result ? Object.keys(result) : 'null/undefined');
      
      // Handle different possible response structures
      let chartData: any[] = [];
      
      if (Array.isArray(result)) {
        chartData = result;
      } else if (result && typeof result === 'object') {
        // If it's an object, check for common data properties
        if (result.apps && Array.isArray(result.apps)) {
          chartData = result.apps;
        } else if (result.data && Array.isArray(result.data)) {
          chartData = result.data;
        } else if (result.results && Array.isArray(result.results)) {
          chartData = result.results;
        } else if (result.items && Array.isArray(result.items)) {
          chartData = result.items;
        } else {
          // If it's an object but no array found, try to convert it
          chartData = Object.values(result).filter(item => typeof item === 'object');
        }
      }
      
      console.log('Processed chart data:', chartData);
      console.log('Chart data length:', chartData.length);
      
      setData(chartData);
    } catch (err) {
      console.error('Dashboard data fetch error:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch dashboard data');
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [startDate, endDate]);

  const chartColors = [
    '#40518A', '#6366F1', '#8B5CF6', '#A855F7', '#EC4899',
    '#EF4444', '#F97316', '#F59E0B', '#EAB308', '#84CC16',
    '#22C55E', '#10B981', '#14B8A6', '#06B6D4', '#0EA5E9'
  ];

  // Ensure data is valid for the chart
  const chartData = Array.isArray(data) ? data : [];

  return (
    <div className="space-y-4 sm:space-y-6">
      <Breadcrumb items={breadcrumbItems} />
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between space-y-4 sm:space-y-0">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
        <SimpleDateRangePicker
          startDate={startDate}
          endDate={endDate}
          onStartDateChange={setStartDate}
          onEndDateChange={setEndDate}
          placeholder="Select Date Range"
        />
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 sm:p-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">App Usage Analytics</h2>
        
        {loading ? (
          <div className="h-96 flex items-center justify-center">
            <LoadingSpinner size="lg" />
          </div>
        ) : error ? (
          <div className="h-96 flex items-center justify-center">
            <div className="text-center">
              <p className="text-red-600 mb-2">Error loading data</p>
              <p className="text-gray-500 dark:text-gray-400 text-sm">{error}</p>
              <button
                onClick={fetchDashboardData}
                className="mt-4 px-4 py-2 bg-[#40518A] text-white rounded-lg hover:bg-[#40518A]/90 transition-colors"
              >
                Retry
              </button>
            </div>
          </div>
        ) : chartData.length === 0 ? (
          <div className="h-96 flex items-center justify-center">
            <div className="text-center">
              <p className="text-gray-500 dark:text-gray-400 text-lg">No data available</p>
              <p className="text-gray-400 dark:text-gray-500 text-sm">Try selecting a different date</p>
            </div>
          </div>
        ) : (
          <div className="h-96">
            {(() => {
              try {
                return (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis 
                        dataKey="app_name" 
                        angle={-45}
                        textAnchor="end"
                        height={80}
                        interval={0}
                      />
                      <YAxis />
                      <Tooltip 
                        formatter={(value, name) => [value, 'Total Hits']}
                        labelStyle={{ color: '#374151' }}
                        contentStyle={{ 
                          backgroundColor: '#fff',
                          border: '1px solid #e5e7eb',
                          borderRadius: '8px'
                        }}
                      />
                      <Legend />
                      <Bar 
                        dataKey="total_hits" 
                        name="Total Hits"
                        fill="#40518A"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                );
              } catch (chartError) {
                console.error('Chart rendering error:', chartError);
                return (
                  <div className="h-full flex items-center justify-center">
                    <div className="text-center">
                      <p className="text-red-600 mb-2">Error rendering chart</p>
                      <p className="text-gray-500 dark:text-gray-400 text-sm">
                        {chartError instanceof Error ? chartError.message : 'Unknown error'}
                      </p>
                      <button
                        onClick={fetchDashboardData}
                        className="mt-4 px-4 py-2 bg-[#40518A] text-white rounded-lg hover:bg-[#40518A]/90 transition-colors"
                      >
                        Retry
                      </button>
                    </div>
                  </div>
                );
              }
            })()}
          </div>
        )}
      </div>
    </div>
  );
};