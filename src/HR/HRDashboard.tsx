import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../Shared/context/AuthContext';
import { useToast } from '../Shared/context/ToastContext';
import { useNavigate, useLocation } from 'react-router-dom';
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
  const { pathname } = useLocation();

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

  const setActiveTab = (tab: string) => {
    navigate(`/hr/dashboard/${tab}`);
  };

  const [isMessagesOpen, setIsMessagesOpen] = React.useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = React.useState(false);

  // Handle messages drawer event from nested child views
  React.useEffect(() => {
    const handleOpenMessages = () => setIsMessagesOpen(true);
    window.addEventListener('open-messages-drawer', handleOpenMessages);
    return () => window.removeEventListener('open-messages-drawer', handleOpenMessages);
  }, []);

  React.useEffect(() => {
    const parts = pathname.split('/');
    const tab = parts[3];
    const validTabs = ['dashboard', 'jobs', 'applicants', 'interviews', 'profile'];
    if (!tab || !validTabs.includes(tab)) {
      navigate('/hr/dashboard/dashboard', { replace: true });
    }
  }, [pathname, navigate]);

  React.useEffect(() => {
    localStorage.setItem('hrActiveTab', activeTab);
  }, [activeTab]);

  const handlePostJob = async (jobData: any) => {
    try {
      await addJob(jobData);
      navigate('/hr/dashboard/jobs');
    } catch (err: any) {
      showToastError('Failed to post job: ' + err.message);
    }
  };

  const handlePostJobClick = () => {
    navigate('/hr/dashboard/jobs/post');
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
                    onClose={() => navigate('/hr/dashboard/jobs')} 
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
      <main className="max-w-7xl mx-auto p-4 md:p-8 pb-24 md:pb-8 min-h-[calc(100vh-80px)] pt-20 md:pt-28">
        {/* Push Notification Permission Banner — shows once per session */}
        <div className="mb-6">
          <NotificationPermissionBanner userId={user?.id ?? null} />
        </div>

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
