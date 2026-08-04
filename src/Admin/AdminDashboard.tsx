import React, { useState } from 'react';
import { Shield, LogOut, Sun, Moon } from 'lucide-react';
import { useAuth, type User } from '../Shared/context/AuthContext';
import { useTheme } from '../Shared/context/ThemeContext';
import { Button } from '../Shared/Button';
import { logSecurityEvent } from '../Shared/lib/auditLogger';
import { collection, onSnapshot, doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../Shared/lib/firebase';

// Import new modular components
import { AdminSidebar, AdminTab } from './components/AdminSidebar';
import { AdminOverview } from './components/AdminOverview';
import { AdminVerifications } from './components/AdminVerifications';
import { AdminUserDirectory } from './components/AdminUserDirectory';
import { AdminJobRegistry } from './components/AdminJobRegistry';
import { AdminAuditLogs } from './components/AdminAuditLogs';
import { AdminReviews } from './components/AdminReviews';

export default function AdminDashboard() {
  const { 
    user, 
    loading, 
    allUsers, 
    jobs, 
    interviews, 
    messages, 
    updateVerificationStatus, 
    saveAiVerificationReport,
    logout,
    adminBlockUser,
    adminDeleteUser,
    deleteJob,
    allReviews,
    deleteReview
  } = useAuth();
  
  const [applicants, setApplicants] = useState<any[]>([]);
  const { theme, toggleTheme } = useTheme();
  const [isConfirmingLogout, setIsConfirmingLogout] = useState(false);

  React.useEffect(() => {
    if (!user || user.role !== 'admin') return;

    const unsubscribe = onSnapshot(collection(db, 'applicants'), (snapshot) => {
      setApplicants(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => {
      console.error("Admin applicants listener error:", error);
    });

    return () => unsubscribe();
  }, [user?.id, user?.role]);
  
  // Navigation State
  const [activeTab, setActiveTab] = useState<AdminTab>(() => {
    const hash = window.location.hash.slice(1);
    const primaryTab = hash.split('/')[0] as AdminTab;
    const validTabs: AdminTab[] = ['overview', 'users', 'jobs', 'activity', 'verifications', 'reviews'];
    if (validTabs.includes(primaryTab)) return primaryTab;
    return (localStorage.getItem('adminActiveTab') as AdminTab) || 'overview';
  });

  React.useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.slice(1);
      const tab = hash.split('/')[0] as AdminTab;
      const validTabs: AdminTab[] = ['overview', 'users', 'jobs', 'activity', 'verifications', 'reviews'];
      
      if (validTabs.includes(tab)) {
        setActiveTab(tab);
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    // Align on mount
    handleHashChange();

    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  React.useEffect(() => {
    localStorage.setItem('adminActiveTab', activeTab);
    const currentHash = window.location.hash.slice(1);
    const [currentTab] = currentHash.split('/');
    
    if (currentTab !== activeTab) {
      window.location.hash = activeTab;
    }
  }, [activeTab]);

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
      </div>
    );
  }

  if (user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-8 text-center">
        <div>
          <Shield className="text-red-500 mx-auto mb-4" size={48} />
          <h1 className="text-2xl font-bold text-slate-900">Access Denied</h1>
          <p className="text-slate-500 mt-2">You do not have administrative privileges.</p>
          <Button className="mt-6" onClick={logout}>Logout</Button>
        </div>
      </div>
    );
  }

  // Admin Self-healing: ensure all approved jobseekers have a verified_profiles document populated
  React.useEffect(() => {
    if (user?.role === 'admin' && allUsers.length > 0) {
      const syncProfiles = async () => {
        const approvedSeekers = allUsers.filter(u => u.role === 'jobseeker' && u.verificationStatus === 'approved');
        for (const seeker of approvedSeekers) {
          try {
            const ref = doc(db, 'verified_profiles', seeker.id);
            const snap = await getDoc(ref);
            if (!snap.exists() || !snap.data()?.verifiedCollege) {
              const v = seeker.seekerVerificationDetails;
              const isFresher = !!v?.latestExperience?.isFresher;
              const resumeEdu = seeker.resume?.education?.[0];
              await setDoc(ref, {
                name: seeker.name || v?.fullName || '',
                headline: seeker.headline || v?.latestExperience?.title || 'Professional',
                location: seeker.location || '',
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
              console.log(`Admin self-healed: public verified profile created for ${seeker.name}`);
            }
          } catch (err) {
            console.error('Admin self-healing failed for user:', seeker.id, err);
          }
        }
      };
      syncProfiles();
    }
  }, [user, allUsers]);

  const pendingHRs = allUsers.filter(u => u.role === 'hr' && u.verificationStatus === 'pending');
  const pendingJobSeekers = allUsers.filter(u => u.role === 'jobseeker' && u.verificationStatus === 'pending');
  const rejectedHRs = allUsers.filter(u => u.role === 'hr' && u.verificationStatus === 'rejected');
  const rejectedJobSeekers = allUsers.filter(u => u.role === 'jobseeker' && u.verificationStatus === 'rejected');
  const totalPending = pendingHRs.length + pendingJobSeekers.length;
  const isDataLoading = allUsers.length === 0;

  if (isDataLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600 mx-auto mb-4"></div>
          <p className="text-slate-500 font-medium">Synchronizing global data...</p>
        </div>
      </div>
    );
  }

  const handleBlockUser = async (id: string, blocked: boolean) => {
    const targetUser = allUsers.find(u => u.id === id);
    await adminBlockUser(id, blocked);
    logSecurityEvent(user, blocked ? 'ADMIN_USER_BLOCK' : 'ADMIN_USER_UNBLOCK', {
      targetUserId: id,
      targetUserEmail: targetUser?.email,
      targetUserRole: targetUser?.role
    });
  };

  const handleDeleteUser = async (targetUser: User) => {
    await adminDeleteUser(targetUser);
    logSecurityEvent(user, 'ADMIN_USER_DELETE', {
      targetUserId: targetUser.id,
      targetUserEmail: targetUser.email,
      targetUserRole: targetUser.role
    });
  };

  const handleUpdateVerificationStatus = async (id: string, status: 'approved' | 'rejected') => {
    const targetUser = allUsers.find(u => u.id === id);
    await updateVerificationStatus(id, status);
    logSecurityEvent(user, status === 'approved' ? 'ADMIN_USER_VERIFY_APPROVE' : 'ADMIN_USER_VERIFY_REJECT', {
      targetUserId: id,
      targetUserEmail: targetUser?.email,
      targetUserRole: targetUser?.role
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-200">
      <header className="bg-slate-900 text-white px-4 md:px-8 lg:px-10 xl:px-12 py-3 lg:py-4 sticky top-0 z-30 shadow-lg transition-all duration-300">
        <div className="max-w-[1600px] mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2 md:gap-3 group">
            <div className="w-8 h-8 md:w-9 md:h-9 shrink-0 overflow-hidden transition-all duration-300 bg-white/5 rounded-lg md:rounded-xl group-hover:scale-105">
              <img 
                src="/assets/Vector.svg" 
                alt="SecureVitae Logo" 
                className="w-full h-full object-contain drop-shadow-sm"
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <h1 className="text-lg md:text-xl lg:text-2xl font-bold tracking-tight transition-all duration-300">SecureVitae Admin HQ</h1>
              <p className="hidden xs:block text-[10px] text-slate-400 font-bold uppercase tracking-widest transition-all duration-300">Employer Control</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 md:gap-4">
            <button 
              onClick={toggleTheme}
              className="p-2 lg:p-2.5 text-slate-400 hover:text-white hover:bg-white/10 rounded-xl transition-all"
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            
            {isConfirmingLogout ? (
              <div className="flex items-center gap-2 bg-red-500/10 p-1 rounded-xl border border-red-500/20">
                <Button 
                  variant="ghost" 
                  className="text-slate-300 hover:text-white hover:bg-white/5 py-1.5 h-auto text-xs font-bold"
                  onClick={() => setIsConfirmingLogout(false)}
                >
                  Cancel
                </Button>
                <Button 
                  className="bg-red-600 hover:bg-red-700 text-white py-1.5 h-auto text-xs font-bold px-3 rounded-lg shadow-lg shadow-red-600/20"
                  onClick={logout}
                >
                  Confirm Exit
                </Button>
              </div>
            ) : (
              <Button 
                variant="ghost" 
                className="text-slate-300 hover:text-white hover:bg-white/10 px-3 lg:px-4 py-2 h-auto text-sm transition-all duration-300" 
                onClick={() => setIsConfirmingLogout(true)}
              >
                <LogOut size={18} className="md:mr-2" />
                <span className="hidden sm:inline font-bold">Logout</span>
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col md:flex-row gap-8">
        <AdminSidebar 
          activeTab={activeTab} 
          setActiveTab={setActiveTab} 
          pendingCount={totalPending} 
        />
        
        <div className="flex-1 min-w-0 bg-slate-50 dark:bg-slate-950">
          {activeTab === 'overview' && (
            <AdminOverview jobs={jobs} allUsers={allUsers} applicants={applicants} />
          )}
          {activeTab === 'verifications' && (
            <AdminVerifications 
              pendingHRs={pendingHRs} 
              pendingJobSeekers={pendingJobSeekers}
              rejectedHRs={rejectedHRs}
              rejectedJobSeekers={rejectedJobSeekers}
              updateVerificationStatus={handleUpdateVerificationStatus} 
              saveAiVerificationReport={saveAiVerificationReport}
            />
          )}
          {activeTab === 'users' && (
            <AdminUserDirectory users={allUsers} adminBlockUser={handleBlockUser} adminDeleteUser={handleDeleteUser} />
          )}
          {activeTab === 'jobs' && (
            <AdminJobRegistry jobs={jobs} deleteJob={deleteJob} />
          )}
          {activeTab === 'activity' && (
            <AdminAuditLogs />
          )}
          {activeTab === 'reviews' && (
            <AdminReviews reviews={allReviews} deleteReview={deleteReview} />
          )}
        </div>
      </main>
    </div>
  );
}
