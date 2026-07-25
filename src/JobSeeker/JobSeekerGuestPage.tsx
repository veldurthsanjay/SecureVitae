import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { TopNav } from '../Shared/desktop/TopNav';
import { BottomNav } from '../Shared/mobile/BottomNav';
import {
  Sparkles, ShieldCheck, Briefcase, CheckCircle2,
  Building2, Award, Calendar, Send,
  ClipboardList, Target, ArrowRight, User, Eye, Lock
} from 'lucide-react';
import { Button } from '../Shared/Button';
import { useNavigate } from 'react-router-dom';

const tabContent: Record<string, {
  heading: string;
  desc: string;
  cta: string;
  features: { icon: React.ElementType; title: string; desc: string }[];
}> = {
  dashboard: {
    heading: 'Your Career Dashboard',
    desc: 'Track your profile strength, discover roles matched to your skills, and monitor your success rate.',
    cta: 'Create Your Profile',
    features: [
      { icon: Target, title: 'Profile Strength', desc: 'See how to make your profile stand out' },
      { icon: Sparkles, title: 'Smart Match', desc: 'Discover roles tailored to your unique skills' },
      { icon: CheckCircle2, title: 'Success Rate', desc: 'Track how often you hear back from employers' },
      { icon: ShieldCheck, title: 'Trust Builder', desc: 'Guidance to get your professional identity verified' },
    ],
  },
  jobs: {
    heading: 'Find Your Next Role',
    desc: 'Explore opportunities from verified employers and see your AI fit score before you even apply.',
    cta: 'Explore Open Roles',
    features: [
      { icon: Briefcase, title: 'Advanced Search', desc: 'Find the perfect fit by role, location, and salary' },
      { icon: Sparkles, title: 'Personalized Fit Score', desc: 'Know how well you match a role instantly' },
      { icon: ShieldCheck, title: 'Trusted Employers', desc: 'Every company on our platform is verified' },
      { icon: Send, title: 'Seamless Apply', desc: 'Apply to roles quickly with your verified profile' },
    ],
  },
  applications: {
    heading: 'Track Your Progress',
    desc: 'Never wonder where you stand. Follow your applications from submission to the final offer.',
    cta: 'Track Applications',
    features: [
      { icon: CheckCircle2, title: 'Clear Visibility', desc: 'See exactly which stage your application is in' },
      { icon: ClipboardList, title: 'Manage Tasks', desc: 'Easily access and submit technical assignments' },
      { icon: Calendar, title: 'Interview Details', desc: 'Find your scheduled times and meeting links' },
      { icon: Award, title: 'Celebrate Offers', desc: 'Get notified immediately when you receive an offer' },
    ],
  },
  companies: {
    heading: 'Discover Great Workplaces',
    desc: 'Research verified companies, see their open roles, and connect directly with hiring managers.',
    cta: 'Browse Companies',
    features: [
      { icon: Building2, title: 'Employer Directory', desc: 'Explore a curated list of trusted companies' },
      { icon: ShieldCheck, title: 'Verified Badges', desc: 'Look for the shield to know a company is authentic' },
      { icon: Eye, title: 'View Openings', desc: 'See all the roles a company is currently hiring for' },
      { icon: User, title: 'Direct Contacts', desc: 'Know exactly who is reviewing your application' },
    ],
  },
  profile: {
    heading: 'Stand Out to Recruiters',
    desc: 'Create a compelling profile with AI suggestions to increase your visibility to top companies.',
    cta: 'Enhance Profile',
    features: [
      { icon: Target, title: 'Completeness Tracker', desc: 'Get actionable tips to improve your profile' },
      { icon: ShieldCheck, title: 'Verified Identity', desc: 'Link your professional accounts to build trust' },
      { icon: Sparkles, title: 'Skill Suggestions', desc: 'Discover missing skills to boost your matches' },
      { icon: CheckCircle2, title: 'Expert Badge', desc: 'Earn a badge to highlight your strong profile' },
    ],
  },
};

export default function JobSeekerGuestPage() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const navigate = useNavigate();
  const content = tabContent[activeTab] || tabContent['dashboard'];

  return (
    <div className="min-h-screen bg-slate-50/30 dark:bg-slate-950 transition-colors duration-200">
      <TopNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isGuest={true}
        guestRole="jobseeker"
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
              <strong className="text-emerald-600 dark:text-emerald-400">14,290+ verified professionals</strong> active today. Verified members get interviewed 3.5x faster.
            </p>
          </div>
          <button onClick={() => navigate('/signup')} className="text-[10px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400 hover:underline">
            Secure Your Spot ↗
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

        {/* Static Locked Premium Matches (FOMO) */}
        <div className="mt-16 pt-12 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
              <Lock size={20} className="animate-pulse" />
            </div>
            <div className="text-left">
              <h3 className="text-lg font-black text-slate-800 dark:text-white uppercase tracking-wider flex items-center gap-2 leading-none">
                Premium Matches Waiting For You
              </h3>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-widest font-black mt-1 leading-none">Locked Opportunities</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { company: "Google", role: "Product Designer", match: "98", salary: "₹18L - ₹24L", tags: ["Role Match", "Skills Match"] },
              { company: "Stripe", role: "UI Engineer", match: "94", salary: "₹22L+", tags: ["Role Match", "Experience Match"] },
              { company: "Microsoft", role: "Senior Developer", match: "91", salary: "₹35L+", tags: ["Skills Match", "Experience Match"] }
            ].map((mockJob, idx) => (
              <div key={idx} className="relative p-5 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-2xl hover:shadow-lg transition-all group overflow-hidden select-none">
                {/* Blur overlay */}
                <div className="absolute inset-0 bg-slate-50/20 dark:bg-slate-950/20 backdrop-blur-[2.5px] z-10 flex flex-col items-center justify-center p-4">
                  <div className="w-10 h-10 rounded-xl bg-slate-900/90 dark:bg-slate-950/90 flex items-center justify-center text-emerald-400 mb-2 border border-slate-800 shadow-md">
                    <Lock size={16} />
                  </div>
                  <button 
                    onClick={() => navigate('/signup')} 
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[10px] font-black uppercase tracking-wider shadow-md active:scale-95 transition-all"
                  >
                    Unlock & Apply
                  </button>
                </div>

                {/* Card Content (blurred slightly behind overlay) */}
                <div className="opacity-40 text-left">
                  <div className="flex justify-between items-start gap-2 mb-2">
                    <div className="min-w-0">
                      <h4 className="font-extrabold text-sm text-slate-850 dark:text-white leading-tight truncate">
                        {mockJob.role}
                      </h4>
                      <p className="text-[10px] text-slate-400 font-extrabold mt-0.5 truncate">{mockJob.company} • {mockJob.salary}</p>
                    </div>
                    <span className="text-[9px] font-black bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-500/20 shrink-0">
                      {mockJob.match}% Match
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1 mt-4">
                    {mockJob.tags.map((tag, t) => (
                      <span key={t} className="text-[9px] bg-slate-50 dark:bg-slate-850 border border-slate-100 dark:border-slate-800/80 px-1.5 py-0.5 rounded text-slate-500 font-bold whitespace-nowrap">
                        ✓ {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      <BottomNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isGuest={true}
        guestRole="jobseeker"
      />
    </div>
  );
}
