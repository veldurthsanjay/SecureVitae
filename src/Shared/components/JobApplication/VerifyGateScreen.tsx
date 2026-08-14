import React from 'react';
import { motion } from 'motion/react';
import { X, ShieldX, Check, ChevronRight } from 'lucide-react';
import { Button } from '../../Button';

interface VerifyGateScreenProps {
  user: any;
  searchParams: URLSearchParams;
  navigate: (path: string) => void;
  onBackToJob: () => void;
  onClose: () => void;
}

export const VerifyGateScreen: React.FC<VerifyGateScreenProps> = ({
  user,
  searchParams,
  navigate,
  onBackToJob,
  onClose
}) => {
  return (
    <motion.div
      key="verify-gate-screen"
      initial={{ opacity: 0, scale: 0.96, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96, y: -20 }}
      className="min-h-full flex flex-col items-center justify-center py-4 w-full"
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/85 rounded-2xl p-6 sm:p-8 shadow-xl w-full max-w-md text-center relative overflow-hidden">
        {/* Top gradient stripe */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-500" />

        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors text-slate-400 cursor-pointer"
        >
          <X size={14} />
        </button>

        {/* Shield Icon */}
        <div className="w-14 h-14 bg-emerald-50 dark:bg-emerald-950/40 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-100 dark:border-emerald-900/30">
          <ShieldX size={24} className="text-emerald-600 dark:text-emerald-400" />
        </div>

        <h3 className="text-lg font-black text-slate-900 dark:text-white mb-2">
          Verification Required to Apply
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 leading-relaxed px-1">
          SecureVitae connects you with <strong>verified employers</strong>. Candidates must complete a one-time identity verification before submitting their first application.
        </p>

        {/* Benefits list */}
        <div className="space-y-2 text-left bg-slate-50 dark:bg-slate-800/30 rounded-xl p-3.5 border border-slate-100 dark:border-slate-800/50 mb-6">
          {[
            { label: 'Your profile gets a Verified Badge visible to recruiters' },
            { label: 'Apply to premium and high-trust job listings instantly' },
            { label: 'One-time process verified forever on SecureVitae' },
          ].map(({ label }, i) => (
            <div key={i} className="flex items-start gap-2">
              <div className="w-4.5 h-4.5 rounded-full bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center shrink-0 mt-0.5">
                <Check size={8} className="text-emerald-600 dark:text-emerald-400" />
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-normal">{label}</p>
            </div>
          ))}
        </div>

        <div className="space-y-3">
          <Button
            onClick={() => {
              onClose();
              const applyId = searchParams.get('apply');
              const queryParam = applyId ? `?apply=${applyId}` : '';
              navigate((user?.verificationStatus === 'pending' ? '/jobseeker/waiting' : '/jobseeker/verify') + queryParam);
            }}
            className="w-full py-4 rounded-xl font-black uppercase tracking-widest bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-500/10 transition-all flex items-center justify-center gap-2 text-xs"
          >
            {user?.verificationStatus === 'pending' ? 'Check Verification Status' : 'Start Verification Free'}
            <ChevronRight size={14} />
          </Button>
          <button
            onClick={onBackToJob}
            className="w-full text-[10px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 py-1 transition-colors font-semibold"
          >
            ← Back to job details
          </button>
        </div>
      </div>
    </motion.div>
  );
};
