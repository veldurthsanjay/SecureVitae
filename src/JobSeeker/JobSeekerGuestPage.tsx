import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { TopNav } from '../Shared/desktop/TopNav';
import { BottomNav } from '../Shared/mobile/BottomNav';
import {
  Sparkles, ShieldCheck, Briefcase, CheckCircle2,
  Building2, Award, Calendar, Send,
  ClipboardList, Target, ArrowRight, User, Eye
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
  const { login, signup } = useAuth();
  const [isDemoLoading, setIsDemoLoading] = useState(false);
  const content = tabContent[activeTab] || tabContent['dashboard'];

  const handleDemoAccess = async () => {
    setIsDemoLoading(true);
    const email = 'demo.candidate@securevitae.in';
    const password = 'DemoPassword123!';
    try {
      await login(email, password);
      navigate('/job-seeker/dashboard');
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
          sessionStorage.setItem('sv_pending_role', 'jobseeker');
          const newUser = await signup(email, password, 'jobseeker');
          if (newUser) {
            const userRef = doc(db, 'users', newUser.id);
            await updateDoc(userRef, {
              name: 'Amit Sharma',
              verificationStatus: 'approved',
              headline: 'Software Engineer · Google (2 yrs) · IIT Madras',
              portfolio: 'https://amitsharma.dev',
              linkedin: 'https://linkedin.com/in/amitsharmadev',
              github: 'https://github.com/amitsharma',
              resume: {
                summary: 'Highly motivated Full Stack Engineer with 2+ years of experience at Google. Specialized in React, Node.js, and Distributed Systems.',
                skills: ['React', 'TypeScript', 'Node.js', 'Go', 'Kubernetes', 'Cloud Security'],
                experience: [
                  { title: 'Software Engineer', company: 'Google', period: '2024 - Present', description: 'Working on core infrastructure and scalability of Google Cloud Console.' },
                  { title: 'Associate Engineer', company: 'Infosys', period: '2023 - 2024', description: 'Assisted in building frontend dashboard features using React and Redux.' }
                ],
                education: [
                  { degree: 'B.Tech in Computer Science', school: 'IIT Madras', year: '2023' }
                ],
                resumeFileName: 'amit_sharma_resume.pdf'
              }
            });
          }
          navigate('/job-seeker/dashboard');
        } catch (signupErr) {
          console.error("Demo signup fallback failed:", signupErr);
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
        guestRole="jobseeker"
      />

      <main className="max-w-5xl mx-auto px-4 md:px-8 pb-28 md:pb-10 pt-24 md:pt-32">
        {/* Amazon/Google PM Onboarding Hook & Attention Section */}
        <div className="mb-10 p-6 sm:p-8 bg-gradient-to-br from-emerald-500/10 to-teal-500/5 dark:from-emerald-500/5 dark:to-teal-500/5 border border-emerald-500/20 dark:border-emerald-500/10 rounded-3xl text-left relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 dark:bg-emerald-400/5 rounded-full blur-3xl -z-10" />
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
            <div className="space-y-3 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-black uppercase tracking-wider">
                <Sparkles size={12} className="fill-emerald-500/10" /> Interactive Platform Sandbox
              </span>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-slate-800 dark:text-white leading-tight tracking-tight">
                Skip the Resume Screening Queue.
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-semibold leading-relaxed">
                Connect directly with top corporate recruiters who hire based on proven, pre-verified skillsets and verified credentials. Launch the interactive sandbox demo below to experience the real candidate dashboard instantly.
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
                  Try Interactive Demo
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
        guestRole="jobseeker"
      />
    </div>
  );
}
