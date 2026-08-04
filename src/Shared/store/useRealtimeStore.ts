import { create } from 'zustand';
import { 
  collection, 
  onSnapshot, 
  query, 
  where, 
  doc, 
  updateDoc, 
  addDoc, 
  getDoc,
  Timestamp 
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { RealtimeApplication } from '../context/RealtimeContext';
import { sendOfferEmail, sendRejectionEmail } from '../lib/emailService';

interface RealtimeState {
  applications: RealtimeApplication[];
  connected: boolean;
  initializedUserId: string | null;
  channel?: BroadcastChannel | null;
  
  initialize: (user: any, jobs: any[]) => () => void;
  updateStatus: (id: string, status: RealtimeApplication['status'], progress: number, user: any, jobs: any[]) => Promise<void>;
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

export const useRealtimeStore = create<RealtimeState>((set, get) => {
  let unsubscribeFirestore = () => {};

  return {
    applications: [],
    connected: false,
    initializedUserId: null,
    channel: null,

    initialize: (user: any, jobs: any[]) => {
      // Prevent duplicate initialization for same user
      if (get().initializedUserId === user?.id) {
        return () => {};
      }

      // Cleanup previous listener if any
      unsubscribeFirestore();
      if (get().channel) {
        try {
          get().channel?.close();
        } catch (e) {}
      }

      if (!user) {
        set({ applications: [], initializedUserId: null, channel: null, connected: false });
        return () => {};
      }

      set({ initializedUserId: user.id });

      // 1. Setup Broadcast Channel for local multi-tab state synchronization
      let syncChannel: BroadcastChannel | null = null;
      try {
        syncChannel = new BroadcastChannel('securevitae_realtime_sync');
        syncChannel.onmessage = (event) => {
          if (event.data?.type === 'SYNC_STATE' && Array.isArray(event.data.data)) {
            set({ applications: event.data.data });
          }
        };
        set({ channel: syncChannel, connected: true });
      } catch (err) {
        console.warn('[Zustand Store] BroadcastChannel initialization failed:', err);
      }

      // 2. Setup Firestore Listener
      let applicantsRef;
      if (user.role === 'admin') {
        applicantsRef = collection(db, 'applicants');
      } else if (user.role === 'hr') {
        applicantsRef = query(collection(db, 'applicants'), where('hrId', '==', user.id));
      } else {
        applicantsRef = query(collection(db, 'applicants'), where('userId', '==', user.id));
      }

      const unsub = onSnapshot(
        applicantsRef,
        (snapshot) => {
          const apps = snapshot.docs.map(docSnap => {
            const data = docSnap.data();
            let defaultProgress = 0;
            switch(data.status) {
              case 'applied': defaultProgress = 0; break;
              case 'viewed': defaultProgress = 20; break;
              case 'shortlisted': defaultProgress = 40; break;
              case 'assignment': defaultProgress = 60; break;
              case 'interview': defaultProgress = 80; break;
              case 'offer': defaultProgress = 100; break;
              default: defaultProgress = 0;
            }
            return {
              ...data,
              id: docSnap.id,
              progress: data.progress !== undefined ? data.progress : defaultProgress
            } as RealtimeApplication;
          });

          set({ applications: apps });

          // Sync to other open tabs via BroadcastChannel
          const activeChannel = get().channel;
          if (activeChannel) {
            try {
              activeChannel.postMessage({ type: 'SYNC_STATE', data: apps });
            } catch (postErr) {}
          }
        },
        (error) => {
          console.error('[Zustand Store] Applicants listener error:', error);
        }
      );
      unsubscribeFirestore = unsub;

      return () => {
        unsub();
        const activeChannel = get().channel;
        if (activeChannel) {
          try {
            activeChannel.close();
          } catch(e) {}
        }
      };
    },

    updateStatus: async (id: string, status: RealtimeApplication['status'], progress: number, user: any, jobs: any[]) => {
      try {
        const applicantRef = doc(db, 'applicants', id);
        await updateDoc(applicantRef, cleanData({
          status,
          progress,
          lastUpdated: Timestamp.now()
        }));

        // Fetch candidate data to sync notifications and email triggers
        const applicantSnap = await getDoc(applicantRef);
        if (applicantSnap.exists()) {
          const applicantData = applicantSnap.data() as RealtimeApplication;
          if (applicantData.userId) {
            const jobData = jobs.find(j => j.id === applicantData.jobId);
            const jobTitle = jobData?.title || 'your applied position';
            const companyName = jobData?.companyName || 'the hiring organization';

            // Send in-app notification
            await addDoc(collection(db, 'users', applicantData.userId, 'notifications'), {
              title: 'Application Status Updated',
              message: `Your application for ${jobTitle} at ${companyName} has been updated to: ${status.toUpperCase()}.`,
              type: 'application',
              read: false,
              timestamp: Timestamp.now(),
              link: '/applications'
            });

            // Send email milestones
            if (status === 'offer' && applicantData.email) {
              sendOfferEmail(
                applicantData.email,
                applicantData.name || 'Candidate',
                jobTitle,
                companyName
              ).catch(err => console.error('[Zustand Store] Offer email failed:', err));
            } else if (status === 'rejected' && applicantData.email) {
              sendRejectionEmail(
                applicantData.email,
                applicantData.name || 'Candidate',
                jobTitle,
                companyName
              ).catch(err => console.error('[Zustand Store] Rejection email failed:', err));
            }
          }
        }

      } catch (error) {
        console.error('[Zustand Store] Error updating status:', error);
        throw error;
      }
    }
  };
});
