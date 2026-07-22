import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { UserCheck, Building2, AlertCircle, ShieldCheck, CheckCircle2, MousePointer2, Rocket, Zap, Play, Pause, Sparkles, MapPin, Briefcase, Users } from 'lucide-react';
import { cn } from '../../lib/utils';

export const HeroMockup = () => {
  const [activeTab, setActiveTab] = useState<'seeker' | 'recruiter'>('seeker');
  const [phase, setPhase] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [typedPrompt, setTypedPrompt] = useState('');
  const [previewFilled, setPreviewFilled] = useState(false);

  const fullPrompt = 'Full Stack Developer';

  // Autoplay loop with customized step delays
  useEffect(() => {
    if (activeTab !== 'recruiter' || !isPlaying) return;

    const delays = [4200, 2600, 6000, 5000];
    const timer = setTimeout(() => {
      setPhase((prev) => (prev + 1) % 4);
    }, delays[phase]);

    return () => clearTimeout(timer);
  }, [activeTab, phase, isPlaying]);

  // Autofill transition for Preview phase (Step 3)
  useEffect(() => {
    if (phase !== 2) {
      setPreviewFilled(false);
      return;
    }
    const timer = setTimeout(() => {
      setPreviewFilled(true);
    }, 1000);
    return () => clearTimeout(timer);
  }, [phase]);

  // Typing effect simulation for Phase 0
  useEffect(() => {
    if (activeTab !== 'recruiter' || phase !== 0) {
      setTypedPrompt('');
      return;
    }
    let currentIdx = 0;
    const interval = setInterval(() => {
      if (currentIdx < fullPrompt.length) {
        setTypedPrompt(fullPrompt.substring(0, currentIdx + 1));
        currentIdx++;
      } else {
        clearInterval(interval);
      }
    }, 60);
    return () => clearTimeout(interval);
  }, [phase, activeTab]);

  return (
    <div className="relative w-full max-w-xl mx-auto bg-slate-900/90 dark:bg-slate-950/80 rounded-2xl border border-slate-800 shadow-2xl p-4 sm:p-5 overflow-hidden flex flex-col text-slate-100 min-h-[445px] sm:min-h-[420px]">
      {/* Background ambient glowing gradient circles */}
      <div className="absolute top-1/4 left-1/4 w-40 h-40 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-40 h-40 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Console Header Bar */}
      <div className="flex items-center justify-center pb-4 border-b border-slate-800 mb-4 relative z-10 shrink-0">
        {/* Tab Toggle Selector */}
        <div className="flex bg-slate-800/60 p-1 rounded-xl border border-slate-700 gap-1">
          <button
            onClick={() => {
              setActiveTab('seeker');
              setPhase(0);
            }}
            className={cn(
              "flex items-center gap-1.5 px-3.5 py-1.5 text-[11px] font-extrabold rounded-lg transition-all duration-300 cursor-pointer select-none",
              activeTab === 'seeker'
                ? "bg-slate-950 text-emerald-400 border border-slate-800 shadow-lg scale-[1.02]"
                : "text-slate-450 hover:text-slate-200 hover:bg-slate-700/60 active:scale-95"
            )}
          >
            <UserCheck size={12} />
            Candidate View
          </button>
          <button
            onClick={() => {
              setActiveTab('recruiter');
              setPhase(0);
            }}
            className={cn(
              "flex items-center gap-1.5 px-3.5 py-1.5 text-[11px] font-extrabold rounded-lg transition-all duration-300 cursor-pointer select-none",
              activeTab === 'recruiter'
                ? "bg-slate-950 text-emerald-400 border border-slate-800 shadow-lg scale-[1.02]"
                : "text-slate-450 hover:text-slate-200 hover:bg-slate-700/60 active:scale-95"
            )}
          >
            <Building2 size={12} />
            Recruiter View
          </button>
        </div>
      </div>

      {/* Recruiter Tab Step Navigation */}
      {activeTab === 'recruiter' && (
        <div className="flex items-center justify-between bg-slate-950/60 border border-slate-800 rounded-lg p-1.5 mb-4 relative z-10 shrink-0">
          <div className="flex items-center gap-1">
            {[0, 1, 2, 3].map((step) => {
              const labels = ["1. Title", "2. Secure AI", "3. Preview", "4. Live"];
              const isActive = phase === step;
              return (
                <button
                  key={step}
                  onClick={() => setPhase(step)}
                  className={cn(
                    "text-[8px] sm:text-[9px] font-black px-2.5 py-0.5 rounded-md transition-all",
                    isActive
                      ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20"
                      : "text-slate-450 hover:text-slate-200 bg-slate-900/40"
                  )}
                >
                  {labels[step]}
                </button>
              );
            })}
          </div>
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="p-1 rounded bg-slate-900 hover:bg-slate-850 text-slate-400 hover:text-slate-200 border border-slate-850"
            title={isPlaying ? "Pause Auto-play" : "Resume Auto-play"}
          >
            {isPlaying ? <Pause size={9} /> : <Play size={9} />}
          </button>
        </div>
      )}

      {/* Content Area */}
      <div className="relative flex-1 flex flex-col justify-center z-10 w-full min-h-0">
        <AnimatePresence mode="wait">
          {activeTab === 'seeker' ? (
            <motion.div
              key="seeker-mockup-console"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.25 }}
              className="flex flex-col gap-3 sm:gap-3.5 w-full py-1 text-left"
            >
              {/* Unverified Candidate Card */}
              <div className="bg-slate-950/60 border border-slate-800 p-3 rounded-xl flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-slate-850 flex items-center justify-center font-bold text-slate-500 text-xs border border-slate-800 shrink-0">
                  AS
                </div>
                <div className="flex-1 flex flex-col min-w-0">
                  <div className="flex items-center justify-between gap-2 w-full">
                    <h4 className="font-extrabold text-[11px] text-slate-400 leading-none">
                      Amit S.
                    </h4>
                    <span className="text-[8px] font-black uppercase text-amber-500/90 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full flex items-center gap-1 shadow-sm shrink-0 whitespace-nowrap">
                      <AlertCircle size={9} /> Pending Verification
                    </span>
                  </div>
                  <p className="text-[9.5px] text-slate-500 mt-1 font-bold text-left leading-none">
                    (Unverified Seeker)
                  </p>
                  <p className="text-[9.5px] text-slate-500 mt-2 font-semibold text-left">
                    Software Engineer · Google (2 yrs) · IIT Madras
                  </p>
                </div>
              </div>

              {/* Verified Seeker Card (Premium Showcase) */}
              <div className="bg-gradient-to-br from-emerald-950/20 to-slate-950/90 border-2 border-emerald-500 rounded-xl p-3 sm:p-3.5 relative overflow-hidden shadow-lg shadow-emerald-500/5 group">
                <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl" />
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-9 h-9 rounded-full bg-emerald-500/10 border border-emerald-500/40 flex items-center justify-center font-extrabold text-emerald-400 text-xs shadow shrink-0">
                    NS
                  </div>
                  <div className="flex-1 flex flex-col min-w-0">
                    <div className="flex items-center justify-between gap-2 w-full">
                      <h4 className="font-black text-slate-200 text-xs leading-none">
                        Neha S.
                      </h4>
                      <span className="bg-emerald-500 text-slate-950 text-[9px] font-black px-2.5 py-0.5 rounded-full shadow-md flex items-center gap-0.5 whitespace-nowrap shrink-0">
                        <ShieldCheck size={10} /> Verified Candidate
                      </span>
                    </div>
                    <p className="text-[9.5px] text-slate-400 mt-2 font-semibold text-left">
                      Product Designer · IIT Madras
                    </p>
                  </div>
                </div>

                {/* Verified Badges Block (Maps directly to user queries) */}
                <div className="grid grid-cols-3 gap-2 border-t border-slate-800 pt-3 text-[9.5px]">
                  <div className="bg-slate-950/80 border border-emerald-500/20 rounded-lg p-2.5 text-center flex flex-col justify-center items-center gap-1.5">
                    <CheckCircle2 size={12} className="text-emerald-400" />
                    <span className="text-slate-300 font-extrabold">Work History</span>
                  </div>

                  <div className="bg-slate-950/80 border border-emerald-500/20 rounded-lg p-2.5 text-center flex flex-col justify-center items-center gap-1.5">
                    <CheckCircle2 size={12} className="text-emerald-400" />
                    <span className="text-slate-300 font-extrabold">Portfolio</span>
                  </div>

                  <div className="bg-slate-950/80 border border-emerald-500/20 rounded-lg p-2.5 text-center flex flex-col justify-center items-center gap-1.5">
                    <CheckCircle2 size={12} className="text-emerald-400" />
                    <span className="text-slate-300 font-extrabold">ID Verified</span>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="recruiter-mockup-console"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.25 }}
              className="w-full text-left"
            >
              {/* Phase 0: Entering Job Title & Secure AI Trigger */}
              {phase === 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  className="space-y-3.5 relative"
                >
                  <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 space-y-2">
                    <label className="text-[8.5px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Job Title
                    </label>
                    <div className="w-full px-3 py-2.5 bg-slate-900 border border-slate-800 rounded-xl font-bold text-[10px] text-slate-200 flex items-center justify-between">
                      <span>
                        {typedPrompt}
                        <span className="inline-block w-1.5 h-3 bg-emerald-400 ml-0.5 animate-pulse rounded-sm" />
                      </span>
                    </div>
                  </div>

                  {/* Secure AI Button */}
                  <div className="relative pt-1">
                    <button className="w-full bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black text-[10.5px] py-2.5 rounded-xl shadow-lg shadow-emerald-500/10 flex items-center justify-center gap-2 border border-emerald-400/30 transition-all">
                      <Sparkles size={11} className="text-slate-950 animate-pulse" />
                      Secure AI
                    </button>

                    {/* Animated Cursor simulation */}
                    <motion.div
                      initial={{ x: 130, y: 60, opacity: 0 }}
                      animate={{ x: 70, y: -10, opacity: 1 }}
                      transition={{ delay: 2.8, duration: 0.9, ease: "easeInOut" }}
                      className="absolute pointer-events-none"
                    >
                      <MousePointer2 size={16} className="drop-shadow-lg fill-white stroke-slate-950 animate-bounce" />
                    </motion.div>
                  </div>
                </motion.div>
              )}

              {/* Phase 1: Real-time Scanning */}
              {phase === 1 && (
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  className="space-y-3"
                >
                  <div className="bg-slate-950/80 border border-slate-855 p-4 rounded-xl flex flex-col items-center justify-center text-center py-7 relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-emerald-500/5 to-transparent -translate-x-full animate-[shine_1.5s_infinite]" />
                    <div className="absolute inset-x-0 h-0.5 bg-emerald-500/80 shadow-md shadow-emerald-500/80 top-0 animate-[bounce_2s_infinite]" />
                    
                    <div className="w-8 h-8 rounded-full bg-emerald-500/15 border border-emerald-500/35 flex items-center justify-center text-emerald-400 mb-3 animate-pulse shadow-[0_0_12px_rgba(16,185,129,0.3)]">
                      <Sparkles size={14} className="text-emerald-400" />
                    </div>
                    <p className="text-[10px] font-black text-slate-200">Secure AI is generating the job post...</p>
                    <p className="text-[9px] text-emerald-400 mt-1.5 font-extrabold uppercase tracking-wider">
                      Secure AI making posts jobs in 30 seconds
                    </p>
                  </div>

                  <div className="h-1.5 w-full bg-slate-855 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: "100%" }}
                      transition={{ duration: 2.5, ease: "linear" }}
                      className="h-full bg-emerald-500 rounded-full"
                    />
                  </div>
                </motion.div>
              )}

              {/* Phase 2: Preview of Auto-Generated Inputs & Click Publish */}
              {phase === 2 && (
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  className="space-y-2 flex-1 flex flex-col justify-between min-h-[300px]"
                >
                  {/* Top: Job Title - No wasted space */}
                  <div className="flex items-center justify-between border-b border-slate-800 pb-1.5 shrink-0">
                    <div>
                      <span className="text-[7.5px] font-black text-slate-500 uppercase tracking-widest block">Job Title</span>
                      <h4 className="text-[11px] font-black text-slate-205 mt-0.5">Full Stack Developer</h4>
                    </div>
                    <span className="text-[8px] font-black text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20 flex items-center gap-0.5">
                      <Sparkles size={9} className="animate-pulse text-emerald-400" /> Secure AI Generated
                    </span>
                  </div>

                  {/* Body Content Area with 6 Fields */}
                  <div className="grid grid-cols-2 gap-x-3 gap-y-2 text-[9px] flex-1 min-h-0 py-1">
                    {/* 1. Required Skills */}
                    <div className="space-y-1">
                      <span className="text-[7.5px] font-black text-slate-500 uppercase tracking-wider block">Required Skills</span>
                      <div className="w-full min-h-[32px] bg-slate-950/60 border border-slate-850 rounded p-1.5 flex items-center">
                        <AnimatePresence mode="wait">
                          {!previewFilled ? (
                            <motion.div
                              key="skills-loading"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              className="flex items-center gap-1"
                            >
                              <span className="w-1 h-2.5 bg-emerald-400 animate-pulse rounded-sm" />
                              <span className="text-[7.5px] text-slate-650 font-mono">Generating...</span>
                            </motion.div>
                          ) : (
                            <motion.div
                              key="skills-data"
                              initial={{ opacity: 0, scale: 0.95 }}
                              animate={{ opacity: 1, scale: 1 }}
                              className="flex flex-wrap gap-1"
                            >
                              {["React", "Node.js", "TypeScript", "Postgres"].map((s) => (
                                <span key={s} className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 px-1.5 py-0.5 rounded text-[7.5px] font-bold">
                                  {s}
                                </span>
                              ))}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>

                    {/* 2. Target Education Level */}
                    <div className="space-y-1">
                      <span className="text-[7.5px] font-black text-slate-500 uppercase tracking-wider block">Target Education Level</span>
                      <div className="w-full min-h-[32px] bg-slate-950/60 border border-slate-850 rounded p-1.5 flex items-center">
                        <AnimatePresence mode="wait">
                          {!previewFilled ? (
                            <motion.div
                              key="edu-loading"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              className="w-full"
                            >
                              <div className="h-1 bg-slate-855 rounded animate-pulse w-2/3" />
                            </motion.div>
                          ) : (
                            <motion.div
                              key="edu-data"
                              initial={{ opacity: 0, scale: 0.95 }}
                              animate={{ opacity: 1, scale: 1 }}
                              className="flex flex-wrap gap-1"
                            >
                              {["MCA", "BSC", "B.Tech CSE"].map((edu) => (
                                <span key={edu} className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 px-1.5 py-0.5 rounded text-[7.5px] font-bold">
                                  {edu}
                                </span>
                              ))}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>

                    {/* 3. Smart Screening Question */}
                    <div className="col-span-2 space-y-1">
                      <span className="text-[7.5px] font-black text-slate-500 uppercase tracking-wider block">Smart Screening Question</span>
                      <div className="w-full min-h-[36px] bg-slate-950/60 border border-slate-850 rounded p-1.5 flex items-center">
                        <AnimatePresence mode="wait">
                          {!previewFilled ? (
                            <motion.div
                              key="question-loading"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              className="w-full"
                            >
                              <div className="h-1 bg-slate-855 rounded animate-pulse w-5/6" />
                            </motion.div>
                          ) : (
                            <motion.p
                              key="question-data"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              className="font-extrabold text-emerald-400 text-[8px] leading-snug"
                            >
                              How do you optimize state management in a heavy React app?
                            </motion.p>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>

                    {/* 4. Job Responsibilities */}
                    <div className="space-y-1">
                      <span className="text-[7.5px] font-black text-slate-500 uppercase tracking-wider block">Job Responsibilities</span>
                      <div className="w-full min-h-[42px] bg-slate-950/60 border border-slate-850 rounded p-1.5 flex items-center">
                        <AnimatePresence mode="wait">
                          {!previewFilled ? (
                            <motion.div
                              key="resp-loading"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              className="w-full flex flex-col gap-1"
                            >
                              <div className="h-0.5 bg-slate-855 rounded animate-pulse w-11/12" />
                              <div className="h-0.5 bg-slate-855 rounded animate-pulse w-3/4" />
                            </motion.div>
                          ) : (
                            <motion.div
                              key="resp-data"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              className="space-y-0.5 text-[7px] leading-tight font-semibold text-emerald-400"
                            >
                              <p>• Develop responsive React UIs</p>
                              <p>• Design scalable Node.js APIs</p>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>

                    {/* 5. Job Requirements */}
                    <div className="space-y-1">
                      <span className="text-[7.5px] font-black text-slate-500 uppercase tracking-wider block">Job Requirements</span>
                      <div className="w-full min-h-[42px] bg-slate-950/60 border border-slate-850 rounded p-1.5 flex items-center">
                        <AnimatePresence mode="wait">
                          {!previewFilled ? (
                            <motion.div
                              key="req-loading"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              className="w-full flex flex-col gap-1"
                            >
                              <div className="h-0.5 bg-slate-855 rounded animate-pulse w-5/6" />
                              <div className="h-0.5 bg-slate-855 rounded animate-pulse w-2/3" />
                            </motion.div>
                          ) : (
                            <motion.div
                              key="req-data"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              className="space-y-0.5 text-[7px] leading-tight font-semibold text-emerald-400"
                            >
                              <p>• 3+ years with JS/TS frameworks</p>
                              <p>• Strong database query tuning</p>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>

                    {/* 6. Job Benefits */}
                    <div className="col-span-2 space-y-1">
                      <span className="text-[7.5px] font-black text-slate-500 uppercase tracking-wider block">Job Benefits</span>
                      <div className="w-full min-h-[28px] bg-slate-950/60 border border-slate-850 rounded p-1.5 flex items-center">
                        <AnimatePresence mode="wait">
                          {!previewFilled ? (
                            <motion.div
                              key="ben-loading"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              className="w-full"
                            >
                              <div className="h-0.5 bg-slate-855 rounded animate-pulse w-1/2" />
                            </motion.div>
                          ) : (
                            <motion.div
                              key="ben-data"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              className="flex flex-wrap gap-1.5"
                            >
                              <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 px-1.5 py-0.5 rounded text-[7.5px] font-bold">
                                Health Insurance
                              </span>
                              <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 px-1.5 py-0.5 rounded text-[7.5px] font-bold">
                                Cab Facility / Transport
                              </span>
                              <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 px-1.5 py-0.5 rounded text-[7.5px] font-bold">
                                Flexible Hours
                              </span>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  </div>

                  {/* Publish button & click animation */}
                  <div className="relative pt-1 shrink-0">
                    <button className="w-full bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black text-[9.5px] py-1.5 rounded-lg flex items-center justify-center gap-1 transition-all shadow-md shadow-emerald-500/10">
                      <Rocket size={10} /> Publish Job Post
                    </button>
                    {/* Simulated cursor clicking publish */}
                    {previewFilled && (
                      <motion.div
                        initial={{ x: 130, y: 30, opacity: 0 }}
                        animate={{ x: 75, y: -10, opacity: 1 }}
                        transition={{ delay: 1.8, duration: 0.8, ease: "easeOut" }}
                        className="absolute pointer-events-none"
                      >
                        <MousePointer2 size={13} className="drop-shadow-lg fill-white stroke-slate-950" />
                      </motion.div>
                    )}
                  </div>
                </motion.div>
              )}

              {/* Phase 3: Job is Live success screen */}
              {phase === 3 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  className="space-y-3"
                >
                  <div className="flex items-center gap-2.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-3">
                    <div className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center text-slate-950 shrink-0 shadow">
                      <CheckCircle2 size={12} />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-emerald-400 leading-none">Job is Live & Sourcing candidates</p>
                      <p className="text-[8px] text-slate-450 mt-1">Verified candidates matched & ranked automatically</p>
                    </div>
                  </div>

                  {/* Dummy Job Card (Simulating the HR Jobs Tab) */}
                  <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-3.5 text-left relative overflow-hidden">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex gap-3">
                        <div className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center overflow-hidden shrink-0 shadow-sm">
                          <img src="/assets/Vector.svg" alt="Company Logo" className="w-4 h-4 object-contain" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="font-extrabold text-[11px] text-slate-200 leading-none">Full Stack Developer</h4>
                            <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 px-1.5 py-0.5 rounded text-[8px] font-bold uppercase leading-none">
                              Active
                            </span>
                          </div>
                          <p className="text-[9.5px] text-emerald-500 font-bold mt-1.5 leading-none">SecureVitae</p>
                          <div className="flex flex-wrap gap-3 mt-2 text-[9px] text-slate-400 font-semibold">
                            <span className="flex items-center gap-0.5"><MapPin size={10} className="text-slate-500" /> Bangalore (Hybrid)</span>
                            <span className="flex items-center gap-0.5"><Briefcase size={10} className="text-slate-500" /> Full-time</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-[7.5px] text-slate-500 uppercase tracking-widest block font-bold leading-none">Applicants</span>
                        <div className="flex items-center justify-end gap-1 mt-1.5">
                          <Users size={11} className="text-slate-500" />
                          <span className="text-[10px] font-bold text-slate-350 leading-none">0</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Speed metrics comparison */}
                  <div className="bg-slate-950/80 rounded-xl border border-slate-800 p-3 flex items-center justify-between font-mono text-[9px]">
                    <div className="flex flex-col">
                      <span className="text-[7.5px] font-black text-emerald-400 uppercase tracking-widest flex items-center gap-0.5">
                        <Zap size={8} className="fill-emerald-400/20" /> Secure AI
                      </span>
                      <span className="text-lg font-black text-slate-200 leading-none mt-1">30 Sec</span>
                    </div>

                    <div className="h-6 w-px bg-slate-800" />

                    <div className="text-right">
                      <span className="text-[7.5px] font-black text-slate-500 uppercase tracking-widest">Traditional</span>
                      <p className="text-xs font-black text-slate-500 line-through mt-1 leading-none">45 Mins</p>
                    </div>

                    <span className="bg-emerald-500/10 text-emerald-400 text-[8px] font-black px-2.5 py-1 rounded border border-emerald-500/25 shadow-sm shrink-0 animate-bounce">
                      90x Faster
                    </span>
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
