import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldCheck, ChevronRight } from 'lucide-react';
import { Button } from '../Shared/Button';
import { useAuth } from '../Shared/context/AuthContext';
import { useToast } from '../Shared/context/ToastContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { TopNav } from '../Shared/desktop/TopNav';
import { DashboardOverview } from './DashboardOverview';
import { JobsManagement } from './JobsManagement';
import { ApplicantTracking } from './ApplicantTracking';
import { SmartJobBuilder } from './SmartJobBuilder';
import { WalkInDriveBuilder } from './WalkInDriveBuilder';
import { PostingTypeModal } from './PostingTypeModal';
import { HRProfile } from './HRProfile';
import { InterviewCommandCenter } from './Interviews/InterviewCommandCenter';
import { MessagesDrawer } from '../Shared/MessagesDrawer';
import { NotificationsDrawer } from '../Shared/NotificationsDrawer';
import { BottomNav } from '../Shared/mobile/BottomNav';
import { NotificationPermissionBanner } from '../Shared/components/NotificationPermissionBanner';

export default function HRDashboard() {
  const { addJob, user, markVerificationCelebrationSeen } = useAuth();
  const { error: showToastError } = useToast();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const [showVerifSuccess, setShowVerifSuccess] = useState(false);
  const [isPostingModalOpen, setIsPostingModalOpen] = useState(false);
  const [postingType, setPostingType] = useState<'standard' | 'walkin' | null>(() => {
    const savedType = localStorage.getItem('sv_posting_type');
    return (savedType === 'standard' || savedType === 'walkin') ? savedType : null;
  });

  const { activeTab, isPosting } = React.useMemo(() => {
    const parts = pathname.split('/');
    const tab = parts[3]; // "/hr/dashboard/jobs/post" -> parts are ["", "hr", "dashboard", "jobs", "post"]
    const sub = parts[4];
    const validTabs = ['dashboard', 'jobs', 'applicants', 'interviews', 'profile'];

    return {
      activeTab: validTabs.includes(tab) ? tab : 'dashboard',
      isPosting: tab === 'jobs' && sub === 'post'
    };
  }, [pathname]);

  const [isMessagesOpen, setIsMessagesOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  React.useEffect(() => {
    if (user?.role === 'hr' && user?.verificationStatus === 'approved' && !user?.hasSeenVerificationCelebration) {
      setShowVerifSuccess(true);
    }
  }, [user?.verificationStatus, user?.hasSeenVerificationCelebration, user?.role]);

  React.useEffect(() => {
    if (isPosting && !postingType) {
      const savedType = localStorage.getItem('sv_posting_type');
      if (savedType === 'walkin' || savedType === 'standard') {
        setPostingType(savedType);
      } else if (localStorage.getItem('sv_walkin_builder_data')) {
        setPostingType('walkin');
      } else {
        setPostingType('standard');
      }
    }
  }, [isPosting, postingType]);

  const setActiveTab = (tab: string) => {
    if (tab === 'jobs' && localStorage.getItem('sv_posting_type')) {
      navigate('/hr/dashboard/jobs/post');
    } else {
      navigate(`/hr/dashboard/${tab}`);
    }
  };

  const handlePostJob = async (jobData: any) => {
    try {
      await addJob(jobData);
      localStorage.removeItem('sv_posting_type');
      localStorage.removeItem('sv_job_builder_step');
      localStorage.removeItem('sv_job_builder_data');
      setPostingType(null);
      navigate('/hr/dashboard/jobs');
    } catch (err: any) {
      showToastError('Failed to post job: ' + err.message);
    }
  };

  const handlePostJobClick = () => {
    setIsPostingModalOpen(true);
  };

  const handleSelectPostingType = (type: 'standard' | 'walkin') => {
    setPostingType(type);
    localStorage.setItem('sv_posting_type', type);
    navigate('/hr/dashboard/jobs/post');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCloseBuilder = () => {
    localStorage.removeItem('sv_posting_type');
    localStorage.removeItem('sv_walkin_builder_data');
    localStorage.removeItem('sv_job_builder_step');
    localStorage.removeItem('sv_job_builder_data');
    setPostingType(null);
    navigate('/hr/dashboard/jobs');
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardOverview />;
      case 'jobs':
        return (
          <div className="space-y-8">
            <AnimatePresence mode="wait">
              {isPosting ? (
                <motion.div
                  key={postingType || 'standard-builder'}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  {postingType === 'walkin' ? (
                    <WalkInDriveBuilder
                      onClose={handleCloseBuilder}
                    />
                  ) : (
                    <SmartJobBuilder
                      onClose={handleCloseBuilder}
                      onPublish={handlePostJob}
                    />
                  )}
                </motion.div>
              ) : (
                <motion.div
                  key="jobs-list"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <JobsManagement onPostJob={handlePostJobClick} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      case 'applicants':
        return <ApplicantTracking />;
      case 'interviews':
        return <InterviewCommandCenter />;
      case 'profile':
        return <HRProfile />;
      default:
        return (
          <div className="flex flex-col items-center justify-center h-[60vh] text-slate-400">
            <p className="text-xl font-bold">Coming Soon</p>
            <p className="text-sm">This feature is currently under development.</p>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/30 dark:bg-slate-950 transition-colors duration-200">
      <TopNav
        onPostJob={handlePostJobClick}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenMessages={() => setIsMessagesOpen(true)}
        onOpenNotifications={() => setIsNotificationsOpen(true)}
      />
      <main className="max-w-7xl mx-auto p-4 md:p-8 pb-24 md:pb-8 min-h-[calc(100vh-80px)] pt-20 md:pt-28">
        {/* Push Notification Permission Banner — shows once per session */}
        <NotificationPermissionBanner userId={user?.id ?? null} />

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {renderContent()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Upfront Posting Type Choice Modal — Available from ALL tabs */}
      <PostingTypeModal
        isOpen={isPostingModalOpen}
        onClose={() => setIsPostingModalOpen(false)}
        onSelectType={handleSelectPostingType}
      />

      {/* Messages Side Panel */}
      <MessagesDrawer
        isOpen={isMessagesOpen}
        onClose={() => setIsMessagesOpen(false)}
      />

      <NotificationsDrawer
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
      />

      {/* Mobile Bottom Navigation */}
      <BottomNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />
      {/* Verification Approval Success Modal */}
      <AnimatePresence>
        {showVerifSuccess && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowVerifSuccess(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
            />

            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl border border-slate-200 dark:border-slate-800 p-8 sm:p-10 text-center"
              onClick={e => e.stopPropagation()}
            >
              <div className="w-20 h-20 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm border border-emerald-100 dark:border-emerald-900/30">
                <ShieldCheck size={36} className="animate-pulse" />
              </div>

              <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-3">
                Corporate Shield Active!
              </h3>

              <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400 mb-6 uppercase tracking-wider">
                ✓ Recruiter Verification Approved
              </p>

              <div className="space-y-4 text-left bg-slate-50 dark:bg-slate-800/30 p-5 rounded-2xl border border-slate-100 dark:border-slate-800/50 mb-8">
                <div className="flex gap-3">
                  <span className="text-emerald-500 shrink-0 font-bold">●</span>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    <strong>Verified Badge:</strong> All your published job openings will now feature the official "Verified Recruiter" trust checkmark.
                  </p>
                </div>
                <div className="flex gap-3">
                  <span className="text-emerald-500 shrink-0 font-bold">●</span>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    <strong>Full Dashboard Access:</strong> You can now view background-checked candidate profiles and conduct screening.
                  </p>
                </div>
              </div>

              <Button
                onClick={async () => {
                  setShowVerifSuccess(false);
                  if (markVerificationCelebrationSeen) {
                    await markVerificationCelebrationSeen();
                  }
                  navigate('/hr/dashboard/jobs');
                }}
                className="w-full py-3.5 rounded-xl font-black uppercase tracking-widest bg-emerald-600 hover:bg-emerald-700 text-white shadow-xl shadow-emerald-500/20 transition-all flex items-center justify-center gap-2"
              >
                View Active Jobs
                <ChevronRight size={18} />
              </Button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
