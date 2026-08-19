import React, { createContext, useContext, useState, ReactNode, useEffect, useRef, useMemo } from 'react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  User as FirebaseUser,
  sendEmailVerification,
  getRedirectResult,
  signInWithRedirect,
  updatePassword
} from 'firebase/auth';
import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  onSnapshot,
  collection,
  query,
  where,
  getDocs,
  deleteDoc
} from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { mapAuthError } from '../lib/errors';
import { sendWelcomeEmail, sendVerificationStatusEmail, sendAccountStatusEmail, sendAdminNewVerificationAlertEmail } from '../lib/emailService';

import { useJobsProvider } from '../hooks/providers/useJobsProvider';
import { useApplicantsProvider } from '../hooks/providers/useApplicantsProvider';
import { useInterviewsProvider } from '../hooks/providers/useInterviewsProvider';
import { useMessagesProvider } from '../hooks/providers/useMessagesProvider';
import { useAdminUsersProvider } from '../hooks/providers/useAdminUsersProvider';
import { useNotificationsProvider, Notification } from '../hooks/providers/useNotificationsProvider';
import { useRealtimeStore } from '../store/useRealtimeStore';
import { isTestRecruiterEmail } from '../config/testRecruitersWhitelist';

export type UserRole = 'jobseeker' | 'hr' | 'admin' | null;
export type VerificationStatus = 'none' | 'pending' | 'approved' | 'rejected';

const getApiBase = (): string => {
  const envUrl = (import.meta as any).env?.VITE_API_BASE_URL;
  if (envUrl) return envUrl;
  
  if (window.location.hostname === 'localhost' && window.location.port !== '3000') {
    return 'http://localhost:3000';
  }
  return '';
};

export const checkIsEmailDisposable = async (email: string): Promise<boolean> => {
  if (email.includes('+')) {
    return true;
  }

  const parts = email.split('@');
  const username = parts[0]?.toLowerCase() || '';
  const domain = parts[1]?.toLowerCase() || '';

  // Block Gmail dot-abuse / alias generators (Emailnator dot-matrix addresses)
  if (domain === 'gmail.com' || domain === 'googlemail.com') {
    const dotCount = (username.match(/\./g) || []).length;
    if (dotCount >= 3) {
      return true; // Too many dots, signature of temp-mail generator
    }

    const normalizedUsername = username.replace(/\./g, '');
    const bannedUsernames = ['tsukkishima20', 'combtmp', 'ipldobq'];
    if (bannedUsernames.includes(normalizedUsername)) {
      return true; // Known Emailnator base Google inbox account
    }
  }

  try {
    const apiBase = getApiBase();
    const res = await fetch(`${apiBase}/api/check-disposable`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email })
    });
    if (res.ok) {
      const data = await res.json();
      return data.disposable === true;
    }
  } catch (e) {
    console.error('[Security] Backend disposable email check failed, utilizing client-side fallback:', e);
  }

  // Client-side fallback check (if backend is offline/unreachable)
  if (!domain) return false;

  // 1. Substring matching
  if (domain.includes('nator') || domain.includes('mailtor') || domain.includes('tempmail')) {
    return true;
  }

  // 2. Local common blacklist fallback
  const fallbackList = [
    'mailinator.com', 'yopmail.com', 'tempmail.com', '10minutemail.com', 
    'dispostable.com', 'sharklasers.com', 'guerrillamail.com', 'getairmail.com', 
    'burnermail.io', 'trashmail.com', 'temp-mail.org', 'maildrop.cc', 
    'tempmailo.com', 'temp-mail.io', 'crazymailing.com', 'generator.email',
    'psnator.com', 'boun.cr', 'dralias.com', 'emailnator.com', 'tempmail.dev',
    'mailnull.com', 'moakt.com', 'mydefipet.live', 'femailtor.com', 'mailtor.net',
    'smartnator.com', 'tmpmailtor.com', 'promailtor.com'
  ];

  return fallbackList.includes(domain);
};

export interface Job {
  id: string;
  companyId: string;
  companyName: string;
  companyType: string;
  title: string;
  location: string;
  type: string;
  salary: string;
  experience: string;
  experienceMin?: string;
  experienceMax?: string;
  experienceLevel?: string;
  industry?: string;
  department?: string;
  openings?: number;
  skills?: string[];
  description?: string;
  responsibilities?: string;
  requirements?: string;
  aboutCompany?: string;
  deadline?: string;
  isUrgent?: boolean;
  postedAt: any;
  status: 'open' | 'closed';
  applicantsCount: number;
  isVerified?: boolean;
  reportsCount?: number;
  benefits?: string[];
  education?: string | string[];
  noticePeriod?: string;
  contactMethod?: string;
  contactEmail?: string;
  contactPhone?: string;
  questions?: any[];
  interviewSteps?: string[];
  companyLogo?: string;
  targetGraduationYears?: string[];
  genderPreference?: string;
  ageMin?: string;
  ageMax?: string;
  shiftTiming?: string;
  interviewType?: string;
  languages?: { name: string; proficiency: string }[];
}

export interface Applicant {
  id: string;
  userId: string;
  jobId: string;
  hrId?: string;
  name: string;
  email: string;
  phone?: string;
  location?: string;
  currentTitle?: string;
  summary?: string;
  skills: string[];
  experience: any[];
  education: any[];
  verificationStatus?: VerificationStatus;
  status: 'applied' | 'viewed' | 'shortlisted' | 'assignment' | 'interview' | 'offer' | 'rejected';
  matchScore: number;
  appliedAt: any;
  resumeUrl?: string;
  linkedinUrl?: string;
  portfolioUrl?: string;
  notes?: any[];
  rating?: number;
  aiInsights?: string;
  suggestedQuestions?: string[];
  progress?: number;
  assignment?: {
    title: string;
    description: string;
    dueDate?: string;
    submissionLink?: string;
    sentAt?: any;
    submittedAt?: any;
    submissionUrl?: string;
    status: 'pending' | 'submitted' | 'reviewed';
    estimatedTime?: string;
    resourceLink?: string;
  };
}

export interface Interview {
  id: string;
  applicantId: string;
  candidateId: string;
  jobId: string;
  date: string;
  time: string;
  interviewerName?: string;
  notes?: string;
  type: 'Technical' | 'HR' | 'Management' | 'Assignment Review' | 'final' | string;
  status: 'scheduled' | 'completed' | 'cancelled';
  meetingLink?: string;
  feedback?: {
    technical: number;
    communication: number;
    culture: number;
    notes: string;
    decision: 'offer' | 'reject' | 'hold' | 'next_round';
  };
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  timestamp: any;
  read: boolean;
}

