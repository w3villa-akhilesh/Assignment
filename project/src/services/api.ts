const BASE_URL = 'http://0.0.0.0:8000';

export class ApiService {
  private static async request<T>(endpoint: string): Promise<T> {
    try {
      const url = `${BASE_URL}${endpoint}`;
      console.log('Making API request to:', url);
      
      const response = await fetch(url);
      console.log('API response status:', response.status);
      console.log('API response headers:', Object.fromEntries(response.headers.entries()));
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('API error response:', errorText);
        throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
      }
      
      const data = await response.json();
      console.log('API response data:', data);
      return data;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  static async getDashboardData(startDate: string, endDate: string) {
    return this.request<any[]>(
      `/dashboard_data?start_date=${startDate}&end_date=${endDate}`
    );
  }

  static async getAvailableAppNames() {
    return this.request<string[]>('/available_app_names');
  }

  static async getSessionCounts(params: {
    page?: number;
    pageSize?: number;
    email?: string;
    appName?: string;
    sessionId?: string;
    dateFrom?: string;
    dateTo?: string;
  }) {
    const searchParams = new URLSearchParams();
    
    if (params.page) searchParams.append('page', params.page.toString());
    if (params.pageSize) searchParams.append('page_size', params.pageSize.toString());
    if (params.email) searchParams.append('email', params.email);
    if (params.appName) searchParams.append('app_name', params.appName);
    if (params.sessionId) searchParams.append('session_id', params.sessionId);
    if (params.dateFrom) searchParams.append('date_from', params.dateFrom);
    if (params.dateTo) searchParams.append('date_to', params.dateTo);

    return this.request<any>(`/session_counts?${searchParams.toString()}`);
  }

  static async getSessionEvents(sessionId: string) {
    return this.request<any[]>(`/events/${sessionId}`);
  }

  static async getEventContent(eventId: string) {
    return this.request<any>(`/event/content?event_id=${eventId}`);
  }
}