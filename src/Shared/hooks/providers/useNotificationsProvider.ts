import { useState, useEffect, useRef } from 'react';
import { collection, onSnapshot, addDoc, doc, updateDoc, writeBatch, Timestamp } from 'firebase/firestore';
import { db } from '../../lib/firebase';

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'application' | 'interview' | 'verification' | 'message' | 'system';
  timestamp: any;
  read: boolean;
  link?: string;
}

export function useNotificationsProvider(user: any) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  // Track IDs we've already shown a push notification for
  const shownIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!user) {
      setNotifications([]);
      return;
    }

    let notificationsUnsubscribe = () => {};

    // Standard user notification listener
    const notificationsRef = collection(db, 'users', user.id, 'notifications');
    notificationsUnsubscribe = onSnapshot(
      notificationsRef,
      (snapshot) => {
        const loaded = snapshot.docs.map((doc) => {
          const data = doc.data();
          return {
            ...data,
            id: doc.id,
          } as Notification;
        });

        const sorted = loaded.sort((a, b) => {
          const timeA = a.timestamp?.toMillis?.() || 0;
          const timeB = b.timestamp?.toMillis?.() || 0;
          return timeB - timeA;
        });

        setNotifications(sorted);

        // Fire native OS push notification for each genuinely new unread notification
        if ('Notification' in window && Notification.permission === 'granted') {
          sorted.forEach((notif) => {
            if (!notif.read && !shownIdsRef.current.has(notif.id)) {
              shownIdsRef.current.add(notif.id);
              // Only alert for notifications received in the last 30 seconds
              const age = Date.now() - (notif.timestamp?.toMillis?.() || 0);
              if (age < 30_000) {
                navigator.serviceWorker?.ready
                  .then((reg) => reg.showNotification(`SecureVitae™ — ${notif.title}`, {
                    body: notif.message,
                    icon: '/favicon.png',
                    badge: '/favicon.png',
                    tag: notif.id,
                    data: { link: notif.link || '/' },
                  }))
                  .catch(() => {
                    // Fallback to basic Notification API
                    try { new Notification(`SecureVitae™ — ${notif.title}`, { body: notif.message, icon: '/favicon.png' }); }
                    catch { /* not available */ }
                  });
              }
            }
          });
        }
      },
      (error) => {
        const ignored = ['permission-denied', 'failed-precondition', 'unimplemented'];
        if (!ignored.includes(error.code)) {
          console.error('Notifications listener error:', error);
        }
      }
    );

    return () => {
      notificationsUnsubscribe();
    };
  }, [user?.id]);

  const addNotification = async (targetUserId: string, notificationData: Omit<Notification, 'id' | 'timestamp' | 'read'>) => {
    try {
      await addDoc(collection(db, 'users', targetUserId, 'notifications'), {
        ...notificationData,
        read: false,
        timestamp: Timestamp.now(),
      });
    } catch (error) {
      console.error('Error adding notification:', error);
    }
  };

  const markAsRead = async (notificationId: string) => {
    if (user) {
      try {
        await updateDoc(doc(db, 'users', user.id, 'notifications', notificationId), {
          read: true,
        });
      } catch (error) {
        console.error('Error marking notification as read:', error);
      }
    }
  };

  const markAllAsRead = async () => {
    if (user && notifications.length > 0) {
      try {
        const batch = writeBatch(db);
        notifications.forEach((notif) => {
          if (!notif.read) {
            const ref = doc(db, 'users', user.id, 'notifications', notif.id);
            batch.update(ref, { read: true });
          }
        });
        await batch.commit();
      } catch (error) {
        console.error('Error marking all notifications as read:', error);
      }
    }
  };

  const clearAll = async () => {
    if (user && notifications.length > 0) {
      try {
        const batch = writeBatch(db);
        notifications.forEach((notif) => {
          const ref = doc(db, 'users', user.id, 'notifications', notif.id);
          batch.delete(ref);
        });
        await batch.commit();
      } catch (error) {
        console.error('Error clearing all notifications:', error);
      }
    }
  };

  const deleteNotification = async (notificationId: string) => {
    if (user) {
      try {
        const batch = writeBatch(db);
        const ref = doc(db, 'users', user.id, 'notifications', notificationId);
        batch.delete(ref);
        await batch.commit();
      } catch (error) {
        console.error('Error deleting notification:', error);
      }
    }
  };

  return {
    notifications,
    addNotification,
    markAsRead,
    markAllAsRead,
    clearAll,
    deleteNotification,
  };
}
