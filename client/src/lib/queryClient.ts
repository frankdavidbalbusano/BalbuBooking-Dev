
import { QueryClient } from '@tanstack/react-query';

// Get session ID from localStorage - DON'T generate one automatically
function getSessionId(): string | null {
  return localStorage.getItem('sessionId');
}

// API request function with session handling
export async function apiRequest(url: string, options: RequestInit = {}) {
  const baseUrl = import.meta.env.VITE_API_URL || '';
  const fullUrl = `${baseUrl}${url}`;
  const sessionId = getSessionId();

  console.log(`🔒 API Request: ${url}, SessionID: ${sessionId ? sessionId.slice(0, 20) + '...' : 'missing'}`);

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  // Only add session header if we have a session ID
  if (sessionId) {
    headers['X-Session-ID'] = sessionId;
    headers['x-session-id'] = sessionId; // Add lowercase version for compatibility
  }

  const response = await fetch(fullUrl, {
    headers,
    credentials: 'include',
    ...options,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: 'Network error' }));
    
    console.log(`❌ API Error: ${response.status} - ${errorData.message || 'Unknown error'}`);
    
    // If session expired, clear it and redirect to login
    if (response.status === 401) {
      console.log('🔒 Session expired, clearing session and redirecting to login...');
      localStorage.removeItem('sessionId');
      
      // Only redirect if not already on login page
      if (!window.location.pathname.includes('/login')) {
        console.log('🔒 Redirecting to login page...');
        window.location.href = '/login';
      }
      throw new Error('Session expired');
    }
    
    throw new Error(errorData.message || `HTTP ${response.status}`);
  }

  // Store session ID if returned from login/register
  const data = await response.json();
  if (data.sessionId) {
    console.log(`💾 Storing new session ID: ${data.sessionId.slice(0, 20)}...`);
    localStorage.setItem('sessionId', data.sessionId);
  }

  return data;
}

// Default query function
const defaultQueryFn = async ({ queryKey }: { queryKey: (string | null)[] }) => {
  // Handle array-based query keys like ["/api/users", userId]
  let url: string;
  if (queryKey.length === 1) {
    url = queryKey[0] as string;
  } else {
    // Join array elements to form the complete URL
    url = queryKey.filter(Boolean).join('/');
  }
  if (!url) throw new Error('No URL provided');
  return apiRequest(url);
};

// Create query client with proper configuration
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: defaultQueryFn,
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes
      retry: (failureCount, error: any) => {
        // Don't retry on 401, 403, 404
        if (error?.message?.includes('401') || 
            error?.message?.includes('403') || 
            error?.message?.includes('404')) {
          return false;
        }
        return failureCount < 3;
      },
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: false,
    },
  },
});
