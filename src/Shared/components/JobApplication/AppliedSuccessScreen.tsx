import React from 'react';
import { motion } from 'motion/react';
import { CheckCircle, X } from 'lucide-react';
import { Button } from '../../Button';

interface AppliedSuccessScreenProps {
  jobTitle?: string;
  companyName?: string;
  onTrackApplications: () => void;
  onClose: () => void;
}

export const AppliedSuccessScreen: React.FC<AppliedSuccessScreenProps> = ({
  jobTitle,
  companyName,
  onTrackApplications,
  onClose
}) => {
  return (
    <motion.div
      key="applied-success-screen"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="min-h-full flex flex-col items-center justify-center py-4 text-center w-full"
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/85 rounded-2xl p-6 sm:p-8 shadow-xl w-full max-w-md text-center relative overflow-hidden">
        {/* Top gradient accent */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-500" />

        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors text-slate-400 cursor-pointer"
        >
          <X size={14} />
        </button>

        {/* Success Icon */}
        <div className="w-16 h-16 bg-emerald-50 dark:bg-emerald-950/40 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-100 dark:border-emerald-900/30">
          <CheckCircle size={32} className="text-emerald-600 dark:text-emerald-400" />
        </div>

        <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2">
          Application Submitted!
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">
          Your application for <strong className="text-slate-800 dark:text-slate-200">{jobTitle || 'this role'}</strong> at <strong className="text-slate-800 dark:text-slate-200">{companyName || 'the employer'}</strong> has been successfully sent.
        </p>

        <div className="space-y-3">
          <Button
            onClick={onTrackApplications}
            className="w-full py-3.5 rounded-xl font-black uppercase tracking-widest bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-500/10 text-xs"
          >
            Track Application Status
          </Button>
          <button
            onClick={onClose}
            className="w-full text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 py-1 transition-colors font-semibold"
          >
            Explore Other Jobs
          </button>
        </div>
      </div>
    </motion.div>
  );
};
