import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../Shared/context/AuthContext';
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

export default function HRDashboard() {
  const { addJob, user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = React.useState('dashboard');

  React.useEffect(() => {
    localStorage.setItem('hrActiveTab', activeTab);
  }, [activeTab]);

  const [isPosting, setIsPosting] = React.useState(false);
  const [isMessagesOpen, setIsMessagesOpen] = React.useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = React.useState(false);

  const handlePostJob = async (jobData: any) => {
    try {
      await addJob(jobData);
      setIsPosting(false);
      setActiveTab('jobs');
    } catch (err: any) {
      alert('Failed to post job: ' + err.message);
    }
  };

  const handlePostJobClick = () => {
    if (user?.verificationStatus === 'none') {
      navigate('/hr/verify');
      return;
    }
    if (user?.verificationStatus === 'pending' || user?.verificationStatus === 'rejected') {
      navigate('/hr/waiting');
      return;
    }
    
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
