import React from 'react';
import { ShieldCheck, Lock } from 'lucide-react';

interface CloudflareTurnstileProps {
  onSuccess?: () => void;
  statusText?: string;
}

export function CloudflareTurnstile({ onSuccess, statusText = 'Verifying...' }: CloudflareTurnstileProps) {
  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 flex flex-col items-center justify-center p-6 text-slate-800 dark:text-slate-100 font-sans">
      <div className="w-full max-w-lg flex flex-col items-center text-center space-y-6">
        
        {/* SecureVitae Official Brand Logo */}
        <div className="flex items-center justify-center gap-3 mb-2">
          <div className="w-14 h-14 rounded-2xl overflow-hidden flex items-center justify-center border border-emerald-500/20 bg-emerald-50/50 dark:bg-emerald-950/20 shadow-md p-1.5 shrink-0">
            <img 
              src="/apple-touch-icon.png" 
              alt="SecureVitae Logo" 
              className="w-full h-full object-contain rounded-xl"
            />
          </div>
          <span className="text-3xl font-black bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent tracking-tighter">
            securevitae.in
          </span>
        </div>

        {/* Challenge Heading */}
        <div className="space-y-3">
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            Performing security verification
          </h1>
          <p className="text-sm md:text-base text-slate-500 dark:text-slate-400 leading-relaxed max-w-md mx-auto">
            This website uses a security service to protect against malicious bots. This page is displayed while the website verifies you are not a bot.
          </p>
        </div>

        {/* Turnstile Verification Widget Mockup */}
        <div className="w-full max-w-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-3">
            <div className="relative w-6 h-6 flex items-center justify-center">
              <div className="w-5 h-5 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
            </div>
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
              {statusText}
            </span>
          </div>

          <div className="flex flex-col items-end text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
            <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
              <Lock size={12} className="text-amber-500" />
              <span>CLOUDFLARE</span>
            </div>
            <span className="text-[9px] text-slate-400 lowercase">Privacy • Terms</span>
          </div>
        </div>

        {/* Security Footer Notice */}
        <div className="pt-8 text-xs text-slate-400 dark:text-slate-500 flex items-center justify-center gap-1.5">
          <ShieldCheck size={14} className="text-emerald-500" />
          <span>Protected by Cloudflare & SecureVitae AI Anti-Bot Shield</span>
        </div>

      </div>
    </div>
  );
}
