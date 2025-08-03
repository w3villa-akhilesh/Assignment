export interface DashboardData {
  app_name: string;
  total_hits: number;
}

export interface SessionData {
  session_id: string;
  agent_call: number;
  email: string;
  app_name: string;
  mode: string;
  created_at: string;
}

export interface SessionListResponse {
  sessions: SessionData[];
  total_count: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface EventData {
  id: string;
  author: string;
  call_type: string;
  content: string;
  created_at: string;
}

export interface EventContentResponse {
  content: string;
}