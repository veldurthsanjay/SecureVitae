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
  ws: WebSocket | null;
  
  initialize: (user: any, jobs: any[]) => () => void;
  updateStatus: (id: string, status: RealtimeApplication['status'], progress: number, user: any, jobs: any[]) => Promise<void>;
  apply: (jobId: string, hrId: string, applicationData: any, user: any) => void;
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
    ws: null,

    initialize: (user: any, jobs: any[]) => {
      // Prevent duplicate initialization for same user
      if (get().initializedUserId === user?.id) {
        return () => {};
      }

      // Cleanup previous listener if any
      unsubscribeFirestore();
      if (get().ws) {
        try {
          get().ws?.close();
        } catch (e) {}
      }

      if (!user) {
        set({ applications: [], initializedUserId: null, ws: null, connected: false });
        return () => {};
      }

      set({ initializedUserId: user.id });

      // 1. Setup Firestore Listener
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

          // Sync to Dev WebSockets
          const ws = get().ws;
          if (ws && ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: 'SYNC_STATE', data: apps }));
          }
        },
        (error) => {
          console.error('[Zustand Store] Applicants listener error:', error);
        }
      );
      unsubscribeFirestore = unsub;

      // 2. Setup WebSockets in Dev
      const isDev = import.meta.env.DEV;
      if (isDev) {
        try {
          const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
          const wsUrl = `${protocol}//${window.location.host}`;
          const socket = new WebSocket(wsUrl);

          socket.onopen = () => {
            set({ connected: true });
            const apps = get().applications;
            if (apps.length > 0) {
              socket.send(JSON.stringify({ type: 'SYNC_STATE', data: apps }));
            }
          };

          socket.onmessage = (event) => {
            try {
              const message = JSON.parse(event.data);
              switch (message.type) {
                case 'INIT':
                  set({ applications: message.data });
                  break;
                case 'APP_CREATED':
                  set(state => ({ applications: [...state.applications, message.data] }));
                  break;
                case 'APP_UPDATED':
                  set(state => ({
                    applications: state.applications.map(app => 
                      app.id === message.data.id ? message.data : app
                    )
                  }));
                  break;
              }
            } catch (err) {
              // Silently handle parse errors
            }
          };

          socket.onerror = () => {
            set({ connected: false });
          };

          socket.onclose = () => {
            set({ connected: false });
          };

          set({ ws: socket });
        } catch (e) {
          set({ connected: false });
        }
      }

      return () => {
        unsub();
        const ws = get().ws;
        if (ws) {
          try {
            ws.close();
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

        // Mirror locally to Dev WS server
        const ws = get().ws;
        if (ws && ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({
            type: 'UPDATE_STATUS',
            data: { id, status, progress }
          }));
        }
      } catch (error) {
        console.error('[Zustand Store] Error updating status:', error);
        throw error;
      }
    },

    apply: (jobId: string, hrId: string, applicationData: any, user: any) => {
      const ws = get().ws;
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({
          type: 'APPLY',
          data: { ...applicationData, jobId, hrId, userId: user?.id }
        }));
      }
    }
  };
});
