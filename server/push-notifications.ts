import * as webpush from 'web-push';
import { storage } from './storage';

// VAPID keys for Web Push - using generated keys for development
const VAPID_PUBLIC_KEY = process.env.VAPID_PUBLIC_KEY || 'BNFogvMYWBQCoHf7a5HgYv4d4ZCXCY_BQK9SWMkHoqsMBsJGMtH3V4vFWX0cRYG08W6tL5dChWG7Hka2dWrZejU';
const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY || '-0laOMVZqTUn6chOSPVn6LmR-0MFYS6YPIcxlwq3pZk';

console.log('🔐 Using VAPID keys for push notifications');
console.log('Public Key:', VAPID_PUBLIC_KEY);

webpush.setVapidDetails(
  'mailto:admin@balbu.com',
  VAPID_PUBLIC_KEY,
  VAPID_PRIVATE_KEY
);

export interface PushNotificationPayload {
  title: string;
  message: string;
  type: string;
  relatedId?: string;
  icon?: string;
  badge?: string;
  data?: any;
}

export function getVapidPublicKey(): string {
  return VAPID_PUBLIC_KEY;
}

export async function sendPushNotification(
  userId: string, 
  payload: PushNotificationPayload
): Promise<void> {
  try {
    // Get user's notification preferences
    const preferences = await storage.getNotificationPreferences(userId);
    
    if (!preferences.enablePushNotifications) {
      console.log(`Push notifications disabled for user ${userId}`);
      return;
    }

    // Check if this type of notification is enabled
    const typeEnabled = checkNotificationTypeEnabled(preferences, payload.type);
    if (!typeEnabled) {
      console.log(`Notification type ${payload.type} disabled for user ${userId}`);
      return;
    }

    // Check quiet hours
    if (preferences.enableQuietHours && isInQuietHours(preferences.quietHoursStart, preferences.quietHoursEnd)) {
      console.log(`Notification skipped due to quiet hours for user ${userId}`);
      return;
    }

    // Get user's push subscriptions
    const subscriptions = await storage.getPushSubscriptions(userId);
    
    if (subscriptions.length === 0) {
      console.log(`No active push subscriptions for user ${userId}`);
      return;
    }

    // Create the notification payload
    const notificationPayload = {
      title: payload.title,
      body: payload.message,
      icon: payload.icon || '/icon-192x192.png',
      badge: payload.badge || '/badge-72x72.png',
      data: {
        type: payload.type,
        relatedId: payload.relatedId,
        ...payload.data
      },
      actions: getNotificationActions(payload.type),
      requireInteraction: payload.type.includes('appointment'),
      tag: payload.type
    };

    // Send to all active subscriptions
    const pushPromises = subscriptions.map(async (subscription) => {
      try {
        await webpush.sendNotification(
          {
            endpoint: subscription.endpoint,
            keys: {
              p256dh: subscription.p256dhKey,
              auth: subscription.authKey
            }
          },
          JSON.stringify(notificationPayload)
        );
        console.log(`Push notification sent successfully to user ${userId}`);
      } catch (error: any) {
        console.error(`Failed to send push notification to subscription ${subscription.id}:`, error);
        
        // If subscription is invalid, mark as inactive
        if (error.statusCode === 410 || error.statusCode === 404) {
          await storage.removePushSubscription(userId, subscription.endpoint);
          console.log(`Removed invalid subscription for user ${userId}`);
        }
      }
    });

    await Promise.allSettled(pushPromises);
  } catch (error) {
    console.error(`Error sending push notification to user ${userId}:`, error);
  }
}

function checkNotificationTypeEnabled(preferences: any, type: string): boolean {
  const typeMap: { [key: string]: string } = {
    'appointment_created': 'appointmentCreated',
    'appointment_confirmed': 'appointmentConfirmed',
    'appointment_cancelled': 'appointmentCancelled',
    'appointment_rejected': 'appointmentRejected',
    'appointment_reminder': 'appointmentReminder',
    'new_follower': 'newFollower',
    'new_like': 'newLike',
    'new_comment': 'newComment'
  };

  const prefKey = typeMap[type];
  return prefKey ? preferences[prefKey] : true; // Default to true for unknown types
}

function isInQuietHours(quietStart: string, quietEnd: string): boolean {
  if (!quietStart || !quietEnd) return false;

  const now = new Date();
  const currentTime = now.getHours() * 60 + now.getMinutes();
  
  const [startHour, startMin] = quietStart.split(':').map(Number);
  const [endHour, endMin] = quietEnd.split(':').map(Number);
  
  const startTime = startHour * 60 + startMin;
  const endTime = endHour * 60 + endMin;

  // Handle cases where quiet hours span midnight
  if (startTime > endTime) {
    return currentTime >= startTime || currentTime <= endTime;
  } else {
    return currentTime >= startTime && currentTime <= endTime;
  }
}

function getNotificationActions(type: string): any[] {
  switch (type) {
    case 'appointment_created':
    case 'appointment_confirmed':
      return [
        {
          action: 'view',
          title: 'Ver Cita',
          icon: '/icons/calendar.png'
        },
        {
          action: 'chat',
          title: 'Contactar',
          icon: '/icons/chat.png'
        }
      ];
    case 'appointment_cancelled':
    case 'appointment_rejected':
      return [
        {
          action: 'view',
          title: 'Ver Detalles',
          icon: '/icons/info.png'
        },
        {
          action: 'search',
          title: 'Buscar Alternativas',
          icon: '/icons/search.png'
        }
      ];
    case 'new_follower':
      return [
        {
          action: 'profile',
          title: 'Ver Perfil',
          icon: '/icons/user.png'
        }
      ];
    default:
      return [];
  }
}

export const VAPID_KEYS = {
  publicKey: VAPID_PUBLIC_KEY,
  privateKey: VAPID_PRIVATE_KEY
};