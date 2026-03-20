import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { WifiOff, RefreshCw, AlertCircle } from 'lucide-react';
import { Button } from './Button';

interface OfflineOverlayProps {
  isOffline: boolean;
}

export function OfflineOverlay({ isOffline }: OfflineOverlayProps) {
  // Use the custom generated job portal network error illustration
  const illustrationUrl = "/assets/job_portal_network_error.png";

  return (
    <AnimatePresence>
      {isOffline && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm px-4"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 10 }}
            className="max-w-[340px] w-full bg-white dark:bg-slate-900 rounded-[32px] shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800"
          >
            {/* Full Image Section */}
            <div className="relative aspect-square bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center overflow-hidden">
              <motion.img
                src={illustrationUrl}
                alt="Network Error Illustration"
                className="absolute inset-0 w-full h-full object-cover opacity-80 dark:opacity-60"
                initial={{ scale: 1.1 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.5 }}
              />

              {/* Overlay Content */}
              <div className="relative z-10 w-full h-full flex flex-col items-center justify-end p-8 bg-gradient-to-t from-white via-white/80 to-transparent dark:from-slate-900 dark:via-slate-900/80 dark:to-transparent">
                <div className="mb-4 p-3 rounded-2xl bg-white dark:bg-slate-800 shadow-xl border border-slate-100 dark:border-slate-700 animate-bounce">
                  <WifiOff size={24} className="text-emerald-600" />
                </div>

                <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight uppercase leading-none">
                  Reconnecting
                </h2>
                <div className="flex items-center gap-1.5 mt-2 mb-4">
                  <div className="flex gap-1">
                    <span className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse delay-75" />
                    <span className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse delay-150" />
                  </div>
                  <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                    Searching for signal
                  </p>
                </div>

                <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 px-4">
                  Please check your internet connection. We'll be back in a second!
                </p>

                <Button
                  size="sm"
                  className="w-full py-3.5 rounded-2xl font-bold shadow-lg shadow-emerald-600/20 text-xs"
                  onClick={() => window.location.reload()}
                >
                  Refresh
                </Button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
