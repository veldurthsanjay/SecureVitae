import React from 'react';
import { Brain, CheckCheck, Check, XCircle, X, ClipboardList } from 'lucide-react';
import { cn } from '../../../../../Shared/lib/utils';

interface AiMatchTabProps {
  matchScore: number;
  matchedSkills: string[];
  missingSkills: string[];
  screeningAnswers: any[];
}

export function AiMatchTab({
  matchScore,
  matchedSkills,
  missingSkills,
  screeningAnswers
}: AiMatchTabProps) {
  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* Explainable AI Skill Match Breakdown */}
      <div className="space-y-6">
        {/* Matched Skills */}
        <div className="p-4 border border-emerald-100 dark:border-emerald-900/20 rounded-2xl bg-emerald-50/10 dark:bg-slate-950/10">
          <h5 className="text-xs font-black text-emerald-700 dark:text-emerald-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
            <CheckCheck size={14} /> Matched Requirements ({matchedSkills.length})
          </h5>
          <div className="flex flex-wrap gap-2">
            {matchedSkills.length > 0 ? (
              matchedSkills.map((skill, idx) => (
                <span key={idx} className="px-2.5 py-1 bg-emerald-100/40 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 text-xs font-bold rounded-lg border border-emerald-100 dark:border-emerald-800/40 flex items-center gap-1">
                  <Check size={10} strokeWidth={3} /> {skill}
                </span>
              ))
            ) : (
              <p className="text-xs text-slate-400 italic">No direct target matches found</p>
            )}
          </div>
        </div>

        {/* Missing Skills */}
        <div className="p-4 border border-orange-100 dark:border-orange-900/20 rounded-2xl bg-orange-50/10 dark:bg-slate-950/10">
          <h5 className="text-xs font-black text-orange-700 dark:text-orange-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
            <XCircle size={14} /> Missing / Unmentioned Skills ({missingSkills.length})
          </h5>
          <div className="flex flex-wrap gap-2">
            {missingSkills.length > 0 ? (
              missingSkills.map((skill, idx) => (
                <span key={idx} className="px-2.5 py-1 bg-orange-100/30 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400 text-xs font-bold rounded-lg border border-orange-100 dark:border-orange-850 flex items-center gap-1">
                  <X size={10} strokeWidth={3} /> {skill}
                </span>
              ))
            ) : (
              <span className="text-xs text-emerald-600 font-bold">✓ Matches 100% of required job skills!</span>
            )}
          </div>
        </div>
      </div>

      {/* Screening Q&As */}
      {screeningAnswers && screeningAnswers.length > 0 && (
        <section className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800/80">
          <h4 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
            <ClipboardList size={16} className="text-emerald-500" /> Screening Responses
          </h4>
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {screeningAnswers.map((ans: any, idx: number) => {
              const isKnockoutMatch = ans.isKnockout && (String(ans.answer).toLowerCase() === 'no' || String(ans.answer).toLowerCase() === 'false');
              
              return (
                <div key={idx} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="space-y-1.5">
                    <p className="text-xs font-bold text-slate-500 dark:text-slate-400 leading-relaxed">
                      Q: {ans.question}
                    </p>
                    <p className={cn(
                      "text-xs font-semibold leading-relaxed pl-3 border-l-2",
                      isKnockoutMatch
                        ? "text-red-500 border-red-500/50"
                        : String(ans.answer).toLowerCase() === 'yes'
                          ? "text-emerald-500 border-emerald-500/50"
                          : "text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-700"
                    )}>
                      {ans.answer || <span className="text-slate-400 italic">Not answered</span>}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
