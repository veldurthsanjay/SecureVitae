import React from 'react';
import { Card } from '../../Shared/Card';
import { Briefcase, Clock, DollarSign, Globe, Languages } from 'lucide-react';

interface PreferencesSectionProps {
  user: any;
}

export function PreferencesSection({ user }: PreferencesSectionProps) {
  // Only render if at least one preference is set
  const hasPreferences = user?.expectedSalary || user?.currentSalary || user?.noticePeriod || user?.workModePreference || user?.languageProficiency;

  if (!hasPreferences) return null;

  return (
    <Card className="p-4 sm:p-6 lg:p-8 border-indigo-100 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl sm:rounded-2xl">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center text-indigo-600">
          <Briefcase size={20} />
        </div>
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">Career Preferences</h3>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {user?.expectedSalary && (
          <div className="flex items-start gap-4 p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20 hover:border-slate-200 dark:hover:border-slate-700 transition-colors">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center shrink-0 text-emerald-600">
              <DollarSign size={16} />
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">Expected Salary</p>
              <p className="text-sm font-bold text-slate-900 dark:text-white">{user.expectedSalary}</p>
            </div>
          </div>
        )}

        {user?.currentSalary && (
          <div className="flex items-start gap-4 p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20 hover:border-slate-200 dark:hover:border-slate-700 transition-colors">
            <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-900/40 flex items-center justify-center shrink-0 text-amber-600">
              <DollarSign size={16} />
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">Current CTC</p>
              <p className="text-sm font-bold text-slate-900 dark:text-white">{user.currentSalary}</p>
            </div>
          </div>
        )}

        {user?.noticePeriod && (
          <div className="flex items-start gap-4 p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20 hover:border-slate-200 dark:hover:border-slate-700 transition-colors">
            <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center shrink-0 text-blue-600">
              <Clock size={16} />
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">Notice Period</p>
              <p className="text-sm font-bold text-slate-900 dark:text-white">{user.noticePeriod}</p>
            </div>
          </div>
        )}

        {user?.workModePreference && (
          <div className="flex items-start gap-4 p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20 hover:border-slate-200 dark:hover:border-slate-700 transition-colors">
            <div className="w-8 h-8 rounded-lg bg-purple-100 dark:bg-purple-900/40 flex items-center justify-center shrink-0 text-purple-600">
              <Globe size={16} />
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">Work Mode</p>
              <p className="text-sm font-bold text-slate-900 dark:text-white">{user.workModePreference}</p>
            </div>
          </div>
        )}

        {user?.languageProficiency && (
          <div className="flex items-start gap-4 p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20 hover:border-slate-200 dark:hover:border-slate-700 transition-colors">
            <div className="w-8 h-8 rounded-lg bg-cyan-100 dark:bg-cyan-900/40 flex items-center justify-center shrink-0 text-cyan-600">
              <Languages size={16} />
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">Language</p>
              <p className="text-sm font-bold text-slate-900 dark:text-white">{user.languageProficiency}</p>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
