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
import { useNavigate, useLocation } from 'react-router-dom';
import { ShieldCheck, Sparkles, PartyPopper, CheckCircle } from 'lucide-react';
import { Button } from '../Shared/Button';
import { NotificationPermissionBanner } from '../Shared/components/NotificationPermissionBanner';
import { VerifiedFlexModal } from './components/VerifiedFlexModal';

export default function JobSeekerDashboard() {
  const { user, markVerificationCelebrationSeen } = useAuth();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();

  const activeTab = React.useMemo(() => {
    const parts = pathname.split('/');
    const tab = parts[3]; // "/job-seeker/dashboard/jobs" -> parts are ["", "job-seeker", "dashboard", "jobs"]
    const validTabs = ['dashboard', 'jobs', 'applications', 'companies', 'profile'];
    if (validTabs.includes(tab)) return tab;
    return 'dashboard';
  }, [pathname]);

  const setActiveTab = (tab: string) => {
    navigate(`/job-seeker/dashboard/${tab}`);
  };

  const [showCelebration, setShowCelebration] = React.useState(false);

  React.useEffect(() => {
    const parts = pathname.split('/');
    const tab = parts[3];
    const validTabs = ['dashboard', 'jobs', 'applications', 'companies', 'profile'];
    if (!tab || !validTabs.includes(tab)) {
      navigate('/job-seeker/dashboard/dashboard' + search, { replace: true });
    }
  }, [pathname, search, navigate]);

  React.useEffect(() => {
    const handleNavJobs = () => { navigate('/job-seeker/dashboard/jobs'); };
    const handleNavApps = () => { navigate('/job-seeker/dashboard/applications'); };
    
    window.addEventListener('navigate-to-jobs', handleNavJobs);
    window.addEventListener('navigate-to-applications', handleNavApps);
    
    return () => {
      window.removeEventListener('navigate-to-jobs', handleNavJobs);
      window.removeEventListener('navigate-to-applications', handleNavApps);
    };
  }, [navigate]);

  React.useEffect(() => {
    const localFlag = localStorage.getItem('sv_show_seeker_verification_success_modal');
    if (localFlag === 'true') {
      setShowCelebration(true);
      localStorage.removeItem('sv_show_seeker_verification_success_modal');
    } else if (user?.verificationStatus === 'approved' && !user.hasSeenVerificationCelebration) {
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
      <main className="max-w-7xl mx-auto p-4 md:p-8 pb-24 md:pb-8 pt-20 md:pt-28">
        {/* Push Notification Permission Banner — shows once per session */}
        <NotificationPermissionBanner userId={user?.id ?? null} />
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

      <AnimatePresence>
        {isNotificationsOpen && (
          <NotificationsDrawer 
            isOpen={isNotificationsOpen} 
            onClose={() => setIsNotificationsOpen(false)} 
          />
        )}
      </AnimatePresence>

      {/* Mobile Bottom Navigation */}
      <BottomNav 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
      />

      {/* Celebration Modal (Sharing Badge Card) */}
      {showCelebration && user && (
        <VerifiedFlexModal 
          user={user} 
          onClose={closeCelebration} 
          onNavigateJobs={() => setActiveTab('jobs')} 
        />
      )}
    </div>
  );
}
