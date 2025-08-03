import React, { useState, useEffect } from 'react';
import { Search, Filter, ChevronLeft, ChevronRight, Eye } from 'lucide-react';
import { SimpleDateRangePicker } from '../components/UI/SimpleDateRangePicker';
import { LoadingSpinner } from '../components/UI/LoadingSpinner';
import { Modal } from '../components/UI/Modal';
import { Breadcrumb } from '../components/UI/Breadcrumb';
import { ApiService } from '../services/api';
import { formatDate, formatDisplayDate } from '../utils/dateHelpers';

export const Worklog: React.FC = () => {
  const [startDate, setStartDate] = useState(() => {
    const today = new Date();
    return today;
  });
  const [endDate, setEndDate] = useState(() => {
    const today = new Date();
    return today;
  });
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 15,
    totalPages: 1,
    totalCount: 0
  });

  // Filters
  const [filters, setFilters] = useState({
    sessionId: '',
    email: '',
    appName: ''
  });
  const [appNames, setAppNames] = useState<string[]>([]);

  // Session detail modal
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [sessionEvents, setSessionEvents] = useState<any[]>([]);
  const [sessionModalLoading, setSessionModalLoading] = useState(false);

  // Content modal
  const [contentModalOpen, setContentModalOpen] = useState(false);
  const [eventContent, setEventContent] = useState('');
  const [contentLoading, setContentLoading] = useState(false);

  const breadcrumbItems = [
    { label: 'Worklog', current: true }
  ];

  const fetchAppNames = async () => {
    try {
      const names = await ApiService.getAvailableAppNames();
      console.log('Raw app names API response:', names);
      console.log('App names type:', typeof names);
      console.log('Is Array:', Array.isArray(names));
      console.log('App names keys:', names ? Object.keys(names) : 'null/undefined');
      
      // Handle different possible response structures
      let appNamesArray: string[] = [];
      
      if (Array.isArray(names)) {
        appNamesArray = names;
      } else if (names && typeof names === 'object') {
        // If it's an object, check for common data properties
        if (names.app_names && Array.isArray(names.app_names)) {
          appNamesArray = names.app_names;
        } else if (names.data && Array.isArray(names.data)) {
          appNamesArray = names.data;
        } else if (names.results && Array.isArray(names.results)) {
          appNamesArray = names.results;
        } else if (names.items && Array.isArray(names.items)) {
          appNamesArray = names.items;
        } else {
          // If it's an object but no array found, try to extract string values
          appNamesArray = Object.values(names).filter(item => typeof item === 'string') as string[];
        }
      }
      
      console.log('Processed app names:', appNamesArray);
      
      setAppNames(appNamesArray);
    } catch (err) {
      console.error('Failed to fetch app names:', err);
      setAppNames([]);
    }
  };

  const fetchSessions = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const params = {
        page: pagination.page,
        pageSize: pagination.pageSize,
        email: filters.email || undefined,
        appName: filters.appName || undefined,
        sessionId: filters.sessionId || undefined,
        dateFrom: formatDate(startDate),
        dateTo: formatDate(endDate)
      };
      
      console.log('Fetching sessions with params:', params);
      
      const result = await ApiService.getSessionCounts(params);
      
      console.log('Raw sessions API response:', result);
      console.log('Result type:', typeof result);
      console.log('Is Array:', Array.isArray(result));
      console.log('Result keys:', result ? Object.keys(result) : 'null/undefined');
      
      // Handle different possible response structures
      let sessionsArray: any[] = [];
      let totalPages = 1;
      let totalCount = 0;
      
      if (Array.isArray(result)) {
        sessionsArray = result;
      } else if (result && typeof result === 'object') {
        // Extract sessions from different possible properties
        if (result.sessions && Array.isArray(result.sessions)) {
          sessionsArray = result.sessions;
        } else if (result.data && Array.isArray(result.data)) {
          sessionsArray = result.data;
        } else if (result.results && Array.isArray(result.results)) {
          sessionsArray = result.results;
        } else if (result.items && Array.isArray(result.items)) {
          sessionsArray = result.items;
        }
        
        // Extract pagination info
        totalPages = result.total_pages || result.totalPages || result.pages || 1;
        totalCount = result.total_count || result.totalCount || result.count || 0;
      }
      
      // Map API data to component expected format
      const mappedSessions = sessionsArray.map(session => ({
        session_id: session.session_id,
        agent_call: session.user_id || 'Unknown',
        email: session.user_id ? `${session.user_id}@example.com` : 'unknown@example.com',
        app_name: session.app_name,
        mode: session.count > 1 ? 'active' : 'debug',
        created_at: session.first_timestamp || session.last_timestamp || new Date().toISOString()
      }));
      
      console.log('Processed sessions:', mappedSessions);
      console.log('Sessions length:', mappedSessions.length);
      console.log('Pagination:', { totalPages, totalCount });
      
      setSessions(mappedSessions);
      setPagination(prev => ({
        ...prev,
        totalPages,
        totalCount
      }));
    } catch (err) {
      console.error('Sessions fetch error:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch sessions');
      setSessions([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchSessionEvents = async (sessionId: string) => {
    try {
      setSessionModalLoading(true);
      const events = await ApiService.getSessionEvents(sessionId);
      setSessionEvents(events || []);
    } catch (err) {
      console.error('Failed to fetch session events:', err);
      setSessionEvents([]);
    } finally {
      setSessionModalLoading(false);
    }
  };

  const fetchEventContent = async (eventId: string) => {
    try {
      setContentLoading(true);
      const result = await ApiService.getEventContent(eventId);
      setEventContent(result.content || 'No content available');
      setContentModalOpen(true);
    } catch (err) {
      console.error('Failed to fetch event content:', err);
      setEventContent('Failed to load content');
      setContentModalOpen(true);
    } finally {
      setContentLoading(false);
    }
  };

  useEffect(() => {
    fetchAppNames();
  }, []);

  useEffect(() => {
    fetchSessions();
  }, [pagination.page, filters, startDate, endDate]);

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPagination(prev => ({ ...prev, page: 1 })); // Reset to first page
  };

  const handleSessionClick = (sessionId: string) => {
    setSelectedSessionId(sessionId);
    fetchSessionEvents(sessionId);
  };

  const handlePageChange = (newPage: number) => {
    setPagination(prev => ({ ...prev, page: newPage }));
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <Breadcrumb items={breadcrumbItems} />
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between space-y-4 sm:space-y-0">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Worklog</h1>
        <SimpleDateRangePicker
          startDate={startDate}
          endDate={endDate}
          onStartDateChange={setStartDate}
          onEndDateChange={setEndDate}
          placeholder="Select Date Range"
        />
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 sm:p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Filter className="w-5 h-5 text-gray-500 dark:text-gray-400" />
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Filters</h2>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search by Session ID"
              value={filters.sessionId}
              onChange={(e) => handleFilterChange('sessionId', e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#40518A] focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>
          
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search by Email"
              value={filters.email}
              onChange={(e) => handleFilterChange('email', e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#40518A] focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>
          
          <select
            value={filters.appName}
            onChange={(e) => handleFilterChange('appName', e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#40518A] focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          >
            <option value="">All Apps</option>
            {Array.isArray(appNames) && appNames.map(name => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Sessions Table */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
        <div className="p-4 sm:p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Sessions</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {pagination.totalCount} total sessions
          </p>
        </div>

        {loading ? (
          <div className="p-12">
            <LoadingSpinner size="lg" />
          </div>
        ) : error ? (
          <div className="p-12 text-center">
            <p className="text-red-600 mb-2">Error loading sessions</p>
            <p className="text-gray-500 text-sm">{error}</p>
            <button
              onClick={fetchSessions}
              className="mt-4 px-4 py-2 bg-[#40518A] text-white rounded-lg hover:bg-[#40518A]/90 transition-colors"
            >
              Retry
            </button>
          </div>
        ) : sessions.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-gray-500 dark:text-gray-400 text-lg">No sessions found</p>
            <p className="text-gray-400 dark:text-gray-500 text-sm">Try adjusting your filters</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[800px]">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Session ID
                    </th>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider hidden sm:table-cell">
                      Agent Call
                    </th>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider hidden lg:table-cell">
                      Email
                    </th>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      App Name
                    </th>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider hidden md:table-cell">
                      Mode
                    </th>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider hidden lg:table-cell">
                      Created At
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                  {sessions.map((session) => (
                    <tr
                      key={session.session_id}
                      onClick={() => handleSessionClick(session.session_id)}
                      className="hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors"
                    >
                      <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm font-mono text-[#40518A]">
                        <div className="truncate max-w-[120px] sm:max-w-none">
                          {session.session_id}
                        </div>
                      </td>
                      <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white hidden sm:table-cell">
                        <div className="truncate max-w-[100px]">
                          {session.agent_call}
                        </div>
                      </td>
                      <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white hidden lg:table-cell">
                        <div className="truncate max-w-[150px]">
                          {session.email}
                        </div>
                      </td>
                      <td className="px-3 sm:px-6 py-4 whitespace-nowrap">
                        <span className="px-2 py-1 text-xs font-medium bg-[#40518A]/10 text-[#40518A] rounded-full">
                          {session.app_name}
                        </span>
                      </td>
                      <td className="px-3 sm:px-6 py-4 whitespace-nowrap hidden md:table-cell">
                        <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">
                          {session.mode}
                        </span>
                      </td>
                      <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400 hidden lg:table-cell">
                        {formatDisplayDate(session.created_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="px-4 sm:px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row items-center justify-between space-y-2 sm:space-y-0">
              <div className="text-sm text-gray-500 dark:text-gray-400">
                Page {pagination.page} of {pagination.totalPages}
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page === 1}
                  className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  <ChevronLeft className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                </button>
                <button
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page === pagination.totalPages}
                  className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  <ChevronRight className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Session Detail Modal */}
      <Modal
        isOpen={!!selectedSessionId}
        onClose={() => setSelectedSessionId(null)}
        title={`Session Details: ${selectedSessionId}`}
        size="xl"
      >
        {sessionModalLoading ? (
          <div className="py-8">
            <LoadingSpinner size="lg" />
          </div>
        ) : sessionEvents.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-gray-500 dark:text-gray-400">No events found for this session</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">ID</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Author</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Call Type</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Content</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Created At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {sessionEvents.map((event) => (
                  <tr key={event.id}>
                    <td className="px-4 py-3 text-sm font-mono text-gray-900 dark:text-white">{event.id}</td>
                    <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">{event.author}</td>
                    <td className="px-4 py-3 text-sm">
                      <span className="px-2 py-1 text-xs font-medium bg-purple-100 text-purple-800 rounded-full">
                        {event.call_type}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <button
                        onClick={() => fetchEventContent(event.id)}
                        disabled={contentLoading}
                        className="flex items-center space-x-1 px-3 py-1 bg-[#40518A]/10 text-[#40518A] rounded-lg hover:bg-[#40518A]/20 transition-colors disabled:opacity-50"
                      >
                        <Eye className="w-4 h-4" />
                        <span>View</span>
                      </button>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">
                      {formatDisplayDate(event.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Modal>

      {/* Content Modal */}
      <Modal
        isOpen={contentModalOpen}
        onClose={() => setContentModalOpen(false)}
        title="Event Content"
        size="lg"
      >
        {contentLoading ? (
          <div className="py-8">
            <LoadingSpinner size="lg" />
          </div>
        ) : (
          <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 max-h-96 overflow-y-auto">
            <pre className="whitespace-pre-wrap text-sm text-gray-800 dark:text-gray-200">
              {eventContent}
            </pre>
          </div>
        )}
      </Modal>
    </div>
  );
};