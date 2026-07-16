import { useState, useEffect, useCallback } from 'react';
import { db } from '../lib/firebase';
import { doc, setDoc, deleteField, updateDoc } from 'firebase/firestore';

export type NotificationPermission = 'default' | 'granted' | 'denied';

/**
 * Manages browser push notification permission and dispatches
 * native OS notifications via the Service Worker.
 *
 * Works with the existing Firestore notification system — no FCM needed.
 * When the user grants permission, their preference is saved to Firestore
 * so we know not to ask again.
 */
export function usePushNotifications(userId: string | null) {
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [isSupported, setIsSupported] = useState(false);

  useEffect(() => {
    const supported = 'Notification' in window && 'serviceWorker' in navigator;
    setIsSupported(supported);
    if (supported) {
      setPermission(Notification.permission as NotificationPermission);
    }
  }, []);

  /**
   * Request browser notification permission from the user.
   * Called when the user clicks "Enable Notifications".
   */
  const requestPermission = useCallback(async (): Promise<boolean> => {
    if (!isSupported) return false;

    try {
      const result = await Notification.requestPermission();
      setPermission(result as NotificationPermission);

      // Save preference to Firestore so we don't re-ask
      if (userId && result === 'granted') {
        await setDoc(
          doc(db, 'users', userId),
          { pushNotificationsEnabled: true },
          { merge: true }
        );
      }

      return result === 'granted';
    } catch {
      return false;
    }
  }, [isSupported, userId]);

  /**
   * Show a native OS push notification.
   * Uses the Service Worker registration for background support (PWA).
   */
  const showNotification = useCallback(
    async (title: string, body: string, options?: { link?: string; icon?: string }) => {
      if (!isSupported || Notification.permission !== 'granted') return;

      const notifOptions: any = {
        body,
        icon: options?.icon || '/favicon.png',
        badge: '/favicon.png',
        tag: 'securevitae-notification',
        renotify: true,
        data: { link: options?.link || '/' },
      };

      try {
        // Use Service Worker for background/PWA notifications
        const registration = await navigator.serviceWorker.ready;
        await registration.showNotification(`SecureVitae™ — ${title}`, notifOptions);
      } catch {
        // Fallback to basic Notification API (tab must be in foreground)
        try {
          new Notification(`SecureVitae™ — ${title}`, notifOptions);
        } catch {
          // Notifications not available in this context
        }
      }
    },
    [isSupported]
  );

  /**
   * Disable push notifications and update Firestore.
   */
  const disableNotifications = useCallback(async () => {
    if (userId) {
      try {
        await updateDoc(doc(db, 'users', userId), {
          pushNotificationsEnabled: deleteField(),
        });
      } catch {
        // Ignore — user can always re-enable
      }
    }
  }, [userId]);

  return {
    isSupported,
    permission,
    isGranted: permission === 'granted',
    isDenied: permission === 'denied',
    requestPermission,
    showNotification,
    disableNotifications,
  };
}
