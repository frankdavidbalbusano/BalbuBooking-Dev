import { useEffect, useState } from 'react';
import { isNativeMobile, isIOS, isAndroid, setStatusBarStyle, vibrate, getNetworkStatus } from '@/utils/mobile';
import { ImpactStyle } from '@capacitor/haptics';
import { useToast } from '@/hooks/use-toast';

interface MobileOptimizationProps {
  children: React.ReactNode;
}

export function MobileOptimization({ children }: MobileOptimizationProps) {
  const [isOnline, setIsOnline] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    // Initialize mobile optimizations
    if (isNativeMobile()) {
      console.log('🚀 Initializing mobile optimizations...');
      
      // Set status bar style
      setStatusBarStyle(true);
      
      // Check network status
      checkNetworkStatus();
      
      // Add network status listener
      const networkListener = () => {
        checkNetworkStatus();
      };
      
      window.addEventListener('online', networkListener);
      window.addEventListener('offline', networkListener);
      
      // Add touch feedback for buttons
      addTouchFeedback();
      
      // Optimize for platform-specific features
      if (isIOS()) {
        optimizeForIOS();
      } else if (isAndroid()) {
        optimizeForAndroid();
      }
      
      return () => {
        window.removeEventListener('online', networkListener);
        window.removeEventListener('offline', networkListener);
      };
    }
  }, []);

  const checkNetworkStatus = async () => {
    try {
      const status = await getNetworkStatus();
      setIsOnline(status.connected);
      
      if (!status.connected) {
        toast({
          title: "Sin conexión",
          description: "Verifica tu conexión a internet",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Error checking network status:', error);
    }
  };

  const addTouchFeedback = () => {
    // Add haptic feedback to buttons and interactive elements
    document.addEventListener('touchstart', (e) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'BUTTON' || 
          target.closest('button') || 
          target.classList.contains('touchable')) {
        vibrate(ImpactStyle.Light);
      }
    });
  };

  const optimizeForIOS = () => {
    // iOS-specific optimizations
    document.body.classList.add('ios-platform');
    
    // Add safe area classes
    document.documentElement.style.setProperty('--safe-area-inset-top', 'env(safe-area-inset-top)');
    document.documentElement.style.setProperty('--safe-area-inset-bottom', 'env(safe-area-inset-bottom)');
    
    // Disable elastic scrolling on certain elements
    const style = document.createElement('style');
    style.textContent = `
      .no-bounce {
        -webkit-overflow-scrolling: touch;
        overscroll-behavior: none;
      }
      
      .ios-safe-top {
        padding-top: env(safe-area-inset-top);
      }
      
      .ios-safe-bottom {
        padding-bottom: env(safe-area-inset-bottom);
      }
    `;
    document.head.appendChild(style);
  };

  const optimizeForAndroid = () => {
    // Android-specific optimizations
    document.body.classList.add('android-platform');
    
    // Add Material Design touches
    const style = document.createElement('style');
    style.textContent = `
      .android-ripple {
        position: relative;
        overflow: hidden;
      }
      
      .android-ripple::before {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%;
        width: 0;
        height: 0;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.3);
        transform: translate(-50%, -50%);
        transition: width 0.3s, height 0.3s;
      }
      
      .android-ripple:active::before {
        width: 200px;
        height: 200px;
      }
    `;
    document.head.appendChild(style);
  };

  // Network status indicator
  const NetworkIndicator = () => {
    if (isNativeMobile() && !isOnline) {
      return (
        <div className="fixed top-0 left-0 right-0 z-50 bg-red-600 text-white text-center py-2 text-sm">
          Sin conexión a internet
        </div>
      );
    }
    return null;
  };

  return (
    <div className={`mobile-optimized ${isNativeMobile() ? 'native-platform' : 'web-platform'}`}>
      <NetworkIndicator />
      {children}
    </div>
  );
}

// Hook para usar funcionalidades móviles en componentes
export function useMobileFeatures() {
  const [isNative] = useState(isNativeMobile());
  const [platform] = useState(isNative ? (isIOS() ? 'ios' : 'android') : 'web');

  const triggerHaptic = (style: ImpactStyle = ImpactStyle.Medium) => {
    if (isNative) {
      vibrate(style);
    }
  };

  return {
    isNative,
    platform,
    triggerHaptic,
    isIOS: isIOS(),
    isAndroid: isAndroid(),
  };
}