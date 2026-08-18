import { useState, useEffect } from 'react';
import { collection, collectionGroup, onSnapshot, addDoc, updateDoc, deleteDoc, doc, Timestamp, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import type { UserRole, VerificationStatus, Job, Applicant, Interview, Message } from '../../context/AuthContext';
// Temporary interface until we export it from AuthContext
export interface User {
  id: string;
  email: string;
  name?: string;
  role: UserRole;
  verificationStatus?: VerificationStatus;
  companyDetails?: any;
  verifiedFields?: string[];
  phone?: string;
  location?: string;
  headline?: string;
  isEmailVerified: boolean;
  resume?: any;
  linkedin?: string;
  github?: string;
  portfolio?: string;
}

const cleanData = (data: any) => {
  const clean: any = {};
  Object.keys(data).forEach(key => {
    if (data[key] !== undefined) {
      clean[key] = data[key];
    }
  });
  return clean;
};

import { useToast } from '../../context/ToastContext';

export function useJobsProvider(user: User | null) {
  const { success: showToastSuccess } = useToast();
  const [jobs, setJobs] = useState<Job[]>([]);

  useEffect(() => {
    if (!user) {
      setJobs([]);
      return;
    }

    let jobsUnsubscribe = () => { };
    if (user.role === 'admin' || user.role === 'jobseeker' || user.role === 'hr') {
      let jobsRef;
      if (user.role === 'admin' || user.role === 'jobseeker') {
        jobsRef = collectionGroup(db, 'jobs');
      } else {
        jobsRef = collection(db, 'users', user.id, 'jobs');
      }

      jobsUnsubscribe = onSnapshot(
        jobsRef,
        (snapshot) => {
          let mappedJobs = snapshot.docs.map(doc => {
            const data = doc.data();
            const pathParts = doc.ref.path.split('/');
            // path is like users/{userId}/jobs/{jobId}
            const extractedCompanyId = pathParts.length >= 2 ? pathParts[1] : undefined;
            return {
              ...data,
              id: doc.id,
              companyId: data.companyId || extractedCompanyId
            } as Job;
          });

          if (user.role === 'jobseeker') {
            mappedJobs = mappedJobs.filter(j => j.status === 'open' && j.isVerified === true);
          }

          setJobs(mappedJobs);
        },
        (error) => {
          console.error('CRITICAL Jobs listener error:', error.code, error.message);
        }
      );
    }

    return () => {
      jobsUnsubscribe();
    };
  }, [user?.id, user?.role]);

  const addJob = async (jobData: any) => {
    if (user && user.role === 'hr') {
      try {
        const normalizedJobData = {
          ...jobData,
          location: jobData.location || jobData.city || '',
          experience: jobData.experience || jobData.experienceLevel || '',
          salary: jobData.salary || (jobData.salaryMin && jobData.salaryMax
            ? `${jobData.salaryCurrency === 'INR (₹)' ? '₹' : jobData.salaryCurrency} ${jobData.salaryMin} - ${jobData.salaryMax}`
            : jobData.salaryMin ? `${jobData.salaryCurrency === 'INR (₹)' ? '₹' : jobData.salaryCurrency} ${jobData.salaryMin}+` : 'Negotiable'),
        };

        const isApproved = user.verificationStatus === 'approved';

        const calculatedExpiresAt = normalizedJobData.isWalkIn
          ? normalizedJobData.walkInDate
          : (normalizedJobData.deadline ? normalizedJobData.deadline.split('T')[0] : null);

        const newJob = {
          ...normalizedJobData,
          companyId: user.id,
          companyName: normalizedJobData.companyName || user.companyDetails?.companyName || 'Unknown Company',
          companyLogo: user.companyDetails?.logoImage || '',
          postedAt: Timestamp.now(),
          expiresAt: calculatedExpiresAt,
          status: isApproved ? 'open' : 'draft',
          applicantsCount: 0,
          isVerified: isApproved,
        };
        await addDoc(collection(db, 'users', user.id, 'jobs'), cleanData(newJob));

        if (newJob.status === 'open') {
          try {
            const usersQuery = query(collection(db, 'users'), where('role', '==', 'jobseeker'));
            const usersSnap = await getDocs(usersQuery);
            const jobSkills = newJob.skills || [];
            
            usersSnap.docs.forEach(async (candidateDoc) => {
              const candidateData = candidateDoc.data();
              const candidateSkills = candidateData.resume?.skills || [];
              
              const isMatch = jobSkills.length === 0 || jobSkills.some((skill: string) => 
                candidateSkills.some((cSkill: string) => cSkill.toLowerCase().includes(skill.toLowerCase()))
              );
              
              if (isMatch) {
                await addDoc(collection(db, 'users', candidateDoc.id, 'notifications'), {
                  title: 'New Matching Job Posted!',
                  message: `${newJob.companyName} is hiring for ${newJob.title}. Matches your profile!`,
                  type: 'application',
                  read: false,
                  timestamp: Timestamp.now(),
                  link: '/jobs'
                });
              }
            });
          } catch (notifErr) {
            console.error('Failed to send job alerts to candidates:', notifErr);
          }
        }
      } catch (error) {
        console.error('Error detail in addJob:', error);
        throw error;
      }
    } else {
      console.warn('addJob skipped: user not HR', {
        role: user?.role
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

  const updateJobData = async (jobId: string, updatedFields: any) => {
    if (user) {
      try {
        const job = jobs.find(j => j.id === jobId);
        const companyId = job?.companyId || user.id;
        await updateDoc(doc(db, 'users', companyId, 'jobs', jobId), cleanData(updatedFields));
      } catch (error) {
        console.error('Error updating job data:', error);
        throw error;
      }
    }
  };

  const deleteJob = async (jobId: string) => {
    if (!user) return;
    try {
      const job = jobs.find(j => j.id === jobId);
      if (!job) throw new Error('Job not found in local state');
      const companyId = job.companyId;

      if (user.id !== companyId && user.role !== 'admin') {
        throw new Error('You are not authorized to delete this job');
      }

      await deleteDoc(doc(db, 'users', companyId, 'jobs', jobId));

      const applicantsQuery = query(collection(db, 'applicants'), where('jobId', '==', jobId));
      const applicantsSnap = await getDocs(applicantsQuery);
      await Promise.all(applicantsSnap.docs.map(doc => deleteDoc(doc.ref)));

      const interviewsQuery = query(collection(db, 'users', companyId, 'interviews'), where('jobId', '==', jobId));
      const interviewsSnap = await getDocs(interviewsQuery);
      await Promise.all(interviewsSnap.docs.map(doc => deleteDoc(doc.ref)));

      const messagesQuery = query(collection(db, 'users', companyId, 'messages'), where('jobId', '==', jobId));
      const messagesSnap = await getDocs(messagesQuery);
      await Promise.all(messagesSnap.docs.map(doc => deleteDoc(doc.ref)));

    } catch (error: any) {
      console.error('Job deletion error:', error);
      throw error;
    }
  };

  const reportJob = async (jobId: string, reason: string) => {
    if (user) {
      try {
        await addDoc(collection(db, 'reports'), {
          jobId,
          reporterId: user.id,
          reason,
          timestamp: Timestamp.now()
        });
        showToastSuccess('Job reported successfully. Our team will review it.');
      } catch (error) {
        console.error('Error reporting job:', error);
      }
    }
  };

  return { jobs, addJob, updateJobStatus, updateJobData, deleteJob, reportJob };
}
