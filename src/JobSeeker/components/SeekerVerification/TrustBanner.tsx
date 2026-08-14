import React from 'react';
import { UserCheck, Info } from 'lucide-react';

export function TrustBanner() {
  return (
    <div className="mb-8 -mt-2 p-5 sm:p-6 bg-emerald-50/50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-800/30 rounded-2xl relative overflow-hidden group">
      <div className="flex gap-4 mb-4 relative z-10">
        <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center shrink-0">
          <UserCheck size={24} className="text-emerald-600 dark:text-emerald-400" />
        </div>
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Why SecureVitae Verifies Your Profile?</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed max-w-2xl">
            To maintain our <strong>High-Trust Talent Network</strong>, we verify every candidate's professional presence.
            Your <strong>LinkedIn, GitHub, Portfolio, work email, experience proof documents, and certifications</strong> help
            recruiters validate your identity, history, and technical contributions so every hire on{' '}
            <strong>SecureVitae is verified, credible, and safe.</strong>
          </p>
        </div>
      </div>

      <div className="hidden sm:grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-emerald-100 dark:border-emerald-800/50 pt-4 relative z-10">
        {[
          { title: 'Profile Shield', desc: 'Verified badges attract up to 3x more recruiter interest.' },
          { title: 'Global Standards', desc: 'Consistent professional data helps us match you with verified global roles.' },
          { title: 'Priority Exposure', desc: 'Trust-approved profiles appear higher in search results for recruiters.' },
        ].map(({ title, desc }) => (
          <div key={title} className="space-y-1">
            <p className="text-[10px] font-black text-emerald-600 dark:text-emerald-500 uppercase tracking-widest">{title}</p>
            <p className="text-[11px] leading-snug text-slate-600 dark:text-slate-400 font-medium">{desc}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 pt-3 flex items-center gap-2 border-t border-emerald-50/50 border-dashed dark:border-emerald-800/20 relative z-10">
        <Info size={14} className="text-emerald-500" />
        <p className="text-[10px] font-bold text-emerald-600/80 dark:text-emerald-500/80">
          Your data is stored securely and used only for identity verification.
        </p>
      </div>
    </div>
  );
}
