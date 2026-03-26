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

export default function JobSeekerDashboard() {
  const [activeTab, setActiveTab] = React.useState(() => {
    return localStorage.getItem('jobSeekerActiveTab') || 'dashboard';
  });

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
    </div>
  );
}
