import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Coffee, X, Clock, Mail } from 'lucide-react';

interface PoliteLimitModalProps {
  isOpen: boolean;
  onClose: () => void;
  timeLeftSeconds: number;
  message?: string;
}

export const PoliteLimitModal: React.FC<PoliteLimitModalProps> = ({
  isOpen,
  onClose,
  timeLeftSeconds,
  message
}) => {
  const [secondsLeft, setSecondsLeft] = useState(timeLeftSeconds);

  useEffect(() => {
    setSecondsLeft(timeLeftSeconds);
  }, [timeLeftSeconds]);

  useEffect(() => {
    if (!isOpen || secondsLeft <= 0) return;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [isOpen, secondsLeft]);

  const formatTime = (secs: number) => {
    const minutes = Math.floor(secs / 60);
    const remainingSeconds = secs % 60;
    if (minutes > 0) {
      return `${minutes} minute${minutes > 1 ? 's' : ''} and ${remainingSeconds} second${remainingSeconds !== 1 ? 's' : ''}`;
    }
    return `${remainingSeconds} second${remainingSeconds !== 1 ? 's' : ''}`;
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[1100] flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/65 backdrop-blur-md cursor-pointer"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl p-8 text-center shadow-2xl border border-slate-200 dark:border-slate-800 pointer-events-auto"
          >
            {/* Close Button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-850 rounded-full transition-colors"
            >
              <X size={18} />
            </button>

            {/* Icon Banner */}
            <div className="w-16 h-16 mx-auto bg-amber-50 dark:bg-amber-950/30 rounded-2xl flex items-center justify-center text-amber-500 mb-6 shadow-inner">
              <Coffee size={32} className="animate-bounce" />
            </div>

            {/* Headers */}
            <h3 className="text-xl font-extrabold text-slate-950 dark:text-white leading-snug">
              Time for a Quick Coffee Break! ☕
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 font-medium">
              You're generating quickly!
            </p>

            {/* Custom/Polite message */}
            <div className="mt-4 p-4 bg-slate-50 dark:bg-slate-800/80 rounded-2xl border border-slate-100 dark:border-slate-700/60 text-left">
              <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                {message || "SecureVitae is currently balancing heavy AI traffic to ensure stable, fast access for all job seekers and recruiters. ☕ Grab a sip of coffee or feel free to craft your details manually to keep your momentum going."}
              </p>
            </div>

            {/* Countdown Badge */}
            {secondsLeft > 0 && (
              <div className="mt-6 flex items-center justify-center gap-2 text-xs font-bold text-amber-600 dark:text-amber-400 bg-amber-50/50 dark:bg-amber-950/15 py-3 px-5 rounded-full border border-amber-100/40 dark:border-amber-900/20">
                <Clock size={14} className="animate-spin-slow" />
                <span>Ready to generate in {formatTime(secondsLeft)}</span>
              </div>
            )}

            {/* Call to Actions */}
            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <button
                onClick={onClose}
                className="flex-1 px-5 py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold rounded-2xl hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors shadow-lg shadow-slate-950/10 dark:shadow-none"
              >
                Got it, thanks!
              </button>
              <a
                href="mailto:support@securevitae.in?subject=AI Limit Access Extension Request"
                className="flex items-center justify-center gap-1.5 px-5 py-3 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-350 text-xs font-bold rounded-2xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              >
                <Mail size={14} />
                <span>Need more?</span>
              </a>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
