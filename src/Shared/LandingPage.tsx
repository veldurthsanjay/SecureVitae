import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate, Link } from 'react-router-dom';
import { Shield, CheckCircle, Users, Lock, ArrowRight, UserCheck, Sparkles, Heart, Building2, Globe2, FileCheck, ShieldCheck, ShieldAlert, CheckCircle2, Wand2, MousePointer2, Zap, Activity, Calendar, Video, Eye, Plus, ChevronRight, Check, Terminal, Database, RefreshCw, Play, Pause, Rocket, Cpu, AlertCircle, Columns2 } from 'lucide-react';
import { useAuth } from './context/AuthContext';
import { Button } from './Button';
import { cn } from './lib/utils';

const HeroMockup = () => {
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
    <div className="relative w-full max-w-xl mx-auto bg-slate-900/90 dark:bg-slate-950/80 rounded-2xl border border-slate-800 shadow-2xl p-4 sm:p-5 overflow-hidden flex flex-col text-slate-100 min-h-[420px]">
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
              className="flex flex-col gap-3.5 w-full py-1 text-left"
            >
              {/* Unverified Candidate Card */}
              <div className="bg-slate-950/60 border border-slate-800 p-3 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-slate-850 flex items-center justify-center font-bold text-slate-500 text-xs border border-slate-800">
                    AS
                  </div>
                  <div>
                    <h4 className="font-extrabold text-[11px] text-slate-400 mb-0.5">Amit S. (Unverified Seeker)</h4>
                    <p className="text-[9px] text-slate-500">Software Engineer · Google (2 yrs) · IIT Madras</p>
                  </div>
                </div>
                <span className="text-[8px] font-black uppercase text-amber-500/90 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full flex items-center gap-1 shadow-sm shrink-0">
                  <AlertCircle size={9} /> Pending Verification
                </span>
              </div>

              {/* Verified Seeker Card (Premium Showcase) */}
              <div className="bg-gradient-to-br from-emerald-950/20 to-slate-950/90 border-2 border-emerald-500 rounded-xl p-3.5 relative overflow-hidden shadow-lg shadow-emerald-500/5 group">
                <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl" />

                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-emerald-500/10 border border-emerald-500/40 flex items-center justify-center font-extrabold text-emerald-400 text-xs shadow">
                      NS
                    </div>
                    <div>
                      <h4 className="font-black text-slate-200 text-xs flex items-center gap-1.5 leading-none">
                        Neha S.
                      </h4>
                      <p className="text-[9.5px] text-slate-400 mt-1 font-semibold">Product Designer · IIT Madras</p>
                    </div>
                  </div>
                  <span className="bg-emerald-500 text-slate-950 text-[9px] font-black px-2.5 py-0.5 rounded-full shadow-md flex items-center gap-0.5">
                    <ShieldCheck size={10} /> Verified Candidate
                  </span>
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
                              <div className="h-1 bg-slate-850 rounded animate-pulse w-2/3" />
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
                              <div className="h-1 bg-slate-850 rounded animate-pulse w-5/6" />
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
                              <div className="h-0.5 bg-slate-850 rounded animate-pulse w-11/12" />
                              <div className="h-0.5 bg-slate-850 rounded animate-pulse w-3/4" />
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
                              <div className="h-0.5 bg-slate-850 rounded animate-pulse w-5/6" />
                              <div className="h-0.5 bg-slate-850 rounded animate-pulse w-2/3" />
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
                              <div className="h-0.5 bg-slate-850 rounded animate-pulse w-1/2" />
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
                  className="space-y-3.5"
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

export default function LandingPage() {
  const [testimonialTab, setTestimonialTab] = useState<'seeker' | 'hr'>('seeker');
  const navigate = useNavigate();
  const { user, setRole } = useAuth();

  const handleRoleSelection = async (role: 'hr' | 'jobseeker') => {
    if (user) {
      try {
        await setRole(role);
        if (!user.isEmailVerified) {
          navigate('/verify-email');
        } else {
          navigate(role === 'hr' ? '/hr/dashboard' : '/job-seeker/dashboard');
        }
      } catch (error) {
        console.error("Failed to set role:", error);
      }
    } else {
      sessionStorage.setItem('sv_pending_role', role);
      navigate(role === 'hr' ? '/hr/guest' : '/jobseeker/guest');
    }
  };

  useEffect(() => {
    if (user) {
      if (!user.role) {
        // Stay on LandingPage to let them select a role
      } else if (!user.isEmailVerified && user.role !== 'admin') {
        navigate('/verify-email');
      } else {
        // Direct to appropriate dashboard
        if (user.role === 'hr') navigate('/hr/dashboard');
        else if (user.role === 'jobseeker') navigate('/job-seeker/dashboard');
        else if (user.role === 'admin') navigate('/admin/dashboard');
      }
    }
  }, [user, navigate]);

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 flex flex-col items-center justify-start pt-2 md:pt-2 p-3 sm:p-4 lg:p-6 transition-colors duration-200">

      <main className="w-full max-w-5xl mx-auto">
        {/* Top Branding Section - Logo Left, Sign In Right */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="w-full flex justify-between items-center mb-3 md:mb-4"
        >
          <div className="flex items-center gap-3 md:gap-4 p-0">
            <div className="w-10 h-10 md:w-14 md:h-14 flex items-center justify-center p-0 rounded-lg md:rounded-xl overflow-hidden transition-transform duration-300 group-hover:scale-105">
              <img
                src="/assets/Vector.svg"
                alt="SecureVitae Logo"
                className="w-full h-full object-contain scale-[1.2]"
              />
            </div>
            <span className="text-xl md:text-3xl font-black bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent tracking-tighter">
              SecureVitae
            </span>
          </div>

          {/* Sign In button for returning users */}
          <Link
            to="/login"
            className="flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 text-sm font-bold hover:border-emerald-500 hover:text-emerald-600 dark:hover:text-emerald-400 transition-all duration-200 shadow-sm hover:shadow-md"
          >
            Sign In
            <ArrowRight size={14} className="opacity-60" />
          </Link>
        </motion.div>

        <div className="md:hidden flex flex-col items-center space-y-8 sm:space-y-10 mt-6 sm:mt-8">

          <div className="text-center mb-1">
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white leading-tight px-2 tracking-tight">
              Where <span className="text-emerald-600 dark:text-emerald-400">Verified Talent</span> Meets High-Trust <span className="text-emerald-600 dark:text-emerald-400">Hiring</span>.
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-3 px-4 leading-relaxed font-medium">
              Find jobs where your skills are verified, or hire background-checked candidates instantly. No fake postings, no screening noise.
            </p>
          </div>

          {/* Quick User Journey Mockups */}
          <div className="w-full max-w-[90vw] sm:max-w-md pt-4">
            <HeroMockup />
          </div>

          <div className="w-full px-4 flex flex-col gap-3">
            <Button
              size="lg"
              className="w-full whitespace-nowrap gap-2 group py-3.5 text-base font-bold transition-all duration-300 hover:shadow-xl hover:shadow-emerald-200/40 dark:hover:shadow-emerald-900/20 active:scale-[0.98] bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl"
              onClick={() => handleRoleSelection('jobseeker')}
            >
              Apply for Jobs
              <ArrowRight size={18} className="group-hover:translate-x-1.5 transition-transform duration-300" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="w-full whitespace-nowrap gap-2 group py-3.5 text-base font-bold border-2 hover:bg-slate-50 dark:hover:bg-slate-900 transition-all duration-300 active:scale-[0.98] rounded-xl text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-800"
              onClick={() => handleRoleSelection('hr')}
            >
              Post a Job (Hire)
              <ArrowRight size={18} className="group-hover:translate-x-1.5 transition-transform duration-300" />
            </Button>
          </div>

        </div>

        <div className="hidden md:block">
          <div className="flex flex-col md:flex-row items-center gap-8 mb-4 md:mb-6">

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              className="flex-1 text-left"
            >
              <h1 className="text-4xl md:text-5xl lg:text-[48px] font-black text-slate-900 dark:text-white mb-4 leading-tight tracking-tight">
                Where <span className="text-emerald-600 dark:text-emerald-400">Verified Talent</span> Meets High-Trust <span className="text-emerald-600 dark:text-emerald-400">Hiring</span>.
              </h1>

              <p className="text-lg text-slate-500 dark:text-slate-400 mb-8 leading-relaxed max-w-lg font-medium">
                Find jobs where your skills are verified, or hire background-checked candidates instantly. No fake postings, no screening noise.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg w-full">
                <Button
                  size="lg"
                  className="w-full justify-center whitespace-nowrap gap-2.5 group px-4 py-5 cursor-pointer text-base font-bold transition-all duration-300 hover:shadow-xl hover:shadow-emerald-200/40 dark:hover:shadow-emerald-900/30 active:scale-[0.98] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white"
                  onClick={() => handleRoleSelection('jobseeker')}
                >
                  Apply for Jobs
                  <ArrowRight size={20} className="group-hover:translate-x-1.5 transition-transform duration-300" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full justify-center whitespace-nowrap gap-2.5 group px-4 py-5 cursor-pointer text-base font-bold border-2 hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-all duration-300 active:scale-[0.98] rounded-xl text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-800"
                  onClick={() => handleRoleSelection('hr')}
                >
                  Post a Job (Hire)
                  <ArrowRight size={20} className="group-hover:translate-x-1.5 transition-transform duration-300" />
                </Button>
              </div>
            </motion.div>

            <div className="flex-1 w-full">
              <HeroMockup />
            </div>

          </div>
        </div>

        {/* Audited Trust Features Section */}
        <div className="py-6 md:py-8 border-t border-slate-100 dark:border-slate-800/80 mt-4">
          <div className="text-center max-w-3xl mx-auto mb-6">
            <h2 className="text-xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
              Why <span className="text-emerald-600 dark:text-emerald-400">Verified Teams & Candidates</span> Choose Us
            </h2>
          </div>

          <div className="space-y-6">
            {/* For Job Seekers */}
            <div className="space-y-6">
              <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800/80 pb-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100/50 dark:border-emerald-900/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                  <UserCheck size={18} />
                </div>
                <h3 className="text-lg md:text-xl font-bold text-slate-800 dark:text-slate-200">
                  For Job Seekers
                </h3>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                {[
                  { icon: ShieldCheck, text: "Verified Jobs" },
                  { icon: Sparkles, text: "Match Scores" },
                  { icon: Zap, text: "Instant Apply" },
                  { icon: Eye, text: "Live Tracking" },
                  { icon: Video, text: "Direct Interviews" }
                ].map((item, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 15 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: i * 0.03 }}
                    className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm hover:border-emerald-500/30 hover:shadow-md transition-all group flex flex-col items-center justify-center text-center min-h-[90px]"
                  >
                    <item.icon size={20} className="text-emerald-500 mb-2 group-hover:scale-110 transition-transform" />
                    <h4 className="font-bold text-sm text-slate-800 dark:text-slate-100 leading-snug">{item.text}</h4>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* For Recruiters */}
            <div className="space-y-5">
              <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800/80 pb-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100/50 dark:border-emerald-900/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                  <Building2 size={18} />
                </div>
                <h3 className="text-lg md:text-xl font-bold text-slate-800 dark:text-slate-200">
                  For Recruiters
                </h3>
              </div>

              {/* Recruiter Decision-Point Comparison — mirrors the seeker card */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
                {/* Left: Visual comparison mockup */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm p-4 flex flex-col justify-between">
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Verified & AI-Ranked Pipeline</p>
                    <div className="space-y-3">
                      {/* Candidate 1 — Top Match */}
                      <div className="flex flex-col p-3 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/20 border-2 border-emerald-500 shadow-sm shadow-emerald-500/10">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2.5">
                            <div className="w-7 h-7 rounded-full bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-500/40 flex items-center justify-center font-bold text-emerald-600 text-[9px]">NS</div>
                            <div>
                              <div className="font-bold text-[10px] text-slate-800 dark:text-slate-100 flex items-center gap-1">
                                Neha Sharma <ShieldCheck size={9} className="text-emerald-500" />
                              </div>
                              <div className="text-[8.5px] text-slate-500">Product Designer · 2 yrs at Google</div>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[7px] px-1.5 py-0.5 rounded font-black uppercase border border-emerald-500/20 flex items-center gap-0.5">
                              95% Match
                            </span>
                          </div>
                        </div>
                        {/* Verified Checklist Badges */}
                        <div className="flex flex-wrap gap-1 mt-2.5 pt-2 border-t border-emerald-550/10 dark:border-emerald-500/10">
                          <span className="text-[7.5px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-500/5 px-2 py-0.5 rounded flex items-center gap-0.5 border border-emerald-500/10">
                            ✓ Work History
                          </span>
                          <span className="text-[7.5px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-500/5 px-2 py-0.5 rounded flex items-center gap-0.5 border border-emerald-500/10">
                            ✓ Portfolio
                          </span>
                          <span className="text-[7.5px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-500/5 px-2 py-0.5 rounded flex items-center gap-0.5 border border-emerald-500/10">
                            ✓ ID Verified
                          </span>
                        </div>
                      </div>

                      {/* Candidate 2 — Mid Match */}
                      <div className="flex flex-col p-3 rounded-xl bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2.5">
                            <div className="w-7 h-7 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center font-bold text-slate-500 text-[9px]">AV</div>
                            <div>
                              <div className="font-bold text-[10px] text-slate-800 dark:text-slate-100 flex items-center gap-1">
                                Amit Verma <ShieldCheck size={9} className="text-emerald-500" />
                              </div>
                              <div className="text-[8.5px] text-slate-500">Software Engineer · 3 yrs at Stripe</div>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-[7px] px-1.5 py-0.5 rounded font-bold uppercase border border-slate-200 dark:border-slate-700">
                              55% Match
                            </span>
                          </div>
                        </div>
                        {/* Verified Checklist Badges */}
                        <div className="flex flex-wrap gap-1 mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800/80">
                          <span className="text-[7.5px] font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800/40 px-2 py-0.5 rounded flex items-center gap-0.5 border border-slate-200 dark:border-slate-800/60">
                            ✓ Work History
                          </span>
                          <span className="text-[7.5px] font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800/40 px-2 py-0.5 rounded flex items-center gap-0.5 border border-slate-200 dark:border-slate-800/60">
                            ✓ GitHub Profile
                          </span>
                          <span className="text-[7.5px] font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800/40 px-2 py-0.5 rounded flex items-center gap-0.5 border border-slate-200 dark:border-slate-800/60">
                            ✓ ID Verified
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 text-[9px] text-slate-400 dark:text-slate-500 text-center border-t border-slate-100 dark:border-slate-800/80 mt-4">
                    All applicants are pre-verified and automatically ranked by their AI match score.
                  </div>
                </div>

                {/* Right: Benefit tiles */}
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { icon: UserCheck, text: "Verified Talent", sub: "Know who's real before the first call" },
                    { icon: ShieldCheck, text: "Pre-Screened", sub: "Skip the background check" },
                    { icon: Sparkles, text: "Smart Ranking", sub: "AI ranks best fit to top" },
                    { icon: Wand2, text: "AI Job Builder", sub: "Post a job in 30 seconds" },
                    { icon: Columns2, text: "Drag & Drop Pipeline", sub: "Move candidates across stages easily" },
                  ].map((item, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 15 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, delay: i * 0.05 }}
                      className={`p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm hover:border-emerald-500/30 hover:shadow-md transition-all group flex flex-col gap-1 ${i === 4 ? 'col-span-2' : ''
                        }`}
                    >
                      <item.icon size={16} className="text-emerald-500 group-hover:scale-110 transition-transform" />
                      <h4 className="font-bold text-xs text-slate-800 dark:text-slate-100 leading-snug">{item.text}</h4>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500">{item.sub}</p>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>




        {/* Trust & Motivation Banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="my-8 relative overflow-hidden rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm"
        >
          {/* Ambient glow decoration */}
          <div className="absolute top-1/2 left-1/4 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none" />
          
          <div className="flex-1 space-y-3 text-left">
            <div className="inline-flex items-center gap-1.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
              <ShieldCheck size={12} /> High-Trust Hiring
            </div>
            <h3 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white leading-tight tracking-tight">
              Trust is the ultimate accelerator of growth.
            </h3>
            <p className="text-xs md:text-sm text-slate-500 dark:text-slate-450 leading-relaxed font-medium">
              We are building a future where credentials cannot be faked, ghost jobs do not exist, and every professional's achievements are verified and respected.
            </p>
          </div>

          <div className="flex flex-col gap-3.5 w-full md:w-auto shrink-0">
            {/* Stats Grid */}
            <div className="grid grid-cols-3 gap-2.5 font-mono">
              <div className="bg-white dark:bg-slate-950/80 border border-slate-100 dark:border-slate-800 rounded-xl p-2.5 text-center min-w-[85px] shadow-sm">
                <span className="text-lg font-black text-emerald-600 dark:text-emerald-400 block leading-none">100%</span>
                <span className="text-[8px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider mt-1 block">Verified</span>
              </div>
              <div className="bg-white dark:bg-slate-950/80 border border-slate-100 dark:border-slate-800 rounded-xl p-2.5 text-center min-w-[85px] shadow-sm">
                <span className="text-lg font-black text-emerald-600 dark:text-emerald-400 block leading-none">90x</span>
                <span className="text-[8px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider mt-1 block">Faster</span>
              </div>
              <div className="bg-white dark:bg-slate-950/80 border border-slate-100 dark:border-slate-800 rounded-xl p-2.5 text-center min-w-[85px] shadow-sm">
                <span className="text-lg font-black text-emerald-600 dark:text-emerald-400 block leading-none">0%</span>
                <span className="text-[8px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider mt-1 block">Fake Jobs</span>
              </div>
            </div>

            {/* CTA Actions */}
            <div className="flex gap-2.5 w-full">
              <button
                onClick={() => handleRoleSelection('jobseeker')}
                className="flex-1 flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[11px] py-2.5 px-3 rounded-xl transition-all duration-200 shadow-md hover:shadow-lg active:scale-95 cursor-pointer whitespace-nowrap"
              >
                <UserCheck size={12} />
                Join as Candidate
              </button>
              <button
                onClick={() => handleRoleSelection('hr')}
                className="flex-1 flex items-center justify-center gap-1.5 bg-slate-200 dark:bg-slate-800 hover:bg-slate-350 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-extrabold text-[11px] py-2.5 px-3 rounded-xl transition-all duration-250 active:scale-95 cursor-pointer border border-slate-300 dark:border-slate-700 whitespace-nowrap"
              >
                <Building2 size={12} />
                Join as Recruiter
              </button>
            </div>
          </div>
        </motion.div>

        {/* Testimonials / Social Proof Section */}
        <div className="py-6 md:py-8 border-t border-slate-100 dark:border-slate-800/80 mt-4 w-full flex flex-col items-center">
          <div className="text-center max-w-3xl mx-auto mb-4">
            <h2 className="text-xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
              What Early Users Are <span className="text-emerald-600 dark:text-emerald-400">Experiencing</span>
            </h2>
          </div>

          {/* Minimal Tab Selector */}
          <div className="flex bg-slate-50 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/60 p-1 rounded-xl mb-5 w-full max-w-xs justify-between">
            <button
              onClick={() => setTestimonialTab('seeker')}
              className={cn(
                "flex-1 py-1.5 text-xs font-bold rounded-lg transition-all duration-300",
                testimonialTab === 'seeker'
                  ? "bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-sm border border-slate-200/20"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
              )}
            >
              For Candidates
            </button>
            <button
              onClick={() => setTestimonialTab('hr')}
              className={cn(
                "flex-1 py-1.5 text-xs font-bold rounded-lg transition-all duration-300",
                testimonialTab === 'hr'
                  ? "bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-sm border border-slate-200/20"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
              )}
            >
              For Recruiters
            </button>
          </div>

          {/* Minimal Testimonial Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-4xl px-2 md:px-0">
            <AnimatePresence mode="wait">
              {testimonialTab === 'seeker' ? (
                <>
                  <motion.div
                    key="seeker-1"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3 }}
                    className="p-6 rounded-2xl bg-slate-50/50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800/80 shadow-sm hover:border-emerald-500/20 transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-0.5 mb-3">
                        {[...Array(5)].map((_, i) => <span key={i} className="text-amber-400 text-sm">★</span>)}
                      </div>
                      <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed mb-6">
                        <span className="text-emerald-400 text-2xl font-black leading-none mr-1">&ldquo;</span>
                        Applying to ghost jobs on other sites was exhausting. On SecureVitae, knowing every job is verified and active gives me the confidence to apply.
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/40 flex items-center justify-center font-bold text-emerald-600 dark:text-emerald-400 text-sm">
                        AP
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-slate-800 dark:text-slate-100 leading-none mb-1">Aditya P.</h4>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Software Engineer</p>
                      </div>
                    </div>
                  </motion.div>

                  <motion.div
                    key="seeker-2"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3, delay: 0.05 }}
                    className="p-6 rounded-2xl bg-slate-50/50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800/80 shadow-sm hover:border-emerald-500/20 transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-0.5 mb-3">
                        {[...Array(5)].map((_, i) => <span key={i} className="text-amber-400 text-sm">★</span>)}
                      </div>
                      <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed mb-6">
                        <span className="text-emerald-400 text-2xl font-black leading-none mr-1">&ldquo;</span>
                        The AI match score is incredibly accurate. It recommended design roles that fit my skills perfectly and saved me hours of searching.
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/40 flex items-center justify-center font-bold text-emerald-600 dark:text-emerald-400 text-sm">
                        NS
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-slate-800 dark:text-slate-100 leading-none mb-1">Neha S.</h4>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Product Designer</p>
                      </div>
                    </div>
                  </motion.div>
                </>
              ) : (
                <>
                  <motion.div
                    key="hr-1"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3 }}
                    className="p-6 rounded-2xl bg-slate-50/50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800/80 shadow-sm hover:border-emerald-500/20 transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-0.5 mb-3">
                        {[...Array(5)].map((_, i) => <span key={i} className="text-amber-400 text-sm">★</span>)}
                      </div>
                      <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed mb-6">
                        <span className="text-emerald-400 text-2xl font-black leading-none mr-1">&ldquo;</span>
                        The AI Job Builder sets up posts in seconds, and graduation batch filters automatically screen out ineligible applicants.
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/40 flex items-center justify-center font-bold text-emerald-600 dark:text-emerald-400 text-sm">
                        VR
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-slate-800 dark:text-slate-100 leading-none mb-1">Vikas R.</h4>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Talent Acquisition Lead</p>
                      </div>
                    </div>
                  </motion.div>

                  <motion.div
                    key="hr-2"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3, delay: 0.05 }}
                    className="p-6 rounded-2xl bg-slate-50/50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800/80 shadow-sm hover:border-emerald-500/20 transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-0.5 mb-3">
                        {[...Array(5)].map((_, i) => <span key={i} className="text-amber-400 text-sm">★</span>)}
                      </div>
                      <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed mb-6">
                        <span className="text-emerald-400 text-2xl font-black leading-none mr-1">&ldquo;</span>
                        The hybrid AI match score ranks candidate applications with precision, letting us schedule verified interviews in just one click.
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/40 flex items-center justify-center font-bold text-emerald-600 dark:text-emerald-400 text-sm">
                        MK
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-slate-800 dark:text-slate-100 leading-none mb-1">Meera K.</h4>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">HR Director</p>
                      </div>
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Footer Section */}
        <motion.footer
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="mt-6 pb-6 w-full border-t border-slate-100 dark:border-slate-800/80 pt-8"
        >
          {/* Bharat Trust Engine Section */}
          <div className="mb-12 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-orange-500/5 via-white/0 to-emerald-500/5 blur-3xl opacity-50 pointer-events-none" />
            <div className="relative flex flex-col items-center text-center px-4">
              <div className="relative mb-4">
                <h2 className="text-xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight pb-2">
                  Built for <span className="bg-gradient-to-r from-orange-600 via-slate-600 to-emerald-600 bg-clip-text text-transparent">Bharat</span>. Verified for the World.
                </h2>
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-24 h-[3px] rounded-full flex overflow-hidden">
                  <div className="flex-1 bg-orange-500" />
                  <div className="flex-1 bg-white" />
                  <div className="flex-1 bg-emerald-500" />
                </div>
              </div>
              <p className="text-[11px] sm:text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">
                Empowering 1.4 Billion Aspirations.
              </p>
            </div>
          </div>

          {/* Main Footer Links Columns */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8 text-left">
            {/* Brand column */}
            <div className="col-span-2 md:col-span-1 flex flex-col gap-3">
              <div>
                <span className="text-lg font-black text-slate-900 dark:text-white">SecureVitae</span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium leading-relaxed">
                India's Trusted Hiring Ecosystem. Mandatory multi-layer identity and credential verification for professionals and recruiters.
              </p>
            </div>

            {/* Product Column */}
            <div className="col-span-1 flex flex-col gap-3">
              <h3 className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Platform</h3>
              <div className="flex flex-col gap-2.5 text-xs text-slate-600 dark:text-slate-400 font-bold uppercase tracking-wider">
                <Link to="/login" className="hover:text-emerald-600 transition-colors">Apply for Jobs</Link>
                <Link to="/login" className="hover:text-emerald-600 transition-colors">Hire Talent</Link>
                <Link to="/login" className="hover:text-emerald-600 transition-colors">AI Job Builder</Link>
              </div>
            </div>

            {/* Trust & Legal Column */}
            <div className="col-span-1 flex flex-col gap-3">
              <h3 className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Trust & Legal</h3>
              <div className="flex flex-col gap-2.5 text-xs text-slate-600 dark:text-slate-400 font-bold uppercase tracking-wider">
                <Link to="/privacy" className="hover:text-emerald-600 transition-colors">Privacy Policy</Link>
                <Link to="/terms" className="hover:text-emerald-600 transition-colors">Terms of Service</Link>
                <Link to="/privacy" className="hover:text-emerald-600 transition-colors">Verification Guidelines</Link>
              </div>
            </div>

            {/* Contact & Support Column */}
            <div className="col-span-2 md:col-span-1 flex flex-col gap-3">
              <h3 className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Support</h3>
              <div className="flex flex-col gap-2.5 text-xs text-slate-600 dark:text-slate-400 font-bold uppercase tracking-wider">
                <Link to="/contact" className="hover:text-emerald-600 transition-colors">Contact Support</Link>
                <a href="mailto:support@securevitae.in" className="hover:text-emerald-600 transition-colors">support@securevitae.in</a>
              </div>
            </div>
          </div>

          {/* Bottom Copyright Bar */}
          <div className="border-t border-slate-100 dark:border-slate-800/80 pt-4 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
            <div className="flex flex-col sm:flex-row items-center gap-2 text-center sm:text-left">
              <span>© 2026 SecureVitae. All rights reserved.</span>
              <span className="hidden sm:inline text-slate-300 dark:text-slate-800">|</span>
              <span>Founded by <span className="text-slate-800 dark:text-slate-300 font-extrabold">Veldurthi Sanjay</span></span>
            </div>
            <div className="flex items-center gap-1.5">
              <span>Made with</span>
              <Heart size={14} className="fill-rose-500 text-rose-500 animate-pulse w-3.5 h-3.5" />
              <span>by The SecureVitae Team</span>
            </div>
          </div>
        </motion.footer>

      </main>
    </div>
  );
}
