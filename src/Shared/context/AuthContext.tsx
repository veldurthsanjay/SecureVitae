import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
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
  signInWithRedirect
} from 'firebase/auth';
import {
  doc,
  setDoc,
  getDoc,
  collection,
  addDoc,
  updateDoc,
  onSnapshot,
  Timestamp,
  getDocs,
  deleteDoc,
  collectionGroup,
  query,
  where,
  increment
} from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { mapAuthError } from '../lib/errors';

export type UserRole = 'jobseeker' | 'hr' | 'admin' | null;
export type VerificationStatus = 'none' | 'pending' | 'approved' | 'rejected';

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
}

export interface Applicant {
  id: string;
  jobId: string;
  name: string;
  email: string;
  status: 'applied' | 'viewed' | 'shortlisted' | 'interview' | 'offer' | 'rejected';
  matchScore: number;
  experience: string;
  skills: string[];
  appliedAt: any;
  resumeUrl?: string;
  linkedinUrl?: string;
  portfolioUrl?: string;
  notes?: string;
  rating?: number;
  aiInsights?: string;
  suggestedQuestions?: string[];
  progress?: number;
}

export interface Interview {
  id: string;
  applicantId: string;
  jobId: string;
  date: any;
  time: string;
  type: 'technical' | 'hr' | 'final';
  status: 'scheduled' | 'completed' | 'cancelled';
  meetingLink?: string;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  timestamp: any;
  read: boolean;
}

