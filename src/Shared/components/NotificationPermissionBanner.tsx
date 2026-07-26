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
          className="w-full rounded-2xl border border-emerald-500/20 bg-gradient-to-r from-emerald-500/10 to-teal-500/10 backdrop-blur-sm p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 relative"
        >
          {justGranted ? (
            <div className="flex items-center gap-4 w-full">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 bg-emerald-500/15 text-emerald-450">
                <CheckCircle size={24} />
              </div>
              <span className="text-sm font-medium text-emerald-300 flex-1 text-left">
                🎉 Push notifications enabled! You'll be alerted instantly.
              </span>
            </div>
          ) : (
            <>
              {/* Dismiss button: top right on mobile (absolute, edges attached), inline on desktop */}
              <button
                onClick={handleDismiss}
                className="absolute top-0 right-0 sm:relative sm:top-0 sm:right-0 p-3.5 text-slate-350 hover:text-white dark:text-slate-400 dark:hover:text-slate-200 transition-colors rounded-tr-2xl rounded-bl-2xl bg-slate-800/15 hover:bg-slate-800/30 sm:bg-transparent sm:hover:bg-transparent sm:rounded-none sm:order-last shrink-0"
                aria-label="Dismiss"
              >
                <X size={18} className="sm:w-5 sm:h-5" />
              </button>

              <div className="flex items-start sm:items-center gap-4 w-full">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 bg-emerald-500/15 text-emerald-400 mt-0.5 sm:mt-0">
                  <Bell size={24} />
                </div>
                <div className="flex-1 min-w-0 text-left pr-10 sm:pr-0">
                  <p className="text-sm font-semibold text-slate-100 leading-tight">
                    Stay on top of applications
                  </p>
                  <p className="text-xs text-slate-400 leading-tight mt-0.5">
                    Get instant alerts when candidates apply or interviews are scheduled.
                  </p>
                </div>
              </div>

              <div className="w-full sm:w-auto shrink-0 mt-1 sm:mt-0">
                <button
                  onClick={handleEnable}
                  disabled={loading}
                  className="w-full sm:w-auto px-6 py-2.5 sm:px-6 sm:py-2.5 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-white text-xs sm:text-sm font-bold rounded-xl transition-all duration-200 hover:scale-[1.02] sm:hover:scale-105 active:scale-95 flex items-center justify-center shadow-md shadow-emerald-500/20"
                >
                  {loading ? (
                    'Enabling…'
                  ) : (
                    <>
                      <span className="inline sm:hidden">Enable Notifications</span>
                      <span className="hidden sm:inline">Enable</span>
                    </>
                  )}
                </button>
              </div>
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
