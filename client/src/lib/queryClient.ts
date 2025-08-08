
import { QueryClient } from '@tanstack/react-query';

// Default query function that handles API calls
const defaultQueryFn = async ({ queryKey }: { queryKey: any[] }) => {
  const [url, params] = queryKey;
  
  // Handle different query key formats
  let endpoint: string;
  if (typeof url === 'string') {
    endpoint = url;
  } else if (Array.isArray(url)) {
    endpoint = url[0];
  } else {
    throw new Error('Invalid query key format');
  }

  // Build URL with parameters
  const baseUrl = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const fullUrl = params ? `${baseUrl}?${new URLSearchParams(params)}` : baseUrl;

  // Get session from localStorage
  const sessionId = localStorage.getItem('sessionId');
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  
  if (sessionId) {
    headers['x-session-id'] = sessionId;
  }

  const response = await fetch(fullUrl, {
    method: 'GET',
    headers,
  });

  if (!response.ok) {
    if (response.status === 401) {
      // Clear invalid session
      localStorage.removeItem('sessionId');
      localStorage.removeItem('user');
      throw new Error('Session expired');
    }
    
    const errorText = await response.text();
    throw new Error(`HTTP ${response.status}: ${errorText}`);
  }

  return response.json();
};

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: defaultQueryFn,
      retry: (failureCount, error: any) => {
        // Don't retry on 401/403 errors
        if (error?.message?.includes('401') || error?.message?.includes('403')) {
          return false;
        }
        return failureCount < 2;
      },
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes (renamed from cacheTime)
    },
    mutations: {
      retry: 1,
    },
  },
});
