
import { QueryClient } from '@tanstack/react-query';

// Get session ID from localStorage or generate one
function getSessionId(): string {
  let sessionId = localStorage.getItem('sessionId');
  if (!sessionId) {
    sessionId = `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    localStorage.setItem('sessionId', sessionId);
  }
  return sessionId;
}

// API request function with session handling
export async function apiRequest(url: string, options: RequestInit = {}) {
  const baseUrl = import.meta.env.VITE_API_URL || '';
  const fullUrl = `${baseUrl}${url}`;
  const sessionId = getSessionId();

  const response = await fetch(fullUrl, {
    headers: {
      'Content-Type': 'application/json',
      'x-session-id': sessionId,
      ...options.headers,
    },
    credentials: 'include',
    ...options,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: 'Network error' }));
    
    // If session expired, clear it and redirect to login
    if (response.status === 401 && errorData.message?.includes('Session expired')) {
      localStorage.removeItem('sessionId');
      window.location.href = '/login';
      return;
    }
    
    throw new Error(errorData.message || `HTTP ${response.status}`);
  }

  // Store session ID if returned from login/register
  const data = await response.json();
  if (data.sessionId) {
    localStorage.setItem('sessionId', data.sessionId);
  }

  return data;
}

// Default query function
const defaultQueryFn = async ({ queryKey }: { queryKey: (string | null)[] }) => {
  const [url] = queryKey;
  if (!url) throw new Error('No URL provided');
  return apiRequest(url);
};

// Export the apiRequest function for direct use
export { apiRequest };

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
