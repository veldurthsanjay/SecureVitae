import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useAuth } from './AuthContext';

export interface RealtimeApplication {
  id: string;
  jobId: string;
  userId: string;
  name: string;
  email: string;
  status: 'applied' | 'viewed' | 'shortlisted' | 'assignment' | 'interview' | 'offer' | 'rejected';
  progress: number; // 0 to 100
  appliedAt: string;
  matchScore: number;
  // New fields for rich application flow
  jobTitle?: string;
  companyName?: string;
  phone?: string;
  location?: string;
  noticePeriod?: string;
  currentSalary?: string;
  expectedSalary?: string;
  resumeFileName?: string;
  coverLetter?: string;
  screeningAnswers?: any[];
  linkedinUrl?: string;
  portfolioUrl?: string;
  aiInsights?: string;
  suggestedQuestions?: string[];
  assignment?: {
    title: string;
    description: string;
    dueDate?: string;
    submissionLink?: string;
    sentAt?: any;
    submittedAt?: any;
    submissionUrl?: string;
    status: 'pending' | 'submitted' | 'reviewed';
  };
  workModePreference?: string;
}

interface RealtimeContextType {
  applications: RealtimeApplication[];
  updateStatus: (id: string, status: RealtimeApplication['status'], progress?: number) => void;
  apply: (jobId: string, hrId: string, applicationData: any) => void;
  connected: boolean;
}

const RealtimeContext = createContext<RealtimeContextType | undefined>(undefined);

export function RealtimeProvider({ children }: { children: ReactNode }) {
  const { user, applicants: firebaseApplicants, updateApplicantStatus } = useAuth();
  const [applications, setApplications] = useState<RealtimeApplication[]>([]);
  const [ws, setWs] = useState<WebSocket | null>(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    // Sync applications state with firebaseApplicants whenever they change
    if (firebaseApplicants.length > 0) {
      setApplications(firebaseApplicants.map(a => {
        let defaultProgress = 0;
        switch(a.status) {
          case 'applied': defaultProgress = 0; break;
          case 'viewed': defaultProgress = 20; break;
          case 'shortlisted': defaultProgress = 40; break;
          case 'assignment': defaultProgress = 60; break;
          case 'interview': defaultProgress = 80; break;
          case 'offer': defaultProgress = 100; break;
          default: defaultProgress = 0;
        }
        return {
          ...a,
          progress: a.progress !== undefined ? a.progress : defaultProgress
        };
      }));
    } else {
      setApplications([]);
    }
  }, [firebaseApplicants]);

  useEffect(() => {
    // Only attempt custom WebSocket connection on localhost (Development)
    // Production (Firebase Hosting) is static and doesn't support the custom Node server WebSockets.
    // Real-time updates in production are already handled by our Firebase Sync (above).
    const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    
    if (!isLocal) {
      return;
    }

    let socket: WebSocket;
    try {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}`;
      socket = new WebSocket(wsUrl);
    } catch (e) {
      console.warn('Realtime WebSocket could not be initialized.');
      return;
    }

    socket.onopen = () => {
      setConnected(true);
      
      // Sync initial state from Firebase if we have it
      if (firebaseApplicants.length > 0) {
        socket.send(JSON.stringify({ 
          type: 'SYNC_STATE', 
          data: firebaseApplicants.map(a => {
            let dp = 0;
            switch(a.status) {
              case 'applied': dp = 0; break;
              case 'viewed': dp = 20; break;
              case 'shortlisted': dp = 40; break;
              case 'assignment': dp = 60; break;
              case 'interview': dp = 80; break;
              case 'offer': dp = 100; break;
              default: dp = 0;
            }
            return {
              ...a,
              progress: a.progress !== undefined ? a.progress : dp
            };
          })
        }));
      }
    };

    socket.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        switch (message.type) {
          case 'INIT':
            setApplications(message.data);
            break;
          case 'APP_CREATED':
            setApplications(prev => [...prev, message.data]);
            break;
          case 'APP_UPDATED':
            setApplications(prev => prev.map(app => 
              app.id === message.data.id ? message.data : app
            ));
            break;
        }
      } catch (err) {
        // Silently handle parse errors
      }
    };

    socket.onerror = () => {
      // Handle production hosting where WS server isn't running
      setConnected(false);
    };

    socket.onclose = () => {
      setConnected(false);
    };

    setWs(socket);

    return () => {
      if (socket) socket.close();
    };
  }, [firebaseApplicants]); // Re-sync if firebase data changes to keep local server updated

  const updateStatus = (id: string, status: RealtimeApplication['status'], progress?: number) => {
    // Persist to Firebase
    updateApplicantStatus(id, status, progress);

    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({
        type: 'UPDATE_STATUS',
        data: { id, status, progress }
      }));
    }
  };

  const apply = (jobId: string, hrId: string, applicationData: any) => {
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({
        type: 'APPLY',
        data: { ...applicationData, jobId, hrId, userId: user?.id }
      }));
    }
  };

  return (
    <RealtimeContext.Provider value={{ applications, updateStatus, apply, connected }}>
      {children}
    </RealtimeContext.Provider>
  );
}

export function useRealtime() {
  const context = useContext(RealtimeContext);
  if (context === undefined) {
    throw new Error('useRealtime must be used within a RealtimeProvider');
  }
  return context;
}

