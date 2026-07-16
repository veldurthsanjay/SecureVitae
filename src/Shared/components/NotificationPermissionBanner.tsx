import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bell, BellOff, X, CheckCircle } from 'lucide-react';
import { usePushNotifications } from '../hooks/usePushNotifications';

interface Props {
  userId: string | null;
}

/**
 * A smart notification permission banner.
 * - Shows only if permission hasn't been granted or denied yet
 * - Disappears automatically after granting
 * - Stores dismissal in sessionStorage so it doesn't re-appear in the same session
 */
export function NotificationPermissionBanner({ userId }: Props) {
  const { isSupported, permission, requestPermission } = usePushNotifications(userId);
  const [dismissed, setDismissed] = useState(
    () => sessionStorage.getItem('sv-notif-dismissed') === 'true'
  );
  const [justGranted, setJustGranted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleDismiss = () => {
    sessionStorage.setItem('sv-notif-dismissed', 'true');
    setDismissed(true);
  };

  const handleEnable = async () => {
    setLoading(true);
    const granted = await requestPermission();
    setLoading(false);
    if (granted) {
      setJustGranted(true);
      setTimeout(() => {
        sessionStorage.setItem('sv-notif-dismissed', 'true');
        setDismissed(true);
      }, 2500);
    }
  };

  // Don't show if: not supported, already decided, or dismissed this session
  if (!isSupported || permission !== 'default' || dismissed) return null;

  return (
    <AnimatePresence>
      {!dismissed && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="mx-4 mt-3 mb-1 rounded-xl border border-emerald-500/20 bg-gradient-to-r from-emerald-500/10 to-teal-500/10 backdrop-blur-sm p-3 flex items-center gap-3"
        >
          {justGranted ? (
            <>
              <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
              <span className="text-sm font-medium text-emerald-300 flex-1">
                🎉 Push notifications enabled! You'll be alerted instantly.
              </span>
            </>
          ) : (
            <>
              <div className="p-1.5 bg-emerald-500/15 rounded-lg shrink-0">
                <Bell className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-100 leading-tight">
                  Stay on top of applications
                </p>
                <p className="text-xs text-slate-400 leading-tight mt-0.5">
                  Get instant alerts when candidates apply or interviews are scheduled.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={handleEnable}
                  disabled={loading}
                  className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-white text-xs font-semibold rounded-lg transition-all duration-200 hover:scale-105"
                >
                  {loading ? 'Enabling…' : 'Enable'}
                </button>
                <button
                  onClick={handleDismiss}
                  className="p-1 text-slate-500 hover:text-slate-300 transition-colors rounded-lg"
                  aria-label="Dismiss"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
