import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { UserCheck, Building2, ShieldCheck } from 'lucide-react';

interface LoginMarketingPanelProps {
  selectedRole: 'jobseeker' | 'hr' | null;
}

export function LoginMarketingPanel({ selectedRole }: LoginMarketingPanelProps) {
  return (
    <div className="w-full max-w-lg mx-auto flex flex-col items-stretch justify-start pt-4">
      <AnimatePresence mode="wait">
        {!selectedRole && (
          <motion.div
            key="neutral-login"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.4 }}
            className="space-y-6"
          >
            <div className="space-y-2">
              <span className="px-3 py-1 text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 rounded-full border border-emerald-100 dark:border-emerald-900/30">
                Verified Hiring Platform
              </span>
              <h2 className="text-3xl font-black tracking-tight text-slate-800 dark:text-white leading-tight">
                Welcome back to <span className="bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">SecureVitae™</span>
              </h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                Log in to browse jobs, hire checked candidates, and manage interviews.
              </p>
            </div>

            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm flex gap-4">
                <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 shrink-0 h-10 w-10 flex items-center justify-center mt-0.5">
                  <UserCheck size={20} />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-200">Looking for a job?</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    Log in to track applications, update your profile, and apply to active openings.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm flex gap-4">
                <div className="p-2.5 rounded-xl bg-teal-50 dark:bg-teal-950/40 text-teal-600 dark:text-teal-400 shrink-0 h-10 w-10 flex items-center justify-center mt-0.5">
                  <Building2 size={20} />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-200">Hiring?</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    Log in to post jobs, see candidate fit scores, and send digital offers.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs font-bold text-slate-400 dark:text-slate-500">
              <ShieldCheck size={14} className="text-emerald-500" />
              <span>Secure & Encrypted Verification Process</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
