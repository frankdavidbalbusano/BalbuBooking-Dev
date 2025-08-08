
import { useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';
import { Keyboard } from '@capacitor/keyboard';
import { App } from '@capacitor/app';
import { Haptics, ImpactStyle } from '@capacitor/haptics';

export function useCapacitor() {
  const [isNative, setIsNative] = useState(false);
  const [platform, setPlatform] = useState<'ios' | 'android' | 'web'>('web');

  useEffect(() => {
    const checkPlatform = async () => {
      setIsNative(Capacitor.isNativePlatform());
      setPlatform(Capacitor.getPlatform() as 'ios' | 'android' | 'web');

      if (Capacitor.isNativePlatform()) {
        // Configurar StatusBar
        await StatusBar.setStyle({ style: Style.Dark });
        await StatusBar.setBackgroundColor({ color: '#0a0d12' });

        // Listener para el botón back de Android
        if (Capacitor.getPlatform() === 'android') {
          App.addListener('backButton', ({ canGoBack }) => {
            if (!canGoBack) {
              App.exitApp();
            } else {
              window.history.back();
            }
          });
        }

        // Configurar teclado
        Keyboard.addListener('keyboardWillShow', () => {
          document.body.classList.add('keyboard-open');
        });

        Keyboard.addListener('keyboardWillHide', () => {
          document.body.classList.remove('keyboard-open');
        });
      }
    };

    checkPlatform();
  }, []);

  const hapticFeedback = async (style: ImpactStyle = ImpactStyle.Light) => {
    if (isNative) {
      await Haptics.impact({ style });
    }
  };

  const hideKeyboard = async () => {
    if (isNative) {
      await Keyboard.hide();
    }
  };

  return {
    isNative,
    platform,
    hapticFeedback,
    hideKeyboard
  };
}
