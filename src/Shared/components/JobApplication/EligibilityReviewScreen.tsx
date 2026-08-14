import React from 'react';
import { motion } from 'motion/react';
import {
  Lightbulb, Briefcase, GraduationCap, Clock, Calendar, Zap, MapPin, Globe, User, Brain, ArrowRight
} from 'lucide-react';
import { MismatchDetail } from '../../hooks/useApplyEngine';

interface EligibilityReviewScreenProps {
  mismatchTip: string;
  ineligibilityMismatches: MismatchDetail[];
  onContinueApply: () => void;
  onClose: () => void;
}

export const EligibilityReviewScreen: React.FC<EligibilityReviewScreenProps> = ({
  mismatchTip,
  ineligibilityMismatches,
  onContinueApply,
  onClose
}) => {
  return (
    <motion.div
      key="eligibility-review-screen"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.2 }}
      className="min-h-full flex flex-col justify-between items-center text-center max-w-2xl mx-auto py-3 px-4 w-full"
    >
      <div className="w-full space-y-3">
        {/* Guidance Notice Bar — First element at the top */}
        <div className="w-full p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-left flex items-start gap-2.5">
          <div className="p-1 rounded-lg bg-amber-500/20 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5">
            <Lightbulb size={14} />
          </div>
          <div className="min-w-0">
            <p className="text-[9px] font-black text-amber-700 dark:text-amber-400 uppercase tracking-widest mb-0.5">
              SecureVitae Guidance
            </p>
            <p className="text-[11px] text-amber-900 dark:text-amber-200 font-medium leading-snug">
              {mismatchTip}
            </p>
          </div>
        </div>

        {/* Mismatch Cards Grid (Compact 2-col layout) */}
        <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left">
          {ineligibilityMismatches.map((mismatch: MismatchDetail, idx: number) => {
            let Icon = Briefcase;
            let reqLabel = "Required";
            let actLabel = "Your Profile";

            if (mismatch.type === 'education') Icon = GraduationCap;
            else if (mismatch.type === 'experience') Icon = Briefcase;
            else if (mismatch.type === 'noticePeriod') { Icon = Clock; reqLabel = "Max Req"; }
            else if (mismatch.type === 'workMode') Icon = Globe;
            else if (mismatch.type === 'graduationYear') { Icon = Calendar; reqLabel = "Target Year"; }
            else if (mismatch.type === 'salary') { Icon = Zap; reqLabel = "Max Budget"; }
            else if (mismatch.type === 'location') Icon = MapPin;
            else if (mismatch.type === 'skills') Icon = Brain;
            else if (mismatch.type === 'gender') Icon = User;

            return (
              <div
                key={idx}
                className="bg-white dark:bg-[#0f172a] border border-slate-200/80 dark:border-slate-800 rounded-xl p-3 shadow-sm flex flex-col justify-between"
              >
                <div className="flex items-center gap-1.5 mb-2 pb-1.5 border-b border-slate-100 dark:border-slate-800/60">
                  <Icon size={13} className="text-red-500 shrink-0" />
                  <span className="text-[11px] font-extrabold text-slate-900 dark:text-slate-100 truncate">
                    {mismatch.title}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[10px]">
                  <div className="bg-slate-50 dark:bg-slate-900/60 rounded-lg p-2 border border-slate-100 dark:border-slate-800/40">
                    <span className="block text-[8px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-0.5">
                      {reqLabel}
                    </span>
                    <span className="font-bold text-slate-800 dark:text-slate-200 truncate block">
                      {mismatch.required}
                    </span>
                  </div>

                  <div className="bg-red-50/70 dark:bg-red-950/20 rounded-lg p-2 border border-red-200/50 dark:border-red-900/30">
                    <span className="block text-[8px] font-black text-red-600 dark:text-red-400 uppercase tracking-wider mb-0.5">
                      {actLabel}
                    </span>
                    <span className="font-bold text-red-700 dark:text-red-300 truncate block">
                      {mismatch.actual}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Action Buttons Container */}
      <div className="w-full flex flex-col gap-2 pt-3">
        <button
          onClick={onClose}
          className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-emerald-500/20 transition-all border-none cursor-pointer flex items-center justify-center gap-2"
        >
          Explore Other Jobs
          <ArrowRight size={14} />
        </button>

        <button
          onClick={onContinueApply}
          className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-semibold transition-colors py-1 cursor-pointer border-none bg-transparent"
        >
          Submit Application Anyway →
        </button>
      </div>
    </motion.div>
  );
};
