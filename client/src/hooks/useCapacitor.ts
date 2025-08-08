
import { useState, useEffect } from 'react';
import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';
import { Device } from '@capacitor/device';
import { App as CapacitorApp } from '@capacitor/app';

export interface CapacitorInfo {
  platform: string;
  isNative: boolean;
  deviceInfo?: any;
  isLoading: boolean;
  error?: string;
}

export function useCapacitor(): CapacitorInfo {
  const [capacitorInfo, setCapacitorInfo] = useState<CapacitorInfo>({
    platform: 'web',
    isNative: false,
    isLoading: true,
    error: undefined
  });

  useEffect(() => {
    const initializeCapacitor = async () => {
      try {
        const platform = Capacitor.getPlatform();
        const isNative = Capacitor.isNativePlatform();
        
        console.log('🔧 Capacitor Platform:', platform);
        console.log('🔧 Is Native:', isNative);

        let deviceInfo = null;
        
        if (isNative) {
          try {
            // Only call native APIs if we're in a native environment
            deviceInfo = await Device.getInfo();
            console.log('📱 Device Info:', deviceInfo);

            // Configure status bar for native apps
            if (platform === 'ios') {
              await StatusBar.setStyle({ style: Style.Light });
            } else if (platform === 'android') {
              await StatusBar.setBackgroundColor({ color: '#000000' });
            }

            // Handle back button for Android
            if (platform === 'android') {
              CapacitorApp.addListener('backButton', ({ canGoBack }) => {
                if (!canGoBack) {
                  CapacitorApp.exitApp();
                } else {
                  window.history.back();
                }
              });
            }
          } catch (nativeError) {
            console.warn('⚠️ Native API error (expected in web):', nativeError);
            // Don't treat native API errors as fatal in web environment
          }
        }

        setCapacitorInfo({
          platform,
          isNative,
          deviceInfo,
          isLoading: false,
          error: undefined
        });
      } catch (error) {
        console.error('❌ Capacitor initialization error:', error);
        setCapacitorInfo({
          platform: 'web',
          isNative: false,
          isLoading: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    };

    initializeCapacitor();
  }, []);

  return capacitorInfo;
}
