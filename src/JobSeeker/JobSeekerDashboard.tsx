import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../Shared/context/AuthContext';
import { TopNav } from '../Shared/desktop/TopNav';
import { JobSeekerOverview } from './JobSeekerOverview';
import { JobsSearch } from './JobsSearch';
import { ApplicationsTracker } from './ApplicationsTracker';
import { CompaniesDirectory } from './CompaniesDirectory';
import { ProfileManager } from './ProfileManager';
import { MessagesDrawer } from '../Shared/MessagesDrawer';
import { NotificationsDrawer } from '../Shared/NotificationsDrawer';
import { BottomNav } from '../Shared/mobile/BottomNav';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Sparkles, PartyPopper, CheckCircle } from 'lucide-react';
import { Button } from '../Shared/Button';
import { NotificationPermissionBanner } from '../Shared/components/NotificationPermissionBanner';

export default function JobSeekerDashboard() {
  const { user, markVerificationCelebrationSeen } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = React.useState(() => {
    const hash = window.location.hash.slice(1);
    const primaryTab = hash.split('/')[0];
    const validTabs = ['dashboard', 'jobs', 'applications', 'companies', 'profile'];
    if (validTabs.includes(primaryTab)) return primaryTab;
    return localStorage.getItem('jobSeekerActiveTab') || 'dashboard';
  });
  const [showCelebration, setShowCelebration] = React.useState(false);

  // Removed forced redirect to waiting page to allow 'Back to Dashboard' nav to work
  // Verification status is handled by individual component gating

  React.useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.slice(1);
      const parts = hash.split('/');
      const tab = parts[0];
      const validTabs = ['dashboard', 'jobs', 'applications', 'companies', 'profile'];
      
      if (validTabs.includes(tab)) {
        setActiveTab(tab);
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    // Align on mount
    handleHashChange();

    const handleNavJobs = () => { window.location.hash = 'jobs'; };
    const handleNavApps = () => { window.location.hash = 'applications'; };
    
    window.addEventListener('navigate-to-jobs', handleNavJobs);
    window.addEventListener('navigate-to-applications', handleNavApps);
    
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
      window.removeEventListener('navigate-to-jobs', handleNavJobs);
      window.removeEventListener('navigate-to-applications', handleNavApps);
    };
  }, []);

  React.useEffect(() => {
    if (user?.verificationStatus === 'approved' && !user.hasSeenVerificationCelebration) {
      setShowCelebration(true);
      
      const timer = setTimeout(() => {
        closeCelebration();
      }, 30000);
      
      return () => clearTimeout(timer);
    }
  }, [user?.verificationStatus, user?.hasSeenVerificationCelebration]);

  const closeCelebration = async () => {
    setShowCelebration(false);
    if (markVerificationCelebrationSeen) {
      await markVerificationCelebrationSeen();
    }
  };

  React.useEffect(() => {
    localStorage.setItem('jobSeekerActiveTab', activeTab);
    const currentHash = window.location.hash.slice(1);
    const [currentTab] = currentHash.split('/');
    
    if (currentTab !== activeTab) {
      window.location.hash = activeTab;
    }
  }, [activeTab]);

  const [isMessagesOpen, setIsMessagesOpen] = React.useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = React.useState(false);

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <JobSeekerOverview onNavigate={setActiveTab} />;
      case 'jobs':
        return <JobsSearch />;
      case 'applications':
        return <ApplicationsTracker />;
      case 'companies':
        return <CompaniesDirectory />;
      case 'profile':
        return <ProfileManager />;
      default:
        return <JobSeekerOverview onNavigate={setActiveTab} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/30 dark:bg-slate-950 transition-colors duration-200">
      <TopNav 
        onPostJob={() => {}} 
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenMessages={() => setIsMessagesOpen(true)}
        onOpenNotifications={() => setIsNotificationsOpen(true)}
      />

      {/* Push Notification Permission Banner — shows once per session */}
      <div className="fixed top-16 md:top-[84px] lg:top-[88px] xl:top-[94px] left-0 right-0 z-40">
        <NotificationPermissionBanner userId={user?.id ?? null} />
      </div>

      <main className="max-w-7xl mx-auto p-4 md:p-8 pb-24 md:pb-8 pt-20 md:pt-28">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {renderContent()}
        </motion.div>
      </main>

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

      {/* Celebration Modal */}
      <AnimatePresence>
        {showCelebration && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4"
          >
            <motion.div 
              initial={{ scale: 0.8, y: 30, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.8, y: 30, opacity: 0 }}
              transition={{ type: "spring", damping: 20, stiffness: 100 }}
              className="bg-white dark:bg-slate-900 rounded-3xl p-8 max-w-md w-full text-center shadow-2xl relative overflow-hidden border border-slate-100 dark:border-slate-800"
            >
              {/* Confetti effect using framer motion */}
              {[...Array(12)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ 
                    y: 100, 
                    x: "50%",
                    opacity: 1 
                  }}
                  animate={{ 
                    y: -400, 
                    x: `${(Math.random() - 0.5) * 500}%`,
                    rotate: Math.random() * 360,
                    opacity: 0
                  }}
                  transition={{ 
                    duration: 2 + Math.random() * 2, 
                    repeat: Infinity,
                    delay: Math.random(),
                    ease: "easeOut"
                  }}
                  className={`absolute w-3 h-3 rounded-sm ${['bg-emerald-400', 'bg-teal-400', 'bg-yellow-400', 'bg-rose-400', 'bg-blue-400'][i % 5]}`}
                  style={{
                    left: '50%',
                    bottom: '-20px'
                  }}
                />
              ))}

              <div className="relative z-10 flex flex-col items-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1, rotate: [0, -10, 10, -10, 0] }}
                  transition={{ duration: 0.8, delay: 0.2 }}
                  className="w-24 h-24 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mb-6 relative"
                >
                  <ShieldCheck size={48} className="text-emerald-600 dark:text-emerald-400" />
                  <motion.div 
                    animate={{ scale: [1, 1.2, 1] }} 
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="absolute -top-2 -right-2 bg-yellow-400 text-slate-900 p-1.5 rounded-full"
                  >
                    <PartyPopper size={16} />
                  </motion.div>
                </motion.div>

                <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-2">Account Verified!</h2>
                <p className="text-slate-500 dark:text-slate-400 mb-8 font-medium">
                  Welcome to the verified network. Your professional credentials are fully validated and the <span className="font-bold text-emerald-600 dark:text-emerald-400">Verified Shield</span> has been added to your profile.
                </p>

                <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-4 mb-8 w-full border border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-3 text-left">
                    <CheckCircle size={24} className="text-emerald-500 shrink-0" />
                    <div>
                      <p className="font-bold text-sm text-slate-900 dark:text-white">Start Applying for Verified Jobs</p>
                      <p className="text-[10px] sm:text-xs text-slate-500 mt-0.5">You now have unrestricted access to apply for premium roles.</p>
                    </div>
                  </div>
                </div>

                <Button 
                  onClick={() => {
                    closeCelebration();
                    setActiveTab('jobs');
                  }} 
                  className="w-full py-4 text-base font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xl shadow-emerald-500/20"
                >
                  <Sparkles size={18} className="mr-2" />
                  Explore Jobs Now
                </Button>
                
                <p className="text-[10px] text-slate-400 mt-4 uppercase tracking-widest font-bold">This message will close automatically</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
