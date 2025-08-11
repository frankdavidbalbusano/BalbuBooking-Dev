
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

  console.log(`🔒 API Request: ${url}, SessionID: ${sessionId ? sessionId.slice(0, 20) + '...' : 'missing'}`);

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
    
    console.log(`❌ API Error: ${response.status} - ${errorData.message || 'Unknown error'}`);
    
    // If session expired, clear it and try to auto-login first
    if (response.status === 401) {
      console.log('🔒 Session expired, attempting auto-login...');
      localStorage.removeItem('sessionId');
      
      // Try to get user credentials from localStorage for auto-login
      const lastEmail = localStorage.getItem('lastEmail');
      const lastPassword = localStorage.getItem('lastPassword');
      
      if (lastEmail && lastPassword && !url.includes('/auth/')) {
        console.log('🔒 Attempting auto-login with stored credentials...');
        try {
          const loginResponse = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: lastEmail, password: lastPassword })
          });
          
          if (loginResponse.ok) {
            const loginData = await loginResponse.json();
            localStorage.setItem('sessionId', loginData.sessionId);
            console.log('✅ Auto-login successful, retrying original request...');
            
            // Retry the original request with new session
            return apiRequest(url, options);
          }
        } catch (autoLoginError) {
          console.log('❌ Auto-login failed:', autoLoginError);
        }
      }
      
      // Only redirect if not already on login page
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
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
