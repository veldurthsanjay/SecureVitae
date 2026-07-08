import { useState, useEffect } from 'react';
import { collection, collectionGroup, onSnapshot, query, where, addDoc, updateDoc, doc, Timestamp, writeBatch } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import type { Interview } from '../../context/AuthContext';

const cleanData = (data: any) => {
  const clean: any = {};
  Object.keys(data).forEach(key => {
    if (data[key] !== undefined) {
      clean[key] = data[key];
    }
  });
  return clean;
};

export function useInterviewsProvider(user: any) {
  const [interviews, setInterviews] = useState<Interview[]>([]);

  useEffect(() => {
    if (!user) {
      setInterviews([]);
      return;
    }

    let interviewsUnsubscribe = () => { };
    if (user.role === 'admin' || user.role === 'hr' || user.role === 'jobseeker') {
      let interviewsRef;
      if (user.role === 'admin') {
        // Admin sees all interviews via collection group
        interviewsRef = collectionGroup(db, 'interviews');
      } else if (user.role === 'hr') {
        // HR sees their own scheduled interviews
        interviewsRef = collection(db, 'users', user.id, 'interviews');
      } else {
        // Job seeker: query their own subcollection directly — no collection group index needed
        interviewsRef = collection(db, 'users', user.id, 'interviews');
      }

      interviewsUnsubscribe = onSnapshot(
        interviewsRef,
        (snapshot) => {
          setInterviews(snapshot.docs.map(d => ({ ...d.data(), id: d.id }) as Interview));
        },
        (error) => {
          const ignored = ['permission-denied', 'unimplemented'];
          if (!ignored.includes(error.code)) {
            console.error('Interviews listener error:', error);
          }
        }
      );
    }

    return () => {
      interviewsUnsubscribe();
    };
  }, [user?.id, user?.role]);

  const scheduleInterview = async (interviewData: Omit<Interview, 'id'>) => {
    if (user) {
      try {
        const interviewPayload = cleanData({
          ...interviewData,
          userId: interviewData.candidateId,
          hrId: user.id,
          status: 'scheduled'
        });

        // Use a batch write to atomically write to BOTH the HR's and candidate's subcollections.
        // This lets the job seeker read from their own path (no collection-group index needed).
        const batch = writeBatch(db);

        const hrInterviewRef = doc(collection(db, 'users', user.id, 'interviews'));
        batch.set(hrInterviewRef, interviewPayload);

        const candidateInterviewRef = doc(collection(db, 'users', interviewData.candidateId, 'interviews'));
        batch.set(candidateInterviewRef, { ...interviewPayload, mirroredFrom: user.id });

        try {
          console.info('[useInterviewsProvider] Committing batch set for HR and Candidate interviews...');
          await batch.commit();
          console.info('[useInterviewsProvider] Batch commit succeeded!');
        } catch (batchError) {
          console.error('[useInterviewsProvider] Firestore batch write failed:', batchError);
          throw batchError;
        }

        // TRIGGER: Add real-time notification for the candidate
        try {
          console.info('[useInterviewsProvider] Adding real-time notification for candidate:', interviewData.candidateId);
          await addDoc(collection(db, 'users', interviewData.candidateId, 'notifications'), {
            title: 'Interview Scheduled',
            message: `An interview of round "${interviewData.type}" has been scheduled on ${new Date(interviewData.date).toLocaleDateString()} at ${interviewData.time}.`,
            type: 'interview',
            read: false,
            timestamp: Timestamp.now(),
            link: '/applications'
          });
          console.info('[useInterviewsProvider] Candidate notification added successfully!');
        } catch (notificationError) {
          console.error('[useInterviewsProvider] Failed to add candidate notification:', notificationError);
          // Do not fail the whole schedule flow if only notifications fail
        }
      } catch (error) {
        console.error('Error scheduling interview:', error);
        throw error;
      }
    }
  };


  const updateInterviewStatus = async (interviewId: string, updates: Partial<Interview>) => {
    if (user && user.role === 'hr') {
      try {
        await updateDoc(doc(db, 'users', user.id, 'interviews', interviewId), cleanData(updates));
      } catch (error) {
        console.error('Error updating interview:', error);
        throw error;
      }
    }
  };

  return { interviews, scheduleInterview, updateInterviewStatus };
}
