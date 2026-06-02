import { useState, useEffect } from 'react';
import { collection, collectionGroup, onSnapshot, query, where, addDoc, updateDoc, doc, Timestamp } from 'firebase/firestore';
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
        interviewsRef = collectionGroup(db, 'interviews');
      } else if (user.role === 'hr') {
        interviewsRef = collection(db, 'users', user.id, 'interviews');
      } else {
        interviewsRef = query(collectionGroup(db, 'interviews'), where('candidateId', '==', user.id));
      }

      interviewsUnsubscribe = onSnapshot(
        interviewsRef,
        (snapshot) => {
          setInterviews(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }) as Interview));
        },
        (error) => {
          const ignored = ['permission-denied', 'unimplemented'];
          if (!ignored.includes(error.code)) {
            console.error('Interviews listener error:', error);
            if (error.message?.includes('requires a')) {
              console.warn('ACTION REQUIRED: Create Firestore Collection Group Index for "interviews". Check the error message link above.');
            }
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
        await addDoc(collection(db, 'users', user.id, 'interviews'), cleanData({
          ...interviewData,
          status: 'scheduled'
        }));

        // TRIGGER: Add real-time notification for the candidate
        await addDoc(collection(db, 'users', interviewData.candidateId, 'notifications'), {
          title: 'Interview Scheduled',
          message: `An interview of round "${interviewData.type}" has been scheduled on ${new Date(interviewData.date).toLocaleDateString()} at ${interviewData.time}.`,
          type: 'interview',
          read: false,
          timestamp: Timestamp.now(),
          link: '/applications'
        });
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
