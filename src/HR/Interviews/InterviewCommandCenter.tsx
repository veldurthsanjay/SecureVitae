import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Calendar, Clock, Video, CheckCircle, AlertCircle, ChevronRight, Users, Play, UserCheck, Star } from 'lucide-react';
import { useAuth } from '../../Shared/context/AuthContext';
import { Card } from '../../Shared/Card';
import { Button } from '../../Shared/Button';
import { Badge } from '../../Shared/Badge';
import { InterviewDetailsModal } from './InterviewDetailsModal';

export function InterviewCommandCenter() {
  const { interviews, applicants, updateInterviewStatus } = useAuth();
  const [selectedInterviewId, setSelectedInterviewId] = useState<string | null>(null);

  // Derive categories
  const { upcoming, needsFeedback, completed, toBeScheduled } = useMemo(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    
    // Find applicants that are in 'interview' status but have no active scheduled interviews
    const activeInterviewApplicantIds = new Set(
      interviews.filter(i => i.status !== 'cancelled').map(i => i.applicantId)
    );
    
    const toBeScheduled = applicants.filter(
      a => a.status === 'interview' && !activeInterviewApplicantIds.has(a.id)
    );

    const upcoming = interviews.filter(i => i.status === 'scheduled');
    const needsFeedback = interviews.filter(i => i.status === 'completed' && !i.feedback);
    const completed = interviews.filter(i => i.status === 'completed' && i.feedback);

    // Sort upcoming by absolute time string logic (assuming date and time format allows this securely)
    upcoming.sort((a, b) => {
      const dateA = new Date(`${a.date}T${a.time}`).getTime();
      const dateB = new Date(`${b.date}T${b.time}`).getTime();
      return dateA - dateB;
    });

    return { upcoming, needsFeedback, completed, toBeScheduled };
  }, [interviews, applicants]);

  const selectedInterview = interviews.find(i => i.id === selectedInterviewId);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Calendar className="text-emerald-500" size={28} />
            Interview Command Center
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Manage schedules, evaluate candidates, and extend offers.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="font-bold border-slate-200 dark:border-slate-800">
            <Calendar size={16} className="mr-2" /> View Calendar
          </Button>
        </div>
      </div>

      {/* Top Agenda Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-6 border-slate-100 dark:border-slate-800 rounded-2xl relative overflow-hidden group hover:border-emerald-500/30 transition-colors">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl group-hover:bg-emerald-500/20 transition-all" />
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Upcoming Today</p>
              <h3 className="text-3xl font-black text-slate-900 dark:text-white">
                {upcoming.filter(i => i.date === new Date().toISOString().split('T')[0]).length}
              </h3>
            </div>
            <div className="p-3 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 rounded-xl">
              <Clock size={20} />
            </div>
          </div>
        </Card>

        <Card className="p-6 border-amber-50 dark:border-amber-900/20 bg-amber-50/30 dark:bg-amber-900/10 rounded-2xl relative overflow-hidden group">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-bold text-amber-600 dark:text-amber-500 uppercase tracking-wider mb-1">Needs Feedback</p>
              <h3 className="text-3xl font-black text-amber-700 dark:text-amber-400">{needsFeedback.length}</h3>
            </div>
            <div className="p-3 bg-amber-100 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 rounded-xl">
              <AlertCircle size={20} />
            </div>
          </div>
        </Card>

        <Card className="p-6 border-slate-100 dark:border-slate-800 rounded-2xl relative overflow-hidden">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">To Be Scheduled</p>
              <h3 className="text-3xl font-black text-slate-900 dark:text-white">{toBeScheduled.length}</h3>
            </div>
            <div className="p-3 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-xl">
              <Users size={20} />
            </div>
          </div>
        </Card>

        <Card className="p-6 border-emerald-50 dark:border-emerald-900/20 bg-emerald-50/20 dark:bg-emerald-900/5 rounded-2xl relative overflow-hidden">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-bold text-emerald-600 dark:text-emerald-500 uppercase tracking-wider mb-1">Completed Evaluations</p>
              <h3 className="text-3xl font-black text-emerald-700 dark:text-emerald-400">{completed.length}</h3>
            </div>
            <div className="p-3 bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-xl">
              <CheckCircle size={20} />
            </div>
          </div>
        </Card>
      </div>

      {/* Boards Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start h-[calc(100vh-320px)] min-h-[600px]">
        
        {/* Column 1: Upcoming Schedule */}
        <div className="flex flex-col h-full bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/80">
            <h3 className="font-bold flex items-center gap-2 text-slate-900 dark:text-white">
              <Clock size={18} className="text-blue-500" /> Let's Go ({upcoming.length})
            </h3>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-3 no-scrollbar">
            {upcoming.length === 0 ? (
              <div className="text-center p-8 text-slate-400">
                <Calendar size={32} className="mx-auto mb-3 opacity-20" />
                <p className="text-sm font-bold">No upcoming interviews</p>
              </div>
            ) : upcoming.map(interview => {
              const applicant = applicants.find(a => a.id === interview.applicantId);
              return (
                <motion.div
                  key={interview.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectedInterviewId(interview.id)}
                  className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm cursor-pointer group hover:border-blue-500/50 transition-all relative overflow-hidden"
                >
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500/50" />
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-slate-600 dark:text-slate-300">
                        {applicant?.name?.[0] || 'U'}
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900 dark:text-white text-sm">{applicant?.name || 'Unknown Candidate'}</h4>
                        <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">{interview.type} Round</p>
                      </div>
                    </div>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-2.5 flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-300">
                    <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 px-2 py-1 rounded-md font-bold">
                      <Clock size={14} /> {interview.date} at {interview.time}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Column 2: Needs Feedback */}
        <div className="flex flex-col h-full bg-amber-50/50 dark:bg-amber-900/5 border border-amber-100 dark:border-amber-900/30 rounded-2xl overflow-hidden shadow-sm">
          <div className="p-4 border-b border-amber-100 dark:border-amber-900/40 flex items-center justify-between bg-white dark:bg-slate-900/80">
            <h3 className="font-bold flex items-center gap-2 text-slate-900 dark:text-white">
              <AlertCircle size={18} className="text-amber-500" /> Pending Feedback ({needsFeedback.length})
            </h3>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-3 no-scrollbar">
            {needsFeedback.length === 0 ? (
              <div className="text-center p-8 text-slate-400">
                <CheckCircle size={32} className="mx-auto mb-3 opacity-20 text-emerald-500" />
                <p className="text-sm font-bold">All caught up!</p>
              </div>
            ) : needsFeedback.map(interview => {
              const applicant = applicants.find(a => a.id === interview.applicantId);
              return (
                <motion.div
                  key={interview.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectedInterviewId(interview.id)}
                  className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-amber-200 dark:border-amber-900/50 shadow-sm cursor-pointer group hover:border-amber-500 transition-all relative overflow-hidden"
                >
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-amber-500" />
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center font-bold text-amber-700 dark:text-amber-400">
                        {applicant?.name?.[0] || 'U'}
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900 dark:text-white text-sm">{applicant?.name || 'Unknown Candidate'}</h4>
                        <p className="text-xs text-amber-600 dark:text-amber-500/80 uppercase tracking-wider font-bold">{interview.type} Round</p>
                      </div>
                    </div>
                  </div>
                  <Button size="sm" className="w-full mt-2 font-bold bg-amber-50 hover:bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:hover:bg-amber-900/50 dark:text-amber-400 border-0 h-8">
                    Evaluate Now <ChevronRight size={14} className="ml-1" />
                  </Button>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Column 3: Completed */}
        <div className="flex flex-col h-full bg-emerald-50/30 dark:bg-emerald-900/5 border border-emerald-100 dark:border-emerald-900/20 rounded-2xl overflow-hidden shadow-sm">
          <div className="p-4 border-b border-emerald-100 dark:border-emerald-900/30 flex items-center justify-between bg-white dark:bg-slate-900/80">
            <h3 className="font-bold flex items-center gap-2 text-slate-900 dark:text-white">
              <CheckCircle size={18} className="text-emerald-500" /> Evaluated ({completed.length})
            </h3>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-3 no-scrollbar">
            {completed.length === 0 ? (
              <div className="text-center p-8 text-slate-400">
                <p className="text-sm font-bold">No completed evaluations</p>
              </div>
            ) : completed.map(interview => {
              const applicant = applicants.find(a => a.id === interview.applicantId);
              const avgScore = interview.feedback ? ((interview.feedback.technical + interview.feedback.communication + interview.feedback.culture) / 3).toFixed(1) : 'N/A';
              
              const decisionColor = 
                interview.feedback?.decision === 'offer' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400' :
                interview.feedback?.decision === 'reject' ? 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400' :
                'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';

              return (
                <motion.div
                  key={interview.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectedInterviewId(interview.id)}
                  className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-emerald-100 dark:border-emerald-900/30 shadow-sm cursor-pointer group hover:border-emerald-500/50 transition-all opacity-80 hover:opacity-100"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-slate-600 dark:text-slate-300">
                        {applicant?.name?.[0] || 'U'}
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900 dark:text-white text-sm">{applicant?.name || 'Unknown Candidate'}</h4>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <Star size={12} className="text-amber-500 fill-amber-500" />
                          <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{avgScore}</span>
                        </div>
                      </div>
                    </div>
                    <Badge className={`px-2 py-0.5 text-[10px] uppercase font-black uppercase ${decisionColor}`}>
                      {interview.feedback?.decision?.replace('_', ' ') || 'Reviewed'}
                    </Badge>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

      </div>

      <AnimatePresence>
        {selectedInterview && (
          <InterviewDetailsModal
            interview={selectedInterview}
            applicant={applicants.find(a => a.id === selectedInterview.applicantId)}
            onClose={() => setSelectedInterviewId(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
