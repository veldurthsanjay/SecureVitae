import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { TopNav } from '../Shared/desktop/TopNav';
import { BottomNav } from '../Shared/mobile/BottomNav';
import {
  Wand2, Users, ShieldCheck,
  Briefcase, Trash2, Eye, Search,
  Calendar, Clock, User, Building2,
  ArrowRight, Lock
} from 'lucide-react';
import { Button } from '../Shared/Button';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../Shared/context/AuthContext';

const tabContent: Record<string, {
  heading: string;
  desc: string;
  cta: string;
  features: { icon: React.ElementType; title: string; desc: string }[];
}> = {
  dashboard: {
    heading: 'Your Hiring Dashboard',
    desc: 'Get a clear view of your active roles, incoming applications, and upcoming interviews in one place.',
    cta: 'Get Started',
    features: [
      { icon: Briefcase, title: 'Active Listings', desc: 'Track the performance of your open roles' },
      { icon: Users, title: 'Live Pipeline', desc: 'See new candidates as soon as they apply' },
      { icon: Calendar, title: 'Upcoming Interviews', desc: 'Keep track of your scheduled meetings' },
      { icon: ShieldCheck, title: 'Trusted Employer', desc: 'Build confidence with a verified company badge' },
    ],
  },
  jobs: {
    heading: 'Manage Job Postings',
    desc: 'Create clear, attractive job listings with AI assistance and manage them effortlessly.',
    cta: 'Post Your First Job',
    features: [
      { icon: Wand2, title: 'AI Job Builder', desc: 'Draft compelling descriptions in seconds' },
      { icon: Search, title: 'Quick Search', desc: 'Easily find specific roles in your listings' },
      { icon: Eye, title: 'Performance Insights', desc: 'Track views and applicant volume' },
      { icon: Trash2, title: 'Easy Management', desc: 'Update or remove outdated postings quickly' },
    ],
  },
  applicants: {
    heading: 'Review Candidates',
    desc: 'Efficiently review applications, evaluate AI match scores, and move top talent forward.',
    cta: 'Review Applications',
    features: [
      { icon: Users, title: 'Organized Lists', desc: 'View candidates sorted by specific roles' },
      { icon: ShieldCheck, title: 'Verified Profiles', desc: 'Review candidates with verified professional identities' },
      { icon: Briefcase, title: 'Pipeline Tracking', desc: 'Move candidates from applied to hired seamlessly' },
      { icon: Clock, title: 'Skill Assessments', desc: 'Send and review technical assignments' },
    ],
  },
  interviews: {
    heading: 'Coordinate Interviews Smoothly',
    desc: 'Schedule meetings, share video links, and keep candidates informed automatically.',
    cta: 'Schedule an Interview',
    features: [
      { icon: Calendar, title: 'Easy Scheduling', desc: 'Propose times and dates that work for you' },
      { icon: Clock, title: 'Integrated Links', desc: 'Add video call links directly to the invite' },
      { icon: Users, title: 'Automated Updates', desc: 'Candidates are notified instantly when scheduled' },
      { icon: ShieldCheck, title: 'Offer Management', desc: 'Send final offers to successful candidates' },
    ],
  },
  profile: {
    heading: 'Build Your Employer Brand',
    desc: 'Complete your company profile to establish trust and attract the best candidates.',
    cta: 'Complete Profile',
    features: [
      { icon: ShieldCheck, title: 'Company Verification', desc: 'Build trust with official CIN verification' },
      { icon: Building2, title: 'Domain Security', desc: 'Ensure only authorized team members can post' },
      { icon: User, title: 'Recruiter Identity', desc: 'Highlight your role as a hiring manager' },
      { icon: Eye, title: 'Clear Status', desc: 'Easily track your verification progress' },
    ],
  },
};

