import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';

export function usePushNotifications() {
  const [isSupported, setIsSupported] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [subscription, setSubscription] = useState<PushSubscription | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const checkPushSupport = async () => {
      if ('serviceWorker' in navigator && 'PushManager' in window) {
        setIsSupported(true);
        
        try {
          // Wait for service worker to be ready
          const registration = await navigator.serviceWorker.ready;
          
          // Check if already subscribed
          const existingSubscription = await registration.pushManager.getSubscription();
          
          if (existingSubscription) {
            setIsSubscribed(true);
            setSubscription(existingSubscription);
          }
        } catch (error) {
          console.error('Error checking push subscription:', error);
        }
      } else {
        console.log('Push notifications not supported');
      }
      
      setIsLoading(false);
    };

    checkPushSupport();
  }, []);

  const subscribe = async () => {
    if (!isSupported) {
      toast({
        title: "No Compatible",
        description: "Tu navegador no soporta notificaciones push.",
        variant: "destructive"
      });
      return false;
    }

    try {
      setIsLoading(true);
      
      // Request notification permission
      const permission = await Notification.requestPermission();
      
      if (permission !== 'granted') {
        toast({
          title: "Permisos Denegados",
          description: "Debes permitir las notificaciones para recibir alertas.",
          variant: "destructive"
        });
        return false;
      }

      // Get service worker registration
      const registration = await navigator.serviceWorker.ready;
      
      // Get VAPID public key from server
      const response = await fetch('/api/push-notifications/vapid-key', {
        credentials: 'include'
      });
      
      if (!response.ok) {
        throw new Error('Failed to get VAPID key');
      }
      
      const { publicKey } = await response.json();
      
      // Subscribe to push notifications
      const pushSubscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey)
      });

      // Send subscription to server
      const subscribeResponse = await fetch('/api/push-notifications/subscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          endpoint: pushSubscription.endpoint,
          keys: pushSubscription.toJSON().keys
        })
      });

      if (!subscribeResponse.ok) {
        throw new Error('Failed to save subscription on server');
      }

      setIsSubscribed(true);
      setSubscription(pushSubscription);
      
      toast({
        title: "¡Activado!",
        description: "Ahora recibirás notificaciones push en tu dispositivo.",
      });
      
      return true;
    } catch (error: any) {
      console.error('Error subscribing to push notifications:', error);
      toast({
        title: "Error",
        description: error.message || "No se pudo activar las notificaciones.",
        variant: "destructive"
      });
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const unsubscribe = async () => {
    if (!subscription) return false;

    try {
      setIsLoading(true);
      
      // Unsubscribe from browser
      const success = await subscription.unsubscribe();
      
      if (success) {
        // Remove from server
        await fetch('/api/push-notifications/unsubscribe', {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
          body: JSON.stringify({
            endpoint: subscription.endpoint
          })
        });

        setIsSubscribed(false);
        setSubscription(null);
        
        toast({
          title: "Desactivado",
          description: "Ya no recibirás notificaciones push.",
        });
        
        return true;
      }
      
      return false;
    } catch (error: any) {
      console.error('Error unsubscribing from push notifications:', error);
      toast({
        title: "Error",
        description: "No se pudo desactivar las notificaciones.",
        variant: "destructive"
      });
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    isSupported,
    isSubscribed,
    isLoading,
    subscribe,
    unsubscribe
  };
}

// Helper function to convert VAPID key
function urlBase64ToUint8Array(base64String: string) {
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding)
    .replace(/-/g, '+')
    .replace(/_/g, '/');

  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}