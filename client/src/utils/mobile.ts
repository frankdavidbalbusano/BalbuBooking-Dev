import { Capacitor } from '@capacitor/core';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Geolocation } from '@capacitor/geolocation';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { StatusBar, Style } from '@capacitor/status-bar';
import { Keyboard } from '@capacitor/keyboard';
import { Network } from '@capacitor/network';

// Platform detection
export const isNativeMobile = () => Capacitor.isNativePlatform();
export const isIOS = () => Capacitor.getPlatform() === 'ios';
export const isAndroid = () => Capacitor.getPlatform() === 'android';
export const isWeb = () => Capacitor.getPlatform() === 'web';

// Camera utilities for mobile
export const takePicture = async () => {
  try {
    const image = await Camera.getPhoto({
      quality: 90,
      allowEditing: true,
      resultType: CameraResultType.Uri,
      source: CameraSource.Camera,
    });
    
    return image.webPath;
  } catch (error) {
    console.error('Error taking picture:', error);
    throw error;
  }
};

export const selectFromGallery = async () => {
  try {
    const image = await Camera.getPhoto({
      quality: 90,
      allowEditing: true,
      resultType: CameraResultType.Uri,
      source: CameraSource.Photos,
    });
    
    return image.webPath;
  } catch (error) {
    console.error('Error selecting from gallery:', error);
    throw error;
  }
};

// Geolocation utilities
export const getCurrentPosition = async () => {
  try {
    const coordinates = await Geolocation.getCurrentPosition();
    return {
      latitude: coordinates.coords.latitude,
      longitude: coordinates.coords.longitude,
      accuracy: coordinates.coords.accuracy
    };
  } catch (error) {
    console.error('Error getting location:', error);
    throw error;
  }
};

// Haptic feedback
export const vibrate = async (style: ImpactStyle = ImpactStyle.Medium) => {
  try {
    if (isNativeMobile()) {
      await Haptics.impact({ style });
    }
  } catch (error) {
    console.error('Error with haptics:', error);
  }
};

// Status bar management
export const setStatusBarStyle = async (isDark: boolean) => {
  try {
    if (isNativeMobile()) {
      await StatusBar.setStyle({
        style: isDark ? Style.Dark : Style.Light,
      });
    }
  } catch (error) {
    console.error('Error setting status bar:', error);
  }
};

// Keyboard management
export const addKeyboardListeners = () => {
  if (isNativeMobile()) {
    Keyboard.addListener('keyboardWillShow', (info) => {
      document.body.style.paddingBottom = `${info.keyboardHeight}px`;
    });

    Keyboard.addListener('keyboardWillHide', () => {
      document.body.style.paddingBottom = '0px';
    });
  }
};

export const removeKeyboardListeners = () => {
  if (isNativeMobile()) {
    Keyboard.removeAllListeners();
  }
};

// Network status
export const getNetworkStatus = async () => {
  try {
    const status = await Network.getStatus();
    return {
      connected: status.connected,
      connectionType: status.connectionType
    };
  } catch (error) {
    console.error('Error getting network status:', error);
    return { connected: true, connectionType: 'wifi' };
  }
};

// Safe area utilities for notched devices
export const applySafeAreaInsets = () => {
  if (isNativeMobile()) {
    // Add CSS custom properties for safe areas
    const style = document.createElement('style');
    style.textContent = `
      :root {
        --safe-area-inset-top: env(safe-area-inset-top);
        --safe-area-inset-right: env(safe-area-inset-right);
        --safe-area-inset-bottom: env(safe-area-inset-bottom);
        --safe-area-inset-left: env(safe-area-inset-left);
      }
      
      .safe-area-top {
        padding-top: var(--safe-area-inset-top);
      }
      
      .safe-area-bottom {
        padding-bottom: var(--safe-area-inset-bottom);
      }
      
      .safe-area-left {
        padding-left: var(--safe-area-inset-left);
      }
      
      .safe-area-right {
        padding-right: var(--safe-area-inset-right);
      }
    `;
    document.head.appendChild(style);
  }
};

// Initialize mobile utilities
export const initializeMobileUtils = () => {
  applySafeAreaInsets();
  addKeyboardListeners();
  
  // Set initial status bar style
  setStatusBarStyle(true); // Dark style for our app
};

// Cleanup mobile utilities
export const cleanupMobileUtils = () => {
  removeKeyboardListeners();
};