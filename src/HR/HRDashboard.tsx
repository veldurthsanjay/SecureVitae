import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../Shared/context/AuthContext';
import { useToast } from '../Shared/context/ToastContext';
import { useNavigate } from 'react-router-dom';
import { TopNav } from '../Shared/desktop/TopNav';
import { DashboardOverview } from './DashboardOverview';
import { JobsManagement } from './JobsManagement';
import { ApplicantTracking } from './ApplicantTracking';
import { SmartJobBuilder } from './SmartJobBuilder';
import { HRProfile } from './HRProfile';
import { InterviewCommandCenter } from './Interviews/InterviewCommandCenter';
import { MessagesDrawer } from '../Shared/MessagesDrawer';
import { NotificationsDrawer } from '../Shared/NotificationsDrawer';
import { BottomNav } from '../Shared/mobile/BottomNav';
import { NotificationPermissionBanner } from '../Shared/components/NotificationPermissionBanner';

export default function HRDashboard() {
  const { addJob, user } = useAuth();
  const { error: showToastError } = useToast();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = React.useState(() => {
    const hash = window.location.hash.slice(1);
    const primaryTab = hash.split('/')[0];
    const validTabs = ['dashboard', 'jobs', 'applicants', 'interviews', 'profile'];
    if (validTabs.includes(primaryTab)) return primaryTab;
    return localStorage.getItem('hrActiveTab') || 'dashboard';
  });

  const [isPosting, setIsPosting] = React.useState(() => {
    return window.location.hash.startsWith('#jobs/post');
  });

  const [isMessagesOpen, setIsMessagesOpen] = React.useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = React.useState(false);

  // Handle messages drawer event from nested child views
  React.useEffect(() => {
    const handleOpenMessages = () => setIsMessagesOpen(true);
    window.addEventListener('open-messages-drawer', handleOpenMessages);
    return () => window.removeEventListener('open-messages-drawer', handleOpenMessages);
  }, []);

  // Synchronize state on browser hash change
  React.useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.slice(1);
      const parts = hash.split('/');
      const tab = parts[0];
      const validTabs = ['dashboard', 'jobs', 'applicants', 'interviews', 'profile'];
      
      if (validTabs.includes(tab)) {
        setActiveTab(tab);
        if (tab === 'jobs') {
          setIsPosting(parts[1] === 'post');
        }
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    // Align on mount
    handleHashChange();

    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Update hash when activeTab or isPosting changes
  React.useEffect(() => {
    localStorage.setItem('hrActiveTab', activeTab);
    const currentHash = window.location.hash.slice(1);
    const [currentTab, currentSub] = currentHash.split('/');
    
    const targetSub = activeTab === 'jobs' && isPosting ? 'post' : '';
    if (currentTab !== activeTab || currentSub !== targetSub) {
      if (activeTab === 'jobs' && isPosting) {
        window.location.hash = 'jobs/post';
      } else {
        window.location.hash = activeTab;
      }
    }
  }, [activeTab, isPosting]);

  const handlePostJob = async (jobData: any) => {
    try {
      await addJob(jobData);
      setIsPosting(false);
      setActiveTab('jobs');
    } catch (err: any) {
      showToastError('Failed to post job: ' + err.message);
    }
  };

  const handlePostJobClick = () => {
    setActiveTab('jobs');
    setIsPosting(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
                  key="job-builder"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <SmartJobBuilder 
                    onClose={() => setIsPosting(false)} 
                    onPublish={handlePostJob} 
                  />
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

      {/* Push Notification Permission Banner — shows once per session */}
      <div className="fixed top-16 md:top-[84px] lg:top-[88px] xl:top-[94px] left-0 right-0 z-40">
        <NotificationPermissionBanner userId={user?.id ?? null} />
      </div>
      
      <main className="max-w-7xl mx-auto p-4 md:p-8 pb-24 md:pb-8 min-h-[calc(100vh-80px)] pt-20 md:pt-28">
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
    </div>
  );
}