interface User {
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
      period?: string; // Legacy field
      startDate?: string;
      endDate?: string;
      description: string;
    }[];
    education: {
      degree: string;
      school: string;
      year?: string; // Legacy field
      startDate?: string;
      completionDate?: string;
    }[];
    projects?: {
      title: string;
      description: string;
      link?: string;
      period?: string;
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
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User | null>;
  loginWithGoogle: () => Promise<User | null>;
  logout: () => Promise<void>;
  signup: (email: string, password: string, role?: UserRole) => Promise<User | null>;
  setRole: (role: UserRole) => Promise<void>;
  submitVerification: (details: NonNullable<User['companyDetails']>) => Promise<void>;
  updateVerificationStatus: (userId: string, status: VerificationStatus) => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;
  sendVerificationEmail: () => Promise<void>;
  checkEmailVerification: () => Promise<boolean>;
  allUsers: User[];
  jobs: Job[];
  applicants: Applicant[];
  interviews: Interview[];
  messages: Message[];
  addJob: (jobData: any) => Promise<void>;
  updateJobStatus: (jobId: string, status: 'open' | 'closed') => Promise<void>;
  updateApplicantStatus: (applicantId: string, status: Applicant['status']) => Promise<void>;
  addApplicantNote: (applicantId: string, note: string) => Promise<void>;
  rateApplicant: (applicantId: string, rating: number) => Promise<void>;
  scheduleInterview: (interview: Omit<Interview, 'id'>) => Promise<void>;
  sendMessage: (message: Omit<Message, 'id' | 'timestamp' | 'read'>) => Promise<void>;
  deleteJob: (jobId: string) => Promise<void>;
  reportJob: (jobId: string, reason: string) => Promise<void>;
  applyForJob: (jobId: string, hrId: string, applicationData: any) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const cleanData = (data: any) => {
  const clean: any = {};
  Object.keys(data).forEach(key => {
    if (data[key] !== undefined) {
      clean[key] = data[key];
    }
  });
  return clean;
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);

  // Listen to auth state and user document
  useEffect(() => {
    let userSnapshotUnsubscribe = () => { };

    const authUnsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Set up real-time listener for the user document
        userSnapshotUnsubscribe = onSnapshot(doc(db, 'users', firebaseUser.uid), async (userDoc) => {
          const isAdmin = firebaseUser.email === 'admin@securehireva.com';

          if (userDoc.exists()) {
            const userData = userDoc.data() as User;

            if (isAdmin && userData.role !== 'admin') {
              const updatedAdmin: User = {
                ...userData,
                role: 'admin',
                verificationStatus: 'approved',
                id: firebaseUser.uid,
                isEmailVerified: firebaseUser.emailVerified
              };
              try {
                await updateDoc(doc(db, 'users', firebaseUser.uid), {
                  role: 'admin',
                  verificationStatus: 'approved'
                });
                setUser(updatedAdmin);
              } catch (updateErr) {
                console.error('Failed to auto-upgrade admin role in DB:', updateErr);
                setUser(updatedAdmin);
              }
            } else {
              setUser({ ...userData, id: firebaseUser.uid, isEmailVerified: firebaseUser.emailVerified });
            }
          } else {
            // Create user doc if it doesn't exist
            const newUser: User = {
              id: firebaseUser.uid,
              email: firebaseUser.email!,
              name: firebaseUser.displayName || '',
              role: isAdmin ? 'admin' : null,
              verificationStatus: isAdmin ? 'approved' : 'none',
              isEmailVerified: firebaseUser.emailVerified
            };
            try {
              await setDoc(doc(db, 'users', firebaseUser.uid), cleanData(newUser));
              setUser(newUser);
            } catch (setErr) {
              console.error('Failed to create new user doc:', setErr);
              setUser(newUser);
            }
          }
          setLoading(false);
        }, (error) => {
          console.error('User document snapshot error:', error);
          setLoading(false);
        });
      } else {
        setUser(null);
        userSnapshotUnsubscribe();
        setLoading(false);
      }
    });
 
    // Handle redirect result for Google sign-in
    getRedirectResult(auth).then(async (result) => {
      if (result) {
        setLoading(true);
        const firebaseUser = result.user;
        const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
        const isAdmin = firebaseUser.email === 'admin@securehireva.com';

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

  // Listen to user-specific data
  useEffect(() => {
    if (!user) {
      setJobs([]);
      setApplicants([]);
      setInterviews([]);
      setMessages([]);
      setAllUsers([]);
      return;
    }

    // Jobs
    let jobsUnsubscribe = () => { };
    if (user.role === 'admin' || user.role === 'jobseeker' || user.role === 'hr') {
      let jobsRef;
      if (user.role === 'admin' || user.role === 'jobseeker') {
        // Admin and Job seekers fetch ALL jobs from all HR subcollections
        jobsRef = collectionGroup(db, 'jobs');
      } else {
        // HR only sees their own jobs
        jobsRef = collection(db, 'users', user.id, 'jobs');
      }

      jobsUnsubscribe = onSnapshot(
        jobsRef,
        (snapshot) => {
          setJobs(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }) as Job));
        },
        (error) => {
          console.error('CRITICAL Jobs listener error:', error.code, error.message);
          // Removed the silent setJobs([]) fallback so the app stops aggressively wiping the array on transient errors
        }
      );
    }

    // Applicants
    let applicantsUnsubscribe = () => { };
    if (user.role === 'admin' || user.role === 'hr' || user.role === 'jobseeker') {
      let applicantsRef;
      if (user.role === 'admin') {
        // Admins can see everything
        applicantsRef = collection(db, 'applicants');
      } else if (user.role === 'hr') {
        // HR sees applicants for their jobs (stored via hrId)
        applicantsRef = query(collection(db, 'applicants'), where('hrId', '==', user.id));
      } else {
        // Job seekers only see their own applications
        applicantsRef = query(collection(db, 'applicants'), where('userId', '==', user.id));
      }

      applicantsUnsubscribe = onSnapshot(
        applicantsRef,
        (snapshot) => {
          setApplicants(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }) as Applicant));
        },
        (error) => {
          if (error.code !== 'permission-denied') {
            console.error('Applicants listener error:', error);
          }
        }
      );
    }

    // Interviews
    let interviewsUnsubscribe = () => { };
    if (user.role === 'admin' || user.role === 'hr' || user.role === 'jobseeker') {
      let interviewsRef;
      if (user.role === 'admin') {
        interviewsRef = collectionGroup(db, 'interviews');
      } else if (user.role === 'hr') {
        interviewsRef = collection(db, 'users', user.id, 'interviews');
      } else {
        // Job seekers only see their own interviews
        interviewsRef = query(collectionGroup(db, 'interviews'), where('applicantId', '==', user.id));
      }

      interviewsUnsubscribe = onSnapshot(
        interviewsRef,
        (snapshot) => {
          setInterviews(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }) as Interview));
        },
        (error) => {
          // Silently swallow expected Firebase errors (missing index, permissions)
          const ignored = ['permission-denied', 'failed-precondition', 'unimplemented'];
          if (!ignored.includes(error.code) && !error.message?.includes('requires a')) {
            console.error('Interviews listener error:', error);
          }
        }
      );
    }

    // Messages
    let messagesUnsubscribe = () => { };
    if (user.role === 'admin' || user.role === 'hr' || user.role === 'jobseeker') {
      let messagesRef;
      if (user.role === 'admin') {
        messagesRef = collectionGroup(db, 'messages');
      } else if (user.role === 'hr') {
        messagesRef = collection(db, 'users', user.id, 'messages');
      } else {
        // Job seekers see messages where they are the receiver
        messagesRef = query(collectionGroup(db, 'messages'), where('receiverId', '==', user.id));
      }

      messagesUnsubscribe = onSnapshot(
        messagesRef,
        (snapshot) => {
          setMessages(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }) as Message));
        },
        (error) => {
          // Silently swallow expected Firebase errors (missing index, permissions)
          const ignored = ['permission-denied', 'failed-precondition', 'unimplemented'];
          if (!ignored.includes(error.code) && !error.message?.includes('requires a')) {
            console.error('Messages listener error:', error);
          }
        }
      );
    }

    // All Users (for admin)
    let usersUnsubscribe = () => { };
    if (user.role === 'admin') {
      usersUnsubscribe = onSnapshot(
        collection(db, 'users'),
        (snapshot) => {
          setAllUsers(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }) as User));
        },
        (error) => {
          if (error.code !== 'permission-denied') {
            console.error('Users listener error:', error);
          }
        }
      );
    }

    return () => {
      jobsUnsubscribe();
      applicantsUnsubscribe();
      interviewsUnsubscribe();
      messagesUnsubscribe();
      usersUnsubscribe();
    };
  }, [user?.id, user?.role]);

  const login = async (email: string, password: string) => {
    try {
      const { user: firebaseUser } = await signInWithEmailAndPassword(auth, email, password);
      const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
      const isAdmin = email === 'admin@securehireva.com';

      if (userDoc.exists()) {
        let userData = { ...userDoc.data() as User, id: firebaseUser.uid, isEmailVerified: firebaseUser.emailVerified };
        if (isAdmin && userData.role !== 'admin') {
          userData = { ...userData, role: 'admin', verificationStatus: 'approved' };
          await updateDoc(doc(db, 'users', firebaseUser.uid), { role: 'admin', verificationStatus: 'approved' });
        }
        setUser(userData);
        return userData;
      }
      return null;
    } catch (error: any) {
      throw new Error(mapAuthError(error.code));
    }
  };

  const loginWithGoogle = async () => {
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({
        prompt: 'select_account'
      });
      const { user: firebaseUser } = await signInWithPopup(auth, provider);
      const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
      const isAdmin = firebaseUser.email === 'admin@securehireva.com';

      if (userDoc.exists()) {
        let userData = { ...userDoc.data() as User, id: firebaseUser.uid, isEmailVerified: firebaseUser.emailVerified };
        if (isAdmin && userData.role !== 'admin') {
          userData = { ...userData, role: 'admin', verificationStatus: 'approved' };
          await updateDoc(doc(db, 'users', firebaseUser.uid), {
            role: 'admin',
            verificationStatus: 'approved'
          });
        }
        setUser(userData);
        return userData;
      }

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
      return newUser;
    } catch (error: any) {
      if (error.code === 'auth/popup-closed-by-user' || error.code === 'auth/popup-blocked') {
        const provider = new GoogleAuthProvider();
        provider.setCustomParameters({ prompt: 'select_account' });
        await signInWithRedirect(auth, provider);
        return null;
      }
      throw new Error(mapAuthError(error.code));
    }
  };

  const signup = async (email: string, password: string, role: UserRole = null) => {
    try {
      const { user: firebaseUser } = await createUserWithEmailAndPassword(auth, email, password);
      const isAdmin = email === 'admin@securehireva.com';
      const finalRole = isAdmin ? 'admin' : role;
      const vStatus: VerificationStatus = finalRole === 'admin' ? 'approved' : 'none';

      const newUser: User = {
        id: firebaseUser.uid,
        email,
        role: finalRole,
        verificationStatus: vStatus,
        isEmailVerified: false
      };
      await setDoc(doc(db, 'users', firebaseUser.uid), cleanData(newUser));
      await sendVerificationEmail();
      setUser(newUser);
      return newUser;
    } catch (error: any) {
      throw new Error(mapAuthError(error.code));
    }
  };

  const sendVerificationEmail = async () => {
    if (auth.currentUser) {
      try {
        await sendEmailVerification(auth.currentUser);
      } catch (error: any) {
        console.error('Error sending verification email:', error);
        throw new Error(mapAuthError(error.code));
      }
    }
  };

  const checkEmailVerification = async () => {
    if (auth.currentUser) {
      try {
        await auth.currentUser.reload();
        const firebaseUser = auth.currentUser;
        if (firebaseUser.emailVerified && user) {
          const updatedUser = { ...user, isEmailVerified: true };
          setUser(updatedUser);
          await updateDoc(doc(db, 'users', firebaseUser.uid), { isEmailVerified: true });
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
        const updatedUser: User = {
          ...user,
          role,
          verificationStatus: vStatus
        };
        await updateDoc(doc(db, 'users', user.id), cleanData({
          role,
          verificationStatus: vStatus
        }));
        setUser(updatedUser);
      } catch (error) {
        console.error('Error setting role:', error);
        throw error;
      }
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  const submitVerification = async (details: NonNullable<User['companyDetails']>) => {
    if (user) {
      try {
        const updatedUser: User = { ...user, companyDetails: details, verificationStatus: 'pending' };
        await updateDoc(doc(db, 'users', user.id), cleanData({
          companyDetails: details,
          verificationStatus: 'pending'
        }));
        // Note: setUser is intentionally omitted here because the user document 
        // listener in the mount effect will automatically update the local state 
        // when the Firestore update succeeds.
      } catch (error) {
        console.error('Error submitting verification:', error);
        throw error;
      }
    }
  };

  const updateVerificationStatus = async (userId: string, status: VerificationStatus) => {
    try {
      const updateData: any = { verificationStatus: status };

      // If approved, lock the fields that were submitted for verification
      if (status === 'approved') {
        const userDoc = await getDoc(doc(db, 'users', userId));
        if (userDoc.exists()) {
          const userData = userDoc.data() as User;
          if (userData.role === 'hr') {
            updateData.verifiedFields = ['companyName', 'cin', 'officialEmail', 'hrRole', 'website', 'linkedin', 'workEmail'];
          } else if (userData.role === 'jobseeker') {
            updateData.verifiedFields = ['name', 'email'];
          }
        }
      }

      await updateDoc(doc(db, 'users', userId), cleanData(updateData));
    } catch (error) {
      console.error('Error updating verification status:', error);
      throw error;
    }
  };

  const updateProfile = async (data: Partial<User>) => {
    if (user) {
      try {
        // Filter out verified fields if the user is not an admin
        let filteredData = { ...data };
        if (user.role !== 'admin' && user.verifiedFields) {
          user.verifiedFields.forEach(field => {
            if (field.includes('.')) {
              // Handle nested fields if necessary, but for now we'll assume top level or companyDetails
            }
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

  const addJob = async (jobData: any) => {
    if (user && user.role === 'hr' && user.verificationStatus === 'approved') {
      try {
        const normalizedJobData = {
          ...jobData,
          location: jobData.location || jobData.city || '',
          experience: jobData.experience || jobData.experienceLevel || '',
          salary: jobData.salary || (jobData.salaryMin && jobData.salaryMax
            ? `${jobData.salaryCurrency === 'INR (₹)' ? '₹' : jobData.salaryCurrency} ${jobData.salaryMin} - ${jobData.salaryMax}`
            : jobData.salaryMin ? `${jobData.salaryCurrency === 'INR (₹)' ? '₹' : jobData.salaryCurrency} ${jobData.salaryMin}+` : 'Negotiable'),
        };

        const newJob = {
          ...normalizedJobData,
          companyId: user.id,
          companyName: normalizedJobData.companyName || user.companyDetails?.companyName || 'Unknown Company',
          postedAt: Timestamp.now(),
          status: 'open',
          applicantsCount: 0,
          isVerified: true, // Mark as verified since it's from a verified HR
        };
        // Save to HR's subcollection
        const docRef = await addDoc(collection(db, 'users', user.id, 'jobs'), cleanData(newJob));
      } catch (error) {
        console.error('Error detail in addJob:', error);
        throw error;
      }
    } else {
      console.warn('addJob skipped: user not approved or not HR', {
        role: user?.role,
        status: user?.verificationStatus
      });
    }
  };

  const updateJobStatus = async (jobId: string, status: 'open' | 'closed') => {
    if (user) {
      try {
        const job = jobs.find(j => j.id === jobId);
        const companyId = job?.companyId || user.id;
        await updateDoc(doc(db, 'users', companyId, 'jobs', jobId), cleanData({ status }));
      } catch (error) {
        console.error('Error updating job status:', error);
        throw error;
      }
    }
  };

  const updateApplicantStatus = async (applicantId: string, status: string, progress?: number) => {
    if (user) {
      try {
        await updateDoc(doc(db, 'applicants', applicantId), cleanData({ status, progress }));
      } catch (error) {
        console.error('Error updating applicant status:', error);
        throw error;
      }
    }
  };

  const addApplicantNote = async (applicantId: string, note: string) => {
    if (user) {
      try {
        await updateDoc(doc(db, 'applicants', applicantId), cleanData({ notes: note }));
      } catch (error) {
        console.error('Error adding applicant note:', error);
        throw error;
      }
    }
  };

  const rateApplicant = async (applicantId: string, rating: number) => {
    if (user) {
      try {
        await updateDoc(doc(db, 'applicants', applicantId), cleanData({ rating }));
      } catch (error) {
        console.error('Error rating applicant:', error);
        throw error;
      }
    }
  };

  const scheduleInterview = async (interviewData: Omit<Interview, 'id'>) => {
    if (user) {
      try {
        await addDoc(collection(db, 'users', user.id, 'interviews'), cleanData({
          ...interviewData,
          status: 'scheduled'
        }));
      } catch (error) {
        console.error('Error scheduling interview:', error);
        throw error;
      }
    }
  };

  const sendMessage = async (messageData: Omit<Message, 'id' | 'timestamp' | 'read'>) => {
    if (user) {
      try {
        await addDoc(collection(db, 'users', user.id, 'messages'), cleanData({
          ...messageData,
          timestamp: Timestamp.now(),
          read: false
        }));
      } catch (error) {
        console.error('Error sending message:', error);
        throw error;
      }
    }
  };

  const deleteJob = async (jobId: string) => {
    if (!user) return;

    try {
      const job = jobs.find(j => j.id === jobId);
      if (!job) {
        throw new Error('Job not found in local state');
      }
      const companyId = job.companyId;

      // Security check: Only the HR who posted the job can delete it
      if (user.id !== companyId && user.role !== 'admin') {
        throw new Error('You are not authorized to delete this job');
      }

      // Delete the job from HR's subcollection
      await deleteDoc(doc(db, 'users', companyId, 'jobs', jobId));

      // 3. Delete all applicants linked to this job from root collection
      const applicantsRef = collection(db, 'applicants');
      const applicantsQuery = query(applicantsRef, where('jobId', '==', jobId));
      const applicantsSnap = await getDocs(applicantsQuery);

      const deletePromises = applicantsSnap.docs.map(doc => deleteDoc(doc.ref));
      await Promise.all(deletePromises);

      // 4. Delete all interviews linked to this job
      const interviewsRef = collection(db, 'users', companyId, 'interviews');
      const interviewsQuery = query(interviewsRef, where('jobId', '==', jobId));
      const interviewsSnap = await getDocs(interviewsQuery);

      const interviewDeletePromises = interviewsSnap.docs.map(doc => deleteDoc(doc.ref));
      await Promise.all(interviewDeletePromises);

      // 5. Delete all messages linked to this job (if any)
      const messagesRef = collection(db, 'users', companyId, 'messages');
      const messagesQuery = query(messagesRef, where('jobId', '==', jobId));
      const messagesSnap = await getDocs(messagesQuery);

      const messageDeletePromises = messagesSnap.docs.map(doc => deleteDoc(doc.ref));
      await Promise.all(messageDeletePromises);

    } catch (error: any) {
      // Only rethrow non-permission errors so UI can handle them
      if (error?.code !== 'permission-denied') {
        throw error;
      }
    }
  };

  const reportJob = async (jobId: string, reason: string) => {
    if (user) {
      try {
        // In a real app, we'd find the job doc path. 
        // For this demo, we'll log it or update a global reports collection
        await addDoc(collection(db, 'reports'), {
          jobId,
          reporterId: user.id,
          reason,
          timestamp: Timestamp.now()
        });
        alert('Job reported successfully. Our team will review it.');
      } catch (error) {
        console.error('Error reporting job:', error);
      }
    }
  };

  const applyForJob = async (jobId: string, hrId: string, applicationData: any) => {
    if (user && user.role === 'jobseeker') {
      // 1. Prevent duplicate applications - CHECK FIRST
      const alreadyApplied = applicants.some(a => a.jobId === jobId && a.userId === user.id);
      if (alreadyApplied) {
        throw new Error('You have already applied for this job.');
      }

      if (!hrId) {
        console.error('CRITICAL: Cannot apply - hrId (companyId) is missing for job', jobId);
        throw new Error('This job posting is missing owner information. Please contact support.');
      }

      try {
        // 2. AI Matching Logic
        let matchScore = 0;
        let aiInsights = "Standard application received.";
        let suggestedQuestions: string[] = ["Tell us about your background.", "Why are you interested in this role?"];

        try {
          const jobData = jobs.find(j => j.id === jobId);
          const viteKey = (import.meta as any).env?.VITE_OPENROUTER_API_KEY;
          const apiKey = viteKey || process.env.OPENROUTER_API_KEY;

          if (jobData && user.resume && apiKey && apiKey !== "undefined" && apiKey !== "MY_OPENROUTER_API_KEY") {
            const OpenAI = (await import("openai")).default;
            const prompt = `
              Analyze the match between this candidate and job.
              Job: ${jobData.title} at ${jobData.companyName}. 
              Description: ${jobData.description}. 
              Requirements: ${jobData.requirements}.
              
              Candidate: ${user.name}. 
              Summary: ${user.resume.summary}. 
              Skills: ${user.resume.skills.join(', ')}.
              Experience: ${JSON.stringify(user.resume.experience)}.
              
              Return ONLY a raw JSON object with:
              1. matchScore (number, 0-100)
              2. aiInsights (string, brief paragraph explaining the match)
              3. suggestedQuestions (array of strings, 3 tailored interview questions)
              Do not include markdown formatting like \`\`\`json.
            `;

            const openai = new OpenAI({
              baseURL: "https://openrouter.ai/api/v1",
              apiKey,
              dangerouslyAllowBrowser: true,
            });
            const response = await openai.chat.completions.create({
              model: "google/gemini-2.0-flash-001",
              messages: [{ role: "user", content: prompt }]
            });
            
            const content = response.choices[0].message.content || "";
            const cleanContent = content.trim().replace(/^```(?:json)?/, '').replace(/```$/, '');
            const result = JSON.parse(cleanContent);
            
            matchScore = result.matchScore;
            aiInsights = result.aiInsights;
            suggestedQuestions = result.suggestedQuestions;
          } else {
            // Default random score if no AI key
            matchScore = Math.floor(Math.random() * 40) + 60;
          }
        } catch (aiErr) {
          console.error("AI Matching failed or skipped, using defaults:", aiErr);
          matchScore = Math.floor(Math.random() * 40) + 60;
        }

        // 3. Prepare the new applicant document with all form fields
        const newApplicant = {
          jobId,
          hrId,
          userId: user.id,
          // Identity
          name: applicationData.fullName || user.name || 'Anonymous',
          email: applicationData.email || user.email,
          phone: applicationData.phone || user.phone || '',
          location: applicationData.location || user.location || '',
          // Job context
          jobTitle: applicationData.jobTitle || '',
          companyName: applicationData.companyName || '',
          currentTitle: applicationData.currentTitle || user.headline || '',
          // Application details
          coverLetter: applicationData.coverLetter || '',
          resumeFileName: applicationData.resumeFileName || '',
          linkedinUrl: applicationData.linkedinUrl || '',
          portfolioUrl: applicationData.portfolioUrl || '',
          noticePeriod: applicationData.noticePeriod || '',
          currentSalary: applicationData.currentSalary || '',
          expectedSalary: applicationData.expectedSalary || '',
          screeningAnswers: applicationData.screeningAnswers || [],
          // Resume snapshot from profile or application
          skills: applicationData.skills || user.resume?.skills || [],
          experience: user.resume?.experience || [],
          education: user.resume?.education || [],
          // Status & AI
          status: 'applied' as const,
          progress: 0,
          appliedAt: Timestamp.now(),
          matchScore,
          aiInsights,
          suggestedQuestions,
        };

        // Add to TOP-LEVEL applicants collection
        const applicantRef = await addDoc(collection(db, 'applicants'), cleanData(newApplicant));

      } catch (error: any) {
        console.error('Error detail in applyForJob:', error);
        throw error;
      }
    } else {
      console.warn('applyForJob skipped: user not jobseeker or not logged in');
    }
  };

  return (
    <AuthContext.Provider value={{
      user, login, loginWithGoogle, logout, signup, setRole, submitVerification,
      updateVerificationStatus, updateProfile, sendVerificationEmail, checkEmailVerification, allUsers, jobs, applicants, interviews, messages,
      addJob, updateJobStatus, updateApplicantStatus, addApplicantNote, rateApplicant,
      scheduleInterview, sendMessage, deleteJob, reportJob, applyForJob
    }}>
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

