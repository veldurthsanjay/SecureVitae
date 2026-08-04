import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../Shared/context/AuthContext';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../Shared/lib/firebase';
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
import { NotificationPermissionBanner } from '../Shared/components/NotificationPermissionBanner';
import { VerifiedFlexModal } from './components/VerifiedFlexModal';

export default function JobSeekerDashboard() {
  const { user, markVerificationCelebrationSeen } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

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
      navigate('/job-seeker/dashboard/dashboard', { replace: true });
    }
  }, [pathname, navigate]);

  // Self-heal: ensure approved job seekers have a public verified profile document populated in the database
  React.useEffect(() => {
    if (user?.role === 'jobseeker' && user.verificationStatus === 'approved') {
      const syncPublicProfile = async () => {
        try {
          const ref = doc(db, 'verified_profiles', user.id);
          const snap = await getDoc(ref);
          if (!snap.exists() || !snap.data()?.verifiedCollege) {
            const v = user.seekerVerificationDetails;
            const isFresher = !!v?.latestExperience?.isFresher;
            const resumeEdu = user.resume?.education?.[0];
            await setDoc(ref, {
              name: user.name || v?.fullName || '',
              headline: user.headline || v?.latestExperience?.title || 'Professional',
              location: user.location || '',
              verifiedAt: new Date(),
              identityVerified: true,
              experienceVerified: !!(v?.latestExperience && !isFresher),
              educationVerified: !!(isFresher || v?.education || resumeEdu),
              linkedinVerified: !!(v?.linkedin),
              certificationVerified: !!(v?.certification),
              verifiedCompany: isFresher ? '' : (v?.latestExperience?.company || ''),
              verifiedTitle: isFresher ? '' : (v?.latestExperience?.title || ''),
              verifiedCollege: isFresher 
                ? (v?.latestExperience?.company || '') 
                : (v?.education?.school || resumeEdu?.school || 'Anna University'),
              verifiedDegree: isFresher 
                ? (v?.latestExperience?.title || '') 
                : (v?.education?.degree || resumeEdu?.degree || 'Bachelor of Engineering'),
              verifiedCertName: v?.certification?.title || '',
              verifiedCertIssuer: v?.certification?.issuer || '',
              qrScanCount: 0,
            });
            console.log('Self-healed: public verified profile created.');
          }
        } catch (err) {
          console.error('Self-healing verified profile failed:', err);
        }
      };
      syncPublicProfile();
    }
  }, [user]);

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
    if (user?.verificationStatus === 'approved' && !user.hasSeenVerificationCelebration) {
      setShowCelebration(true);
    }
  }, [user?.verificationStatus, user?.hasSeenVerificationCelebration]);

  React.useEffect(() => {
    const handleOpenCelebration = () => {
      setShowCelebration(true);
    };
    window.addEventListener('open-verification-celebration', handleOpenCelebration);
    return () => {
      window.removeEventListener('open-verification-celebration', handleOpenCelebration);
    };
  }, []);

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

      <NotificationsDrawer 
        isOpen={isNotificationsOpen} 
        onClose={() => setIsNotificationsOpen(false)} 
      />

      {/* Mobile Bottom Navigation */}
      <BottomNav 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
      />

      {/* Verified Flex Viral Loop Celebration Modal */}
      <AnimatePresence>
        {showCelebration && user && (
          <VerifiedFlexModal
            user={user}
            onClose={closeCelebration}
            onNavigateJobs={() => setActiveTab('jobs')}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
