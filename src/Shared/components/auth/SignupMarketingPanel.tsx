import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { UserCheck, Building2, ShieldCheck, Sparkles } from 'lucide-react';

interface SignupMarketingPanelProps {
  selectedRole: 'jobseeker' | 'hr' | null;
}

export function SignupMarketingPanel({ selectedRole }: SignupMarketingPanelProps) {
  return (
    <div className="w-full max-w-lg mx-auto flex flex-col items-stretch justify-start pt-4">
      <AnimatePresence mode="wait">
        {!selectedRole && (
          <motion.div
            key="neutral-marketing"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.4 }}
            className="w-full flex flex-col text-left space-y-6"
          >
            <div className="space-y-2">
              <span className="px-3 py-1 text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 rounded-full border border-emerald-100 dark:border-emerald-900/30">
                Verified Hiring Platform
              </span>
              <h2 className="text-3xl font-black tracking-tight text-slate-800 dark:text-white leading-tight">
                Welcome to <span className="bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">SecureVitae™</span>
              </h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                India's first verified talent portal. We check candidate profiles so companies can hire with complete trust.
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
                    Sign up to track applications, update your profile, and apply to active openings.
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
                    Sign up to post jobs, see candidate fit scores, and send digital offers.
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

        {selectedRole === 'jobseeker' && (
          <motion.div
            key="jobseeker-marketing"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.4 }}
            className="w-full flex flex-col text-left space-y-6"
          >
            <div className="space-y-2">
              <span className="px-3 py-1 text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 rounded-full border border-emerald-100 dark:border-emerald-900/30">
                For Job Seekers
              </span>
              <h2 className="text-3xl font-black tracking-tight text-slate-800 dark:text-white leading-tight">
                Stand out with a <span className="bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">Verified Badge</span>
              </h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                Companies trust verified candidates first. Verify your profile, upload your resume, and apply to jobs instantly.
              </p>
            </div>

            {/* Verification Steps Timeline */}
            <div className="p-8 md:py-10 md:px-8 rounded-2xl bg-white/70 dark:bg-slate-900/60 border border-slate-100/80 dark:border-slate-800/80 shadow-2xl relative overflow-hidden backdrop-blur-md">
              {/* Subtle background glow */}
              <div className="absolute -right-20 -top-20 w-40 h-40 rounded-full bg-emerald-500/10 dark:bg-emerald-500/5 blur-3xl pointer-events-none" />

              <p className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest mb-6 flex items-center gap-1.5">
                <Sparkles size={12} className="animate-pulse" /> How it works
              </p>

              <div className="relative pl-2 space-y-10">
                {/* Vertical Connector Line */}
                <div className="absolute left-[18px] top-3 bottom-3 w-0.5 bg-gradient-to-b from-emerald-500 via-emerald-400/50 to-slate-200 dark:to-slate-800" />

                {/* Step 1 */}
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 }}
                  className="flex items-start gap-4 group"
                >
                  <div className="w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[10px] font-bold border-2 border-white dark:border-slate-900 shadow-md shrink-0 z-10">
                    ✓
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                      1. Sign up
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                      Create your account in seconds with Google or email.
                    </p>
                  </div>
                </motion.div>

                {/* Step 2 */}
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.25 }}
                  className="flex items-start gap-4 group"
                >
                  {/* Glowing pulsing dot for active step */}
                  <div className="relative w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[10px] font-bold border-2 border-white dark:border-slate-900 shadow-lg shadow-emerald-500/50 shrink-0 z-10">
                    <span className="absolute inset-0 rounded-full bg-emerald-500 animate-ping opacity-60" />
                    2
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                      2. Quick Profile Check <span className="px-1.5 py-0.5 rounded text-[8px] bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 font-black tracking-normal uppercase">Next Up</span>
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                      We verify your degree and past jobs to make sure everything is correct.
                    </p>
                  </div>
                </motion.div>

                {/* Step 3 */}
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 }}
                  className="flex items-start gap-4 opacity-50 hover:opacity-85 transition-opacity duration-200"
                >
                  <div className="w-5 h-5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-500 flex items-center justify-center text-[10px] font-bold border-2 border-white dark:border-slate-900 shadow-sm shrink-0 z-10">
                    3
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                      3. Upload Resume
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                      Upload your resume. Our AI instantly fills out your profile so you don't have to type it.
                    </p>
                  </div>
                </motion.div>

                {/* Step 4 */}
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.55 }}
                  className="flex items-start gap-4 opacity-50 hover:opacity-85 transition-opacity duration-200"
                >
                  <div className="w-5 h-5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-500 flex items-center justify-center text-[10px] font-bold border-2 border-white dark:border-slate-900 shadow-sm shrink-0 z-10">
                    4
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1">
                      4. Get Verified Badge <Sparkles size={11} className="text-emerald-500" />
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                      Apply to jobs in one click and show companies that you are verified.
                    </p>
                  </div>
                </motion.div>
              </div>
            </div>
          </motion.div>
        )}

        {selectedRole === 'hr' && (
          <motion.div
            key="hr-marketing"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.4 }}
            className="w-full flex flex-col text-left space-y-6"
          >
            <div className="space-y-2">
              <span className="px-3 py-1 text-[11px] font-semibold bg-teal-50 dark:bg-teal-950/30 text-teal-600 dark:text-teal-400 rounded-full border border-teal-100 dark:border-teal-900/30">
                For Recruiters
              </span>
              <h2 className="text-3xl font-black tracking-tight text-slate-800 dark:text-white leading-tight">
                Hire <span className="bg-gradient-to-r from-teal-600 to-emerald-500 bg-clip-text text-transparent">Vetted</span> candidates
              </h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                Stop waiting weeks for background checks. Hire candidates whose degrees and jobs are already checked.
              </p>
            </div>

            {/* Recruiter Steps Timeline */}
            <div className="p-8 md:py-10 md:px-8 rounded-2xl bg-white/70 dark:bg-slate-900/60 border border-slate-100/80 dark:border-slate-800/80 shadow-2xl relative overflow-hidden backdrop-blur-md">
              {/* Subtle background glow */}
              <div className="absolute -right-20 -top-20 w-40 h-40 rounded-full bg-teal-500/10 dark:bg-teal-500/5 blur-3xl pointer-events-none" />

              <p className="text-[10px] font-black text-teal-600 dark:text-teal-400 uppercase tracking-widest mb-6 flex items-center gap-1.5">
                <Sparkles size={12} className="animate-pulse" /> How it works
              </p>

              <div className="relative pl-2 space-y-10">
                {/* Vertical Connector Line */}
                <div className="absolute left-[18px] top-3 bottom-3 w-0.5 bg-gradient-to-b from-teal-500 via-teal-400/50 to-slate-200 dark:to-slate-800" />

                {/* Step 1 */}
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 }}
                  className="flex items-start gap-4 group"
                >
                  <div className="w-5 h-5 rounded-full bg-teal-500 text-white flex items-center justify-center text-[10px] font-bold border-2 border-white dark:border-slate-900 shadow-md shrink-0 z-10">
                    ✓
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                      1. Sign up
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                      Create your account in seconds with your work email or Google.
                    </p>
                  </div>
                </motion.div>

                {/* Step 2 */}
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.25 }}
                  className="flex items-start gap-4 group"
                >
                  {/* Glowing pulsing dot for active step */}
                  <div className="relative w-5 h-5 rounded-full bg-teal-500 text-white flex items-center justify-center text-[10px] font-bold border-2 border-white dark:border-slate-900 shadow-lg shadow-teal-500/50 shrink-0 z-10">
                    <span className="absolute inset-0 rounded-full bg-teal-500 animate-ping opacity-60" />
                    2
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                      2. Company Setup <span className="px-1.5 py-0.5 rounded text-[8px] bg-teal-100 dark:bg-teal-950 text-teal-700 dark:text-teal-400 font-black tracking-normal uppercase">Next Up</span>
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                      Tell us about your company and the key roles you are hiring for.
                    </p>
                  </div>
                </motion.div>

                {/* Step 3 */}
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 }}
                  className="flex items-start gap-4 opacity-50 hover:opacity-85 transition-opacity duration-200"
                >
                  <div className="w-5 h-5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-500 flex items-center justify-center text-[10px] font-bold border-2 border-white dark:border-slate-900 shadow-sm shrink-0 z-10">
                    3
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                      3. Quick Profile Check
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                      We confirm your recruiter identity and company details to protect the platform.
                    </p>
                  </div>
                </motion.div>

                {/* Step 4 */}
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.55 }}
                  className="flex items-start gap-4 opacity-50 hover:opacity-85 transition-opacity duration-200"
                >
                  <div className="w-5 h-5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-500 flex items-center justify-center text-[10px] font-bold border-2 border-white dark:border-slate-900 shadow-sm shrink-0 z-10">
                    4
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1">
                      4. Hire Vetted Talent <Sparkles size={11} className="text-teal-500" />
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                      Post your open roles, view AI matching scores, and connect with verified candidates.
                    </p>
                  </div>
                </motion.div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