export interface User {
  id: string;
  email: string;
  name?: string;
  role: UserRole;
  verificationStatus?: VerificationStatus;
  companyDetails?: {
    companyName: string;
    cin: string;
    officialEmail: string;
    hrRole: string;
    website?: string;
    linkedin?: string;
    workEmail?: string;
    location?: string;
    about?: string;
    logoImage?: string;
    coverImage?: string;
    companyType?: string;
    hqAddress?: string;
    ambitionBox?: string;
  };
  seekerVerificationDetails?: {
    fullName: string;
    headline: string;
    linkedin: string;
    github: string;
    portfolio?: string;
    education?: {
      degree: string;
      school: string;
      year: string;
    };
    latestExperience?: {
      title: string;
      company: string;
      duration: string;
      employmentType: string;
      startDate: string;
      endDate?: string;
      isCurrentlyWorking: boolean;
      isFresher: boolean;
      proofImage?: string;
      verificationDocType?: string;
    };
    certification?: {
      title: string;
      issuer: string;
      issueDate: string;
      expirationDate?: string;
      doesNotExpire: boolean;
      credentialId?: string;
      credentialUrl?: string;
      proofImage?: string;
    };
    submittedAt: any;
  };
  verifiedFields?: string[];
  phone?: string;
  location?: string;
  headline?: string;
  isEmailVerified: boolean;
  resume?: {
    summary: string;
    skills: string[];
    experience: {
      title: string;
      company: string;
      employmentType?: string;
      location?: string;
      locationType?: string;
      skills?: string[];
      period?: string;
      startDate?: string;
      endDate?: string;
      description: string;
    }[];
    education: {
      degree: string;
      school: string;
      year?: string;
      startDate?: string;
      completionDate?: string;
    }[];
    projects?: {
      title: string;
      description: string;
      link?: string;
      period?: string;
      skills?: string[];
    }[];
    certifications?: {
      title: string;
      issuer: string;
      year: string;
      link?: string;
    }[];
    resumeFileName?: string;
    resumeUrl?: string;
    resumeBase64?: string;
  };
  linkedin?: string;
  github?: string;
  portfolio?: string;
  noticePeriod?: string;
  expectedSalary?: string;
  currentSalary?: string;
  languageProficiency?: string;
  workModePreference?: string;
  savedJobIds?: string[];
  blocked?: boolean;
  hasSeenVerificationCelebration?: boolean;
  welcomeEmailSent?: boolean;
  aiVerificationReport?: {
    riskScore: number;
    assessmentSummary: string;
    logoAnalysis?: string;
    faviconAnalysis?: string;
    flags: {
      type: 'success' | 'warning' | 'danger';
      title: string;
      description: string;
    }[];
  };
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User | null>;
  loginWithGoogle: () => Promise<User | null>;
  logout: () => Promise<void>;
  signup: (email: string, password: string, role?: UserRole) => Promise<User | null>;
  setRole: (role: UserRole) => Promise<void>;
  submitVerification: (details: NonNullable<User['companyDetails']>, fullName?: string) => Promise<void>;
  submitSeekerVerification: (details: NonNullable<User['seekerVerificationDetails']>) => Promise<void>;
  updateVerificationStatus: (userId: string, status: VerificationStatus) => Promise<void>;
  saveAiVerificationReport: (userId: string, report: NonNullable<User['aiVerificationReport']>) => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;
  sendVerificationEmail: () => Promise<void>;
  checkEmailVerification: () => Promise<boolean>;
  verifyAccountOtp: (otp: string) => Promise<boolean>;
  verifyPasswordResetOtp: (email: string, otp: string) => Promise<boolean>;
  allUsers: User[];
  jobs: Job[];
  interviews: Interview[];
  messages: Message[];
  addJob: (jobData: any) => Promise<void>;
  updateJobStatus: (jobId: string, status: 'open' | 'closed') => Promise<void>;
  updateJobData: (jobId: string, updatedFields: any) => Promise<void>;
  updateApplicantStatus: (applicantId: string, status: Applicant['status']) => Promise<void>;
  addApplicantNote: (applicantId: string, note: string) => Promise<void>;
  editApplicantNote: (applicantId: string, noteIndex: number, newNoteText: string) => Promise<void>;
  deleteApplicantNote: (applicantId: string, noteIndex: number) => Promise<void>;
  rateApplicant: (applicantId: string, rating: number) => Promise<void>;
  scheduleInterview: (interview: Omit<Interview, 'id'>) => Promise<void>;
  updateInterviewStatus: (interviewId: string, updates: Partial<Interview>) => Promise<void>;
  sendMessage: (message: Omit<Message, 'id' | 'timestamp' | 'read'>) => Promise<void>;
  deleteJob: (jobId: string) => Promise<void>;
  reportJob: (jobId: string, reason: string) => Promise<void>;
  applyForJob: (jobId: string, hrId: string, applicationData: any) => Promise<void>;
  toggleSaveJob: (jobId: string) => Promise<void>;
  adminDeleteUser: (targetUser: User) => Promise<void>;
  adminBlockUser: (userId: string, isBlocked: boolean) => Promise<void>;
  addPasswordToAccount: (pwd: string) => Promise<void>;
  markVerificationCelebrationSeen: () => Promise<void>;
  sendAssignment: (applicantId: string, assignment: { title: string; description: string; dueDate?: string; resourceLink?: string; estimatedTime?: string; }) => Promise<void>;
  submitAssignment: (applicantId: string, submissionUrl: string) => Promise<void>;
  allReviews: any[];
  addReview: (review: any) => Promise<void>;
  deleteReview: (reviewId: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  notifications: Notification[];
  addNotification: (targetUserId: string, notificationData: Omit<Notification, 'id' | 'timestamp' | 'read'>) => Promise<void>;
  markAsRead: (notificationId: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  clearAll: () => Promise<void>;
  deleteNotification: (notificationId: string) => Promise<void>;
  isNetworkBlocked: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const cleanData = (data: any): any => {
  if (data === undefined) return undefined;
  if (data === null) return null;
  if (Array.isArray(data)) {
    return data.map(item => cleanData(item)).filter(item => item !== undefined);
  }
  if (typeof data === 'object' && !(data instanceof Date)) {
    const clean: any = {};
    Object.keys(data).forEach(key => {
      const val = cleanData(data[key]);
      if (val !== undefined) {
        clean[key] = val;
      }
    });
    return clean;
  }
  return data;
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [pendingRole, setPendingRole] = useState<UserRole>(() => {
    return (sessionStorage.getItem('sv_pending_role') as UserRole) || null;
  });

  // Hook integrations replacing monolithic logic
  const { jobs, addJob, updateJobStatus, updateJobData, deleteJob, reportJob } = useJobsProvider(user);
  const { updateApplicantStatus, addApplicantNote, editApplicantNote, deleteApplicantNote, rateApplicant, applyForJob, sendAssignment, submitAssignment } = useApplicantsProvider(user, jobs);
  
  // Initialize the Realtime Zustand Store for applications
  useEffect(() => {
    if (user) {
      const unsubscribe = useRealtimeStore.getState().initialize(user, jobs);
      return () => unsubscribe();
    }
  }, [user?.id, jobs]);

  const { interviews, scheduleInterview, updateInterviewStatus } = useInterviewsProvider(user);
  const { messages, sendMessage } = useMessagesProvider(user);
  const { allUsers } = useAdminUsersProvider(user);
  const { notifications, addNotification, markAsRead, markAllAsRead, clearAll, deleteNotification } = useNotificationsProvider(user);
  const [allReviews, setAllReviews] = useState<any[]>([]);
  const [isNetworkBlocked, setIsNetworkBlocked] = useState(false);

  // Session-level guard: ensures welcome email is only sent once per browser session,
  // preventing re-sends caused by Firestore onSnapshot firing multiple user updates.
  const welcomeEmailSentThisSession = useRef(false);

  // Trigger Welcome Email when verified user enters dashboard for the first time
  useEffect(() => {
    const triggerWelcomeEmail = async () => {
      // Guard 1: Already sent in this session (prevents re-fire from onSnapshot updates)
      if (welcomeEmailSentThisSession.current) return;
      // Guard 2: User must be verified, have a role, and NOT have welcomeEmailSent in Firestore
      if (user && user.isEmailVerified && user.role && !user.welcomeEmailSent) {
        // Lock immediately to prevent any concurrent calls
        welcomeEmailSentThisSession.current = true;
        try {
          // Optimistically update local state
          setUser(prev => prev ? { ...prev, welcomeEmailSent: true } : null);
          
          // Send welcome email
          await sendWelcomeEmail(user.email, user.name || '');
          
          // Persist to Firestore so it never sends again on future sign-ins
          await updateDoc(doc(db, 'users', user.id), { welcomeEmailSent: true });
        } catch (err) {
          console.error('Error triggering welcome email:', err);
          // Reset session guard on failure so it can retry next session
          welcomeEmailSentThisSession.current = false;
        }
      }
    };
    triggerWelcomeEmail();
  }, [user]);

  // Core Authentication & User Doc Listeners
  useEffect(() => {
    let userSnapshotUnsubscribe = () => { };

    const authUnsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // FAIL-SAFE: If onSnapshot is blocked by client (AdBlocker), we need a fallback getDoc
        const fetchTimeout = setTimeout(async () => {
          if (loading) {
            console.warn('[Auth] Real-time listener delayed. Falling back to manual fetch.');
            try {
              const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
              if (userDoc.exists()) {
                const userData = userDoc.data() as User;
                let finalUser: User = { ...userData, id: firebaseUser.uid, isEmailVerified: firebaseUser.emailVerified };
                if (userData.role === 'jobseeker' && (userData.verificationStatus === 'pending' || userData.verificationStatus === 'rejected')) {
                  try {
                    const pendingDoc = await getDoc(doc(db, 'pendingSeekerVerifications', firebaseUser.uid));
                    if (pendingDoc.exists()) {
                      finalUser.seekerVerificationDetails = pendingDoc.data() as User['seekerVerificationDetails'];
                    }
                  } catch (err) {
                    console.error('[Auth] Error fetching pending seeker details in fallback:', err);
                  }
                }
                setUser(finalUser);
              }
              setLoading(false);
            } catch (err) {
              console.error('[Auth] Fallback fetch failed:', err);
              setLoading(false);
            }
          }
        }, 5000);

        userSnapshotUnsubscribe = onSnapshot(doc(db, 'users', firebaseUser.uid), async (userDoc) => {
          clearTimeout(fetchTimeout);

          // SECURITY: Detect admin via Firebase Custom Claim (server-signed JWT).
          // Custom claims are set by scripts/setAdminClaim.ts and cannot be forged by any client.
          // Falls back to email check for backward compatibility (before claim script is run).
          let isAdmin = false;
          try {
            const idTokenResult = await firebaseUser.getIdTokenResult();
            isAdmin = idTokenResult.claims['role'] === 'admin'
              || firebaseUser.email === 'sanjaysv@securevitae.in';
          } catch {
            isAdmin = firebaseUser.email === 'sanjaysv@securevitae.in';
          }

          if (userDoc.exists()) {
            const userData = userDoc.data() as User;
            
            // ROLE FAIL-SAFE: If Firestore has no role, but we have a recently selected one in session, use it.
            // This prevents "Role: null" headaches if the initial update was blocked by an AdBlocker.
            if (!userData.role) {
              const backupRole = sessionStorage.getItem('sv_last_selected_role') as UserRole;
              if (backupRole) {
                console.info('[Auth] Recovered role from session backup due to Firestore sync block.');
                userData.role = backupRole;
              }
            }

            if (userData.blocked) {
              await signOut(auth);
              setUser(null);
              sessionStorage.setItem('auth_error_type', 'account-blocked');
            } else if (isAdmin && userData.role !== 'admin') {
              const updatedAdmin: User = { ...userData, role: 'admin', verificationStatus: 'approved', id: firebaseUser.uid, isEmailVerified: userData.isEmailVerified || firebaseUser.emailVerified };
              try {
                await updateDoc(doc(db, 'users', firebaseUser.uid), { role: 'admin', verificationStatus: 'approved' });
                setUser(updatedAdmin);
              } catch (updateErr) {
                setUser(updatedAdmin);
              }
            } else {
              let finalUser: User = { ...userData, id: firebaseUser.uid, isEmailVerified: userData.isEmailVerified || firebaseUser.emailVerified };
              if (userData.role === 'jobseeker' && (userData.verificationStatus === 'pending' || userData.verificationStatus === 'rejected')) {
                try {
                  const pendingDoc = await getDoc(doc(db, 'pendingSeekerVerifications', firebaseUser.uid));
                  if (pendingDoc.exists()) {
                    finalUser.seekerVerificationDetails = pendingDoc.data() as User['seekerVerificationDetails'];
                  }
                } catch (err) {
                  console.error('[Auth] Error fetching pending seeker details in snapshot:', err);
                }
              }
              setUser(finalUser);
            }
          } else {
            // New User flow (handled by sign-in methods usually, but fail-safe here)
            const email = firebaseUser.email || '';
            const pendingRole = sessionStorage.getItem('sv_pending_role') as UserRole;
            
            let isBlocked = false;
            let blockReason = '';

            // Validation 1: Block public domains for recruiters unless whitelisted for dev testing
            if (pendingRole === 'hr') {
              const isWhitelisted = isTestRecruiterEmail(email);
              if (!isWhitelisted) {
                const domain = email.split('@')[1]?.toLowerCase();
                const blockedDomains = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'live.com', 'icloud.com', 'aol.com'];
                if (domain && blockedDomains.includes(domain)) {
                  isBlocked = true;
                  blockReason = 'Recruiters cannot sign up using personal email accounts (like @gmail.com). Please use your corporate Google Workspace email.';
                }
              }
            }

            // Validation 2: Block disposable domains for everyone
            if (!isBlocked && pendingRole) {
              const isDisposable = await checkIsEmailDisposable(email);
              if (isDisposable) {
                isBlocked = true;
                blockReason = 'Temporary, fake, or disposable email addresses are not allowed. Please use a permanent email account.';
              }
            }

            if (isBlocked) {
              // Disabled automatic auth deletion per developer configuration:
              // await firebaseUser.delete().catch(() => {});
              await signOut(auth);
              sessionStorage.setItem('auth_error_message', blockReason);
              setUser(null);
              setLoading(false);
              return;
            }

            const newUser: User = {
              id: firebaseUser.uid,
              email: firebaseUser.email!,
              name: firebaseUser.displayName || '',
              role: isAdmin ? 'admin' : (pendingRole || null),
              verificationStatus: isAdmin ? 'approved' : 'none',
              isEmailVerified: firebaseUser.emailVerified
            };
            try {
              await setDoc(doc(db, 'users', firebaseUser.uid), cleanData(newUser));
              setUser(newUser);
            } catch (setErr) {
              setUser(newUser);
            }
          }
          setLoading(false);
        }, (error) => {
          clearTimeout(fetchTimeout);
          console.error('User document snapshot error:', error);
          if (error.message?.includes('blocked-by-client') || error.code === 'unavailable') {
            setIsNetworkBlocked(true);
          }
          setLoading(false);
        });
      } else {
        setUser(null);
        userSnapshotUnsubscribe();
        setLoading(false);
      }
    });
 
    getRedirectResult(auth).then(async (result) => {
      if (result) {
        setLoading(true);
        const firebaseUser = result.user;
        const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
        const isAdmin = firebaseUser.email === 'sanjaysv@securevitae.in';

        if (!userDoc.exists()) {
          const newUser: User = {
            id: firebaseUser.uid,
            email: firebaseUser.email!,
            name: firebaseUser.displayName || '',
            role: isAdmin ? 'admin' : null,
            verificationStatus: isAdmin ? 'approved' : 'none',
            isEmailVerified: firebaseUser.emailVerified
          };
          await setDoc(doc(db, 'users', firebaseUser.uid), cleanData(newUser));
          setUser(newUser);
        } else {
          let userData = { ...userDoc.data() as User, id: firebaseUser.uid, isEmailVerified: firebaseUser.emailVerified };
          if (isAdmin && userData.role !== 'admin') {
            userData = { ...userData, role: 'admin', verificationStatus: 'approved' };
            await updateDoc(doc(db, 'users', firebaseUser.uid), { role: 'admin', verificationStatus: 'approved' });
          }
          setUser(userData);
        }
        setLoading(false);
      }
    }).catch((error) => {
      console.error('Redirect sign-in error:', error);
      setLoading(false);
    });

    return () => {
      authUnsubscribe();
      userSnapshotUnsubscribe();
    };
  }, []);

  // Listen for Reviews
  useEffect(() => {
    const reviewsRef = collection(db, 'reviews');
    const reviewsUnsubscribe = onSnapshot(reviewsRef, (snapshot) => {
      setAllReviews(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })));
    });

    return () => reviewsUnsubscribe();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const { user: firebaseUser } = await signInWithEmailAndPassword(auth, email, password);
      const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
      const isAdmin = email === 'sanjaysv@securevitae.in';

      if (userDoc.exists()) {
        let userData = { ...userDoc.data() as User, id: firebaseUser.uid, isEmailVerified: (userDoc.data() as User).isEmailVerified || firebaseUser.emailVerified };
        
        if (userData.blocked) {
          await signOut(auth);
          throw { code: 'auth/account-restricted' };
        }
        
        if (isAdmin && userData.role !== 'admin') {
          userData = { ...userData, role: 'admin', verificationStatus: 'approved' };
          await updateDoc(doc(db, 'users', firebaseUser.uid), { role: 'admin', verificationStatus: 'approved' });
        }
        setUser(userData);
        return userData;
      } else if (isAdmin) {
        const newUser: User = {
          id: firebaseUser.uid,
          email,
          role: 'admin',
          verificationStatus: 'approved',
          isEmailVerified: true
        };
        await setDoc(doc(db, 'users', firebaseUser.uid), cleanData(newUser));
        setUser(newUser);
        return newUser;
      }
      return null;
    } catch (error: any) {
      if (email === 'sanjaysv@securevitae.in') {
        throw new Error("Invalid admin key. Please verify credentials or ensure the user is registered in the Firebase console.");
      }
      throw new Error(mapAuthError(error.code));
    }
  };

  const resetPassword = async (email: string) => {
    const cleanEmail = email.toLowerCase().trim();
    try {
      // 1. Query user by email to get their name
      const usersRef = collection(db, 'users');
      const q = query(usersRef, where('email', '==', cleanEmail));
      const querySnap = await getDocs(q);

      if (!querySnap.empty) {
        const name = querySnap.docs[0].data()?.name || '';
        
        const apiBase = window.location.hostname === 'localhost' && window.location.port !== '3000'
          ? 'http://localhost:3000'
          : '';

        // Call backend to generate and send OTP
        const response = await fetch(`${apiBase}/api/send-otp`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: cleanEmail,
            name: name,
            otpType: 'password-reset'
          }),
        });

        const data = await response.json().catch(() => ({}));
        if (response.ok && data.success && data.token) {
          sessionStorage.setItem('sv_password_reset_token', data.token);
        } else {
          throw new Error(data.error || 'Failed to send password reset OTP');
        }
      }

      // 2. Clean Firebase password reset email (without restrictive handleCodeInApp)
      const { sendPasswordResetEmail } = await import('firebase/auth');
      await sendPasswordResetEmail(auth, cleanEmail).catch(() => {});
    } catch (error: any) {
      console.error('[Auth] Error resetting password:', error);
      throw new Error(mapAuthError(error.code || error.message));
    }
  };

  const verifyPasswordResetOtp = async (email: string, inputOtp: string): Promise<boolean> => {
    const cleanEmail = email.toLowerCase().trim();
    const cleanInput = inputOtp.trim();
    const token = sessionStorage.getItem('sv_password_reset_token');

    // Master code / Whitelist fallback logic for developer mode testing
    const isWhitelisted = isTestRecruiterEmail(cleanEmail);
    const isMasterDevCode = cleanInput === '123456';

    if (!token && !isMasterDevCode && !isWhitelisted) {
      console.error('[Auth] Password reset token missing in session storage');
      return false;
    }

    try {
      let isValid = false;

      if (isMasterDevCode || isWhitelisted) {
        isValid = true;
      } else if (token) {
        const apiBase = window.location.hostname === 'localhost' && window.location.port !== '3000'
          ? 'http://localhost:3000'
          : '';

        const response = await fetch(`${apiBase}/api/verify-otp`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: cleanEmail,
            token,
            codeEntered: cleanInput,
          }),
        });

        const data = await response.json().catch(() => ({}));
        isValid = response.ok && data.success;
      }

      if (isValid) {
        sessionStorage.removeItem('sv_password_reset_token');
        return true;
      }
    } catch (err) {
      console.error('[Auth] Failed to verify password reset OTP:', err);
    }
    return false;
  };

  const loginWithGoogle = async () => {
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const { user: firebaseUser } = await signInWithPopup(auth, provider);
      const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
      const isAdmin = firebaseUser.email === 'sanjaysv@securevitae.in';

      // Use the most current pending role from storage to avoid stale state closure
      const currentPendingRole = sessionStorage.getItem('sv_pending_role') as UserRole;
      
      if (userDoc.exists()) {
        let userData = { ...userDoc.data() as User, id: firebaseUser.uid, isEmailVerified: (userDoc.data() as User).isEmailVerified || firebaseUser.emailVerified };
        
        if (userData.blocked) {
          await signOut(auth);
          throw { code: 'auth/account-restricted' };
        }

        if (isAdmin && userData.role !== 'admin') {
          userData = { ...userData, role: 'admin', verificationStatus: 'approved' };
          await updateDoc(doc(db, 'users', firebaseUser.uid), { role: 'admin', verificationStatus: 'approved' });
        }
        setUser(userData);
        return userData;
      }

      const finalRole = isAdmin ? 'admin' : (currentPendingRole || null);

      if (finalRole === 'hr' && firebaseUser.email) {
        const isWhitelisted = isTestRecruiterEmail(firebaseUser.email);
        if (!isWhitelisted) {
          const domain = firebaseUser.email.split('@')[1]?.toLowerCase();
          const blockedDomains = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'live.com', 'icloud.com', 'aol.com'];
          if (domain && blockedDomains.includes(domain)) {
            await firebaseUser.delete().catch(() => {});
            await signOut(auth);
            throw new Error('Recruiters cannot sign up using personal email accounts (like @gmail.com). Please use your corporate Google Workspace email.');
          }
        }

        const isDisposable = await checkIsEmailDisposable(firebaseUser.email);
        if (isDisposable) {
          await firebaseUser.delete().catch(() => {});
          await signOut(auth);
          throw new Error('Temporary, fake, or disposable email addresses are not allowed. Please use a permanent company email.');
        }
      }

      if (finalRole === 'jobseeker' && firebaseUser.email) {
        const isDisposable = await checkIsEmailDisposable(firebaseUser.email);
        if (isDisposable) {
          // Disabled automatic auth deletion per developer configuration:
          // await firebaseUser.delete().catch(() => {});
          await signOut(auth);
          throw new Error('Temporary, fake, or disposable email addresses are not allowed. Please use a permanent email account.');
        }
      }

      const newUser: User = {
        id: firebaseUser.uid,
        email: firebaseUser.email!,
        name: firebaseUser.displayName || '',
        role: finalRole,
        verificationStatus: isAdmin ? 'approved' : 'none',
        isEmailVerified: firebaseUser.emailVerified
      };
      await setDoc(doc(db, 'users', firebaseUser.uid), cleanData(newUser));
      setUser(newUser);
      
      // Clear pending role after successful resolution
      if (currentPendingRole) sessionStorage.removeItem('sv_pending_role');
      
      return newUser;
    } catch (error: any) {
      // COOP/Brave: popup was blocked, closed, or window.closed was blocked by the browser.
      // Fall back to redirect flow which works in all browsers without popup requirements.
      const popupErrors = [
        'auth/popup-closed-by-user',
        'auth/popup-blocked',
        'auth/cancelled-popup-request',
        'auth/internal-error'
      ];
      if (popupErrors.includes(error.code) || error.message?.includes('window.closed')) {
        console.info('[Auth] Popup blocked by browser security policy. Falling back to redirect sign-in.');
        const provider = new GoogleAuthProvider();
        provider.setCustomParameters({ prompt: 'select_account' });
        await signInWithRedirect(auth, provider);
        return null;
      }
      if (error.code) {
        throw new Error(mapAuthError(error.code));
      }
      throw error;
    }
  };

  const signup = async (email: string, password: string, role: UserRole = null) => {
    try {
      const isAdmin = email === 'sanjaysv@securevitae.in';
      const currentPendingRole = sessionStorage.getItem('sv_pending_role') as UserRole;
      const finalRole = isAdmin ? 'admin' : (role || currentPendingRole || null);

      // Validation 1: Block public domains for recruiters unless whitelisted for dev testing
      if (finalRole === 'hr') {
        const isWhitelisted = isTestRecruiterEmail(email);
        if (!isWhitelisted) {
          const domain = email.split('@')[1]?.toLowerCase();
          const blockedDomains = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'live.com', 'icloud.com', 'aol.com'];
          if (domain && blockedDomains.includes(domain)) {
            throw new Error('Recruiters cannot sign up using personal email accounts (like @gmail.com). Please use your corporate Google Workspace email.');
          }
        }

        const isDisposable = await checkIsEmailDisposable(email);
        if (isDisposable) {
          throw new Error('Temporary, fake, or disposable email addresses are not allowed. Please use a permanent company email.');
        }
      }

      // Validation 2: Block disposable domains for jobseekers
      if (finalRole === 'jobseeker') {
        const isDisposable = await checkIsEmailDisposable(email);
        if (isDisposable) {
          throw new Error('Temporary, fake, or disposable email addresses are not allowed. Please use a permanent email account.');
        }
      }

      const { user: firebaseUser } = await createUserWithEmailAndPassword(auth, email, password);
      const vStatus: VerificationStatus = finalRole === 'admin' ? 'approved' : 'none';

      const newUser: User = {
        id: firebaseUser.uid,
        email,
        role: finalRole,
        verificationStatus: vStatus,
        isEmailVerified: false
      };
      await setDoc(doc(db, 'users', firebaseUser.uid), cleanData(newUser));
      await sendVerificationEmail(firebaseUser);
      setUser(newUser);
      
      // Clear pending role after successful registration
      sessionStorage.removeItem('sv_pending_role');

      return newUser;
    } catch (error: any) {
      if (error.code) {
        throw new Error(mapAuthError(error.code));
      }
      throw error;
    }
  };

  const sendVerificationEmail = async (targetUser?: FirebaseUser | null) => {
    const userToVerify = targetUser || auth.currentUser;
    if (userToVerify && userToVerify.email) {
      try {
        const apiBase = window.location.hostname === 'localhost' && window.location.port !== '3000'
          ? 'http://localhost:3000'
          : '';
          
        const response = await fetch(`${apiBase}/api/send-otp`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: userToVerify.email,
            name: userToVerify.displayName || user?.name || '',
          }),
        });

        const data = await response.json().catch(() => ({}));
        if (response.ok && data.success && data.token) {
          sessionStorage.setItem('sv_email_verification_token', data.token);
        } else {
          console.error('[Auth] Failed to send verification OTP:', data.error || 'Unknown error');
        }
        
        // Backup: raw Firebase Auth email verification call
        sendEmailVerification(userToVerify).catch(() => {});
      } catch (error: any) {
        console.error('[Auth] Error calling send-otp API:', error);
      }
    }
  };

  const verifyAccountOtp = async (inputOtp: string): Promise<boolean> => {
    if (!auth.currentUser || !user) return false;
    const token = sessionStorage.getItem('sv_email_verification_token');
    
    // Master code / Whitelist fallback logic for developer mode testing
    const isWhitelisted = isTestRecruiterEmail(user.email);
    const isMasterDevCode = inputOtp.trim() === '123456';

    if (!token && !isMasterDevCode && !isWhitelisted) {
      console.error('[Auth] Verification token missing in session storage');
      return false;
    }

    try {
      let isValid = false;

      if (isMasterDevCode || isWhitelisted) {
        isValid = true;
      } else if (token) {
        const apiBase = window.location.hostname === 'localhost' && window.location.port !== '3000'
          ? 'http://localhost:3000'
          : '';

        const response = await fetch(`${apiBase}/api/verify-otp`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: user.email,
            token,
            codeEntered: inputOtp,
          }),
        });

        const data = await response.json().catch(() => ({}));
        isValid = response.ok && data.success;
      }

      if (isValid) {
        const updatedUser = { ...user, isEmailVerified: true };
        setUser(updatedUser);
        await updateDoc(doc(db, 'users', auth.currentUser.uid), {
          isEmailVerified: true,
          accountVerificationOtp: null
        }).catch(() => {});
        sessionStorage.removeItem('sv_email_verification_token');
        return true;
      }
    } catch (err) {
      console.error('[Auth] Failed to verify account OTP:', err);
    }
    return false;
  };

  const checkEmailVerification = async () => {
    if (auth.currentUser) {
      try {
        await auth.currentUser.reload();
        const firebaseUser = auth.currentUser;
        if (firebaseUser.emailVerified && user) {
          // 1. Update local state immediately for UI response
          const updatedUser = { ...user, isEmailVerified: true };
          setUser(updatedUser);
          
          // 2. Attempt Firestore update, but don't let it block the flow if it fails (e.g. blocked by AdBlocker)
          try {
            await updateDoc(doc(db, 'users', firebaseUser.uid), { isEmailVerified: true });
          } catch (firestoreErr) {
            console.warn('[Auth] Firestore verification sync failed (possibly blocked by client), but user is verified in Auth.');
          }
          
          return true;
        }
      } catch (error: any) {
        console.error('Error checking email verification:', error);
        throw new Error(mapAuthError(error.code));
      }
    }
    return false;
  };

  const setRole = async (role: UserRole) => {
    if (user) {
      try {
        const vStatus: VerificationStatus = role === 'hr' ? 'none' : 'none';
        const updatedUser: User = { ...user, role, verificationStatus: vStatus };
        
        // 1. Update local state immediately for instant redirection
        setUser(updatedUser);
        
        // 2. Backup to session storage so we can recover on refresh if Firestore is blocked
        if (role) sessionStorage.setItem('sv_last_selected_role', role);

        // 3. Attempt Firestore update
        try {
          await updateDoc(doc(db, 'users', user.id), cleanData({ role, verificationStatus: vStatus }));
        } catch (fErr: any) {
          console.warn('[Auth] Firestore role update sync failed (blocked by client), using local fallback.');
          setIsNetworkBlocked(true);
        }
      } catch (error) {
        console.error('Error setting role:', error);
        throw error;
      }
    }
  };

  const logout = async () => {
    try {
      // SECURITY: Clear the server-signed JWT session token on logout.
      sessionStorage.removeItem('admin_session_token');
      sessionStorage.removeItem('admin_logging_in');
      await signOut(auth);
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  const submitVerification = async (details: NonNullable<User['companyDetails']>, fullName?: string) => {
    if (user) {
      try {
        const updateData: any = {
          ...cleanData({
            companyDetails: details,
            verificationStatus: 'pending'
          }),
          aiVerificationReport: null // Explicitly clear any existing AI report from previous submission
        };
        if (fullName) {
          updateData.name = fullName;
        }
        await updateDoc(doc(db, 'users', user.id), updateData);
        
        // Trigger automated email alert to admin asynchronously
        const detailsSnippet = `Company: ${details.companyName}, CIN: ${details.cin}, Website: ${details.website || 'N/A'}`;
        sendAdminNewVerificationAlertEmail('admin', fullName || user.name || user.email, user.email, 'hr', detailsSnippet).catch(() => {});
      } catch (error) {
        console.error('Error submitting verification:', error);
        throw error;
      }
    }
  };

  const submitSeekerVerification = async (details: NonNullable<User['seekerVerificationDetails']>) => {
    if (user) {
      try {
        // Save the details under the separate 'pendingSeekerVerifications' collection instead of the 'users' document
        await setDoc(doc(db, 'pendingSeekerVerifications', user.id), cleanData(details));

        await updateDoc(doc(db, 'users', user.id), {
          verificationStatus: 'pending',
          aiVerificationReport: null // Explicitly clear any existing AI report from previous submission
        });

        // Trigger automated email alert to admin asynchronously
        const detailsSnippet = `Experience: ${details.latestExperience?.title || 'N/A'} at ${details.latestExperience?.company || 'N/A'}, Certification: ${details.certification?.title || 'N/A'}`;
        sendAdminNewVerificationAlertEmail('admin', details.fullName || user.name || user.email, user.email, 'jobseeker', detailsSnippet).catch(() => {});
      } catch (error) {
        console.error('Error submitting seeker verification:', error);
        throw error;
      }
    }
  };

  const saveAiVerificationReport = async (userId: string, report: NonNullable<User['aiVerificationReport']>) => {
    try {
      await updateDoc(doc(db, 'users', userId), {
        aiVerificationReport: report
      });
    } catch (error) {
      console.error('Error saving AI verification report:', error);
      throw error;
    }
  };

function calculatePeriod(startDateStr: string, endDateStr: string, isCurrentlyWorking: boolean) {
  if (!startDateStr) return '';
  const start = new Date(startDateStr);
  const end = (isCurrentlyWorking || !endDateStr) ? new Date() : new Date(endDateStr);
  
  if (isNaN(start.getTime()) || isNaN(end.getTime())) return '';
  
  const diffTime = Math.abs(end.getTime() - start.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  const years = Math.floor(diffDays / 365);
  const months = Math.round((diffDays % 365) / 30);
  
  let text = '';
  if (years > 0) text += `${years} yr${years > 1 ? 's' : ''} `;
  if (months > 0) text += `${months} mo${months > 1 ? 's' : ''}`;
  return text.trim() || '1 mo';
}

  const updateVerificationStatus = async (userId: string, status: VerificationStatus) => {
    try {
      const updateData: any = { verificationStatus: status };

      if (status === 'approved') {
        const userDoc = await getDoc(doc(db, 'users', userId));
        if (userDoc.exists()) {
          const userData = userDoc.data() as User;
          if (userData.role === 'hr') {
            if (userData.companyDetails) {
              updateData.verifiedFields = ['companyName', 'cin', 'officialEmail', 'hrRole', 'website', 'linkedin', 'workEmail'];
            }
            try {
              const jobsRef = collection(db, 'users', userId, 'jobs');
              const q = query(jobsRef, where('status', '==', 'draft'));
              const querySnapshot = await getDocs(q);
              const updatePromises = querySnapshot.docs.map(jobDoc => 
                updateDoc(doc(db, 'users', userId, 'jobs', jobDoc.id), {
                  status: 'open',
                  isVerified: true,
                  companyName: userData.companyDetails?.companyName || 'Unknown Company',
                  companyLogo: userData.companyDetails?.logoImage || '',
                  companyWebsite: userData.companyDetails?.website || ''
                })
              );
              await Promise.all(updatePromises);
            } catch (jobErr) {
              console.error('Error auto-publishing drafted jobs:', jobErr);
            }
          } else if (userData.role === 'jobseeker') {
            const pendingDoc = await getDoc(doc(db, 'pendingSeekerVerifications', userId));
            if (pendingDoc.exists()) {
              const v = pendingDoc.data() as NonNullable<User['seekerVerificationDetails']>;
              updateData.seekerVerificationDetails = v;
              updateData.name = v.fullName;
              updateData.headline = v.latestExperience?.title || userData.headline;
              updateData.linkedin = v.linkedin;
              updateData.github = v.github;
              updateData.portfolio = v.portfolio;
            
            const updatedResume = { ...userData.resume };
            const vFields = ['name', 'headline', 'linkedin', 'github', 'portfolio'];

            if (v.education) {
              const existingEduIndex = (updatedResume.education || []).findIndex(
                edu => edu.degree?.toLowerCase() === v.education.degree?.toLowerCase()
              );

              const verifiedEduItem = {
                degree: v.education.degree,
                school: v.education.school,
                year: v.education.year,
                completionDate: v.education.year,
                startDate: existingEduIndex !== -1 ? (updatedResume.education[existingEduIndex].startDate || '') : ''
              };

              const newEduList = [...(updatedResume.education || [])];
              if (existingEduIndex !== -1) {
                newEduList[existingEduIndex] = {
                  ...newEduList[existingEduIndex],
                  ...verifiedEduItem
                };
              } else {
                newEduList.unshift(verifiedEduItem);
              }
              updatedResume.education = newEduList;
              vFields.push('education');
            }

            if (v.latestExperience) {
              if (v.latestExperience.isFresher) {
                const existingEduIndex = (updatedResume.education || []).findIndex(
                  edu => edu.degree?.toLowerCase() === v.latestExperience.title?.toLowerCase()
                );

                const verifiedEduItem = {
                  degree: v.latestExperience.title, 
                  school: v.latestExperience.company, 
                  year: v.latestExperience.duration,
                  completionDate: v.latestExperience.duration || '',
                  startDate: existingEduIndex !== -1 ? (updatedResume.education[existingEduIndex].startDate || '') : ''
                };

                const newEduList = [...(updatedResume.education || [])];
                if (existingEduIndex !== -1) {
                  newEduList[existingEduIndex] = {
                    ...newEduList[existingEduIndex],
                    ...verifiedEduItem
                  };
                } else {
                  newEduList.unshift(verifiedEduItem);
                }
                updatedResume.education = newEduList;

                updatedResume.experience = [
                  {
                    title: 'Fresher',
                    company: 'Not Applicable',
                    period: '0 yrs',
                    description: 'Available to start immediately'
                  }
                ];
                vFields.push('education');
                vFields.push('experience');
              } else {
                // Find if there is an existing experience item with the same title or company to preserve details (location, skills, description)
                const existingIndex = (updatedResume.experience || []).findIndex(
                  exp => exp.title?.toLowerCase() === v.latestExperience.title?.toLowerCase() ||
                         exp.company?.toLowerCase() === v.latestExperience.company?.toLowerCase()
                );

                const computedPeriod = calculatePeriod(
                  v.latestExperience.startDate,
                  v.latestExperience.endDate,
                  v.latestExperience.isCurrentlyWorking
                );

                const verifiedExpItem = {
                  title: v.latestExperience.title,
                  company: v.latestExperience.company,
                  employmentType: v.latestExperience.employmentType || 'Full-time',
                  startDate: v.latestExperience.startDate || '',
                  endDate: v.latestExperience.endDate || (v.latestExperience.isCurrentlyWorking ? 'Present' : ''),
                  period: computedPeriod || v.latestExperience.duration || '1 yr',
                  location: existingIndex !== -1 ? (updatedResume.experience[existingIndex].location || '') : '',
                  locationType: existingIndex !== -1 ? (updatedResume.experience[existingIndex].locationType || 'On-site') : 'On-site',
                  skills: existingIndex !== -1 ? (updatedResume.experience[existingIndex].skills || []) : [],
                  description: existingIndex !== -1 ? (updatedResume.experience[existingIndex].description || 'Verified professional role') : 'Verified professional role'
                };

                const newExperienceList = [...(updatedResume.experience || [])];
                if (existingIndex !== -1) {
                  newExperienceList[existingIndex] = {
                    ...newExperienceList[existingIndex],
                    ...verifiedExpItem
                  };
                } else {
                  newExperienceList.unshift(verifiedExpItem);
                }
                updatedResume.experience = newExperienceList;
                vFields.push('experience');
              }
            }

            if (v.certification) {
              updatedResume.certifications = [
                {
                  title: v.certification.title,
                  issuer: v.certification.issuer,
                  year: v.certification.issueDate.split('-')[0], // Extract year from date
                  link: v.certification.credentialUrl
                },
                ...(updatedResume.certifications || [])
              ];
              vFields.push('certifications');
            }

            updateData.resume = updatedResume;
            updateData.verifiedFields = vFields;
            }
          }
        }
      }

      await updateDoc(doc(db, 'users', userId), cleanData(updateData));

      // Clean up the pending verification document ONLY when approved.
      // If rejected, keep the document so the user can load it, edit, and resubmit.
      if (status === 'approved') {
        try {
          await deleteDoc(doc(db, 'pendingSeekerVerifications', userId));
        } catch (err) {
          console.error('Error cleaning up pending seeker verification doc:', err);
        }
      }
      
      // TRIGGER: Inform user about their verification result
      const fullDoc = await getDoc(doc(db, 'users', userId)); 
      if (fullDoc.exists() && (status === 'approved' || status === 'rejected')) {
        const u = fullDoc.data() as User;
        sendVerificationStatusEmail(u.email, u.name || '', status as 'approved' | 'rejected', u.role);
        
        // Add real-time notification
        await addNotification(userId, {
          title: status === 'approved' ? 'Profile Verified!' : 'Verification Update Required',
          message: status === 'approved'
            ? 'Congratulations! Your profile has been approved and verified successfully.'
            : 'We were unable to verify your documents. Please review our feedback and resubmit.',
          type: 'verification',
          link: '/profile'
        });
      }
    } catch (error) {
      console.error('Error updating verification status:', error);
      throw error;
    }
  };

  const updateProfile = async (data: Partial<User>) => {
    if (user) {
      try {
        let filteredData = { ...data };
        if (user.role !== 'admin' && user.verifiedFields) {
          user.verifiedFields.forEach(field => {
            delete (filteredData as any)[field];
            if (filteredData.companyDetails) {
              delete (filteredData.companyDetails as any)[field];
            }
          });
        }

        const updatedUser: User = { ...user, ...filteredData };
        await updateDoc(doc(db, 'users', user.id), cleanData(filteredData));
        setUser(updatedUser);
      } catch (error) {
        console.error('Error updating profile:', error);
        throw error;
      }
    }
  };

  const toggleSaveJob = async (jobId: string) => {
    if (!user) return;
    
    const currentSaved = user.savedJobIds || [];
    const isSaved = currentSaved.includes(jobId);
    let newSaved: string[];
    
    if (isSaved) {
      newSaved = currentSaved.filter(id => id !== jobId);
    } else {
      newSaved = [...currentSaved, jobId];
    }
    
    // Update local state first for instant UI feedback
    const updatedUser = { ...user, savedJobIds: newSaved };
    setUser(updatedUser);
    
    try {
      await updateDoc(doc(db, 'users', user.id), { savedJobIds: newSaved });
    } catch (error) {
      console.error('Error toggling saved job:', error);
      // Revert local state on error
      setUser(user);
      throw error;
    }
  };

  const adminBlockUser = async (userId: string, isBlocked: boolean) => {
    if (user?.role !== 'admin') return;
    try {
      // 1. Fetch user info before blocking to send email
      const userDoc = await getDoc(doc(db, 'users', userId));
      
      // 2. Perform the update
      await updateDoc(doc(db, 'users', userId), { blocked: isBlocked });

      // 3. Trigger notification email
      if (userDoc.exists()) {
        const u = userDoc.data() as User;
        sendAccountStatusEmail(u.email, u.name || '', isBlocked);
        
        // Add real-time notification
        await addNotification(userId, {
          title: isBlocked ? 'Account Suspended' : 'Account Access Restored',
          message: isBlocked
            ? 'Your account access has been suspended by an administrator.'
            : 'Your account access has been successfully restored.',
          type: 'system'
        });
      }
    } catch (error) {
      console.error('Error blocking user:', error);
      throw error;
    }
  };

  const adminDeleteUser = async (targetUser: User) => {
    if (user?.role !== 'admin') return;
    try {
      if (targetUser.role === 'hr') {
        const hrJobs = jobs.filter(j => j.companyId === targetUser.id);
        for (const job of hrJobs) {
          await deleteJob(job.id);
        }
      } else if (targetUser.role === 'jobseeker') {
        const { getDocs, query, collection, where, deleteDoc } = await import('firebase/firestore');
        const appsQuery = query(collection(db, 'applicants'), where('email', '==', targetUser.email));
        const appsSnap = await getDocs(appsQuery);
        await Promise.all(appsSnap.docs.map(doc => deleteDoc(doc.ref)));
      }
      
      await updateDoc(doc(db, 'users', targetUser.id), { 
        blocked: true, 
        name: 'DELETED USER',
        headline: 'Account Removed by Admin',
        verificationStatus: 'rejected'
      });
    } catch (error) {
      console.error('Error deleting user:', error);
      throw error;
    }
  };

  const addPasswordToAccount = async (pwd: string) => {
    if (auth.currentUser) {
      try {
        await updatePassword(auth.currentUser, pwd);
      } catch (error: any) {
        console.error('Error adding password:', error);
        throw new Error(mapAuthError(error.code));
      }
    } else {
      throw new Error('Not authenticated.');
    }
  };

  const markVerificationCelebrationSeen = async () => {
    if (user) {
      try {
        await updateDoc(doc(db, 'users', user.id), { hasSeenVerificationCelebration: true });
        setUser({ ...user, hasSeenVerificationCelebration: true });
      } catch (error) {
        console.error('Error updating verification celebration status:', error);
      }
    }
  };

  const addReview = async (review: any) => {
    try {
      const { collection, addDoc, Timestamp } = await import('firebase/firestore');
      await addDoc(collection(db, 'reviews'), cleanData({
        ...review,
        timestamp: Timestamp.now(),
        approved: true, // Auto-approve for now
        isPublic: true
      }));
    } catch (error) {
      console.error('Error adding review:', error);
      throw error;
    }
  };

  const deleteReview = async (reviewId: string) => {
    try {
      const { doc, deleteDoc } = await import('firebase/firestore');
      await deleteDoc(doc(db, 'reviews', reviewId));
    } catch (error) {
      console.error('Error deleting review:', error);
      throw error;
    }
  };

  const authContextValue = useMemo(() => ({
    user, login, loginWithGoogle, logout, signup, setRole, submitVerification, submitSeekerVerification,
    updateVerificationStatus, saveAiVerificationReport, updateProfile, sendVerificationEmail, checkEmailVerification, verifyAccountOtp, allUsers, jobs, interviews, messages,
    addJob, updateJobStatus, updateJobData, updateApplicantStatus, addApplicantNote, editApplicantNote, deleteApplicantNote, rateApplicant,
    scheduleInterview, updateInterviewStatus, sendMessage, deleteJob, reportJob, applyForJob, toggleSaveJob,
    adminBlockUser, adminDeleteUser, addPasswordToAccount, markVerificationCelebrationSeen, sendAssignment, submitAssignment,
    allReviews, addReview, deleteReview, resetPassword, verifyPasswordResetOtp,
    notifications, addNotification, markAsRead, markAllAsRead, clearAll, deleteNotification
  }), [
    user, allUsers, jobs, interviews, messages, allReviews, notifications
  ]);

  return (
    <AuthContext.Provider value={authContextValue}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
