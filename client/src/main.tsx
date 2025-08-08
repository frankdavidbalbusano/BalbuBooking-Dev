
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

// Capacitor initialization with proper error handling
import { Capacitor } from '@capacitor/core';
import { initializeMobileUtils, cleanupMobileUtils } from './utils/mobile';

// Initialize Capacitor only if in native app
if (Capacitor.isNativePlatform()) {
  console.log('🚀 Running in native platform:', Capacitor.getPlatform());
  initializeMobileUtils();
} else {
  console.log('🌐 Running in web platform');
}

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
  if (Capacitor.isNativePlatform()) {
    cleanupMobileUtils();
  }
});

// Global error handler for unhandled promise rejections
window.addEventListener('unhandledrejection', (event) => {
  console.error('Unhandled promise rejection:', event.reason);
  
  // Handle specific query errors gracefully
  if (event.reason?.message?.includes('No queryFn')) {
    console.warn('Query function missing - this will be handled by the default queryFn');
    event.preventDefault();
    return;
  }
  
  // Handle auth errors
  if (event.reason?.message?.includes('Session expired') || 
      event.reason?.message?.includes('401')) {
    console.warn('Auth error handled');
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
      event.error?.message?.includes('SW registration')) {
    event.preventDefault();
  }
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
