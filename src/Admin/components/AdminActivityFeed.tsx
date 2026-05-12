import React, { useMemo } from 'react';
import { Card } from '../../Shared/Card';
import { Calendar, User, MessageSquare, Briefcase, Activity as ActivityIcon, Clock, ChevronRight } from 'lucide-react';
import type { Applicant, Interview, Message, Job } from '../../Shared/context/AuthContext';
import { motion } from 'motion/react';

interface AdminActivityFeedProps {
  applicants: Applicant[];
  interviews: Interview[];
  messages: Message[];
  jobs: Job[];
}

type TimelineEvent = {
  id: string;
  type: 'application' | 'interview' | 'message' | 'job';
  timestamp: Date;
  title: string;
  description: string;
  Icon: any;
  color: string;
  bgColor: string;
};

export function AdminActivityFeed({ applicants, interviews, messages, jobs }: AdminActivityFeedProps) {
  
  const timeline = useMemo(() => {
    const events: TimelineEvent[] = [];

    // Parse Applicants
    applicants.forEach(app => {
      if (app.appliedAt) {
        const date = app.appliedAt.toDate ? app.appliedAt.toDate() : new Date(app.appliedAt);
        events.push({
          id: `app_${app.id}`,
          type: 'application',
          timestamp: date,
          title: 'New Job Application',
          description: `${app.name} submitted an application. Status: ${app.status}`,
          Icon: User,
          color: 'text-emerald-500',
          bgColor: 'bg-emerald-50 dark:bg-emerald-900/20 shadow-emerald-500/20'
        });
      }
    });

    // Parse Interviews
    interviews.forEach(int => {
      if (int.date) {
        // Handle potential string dates or timestamps
        const date = (int as any).createdAt?.toDate ? (int as any).createdAt.toDate() : new Date(int.date);
        events.push({
          id: `int_${int.id}`,
          type: 'interview',
          timestamp: date,
          title: `Interview ${int.status === 'scheduled' ? 'Scheduled' : int.status.charAt(0).toUpperCase() + int.status.slice(1)}`,
          description: `A ${int.type} interview is set for ${int.time}.`,
          Icon: Calendar,
          color: 'text-amber-500',
          bgColor: 'bg-amber-50 dark:bg-amber-900/20 shadow-amber-500/20'
        });
      }
    });

    // Parse Messages
    messages.forEach(msg => {
      if (msg.timestamp) {
        const date = msg.timestamp.toDate ? msg.timestamp.toDate() : new Date(msg.timestamp);
        events.push({
          id: `msg_${msg.id}`,
          type: 'message',
          timestamp: date,
          title: 'Direct Message Exchanged',
          description: `System routed a new message between participants.`,
          Icon: MessageSquare,
          color: 'text-blue-500',
          bgColor: 'bg-blue-50 dark:bg-blue-900/20 shadow-blue-500/20'
        });
      }
    });

    // Parse Jobs
    jobs.forEach(job => {
      if (job.postedAt) {
        const date = job.postedAt.toDate ? job.postedAt.toDate() : new Date(job.postedAt);
        events.push({
          id: `job_${job.id}`,
          type: 'job',
          timestamp: date,
          title: 'New Job Posted',
          description: `${job.companyName} published "${job.title}".`,
          Icon: Briefcase,
          color: 'text-indigo-500',
          bgColor: 'bg-indigo-50 dark:bg-indigo-900/20 shadow-indigo-500/20'
        });
      }
    });

    return events.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()).slice(0, 50);
  }, [applicants, interviews, messages, jobs]);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          System Activity Log
          <ActivityIcon className="text-blue-500" size={24} />
        </h2>
        <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">Chronological view of all major platform events and interactions.</p>
      </div>

      <Card className="p-6 sm:p-8 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
        {timeline.length === 0 ? (
          <div className="text-center py-12">
            <Clock className="mx-auto text-slate-300 dark:text-slate-600 mb-4" size={48} />
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">No Active Logs</h3>
            <p className="text-slate-500">The system has not recorded any recent events yet.</p>
          </div>
        ) : (
          <div className="relative border-l-2 border-slate-100 dark:border-slate-800 ml-4 md:ml-6 space-y-8 pb-4">
            {timeline.map((event, idx) => (
              <motion.div 
                key={event.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="relative pl-8 md:pl-10 group"
              >
                {/* Timeline Dot */}
                <span className={`absolute -left-[17px] top-1 flex h-8 w-8 items-center justify-center rounded-full ring-4 ring-white dark:ring-slate-900 shadow-md ${event.bgColor}`}>
                  <event.Icon size={14} className={`${event.color}`} />
                </span>

                <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between mb-1.5 gap-1">
                  <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    {event.title}
                    <ChevronRight size={14} className="text-slate-300 dark:text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </h3>
                  <time className="text-xs font-bold text-slate-400 dark:text-slate-500 tabular-nums bg-slate-50 dark:bg-slate-800 px-2 py-0.5 rounded-md self-start sm:self-auto">
                    {event.timestamp.toLocaleDateString()} at {event.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </time>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400 font-medium leading-relaxed bg-slate-50 dark:bg-slate-800/40 p-3 rounded-lg border border-slate-100 dark:border-slate-800/50">
                  {event.description}
                </p>
              </motion.div>
            ))}
            
            <div className="relative pl-8 md:pl-10 opacity-50 pt-4">
               <span className="absolute -left-[11px] top-8 flex h-5 w-5 items-center justify-center rounded-full bg-slate-200 dark:bg-slate-700 ring-4 ring-white dark:ring-slate-900"></span>
               <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mt-4">End of recent history</p>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
