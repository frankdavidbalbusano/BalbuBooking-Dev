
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
  // Prevent the default behavior (console error)
  event.preventDefault();
});

// Global error handler for other errors
window.addEventListener('error', (event) => {
  console.error('Global error:', event.error);
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
