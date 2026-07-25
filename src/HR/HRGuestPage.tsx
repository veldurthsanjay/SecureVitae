import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { TopNav } from '../Shared/desktop/TopNav';
import { BottomNav } from '../Shared/mobile/BottomNav';
import {
  Wand2, Users, ShieldCheck,
  Briefcase, Trash2, Eye, Search,
  Calendar, Clock, User, Building2,
  ArrowRight, Sparkles
} from 'lucide-react';
import { Button } from '../Shared/Button';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../Shared/context/AuthContext';
import { db } from '../Shared/lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';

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
  const { login, signup } = useAuth();
  const [isDemoLoading, setIsDemoLoading] = useState(false);
  const content = tabContent[activeTab] || tabContent['dashboard'];

  const handleDemoAccess = async () => {
    setIsDemoLoading(true);
    const email = 'demo.recruiter@securevitae.in';
    const password = 'DemoPassword123!';
    try {
      await login(email, password);
      navigate('/hr/dashboard');
    } catch (err: any) {
      const errMsg = err.message || '';
      if (
        errMsg.includes('user-not-found') || 
        errMsg.includes('not found') || 
        errMsg.includes('invalid-credential') || 
        errMsg.includes('password') ||
        errMsg.includes('wrong-password')
      ) {
        try {
          sessionStorage.setItem('sv_pending_role', 'hr');
          const newUser = await signup(email, password, 'hr');
          if (newUser) {
            const userRef = doc(db, 'users', newUser.id);
            await updateDoc(userRef, {
              name: 'Sarah Jenkins',
              verificationStatus: 'approved',
              companyDetails: {
                companyName: 'Stripe, Inc.',
                cin: 'U72200MH2023PTC123456',
                officialEmail: 'sarah.j@stripe.com',
                hrRole: 'Head of Technical Recruiting',
                website: 'https://stripe.com',
                linkedin: 'https://linkedin.com/company/stripe',
                workEmail: 'sarah.j@stripe.com',
                location: 'San Francisco, CA',
                logoImage: 'https://images.unsplash.com/photo-1599305445671-ac291c95aba9?w=100&h=100&fit=crop',
              }
            });
          }
          navigate('/hr/dashboard');
        } catch (signupErr) {
          console.error("Demo Recruiter signup fallback failed:", signupErr);
          navigate('/signup');
        }
      } else {
        navigate('/signup');
      }
    } finally {
      setIsDemoLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/30 dark:bg-slate-950 transition-colors duration-200">
      <TopNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isGuest={true}
        guestRole="hr"
      />

      <main className="max-w-5xl mx-auto px-4 md:px-8 pb-28 md:pb-10 pt-24 md:pt-32">
        {/* Amazon/Google PM Onboarding Hook & Attention Section */}
        <div className="mb-10 p-6 sm:p-8 bg-gradient-to-br from-emerald-500/10 to-teal-500/5 dark:from-emerald-500/5 dark:to-teal-500/5 border border-emerald-500/20 dark:border-emerald-500/10 rounded-3xl text-left relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 dark:bg-emerald-400/5 rounded-full blur-3xl -z-10" />
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
            <div className="space-y-3 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-black uppercase tracking-wider">
                <Sparkles size={12} className="fill-emerald-500/10" /> Recruiter Live Sandbox
              </span>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-slate-800 dark:text-white leading-tight tracking-tight">
                Zero Screening Noise. Instant Trust.
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-semibold leading-relaxed">
                Source candidate applications with pre-verified skillsets, company background checks, and automated AI match scoring. Try out our live recruiter sandbox dashboard instantly.
              </p>
            </div>
            
            <button
              onClick={handleDemoAccess}
              disabled={isDemoLoading}
              className="flex items-center justify-center gap-2 px-6 py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm uppercase tracking-wider rounded-2xl shadow-xl shadow-emerald-500/20 transition-all active:scale-[0.98] shrink-0 cursor-pointer w-full md:w-auto"
            >
              {isDemoLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Launching Sandbox...
                </>
              ) : (
                <>
                  Try Recruiter Demo
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </div>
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

            <div className="flex flex-col items-center md:items-start gap-3">
              <Button
                onClick={handleDemoAccess}
                disabled={isDemoLoading}
                className="group flex items-center gap-2 px-10 py-3.5 text-base font-bold rounded-2xl shadow-lg shadow-emerald-600/20 active:scale-95 transition-all w-full md:w-auto justify-center"
              >
                {isDemoLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Launching Real Dashboard...
                  </>
                ) : (
                  <>
                    {content.cta} (Try Sandbox Demo)
                    <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </Button>
              <button
                type="button"
                onClick={() => navigate('/signup')}
                className="text-xs text-slate-400 hover:text-emerald-600 font-extrabold uppercase tracking-wider transition-colors cursor-pointer bg-transparent border-none mt-1"
              >
                Want to register a real account instead? Register Now ↗
              </button>
            </div>
          </motion.div>
        </AnimatePresence>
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
