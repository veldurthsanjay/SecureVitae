import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useAuth } from './AuthContext';

export interface RealtimeApplication {
  id: string;
  jobId: string;
  userId: string;
  name: string;
  email: string;
  status: 'applied' | 'viewed' | 'shortlisted' | 'interview' | 'offer' | 'rejected';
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
      setApplications(firebaseApplicants.map(a => ({
        ...a,
        progress: a.progress !== undefined ? a.progress : (a.status === 'shortlisted' ? 100 : (a.status === 'applied' ? 0 : 50))
      })));
    } else {
      setApplications([]);
    }
  }, [firebaseApplicants]);

  useEffect(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}`;
    const socket = new WebSocket(wsUrl);

    socket.onopen = () => {
      setConnected(true);
      
      // Sync initial state from Firebase if we have it
      if (firebaseApplicants.length > 0) {
        socket.send(JSON.stringify({ 
          type: 'SYNC_STATE', 
          data: firebaseApplicants.map(a => ({
            ...a,
            progress: a.progress !== undefined ? a.progress : (a.status === 'shortlisted' ? 100 : (a.status === 'applied' ? 0 : 50))
          }))
        }));
      }
    };

    socket.onmessage = (event) => {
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
    };

    socket.onclose = () => {
      setConnected(false);
      // Reconnect logic could go here
    };

    setWs(socket);

    return () => {
      socket.close();
    };
  }, []); // Only connect once on mount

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

