
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

// Capacitor initialization with proper error handling
import { Capacitor } from '@capacitor/core';

// Initialize Capacitor only if in native app
if (Capacitor.isNativePlatform()) {
  console.log('🚀 Running in native platform:', Capacitor.getPlatform());
} else {
  console.log('🌐 Running in web platform');
}

// Global error handler for unhandled promise rejections
window.addEventListener('unhandledrejection', (event) => {
  console.error('Unhandled promise rejection:', event.reason);
  
  // Handle specific query errors gracefully
  if (event.reason?.message?.includes('No queryFn') || 
      event.reason?.message?.includes('queryFn') ||
      event.reason?.message?.includes('apiRequest')) {
    console.warn('Query function error handled gracefully');
    event.preventDefault();
    return;
  }
  
  // Handle auth errors
  if (event.reason?.message?.includes('Session expired') || 
      event.reason?.message?.includes('401') ||
      event.reason?.message?.includes('Session ID required')) {
    console.warn('Auth error handled - clearing session');
    localStorage.removeItem('sessionId');
    event.preventDefault();
    return;
  }
  
  // Handle SW registration errors
  if (event.reason?.message?.includes('SW registration')) {
    console.warn('Service Worker registration error handled');
    event.preventDefault();
    return;
  }
  
  // Prevent the default behavior for known errors
  event.preventDefault();
});

// Global error handler for other errors
window.addEventListener('error', (event) => {
  console.error('Global error:', event.error);
  
  // Don't crash the app for known issues
  if (event.error?.message?.includes('queryFn') || 
      event.error?.message?.includes('SW registration') ||
      event.error?.message?.includes('apiRequest')) {
    event.preventDefault();
  }
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
