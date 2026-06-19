import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate, Link } from 'react-router-dom';
import { Shield, CheckCircle, Users, Lock, ArrowRight, UserCheck, Sparkles, Heart, Building2, Globe2, FileCheck, ShieldCheck, ShieldAlert, CheckCircle2, Wand2, MousePointer2 } from 'lucide-react';
import { useAuth } from './context/AuthContext';
import { Button } from './Button';
import { cn } from './lib/utils';

const HeroMockup = () => {
  const [activeTab, setActiveTab] = useState<'seeker' | 'recruiter'>('seeker');

  return (
    <div className="relative w-full max-w-xl mx-auto bg-slate-50 dark:bg-slate-900/60 rounded-2xl border border-slate-200/50 dark:border-slate-800/60 shadow-xl p-4 sm:p-5 overflow-hidden flex flex-col">
      {/* Background ambient glowing gradient circles */}
      <div className="absolute top-1/4 left-1/4 w-40 h-40 bg-emerald-500/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-40 h-40 bg-teal-500/10 rounded-full blur-3xl" />

      {/* Mockup Toggle Selector */}
      <div className="flex bg-slate-100 dark:bg-slate-950 p-1 rounded-xl mb-6 w-fit mx-auto border border-slate-200/30 dark:border-slate-800/40 relative z-10">
        <button
          onClick={() => setActiveTab('seeker')}
          className={cn(
            "px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all duration-300",
            activeTab === 'seeker'
              ? "bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-sm"
              : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
          )}
        >
          Job Seeker
        </button>
        <button
          onClick={() => setActiveTab('recruiter')}
          className={cn(
            "px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all duration-300",
            activeTab === 'recruiter'
              ? "bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-sm"
              : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
          )}
        >
          Recruiter
        </button>
      </div>

      {/* Mockup Display Area */}
      <div className="relative h-[290px] sm:h-[310px] flex items-center justify-center z-10 w-full">
        <AnimatePresence mode="wait">
          {activeTab === 'seeker' ? (
            <motion.div
              key="seeker-mockup"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col gap-2.5 w-full h-full justify-center text-left"
            >
              {/* Unverified Candidate Card (Grey Theme) */}
              <div className="bg-slate-100/70 dark:bg-slate-950/40 rounded-xl border border-slate-200 dark:border-slate-900 p-2.5 sm:p-3 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-1.5">
                    <div className="w-7 h-7 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center font-bold text-slate-500 text-[10px]">
                      AS
                    </div>
                    <span className="bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-[8px] px-1.5 py-0.5 rounded font-bold uppercase">
                      Unverified
                    </span>
                  </div>
                  <h4 className="font-bold text-slate-700 dark:text-slate-300 text-[11px] mb-0">Amit S.</h4>
                  <p className="text-[9px] text-slate-400 dark:text-slate-500 mb-1.5">Software Engineer</p>

                  <div className="space-y-0.5 border-t border-slate-200/50 dark:border-slate-800/40 pt-1.5 text-[9px] text-slate-500">
                    <div className="flex items-center gap-1.5 text-slate-400">
                      <span className="w-1 h-1 rounded-full bg-slate-400" />
                      Experience: Google (2 yrs)
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-400">
                      <span className="w-1 h-1 rounded-full bg-slate-400" />
                      Education: IIT Madras
                    </div>
                  </div>
                </div>
                <div className="mt-2.5 pt-1.5 border-t border-slate-200/50 dark:border-slate-800/40 flex items-center justify-between text-[9px] font-bold text-slate-400">
                  <span>Verification Status</span>
                  <span className="flex items-center gap-1 text-slate-400 font-semibold">
                    <span className="w-1 h-1 rounded-full bg-slate-400" /> Verification Pending
                  </span>
                </div>
              </div>

              {/* Verified Candidate Card (Vibrant Green/Emerald Theme) */}
              <div className="bg-gradient-to-br from-emerald-50 to-teal-50/30 dark:from-slate-900 dark:to-emerald-950/20 rounded-xl border-2 border-emerald-500 shadow-lg shadow-emerald-500/5 p-2.5 sm:p-3 flex flex-col justify-between relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-500/10 rounded-full blur-xl group-hover:scale-150 transition-transform duration-500" />

                <div>
                  <div className="flex justify-between items-start mb-1.5">
                    <div className="w-7 h-7 rounded-full bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-500 flex items-center justify-center font-bold text-emerald-600 dark:text-emerald-400 text-[10px]">
                      NS
                    </div>
                    <span className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[8px] px-1.5 py-0.5 rounded-full font-black uppercase tracking-wider flex items-center gap-0.5 border border-emerald-500/20">
                      <ShieldCheck size={8} /> Verified Seeker
                    </span>
                  </div>
                  <h4 className="font-black text-slate-800 dark:text-slate-100 text-[11px] mb-0">Neha S.</h4>
                  <p className="text-[9px] text-slate-500 dark:text-slate-400 font-semibold mb-1.5">Product Designer</p>

                  <div className="space-y-1.5 border-t border-emerald-500/10 dark:border-emerald-500/20 pt-1.5 text-[9px]">
                    <div className="flex items-center justify-between text-slate-700 dark:text-slate-300">
                      <div className="flex items-center gap-1.5">
                        <span className="w-1 h-1 rounded-full bg-emerald-500" />
                        <span>Experience: Google (2 yrs)</span>
                      </div>
                      <span className="text-emerald-600 dark:text-emerald-400 font-black flex items-center gap-0.5">
                        <CheckCircle2 size={10} /> Verified
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-slate-700 dark:text-slate-300">
                      <div className="flex items-center gap-1.5">
                        <span className="w-1 h-1 rounded-full bg-emerald-500" />
                        <span>Education: IIT Madras</span>
                      </div>
                      <span className="text-emerald-600 dark:text-emerald-400 font-black flex items-center gap-0.5">
                        <CheckCircle2 size={10} /> Verified
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-2.5 pt-1.5 border-t border-emerald-500/10 dark:border-emerald-500/20 flex items-center justify-between text-[9px] font-bold">
                  <span className="text-slate-500 dark:text-slate-400">Trust Engine Status</span>
                  <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5 bg-emerald-500/10 px-1.5 py-0.5 rounded font-black">
                    <ShieldCheck size={11} /> 100% Verified
                  </span>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="recruiter-mockup"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col gap-2.5 w-full h-full justify-center text-left"
            >
              {/* Active Listing Card */}
              <div className="bg-slate-100/70 dark:bg-slate-950/40 rounded-xl border border-slate-200 dark:border-slate-900 p-2.5 sm:p-3 flex justify-between items-center">
                <div>
                  <span className="text-[8px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Active Listing</span>
                  <h4 className="font-bold text-slate-700 dark:text-slate-300 text-[11px] leading-tight">Senior Product Designer</h4>
                </div>
                <span className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[8px] px-2 py-0.5 rounded-full font-bold uppercase">
                  5 Candidates
                </span>
              </div>

              {/* Applicant Pipeline Card (Emerald Theme) */}
              <div className="bg-gradient-to-br from-emerald-50 to-teal-50/30 dark:from-slate-900 dark:to-emerald-950/20 rounded-xl border-2 border-emerald-500 shadow-lg shadow-emerald-500/5 p-2.5 sm:p-3 flex flex-col justify-between relative overflow-hidden">
                <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-500/10 rounded-full blur-xl" />

                <div>
                  <div className="flex justify-between items-center mb-2 pb-1.5 border-b border-emerald-500/10 dark:border-emerald-500/20">
                    <span className="text-[9px] font-black text-emerald-600 dark:text-emerald-400 tracking-wider flex items-center gap-1">
                      <Users size={10} /> Applicant Tracking (AI Scored)
                    </span>
                    <span className="text-[8px] text-slate-400 dark:text-slate-500 font-bold uppercase">Pipeline</span>
                  </div>

                  <div className="space-y-1.5">
                    {/* Candidate 1 */}
                    <div className="bg-white/80 dark:bg-slate-950/60 p-2 rounded-lg border border-slate-200/50 dark:border-slate-800/40 flex justify-between items-center transition-all hover:border-emerald-500/30">
                      <div className="flex items-center gap-2">
                        <div className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 flex items-center justify-center font-bold text-emerald-600 dark:text-emerald-400 text-[8px] border border-emerald-500/30">
                          NS
                        </div>
                        <div>
                          <div className="font-bold text-[9px] text-slate-700 dark:text-slate-300 flex items-center gap-0.5">
                            Neha S. <ShieldCheck size={8} className="text-emerald-500" />
                          </div>
                          <div className="text-[7.5px] text-slate-400 dark:text-slate-500">Match score: 98% (IIT M)</div>
                        </div>
                      </div>
                      <span className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[7px] px-1.5 py-0.5 rounded font-black uppercase tracking-wider">
                        Shortlisted
                      </span>
                    </div>

                    {/* Candidate 2 */}
                    <div className="bg-white/80 dark:bg-slate-950/60 p-2 rounded-lg border border-slate-200/50 dark:border-slate-800/40 flex justify-between items-center transition-all hover:border-emerald-500/30">
                      <div className="flex items-center gap-2">
                        <div className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-slate-500 dark:text-slate-400 text-[8px] border border-slate-200 dark:border-slate-700">
                          AS
                        </div>
                        <div>
                          <div className="font-bold text-[9px] text-slate-600 dark:text-slate-400">
                            Amit S.
                          </div>
                          <div className="text-[7.5px] text-slate-400 dark:text-slate-500">Match score: 72%</div>
                        </div>
                      </div>
                      <span className="bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-[7px] px-1.5 py-0.5 rounded font-black uppercase tracking-wider">
                        Applied
                      </span>
                    </div>

                    {/* Candidate 3 */}
                    <div className="bg-white/80 dark:bg-slate-950/60 p-2 rounded-lg border border-slate-200/50 dark:border-slate-800/40 flex justify-between items-center transition-all hover:border-emerald-500/30">
                      <div className="flex items-center gap-2">
                        <div className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 flex items-center justify-center font-bold text-emerald-600 dark:text-emerald-400 text-[8px] border border-emerald-500/30">
                          RK
                        </div>
                        <div>
                          <div className="font-bold text-[9px] text-slate-700 dark:text-slate-300 flex items-center gap-0.5">
                            Rahul K. <ShieldCheck size={8} className="text-emerald-500" />
                          </div>
                          <div className="text-[7.5px] text-slate-400 dark:text-slate-500">Match score: 94% (Google)</div>
                        </div>
                      </div>
                      <span className="bg-blue-500/10 text-blue-600 dark:text-blue-400 text-[7px] px-1.5 py-0.5 rounded font-black uppercase tracking-wider">
                        Assignment
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-2.5 pt-1.5 border-t border-emerald-500/10 dark:border-emerald-500/20 flex items-center justify-between text-[9px] font-bold">
                  <span className="text-slate-500 dark:text-slate-400">Recruitment Velocity</span>
                  <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5 bg-emerald-500/10 px-1.5 py-0.5 rounded font-black">
                    <ShieldCheck size={11} /> 3x Faster Hire
                  </span>
                </div>
              </div>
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

      <div className="w-full max-w-5xl mx-auto">
        {/* Top Branding Section - Aligned Top-Left */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="w-full flex justify-start mb-3 md:mb-4"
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
        </motion.div>

        <div className="md:hidden flex flex-col items-center space-y-8 sm:space-y-10">

          <div className="text-center mb-1">
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white leading-tight px-2 tracking-tight">
              Where <span className="text-emerald-600 dark:text-emerald-400">Verified Talent</span> Meets High-Trust <span className="text-emerald-600 dark:text-emerald-400">Hiring</span>.
            </h1>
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
                  { icon: FileCheck, text: "Proof-of-Work Verification" },
                  { icon: ShieldCheck, text: "Verified Shield Status" },
                  { icon: UserCheck, text: "Verified Talent Badge" },
                  { icon: MousePointer2, text: "Smart Instant Apply" },
                  { icon: Lock, text: "Zero Fake Postings" }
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
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                {/* Left: Visual comparison mockup */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm p-4">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">What you see at shortlist</p>
                  <div className="space-y-2.5">
                    {/* Unverified candidate row */}
                    <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center font-bold text-slate-500 text-[9px]">AS</div>
                        <div>
                          <div className="font-bold text-[10px] text-slate-600 dark:text-slate-400">Amit S.</div>
                          <div className="text-[8.5px] text-slate-400">Software Engineer · 3 yrs</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="bg-slate-100 dark:bg-slate-800 text-slate-500 text-[7px] px-1.5 py-0.5 rounded font-bold uppercase">Unverified</span>
                        <ShieldAlert size={13} className="text-slate-400" />
                      </div>
                    </div>

                    {/* Verified candidate row — highlighted */}
                    <div className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/20 border-2 border-emerald-500 shadow-sm shadow-emerald-500/10">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-500/40 flex items-center justify-center font-bold text-emerald-600 text-[9px]">NS</div>
                        <div>
                          <div className="font-bold text-[10px] text-slate-800 dark:text-slate-100 flex items-center gap-1">
                            Neha S. <ShieldCheck size={9} className="text-emerald-500" />
                          </div>
                          <div className="text-[8.5px] text-slate-500">Product Designer · 2 yrs at Google</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[7px] px-1.5 py-0.5 rounded font-black uppercase border border-emerald-500/20 flex items-center gap-0.5">
                          <ShieldCheck size={7} /> Verified
                        </span>
                      </div>
                    </div>

                    <div className="pt-1 text-[9px] text-slate-400 dark:text-slate-500 text-center">
                      Verified candidates are highlighted at every decision point — search, shortlist, and interview.
                    </div>
                  </div>
                </div>

                {/* Right: Benefit tiles */}
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { icon: ShieldCheck, text: "Know who's real before the first call", sub: "Every credential verified" },
                    { icon: UserCheck, text: "Skip the background check", sub: "Already done on signup" },
                    { icon: Sparkles, text: "AI ranks best fit to top", sub: "Match score per candidate" },
                    { icon: Wand2, text: "Post a job in 30 seconds", sub: "AI writes the JD for you" },
                    { icon: Lock, text: "Only verified companies", sub: "No fraudulent job boards" },
                  ].map((item, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 15 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, delay: i * 0.05 }}
                      className={`p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm hover:border-emerald-500/30 hover:shadow-md transition-all group flex flex-col gap-1 ${
                        i === 4 ? 'col-span-2' : ''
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

        {/* Trusted By Companies / Hiring Partners */}
        <div className="py-6 border-t border-slate-100 dark:border-slate-800/80 mt-4 w-full flex flex-col items-center">
          <h2 className="text-xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight leading-tight mb-6 text-center">
            Built for Teams at <span className="text-emerald-600 dark:text-emerald-400">Leading Companies</span>
          </h2>
          <div className="flex flex-wrap justify-center items-center gap-8 md:gap-16">
            {/* Google */}
            <div className="group flex items-center gap-2.5 cursor-default transition-all duration-300">
              <svg
                className="w-6 h-6 md:w-7 md:h-7 transition-all duration-300 opacity-60 grayscale group-hover:opacity-100 group-hover:grayscale-0 group-hover:scale-105"
                viewBox="0 0 24 24"
                fill="none"
              >
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.51h5.84c-.25 1.31-.98 2.42-2.07 3.16v2.63h3.35c1.96-1.81 3.09-4.47 3.09-7.25z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-1.01 7.28-2.73l-3.35-2.63c-1.01.68-2.29 1.08-3.93 1.08-3.02 0-5.58-2.04-6.49-4.79H.96v2.67C2.77 20.39 6.62 23 12 23z" fill="#34A853" />
                <path d="M5.51 14.21c-.23-.68-.36-1.41-.36-2.21s.13-1.53.36-2.21V7.34H.96C.35 8.85 0 10.39 0 12s.35 3.15.96 4.66l4.55-2.45z" fill="#FBBC05" />
                <path d="M12 4.98c1.64 0 3.11.56 4.27 1.66l3.19-3.19C17.46 1.01 14.97 0 12 0 6.62 0 2.77 2.61 0.96 6.34l4.55 2.45C6.42 6.02 8.98 4.98 12 4.98z" fill="#EA4335" />
              </svg>
              <span className="font-bold text-lg md:text-xl text-slate-400 dark:text-slate-500 group-hover:text-slate-800 dark:group-hover:text-slate-200 transition-colors duration-300">
                Google
              </span>
            </div>

            {/* Microsoft */}
            <div className="group flex items-center gap-2.5 cursor-default transition-all duration-300">
              <svg
                className="w-5.5 h-5.5 md:w-6 md:h-6 transition-all duration-300 opacity-60 grayscale group-hover:opacity-100 group-hover:grayscale-0 group-hover:scale-105"
                viewBox="0 0 24 24"
                fill="none"
              >
                <path d="M0 0h11.5v11.5H0z" fill="#F25022" />
                <path d="M12.5 0H24v11.5h-11.5z" fill="#7FBA00" />
                <path d="M0 12.5h11.5V24H0z" fill="#00A4EF" />
                <path d="M12.5 12.5H24V24h-11.5z" fill="#FFB900" />
              </svg>
              <span className="font-bold text-lg md:text-xl text-slate-400 dark:text-slate-500 group-hover:text-slate-800 dark:group-hover:text-slate-200 transition-colors duration-300">
                Microsoft
              </span>
            </div>

            {/* Amazon */}
            <div className="group flex items-center gap-2.5 cursor-default transition-all duration-300">
              <svg
                className="w-6 h-6 md:w-7 md:h-7 transition-all duration-300 opacity-60 grayscale group-hover:opacity-100 group-hover:grayscale-0 group-hover:scale-105"
                viewBox="0 0 24 24"
                fill="none"
              >
                <path
                  d="M6.565 11.802c0-1.005.247-1.863.743-2.577.495-.71 1.17-1.25 2.04-1.615.796-.335 1.756-.575 2.912-.72.39-.046 1.033-.103 1.92-.174v-.37c0-.93-.105-1.558-.3-1.875-.302-.43-.78-.65-1.44-.65h-.182c-.48.046-.896.196-1.246.46-.35.27-.575.63-.675 1.096-.06.3-.206.465-.435.51l-2.52-.315c-.248-.06-.372-.18-.372-.39 0-.046.007-.09.022-.15.247-1.29.855-2.25 1.82-2.88.976-.616 2.1-.975 3.39-1.05h.54c1.65 0 2.957.434 3.888 1.29.135.15.27.3.405.48.12.165.224.314.283.45.075.134.15.33.195.57.06.254.105.42.135.51.03.104.062.3.076.615.01.313.02.493.02.553v5.28c0 .376.06.72.165 1.036.105.313.21.54.315.674l.51.674c.09.136.136.256.136.36 0 .12-.06.226-.18.314-1.2 1.05-1.86 1.62-1.963 1.71-.165.135-.375.15-.63.045a6.062 6.062 0 0 1-.526-.496l-.31-.347a9.391 9.391 0 0 1-.317-.42l-.3-.435c-.81.886-1.603 1.44-2.4 1.665-.494.15-1.093.227-1.83.227-1.11 0-2.04-.343-2.76-1.034-.72-.69-1.08-1.665-1.08-2.94l-.05-.076zm3.753-.438c0 .566.14 1.02.425 1.364.285.34.675.512 1.155.512.045 0 .106-.007.195-.02.09-.016.134-.023.166-.023.614-.16 1.08-.553 1.424-1.178.165-.28.285-.58.36-.91.09-.32.12-.59.135-.8.015-.195.015-.54.015-1.005v-.54c-.84 0-1.484.06-1.92.18-1.275.36-1.92 1.17-1.92 2.43l-.035-.02z"
                  fill="currentColor"
                  className="text-slate-400 dark:text-slate-500 group-hover:text-slate-800 dark:group-hover:text-slate-200 transition-colors duration-300"
                />
                <path
                  d="M.045 18.02c.072-.116.187-.124.348-.022 3.636 2.11 7.594 3.166 11.87 3.166 2.852 0 5.668-.533 8.447-1.595l.315-.14c.138-.06.234-.1.293-.13.226-.088.39-.046.525.13.12.174.09.336-.12.48-.256.19-.6.41-1.006.654-1.244.743-2.64 1.316-4.185 1.726a17.617 17.617 0 0 1-10.951-.577 17.88 17.88 0 0 1-5.43-3.35c-.1-.074-.151-.15-.151-.22 0-.047.021-.09.051-.13z M19.525 18.391c.03-.06.075-.11.132-.17.362-.243.714-.41 1.05-.5a8.094 8.094 0 0 1 1.612-.24c.14-.012.28 0 .41.03.65.06 1.05.168 1.172.33.063.09.099.228.099.39v.15c0 .51-.149 1.11-.424 1.8-.278.69-.664 1.248-1.156 1.68-.073.06-.14.09-.197.09-.03 0-.06 0-.09-.012-.09-.044-.107-.12-.064-.24.54-1.26.806-2.143.806-2.64 0-.15-.03-.27-.087-.344-.145-.166-.55-.257-1.224-.257-.243 0-.533.016-.87.046-.363.045-.7.09-1 .135-.09 0-.148-.014-.18-.044-.03-.03-.036-.047-.02-.077 0-.017.006-.03.02-.063v-.06z"
                  fill="currentColor"
                  className="text-slate-400 dark:text-slate-500 group-hover:text-[#FF9900] transition-colors duration-300"
                />
              </svg>
              <span className="font-bold text-lg md:text-xl text-slate-400 dark:text-slate-500 group-hover:text-slate-800 dark:group-hover:text-slate-200 transition-colors duration-300">
                Amazon
              </span>
            </div>

            {/* Meta */}
            <div className="group flex items-center gap-2.5 cursor-default transition-all duration-300">
              <svg
                className="w-6.5 h-6.5 md:w-7.5 md:h-7.5 transition-all duration-300 opacity-60 grayscale group-hover:opacity-100 group-hover:grayscale-0 group-hover:scale-105"
                viewBox="0 0 24 24"
                fill="none"
              >
                <path d="M6.915 4.03c-1.968 0-3.683 1.28-4.871 3.113C.704 9.208 0 11.883 0 14.449c0 .706.07 1.369.21 1.973a6.624 6.624 0 0 0 .265.86 5.297 5.297 0 0 0 .371.761c.696 1.159 1.818 1.927 3.593 1.927 1.497 0 2.633-.671 3.965-2.444.76-1.012 1.144-1.626 2.663-4.32l.756-1.339.186-.325c.061.1.121.196.183.3l2.152 3.595c.724 1.21 1.665 2.556 2.47 3.314 1.046.987 1.992 1.22 3.06 1.22 1.075 0 1.876-.355 2.455-.843a3.743 3.743 0 0 0 .81-.973c.542-.939.861-2.127.861-3.745 0-2.72-.681-5.357-2.084-7.45-1.282-1.912-2.957-2.93-4.716-2.93-1.047 0-2.088.467-3.053 1.308-.652.57-1.257 1.29-1.82 2.05-.69-.875-1.335-1.547-1.958-2.056-1.182-.966-2.315-1.303-3.454-1.303zm10.16 2.053c1.147 0 2.188.758 2.992 1.999 1.132 1.748 1.647 4.195 1.647 6.4 0 1.548-.368 2.9-1.839 2.9-.58 0-1.027-.23-1.664-1.004-.496-.601-1.343-1.878-2.832-4.358l-.617-1.028a44.908 44.908 0 0 0-1.255-1.98c.07-.109.141-.224.211-.327 1.12-1.667 2.118-2.602 3.358-2.602zm-10.201.553c1.265 0 2.058.791 2.675 1.446.307.327.737.871 1.234 1.579l-1.02 1.566c-.757 1.163-1.882 3.017-2.837 4.338-1.191 1.649-1.81 1.817-2.486 1.817-.524 0-1.038-.237-1.383-.794-.263-.426-.464-1.13-.464-2.046 0-2.221.63-4.535 1.66-6.088.454-.687.964-1.226 1.533-1.533a2.264 2.264 0 0 1 1.088-.285z" fill="#0668E1" />
              </svg>
              <span className="font-bold text-lg md:text-xl text-slate-400 dark:text-slate-500 group-hover:text-slate-800 dark:group-hover:text-slate-200 transition-colors duration-300">
                Meta
              </span>
            </div>

            {/* Netflix */}
            <div className="group flex items-center gap-2 transition-all duration-300 hidden sm:flex cursor-default">
              <svg
                className="w-5.5 h-5.5 md:w-6.5 md:h-6.5 transition-all duration-300 opacity-60 grayscale group-hover:opacity-100 group-hover:grayscale-0 group-hover:scale-105"
                viewBox="0 0 24 24"
                fill="none"
              >
                <path d="m5.398 0 8.348 23.602c2.346.059 4.856.398 4.856.398L10.113 0H5.398zm8.489 0v9.172l4.715 13.33V0h-4.715zM5.398 1.5V24c1.873-.225 2.81-.312 4.715-.398V14.83L5.398 1.5z" fill="#E50914" />
              </svg>
              <span className="font-bold text-lg md:text-xl text-slate-400 dark:text-slate-500 group-hover:text-slate-800 dark:group-hover:text-slate-200 transition-colors duration-300">
                Netflix
              </span>
            </div>
          </div>
        </div>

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
                    <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed mb-6">
                      Applying to ghost jobs on other sites was exhausting. On SecureVitae, knowing every job is verified and active gives me the confidence to apply.
                    </p>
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
                    <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed mb-6">
                      The AI match score is incredibly accurate. It recommended design roles that fit my skills perfectly and saved me hours of searching.
                    </p>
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
                    <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed mb-6">
                      The AI Job Builder sets up posts in seconds, and graduation batch filters automatically screen out ineligible applicants.
                    </p>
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
                    <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed mb-6">
                      The hybrid AI match score ranks candidate applications with precision, letting us schedule verified interviews in just one click.
                    </p>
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
              <h5 className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Platform</h5>
              <div className="flex flex-col gap-2.5 text-xs text-slate-600 dark:text-slate-400 font-bold uppercase tracking-wider">
                <Link to="/login" className="hover:text-emerald-600 transition-colors">Apply for Jobs</Link>
                <Link to="/login" className="hover:text-emerald-600 transition-colors">Hire Talent</Link>
                <Link to="/login" className="hover:text-emerald-600 transition-colors">AI Job Builder</Link>
              </div>
            </div>

            {/* Trust & Legal Column */}
            <div className="col-span-1 flex flex-col gap-3">
              <h5 className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Trust & Legal</h5>
              <div className="flex flex-col gap-2.5 text-xs text-slate-600 dark:text-slate-400 font-bold uppercase tracking-wider">
                <Link to="/privacy" className="hover:text-emerald-600 transition-colors">Privacy Policy</Link>
                <Link to="/terms" className="hover:text-emerald-600 transition-colors">Terms of Service</Link>
                <Link to="/terms" className="hover:text-emerald-600 transition-colors">Verification Guidelines</Link>
              </div>
            </div>

            {/* Contact & Support Column */}
            <div className="col-span-2 md:col-span-1 flex flex-col gap-3">
              <h5 className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Support</h5>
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

      </div>
    </div>
  );
}