export default function HRGuestPage() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const navigate = useNavigate();
  const { allUsers } = useAuth();
  const content = tabContent[activeTab] || tabContent['dashboard'];

  const verifiedSeekersCount = allUsers.filter(u => u.role === 'jobseeker' && u.verificationStatus === 'approved').length;

  return (
    <div className="min-h-screen bg-slate-50/30 dark:bg-slate-950 transition-colors duration-200">
      <TopNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isGuest={true}
        guestRole="hr"
      />

      <main className="max-w-5xl mx-auto px-4 md:px-8 pb-28 md:pb-10 pt-24 md:pt-32">
        {/* Live Network Banner */}
        <div className="mb-8 p-4 bg-emerald-500/5 dark:bg-emerald-950/10 border border-emerald-500/20 rounded-2xl flex items-center justify-between gap-4 flex-wrap text-emerald-800 dark:text-emerald-350 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="flex h-2.5 w-2.5 relative shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <p className="text-xs font-bold text-slate-700 dark:text-slate-350 text-left leading-normal">
              <strong className="text-emerald-600 dark:text-emerald-400">4,850+ background-checked candidates</strong> active. Skip screening calls — view real history immediately.
            </p>
          </div>
          <button onClick={() => navigate('/signup')} className="text-[10px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400 hover:underline">
            Register Company ↗
          </button>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
          >
            <div className="mb-8 text-center md:text-left">
              <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight mb-2">
                {content.heading}
              </h2>
              <p className="text-sm md:text-base text-slate-500 dark:text-slate-400 max-w-2xl">
                {content.desc}
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
              {content.features.map((f, i) => (
                <motion.div
                  key={f.title}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                  className="flex flex-col gap-2 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 hover:border-emerald-400/40 dark:hover:border-emerald-700/40 hover:shadow-md transition-all duration-200"
                >
                  <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center shrink-0">
                    <f.icon size={16} className="text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div>
                    <p className="text-[12px] font-bold text-slate-800 dark:text-slate-100 leading-tight mb-0.5">
                      {f.title}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                      {f.desc}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="flex justify-center md:justify-start">
              <Button
                onClick={() => navigate('/signup')}
                className="group flex items-center gap-2 px-10 py-3.5 text-base font-bold rounded-2xl shadow-lg shadow-emerald-600/20 active:scale-95 transition-all"
              >
                {content.cta}
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </Button>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Real Network Value Feed (High Trust) */}
        <div className="mt-16 pt-12 border-t border-slate-100 dark:border-slate-800">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div className="text-left">
              <span className="px-2.5 py-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-black uppercase tracking-wider rounded-md border border-emerald-500/20">
                Free for Early Recruiters
              </span>
              <h3 className="text-lg font-black text-slate-800 dark:text-white uppercase tracking-wider mt-2.5">
                Pre-Verified Talent Stream
              </h3>
              <p className="text-[10px] text-slate-450 dark:text-slate-500 uppercase tracking-widest font-black mt-1">
                Connect with background-checked developers, designers, and managers.
              </p>
            </div>
            <Button
              onClick={() => navigate('/signup')}
              variant="outline"
              className="text-xs font-black uppercase tracking-wider shrink-0"
            >
              Start Sourcing (Free)
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-2xl text-left">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-3">
                <ShieldCheck size={18} />
              </div>
              <h4 className="font-extrabold text-sm text-slate-800 dark:text-white">Zero Fake Profiles</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-normal">
                Every candidate is identity-verified via LinkedIn and professional registries before applying.
              </p>
            </div>

            <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-2xl text-left">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 flex items-center justify-center text-indigo-600 dark:text-indigo-400 mb-3">
                <Wand2 size={18} />
              </div>
              <h4 className="font-extrabold text-sm text-slate-800 dark:text-white">Real Match Metrics</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-normal">
                No keyword-stuffing. Our ML engine matches candidate CV skills directly against your job parameters.
              </p>
            </div>

            <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-2xl text-left">
              <div className="w-8 h-8 rounded-lg bg-rose-50 dark:bg-rose-950/40 flex items-center justify-center text-rose-600 dark:text-rose-450 mb-3">
                <Users size={18} />
              </div>
              <h4 className="font-extrabold text-sm text-slate-800 dark:text-white">Active Candidate Base</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-normal font-medium">
                {verifiedSeekersCount > 0 ? (
                  <span>Currently hosting <strong className="text-emerald-600 dark:text-emerald-400">{verifiedSeekersCount} pre-verified candidates</strong> ready to interview.</span>
                ) : (
                  <span>High-trust professional network grows daily with active seekers.</span>
                )}
              </p>
            </div>
          </div>
        </div>
      </main>

      <BottomNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isGuest={true}
        guestRole="hr"
      />
    </div>
  );
}
