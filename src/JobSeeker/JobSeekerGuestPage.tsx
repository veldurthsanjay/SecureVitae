import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { TopNav } from '../Shared/desktop/TopNav';
import { BottomNav } from '../Shared/mobile/BottomNav';
import {
  Sparkles, ShieldCheck, Briefcase, CheckCircle2,
  Building2, Award, Calendar, Send,
  ClipboardList, Target, ArrowRight, User, Eye, MapPin
} from 'lucide-react';
import { Button } from '../Shared/Button';
import { useNavigate } from 'react-router-dom';
import { collectionGroup, query, where, getDocs } from 'firebase/firestore';
import { db } from '../Shared/lib/firebase';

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

  const [jobs, setJobs] = useState<any[]>([]);
  const [jobsLoading, setJobsLoading] = useState(false);

  useEffect(() => {
    if (activeTab === 'jobs') {
      setJobsLoading(true);
      const jobsRef = collectionGroup(db, 'jobs');
      const q = query(jobsRef, where('status', '==', 'open'), where('isVerified', '==', true));
      getDocs(q)
        .then((snapshot) => {
          const fetchedJobs = snapshot.docs.map((doc) => {
            const data = doc.data();
            const pathParts = doc.ref.path.split('/');
            const extractedCompanyId = pathParts.length >= 2 ? pathParts[1] : undefined;
            return {
              ...data,
              id: doc.id,
              companyId: data.companyId || extractedCompanyId,
            };
          });
          setJobs(fetchedJobs);
        })
        .catch((err) => {
          console.error("Failed to load guest jobs:", err);
        })
        .finally(() => {
          setJobsLoading(false);
        });
    }
  }, [activeTab]);

  return (
    <div className="min-h-screen bg-slate-50/30 dark:bg-slate-950 transition-colors duration-200">
      <TopNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isGuest={true}
        guestRole="jobseeker"
      />

      <main className="max-w-5xl mx-auto px-4 md:px-8 pb-28 md:pb-10 pt-24 md:pt-32">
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

            {activeTab === 'jobs' ? (
              <div className="space-y-6">
                {jobsLoading ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                    {[1, 2, 3].map((n) => (
                      <div key={n} className="animate-pulse flex flex-col p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 h-[200px]">
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-10 h-10 rounded-xl bg-slate-200 dark:bg-slate-800"></div>
                          <div className="flex-1 space-y-2">
                            <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-3/4"></div>
                            <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-1/2"></div>
                          </div>
                        </div>
                        <div className="space-y-3 flex-1">
                          <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-5/6"></div>
                          <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-4/6"></div>
                        </div>
                        <div className="h-9 bg-slate-200 dark:bg-slate-800 rounded-xl w-full mt-4"></div>
                      </div>
                    ))}
                  </div>
                ) : jobs.length === 0 ? (
                  <div className="py-20 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm max-w-2xl mx-auto">
                    <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <Briefcase className="text-slate-300 dark:text-slate-600" size={32} />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">No active listings</h3>
                    <p className="text-slate-400 dark:text-slate-500 text-xs max-w-xs mx-auto mb-6">Verified employers are currently setting up their pipelines. Check back shortly!</p>
                    <Button onClick={() => navigate('/signup')} className="font-bold text-xs py-2 px-6">
                      Join SecureVitae
                    </Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {jobs.map((job) => (
                      <div
                        key={job.id}
                        className="flex flex-col h-full p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 hover:border-emerald-400/40 hover:shadow-lg transition-all duration-300 relative group"
                      >
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-850 flex items-center justify-center shrink-0 text-emerald-500 font-bold border border-slate-200 dark:border-slate-700">
                            {job.companyName?.charAt(0) || 'J'}
                          </div>
                          <div>
                            <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-emerald-500 transition-colors line-clamp-1">
                              {job.title}
                            </h4>
                            <p className="text-xs text-emerald-600 dark:text-emerald-400 font-bold">{job.companyName}</p>
                          </div>
                        </div>

                        <div className="space-y-2 mb-6 flex-1">
                          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                            <MapPin size={12} className="text-slate-400 shrink-0" />
                            <span className="line-clamp-1">{job.location || 'Remote'}</span>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                            <Briefcase size={12} className="text-slate-400 shrink-0" />
                            <span>{job.experience || 'Entry Level'}</span>
                          </div>
                          {job.salary && (
                            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                              <span className="font-bold text-emerald-500 shrink-0">₹</span>
                              <span>{job.salary}</span>
                            </div>
                          )}
                        </div>

                        <Button
                          onClick={() => navigate('/signup')}
                          className="w-full flex items-center justify-center gap-2 py-2 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white border-none cursor-pointer"
                        >
                          Quick Apply
                          <ArrowRight size={14} />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <>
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
              </>
            )}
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
