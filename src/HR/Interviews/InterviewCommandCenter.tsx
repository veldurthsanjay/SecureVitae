import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Calendar, Clock, Video, CheckCircle, AlertCircle, ChevronRight, Users, Play, UserCheck, Star, X, Link as LinkIcon, Info, Phone } from 'lucide-react';
import { useAuth, type Applicant, type Interview } from '../../Shared/context/AuthContext';
import { useRealtimeStore } from '../../Shared/store/useRealtimeStore';
import { sendInterviewEmail } from '../../Shared/lib/emailService';
import { Card } from '../../Shared/Card';
import { Button } from '../../Shared/Button';
import { Badge } from '../../Shared/Badge';
import { InterviewDetailsModal } from './InterviewDetailsModal';


interface ScheduleInterviewModalProps {
  applicant: Applicant;
  onClose: () => void;
  onSchedule: (data: any) => Promise<void>;
}

function ScheduleInterviewModal({ applicant, onClose, onSchedule }: ScheduleInterviewModalProps) {
  const getTodayString = () => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    date: getTodayString(),
    time: '10:00',
    type: 'Technical',
    interviewerName: '',
    meetingLink: '',
    notes: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSchedule(formData);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl flex flex-col max-h-[90vh] border border-slate-200 dark:border-slate-800"
      >
        <div className="p-6 sm:p-12 overflow-y-auto custom-scrollbar">
          <div className="flex items-start justify-between mb-6 sm:mb-10">
            <div>
              <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400 mb-2 sm:mb-3 px-3 sm:px-4 py-1 sm:py-1.5 rounded-full text-[10px] sm:text-[11px] font-black uppercase tracking-widest border-none">
                Scheduling Interview
              </Badge>
              <h2 className="text-xl sm:text-3xl font-black text-slate-900 dark:text-white leading-tight">
                Set Interview for {applicant.name}
              </h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X size={24} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1 flex items-center gap-1.5">
                  <Calendar size={12} className="text-emerald-500" /> Interview Date
                </label>
                <input
                  type="date"
                  required
                  min={getTodayString()}
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 text-sm dark:text-white transition-all cursor-pointer"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1 flex items-center gap-1.5">
                  <Clock size={12} className="text-emerald-500" /> Start Time
                </label>
                <input
                  type="time"
                  required
                  value={formData.time}
                  onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                  className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 text-sm dark:text-white transition-all"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1 flex items-center gap-1.5">
                <Users size={12} className="text-emerald-500" /> Interviewer Name
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Sarah Connor (Tech Lead)"
                value={formData.interviewerName}
                onChange={(e) => setFormData({ ...formData, interviewerName: e.target.value })}
                className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 text-sm dark:text-white transition-all"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1 flex items-center gap-1.5">
                <Info size={12} className="text-emerald-500" /> Interview Type
              </label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 text-sm dark:text-white transition-all appearance-none cursor-pointer"
              >
                <option value="Technical">Technical Round</option>
                <option value="HR">HR / Cultural Round</option>
                <option value="Management">Management Round</option>
                <option value="Assignment Review">Assignment Review</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1 flex items-center gap-1.5">
                <LinkIcon size={12} className="text-emerald-500" /> Meeting Link
              </label>
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                  <Video size={18} />
                </div>
                <input
                  type="url"
                  placeholder="https://meet.google.com/..."
                  value={formData.meetingLink}
                  onChange={(e) => setFormData({ ...formData, meetingLink: e.target.value })}
                  className="w-full pl-12 pr-5 py-3.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 text-sm dark:text-white transition-all"
                />
              </div>
            </div>

            <div className="pt-4 flex items-center gap-3">
              <Button
                type="button"
                onClick={onClose}
                className="flex-1 py-4 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-2xl font-bold uppercase tracking-widest text-xs hover:bg-slate-200 transition-all shadow-none border-none"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                loading={loading}
                className="flex-[2] py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-emerald-500/20 border-none h-auto"
              >
                Confirm Schedule
              </Button>
            </div>
          </form>
        </div>
      </motion.div>
    </div>
  );
}

// --- Main Component: InterviewCommandCenter ---
export function InterviewCommandCenter() {
  const { interviews, updateInterviewStatus, scheduleInterview } = useAuth();
  const applicants = useRealtimeStore(state => state.applications);
  const [activeTab, setActiveTab] = useState<'pending' | 'upcoming' | 'evaluating' | 'finalized'>('pending');
  const [selectedInterviewId, setSelectedInterviewId] = useState<string | null>(null);
  const [schedulingApplicant, setSchedulingApplicant] = useState<Applicant | null>(null);

  // Derive categories
  const { upcoming, needsFeedback, completed, toBeScheduled } = useMemo(() => {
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

    // Sort upcoming by absolute time string
    upcoming.sort((a, b) => {
      const dateA = new Date(`${a.date}T${a.time}`).getTime();
      const dateB = new Date(`${b.date}T${b.time}`).getTime();
      return dateA - dateB;
    });

    return { upcoming, needsFeedback, completed, toBeScheduled };
  }, [interviews, applicants]);

  const selectedInterview = interviews.find(i => i.id === selectedInterviewId);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Calendar className="text-emerald-500" size={28} />
            Interview Command Center
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm font-medium">Coordinate your hiring team and manage candidate evaluations.</p>
        </div>
      </div>

      {/* Modern Tabs - Optimized for Mobile */}
      <div className="flex items-center p-1 bg-slate-100/80 dark:bg-slate-800/50 rounded-2xl w-full border border-slate-200 dark:border-slate-700/50 overflow-x-auto no-scrollbar">
        <div className="flex items-center min-w-max md:min-w-0 md:w-full">
          {[
            { id: 'pending', label: 'To Schedule', count: toBeScheduled.length, color: 'bg-slate-400' },
            { id: 'upcoming', label: 'Upcoming', count: upcoming.length, color: 'bg-blue-400' },
            { id: 'evaluating', label: 'Needs Evaluation', count: needsFeedback.length, color: 'bg-amber-400' },
            { id: 'finalized', label: 'Final Decisions', count: completed.length, color: 'bg-emerald-500' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 relative flex items-center justify-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl text-[11px] sm:text-sm font-bold transition-all duration-300 whitespace-nowrap ${activeTab === tab.id
                  ? 'text-white'
                  : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
            >
              {activeTab === tab.id && (
                <motion.div
                  layoutId="activeTabPill"
                  className="absolute inset-0 bg-emerald-700 rounded-xl shadow-md shadow-emerald-900/10"
                  transition={{ type: 'spring', bounce: 0.15, duration: 0.5 }}
                />
              )}
              <span className={`relative z-10 w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full ${activeTab === tab.id ? 'bg-emerald-300' : tab.color}`} />
              <span className="relative z-10">{tab.label}</span>
              {tab.count > 0 && (
                <span className={`relative z-10 ml-1 text-[9px] sm:text-[10px] px-1.5 sm:px-2 py-0.5 rounded-lg ${activeTab === tab.id ? 'bg-white/10 text-emerald-50' : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-400'
                  }`}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Content Area */}
      <div className="min-h-[500px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'pending' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {toBeScheduled.length === 0 ? (
                  <div className="col-span-full py-20 text-center text-slate-400">
                    <UserCheck size={48} className="mx-auto mb-4 opacity-10" />
                    <p className="font-bold">No candidates pending schedule</p>
                  </div>
                ) : toBeScheduled.map(applicant => (
                  <motion.div
                    key={applicant.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-emerald-500/30 transition-all group"
                  >
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-slate-600 dark:text-slate-300 text-lg">
                        {applicant.name?.[0] || 'U'}
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900 dark:text-white leading-tight">{applicant.name}</h4>
                        <div className="flex flex-col gap-0.5 mt-0.5">
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{applicant.currentTitle || 'Candidate'}</p>
                          {applicant.phone && (
                            <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                              <Phone size={10} /> {applicant.phone}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                    <Button
                      onClick={() => setSchedulingApplicant(applicant)}
                      className="w-full font-bold bg-emerald-600 hover:bg-emerald-700 rounded-xl py-2.5 shadow-lg shadow-emerald-500/10 !text-white"
                    >
                      Schedule Interview
                    </Button>
                  </motion.div>
                ))}
              </div>
            )}

            {activeTab === 'upcoming' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {upcoming.length === 0 ? (
                  <div className="col-span-full py-20 text-center text-slate-400">
                    <Calendar size={48} className="mx-auto mb-4 opacity-10" />
                    <p className="font-bold">No upcoming interviews scheduled</p>
                  </div>
                ) : upcoming.map(interview => {
                  const applicant = applicants.find(a => a.id === interview.applicantId);
                  return (
                    <motion.div
                      key={interview.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      onClick={() => setSelectedInterviewId(interview.id)}
                      className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md cursor-pointer hover:border-blue-500/30 transition-all group"
                    >
                      <div className="flex items-center gap-4 mb-4">
                        <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center font-bold text-blue-600 dark:text-blue-400 text-lg">
                          {applicant?.name?.[0] || 'U'}
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900 dark:text-white leading-tight">{applicant?.name || 'Candidate'}</h4>
                          <div className="flex flex-col gap-0.5 mt-0.5">
                            <p className="text-[10px] text-blue-600/80 dark:text-blue-400/80 font-bold uppercase tracking-widest">{interview.type} Round</p>
                            {applicant?.phone && (
                              <p className="text-[10px] text-slate-400 font-bold flex items-center gap-1">
                                <Phone size={10} /> {applicant.phone}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 p-2.5 rounded-xl">
                        <Clock size={14} className="text-blue-500" />
                        {interview.date} at {interview.time}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}

            {activeTab === 'evaluating' && (
              <div className="space-y-6">
                {/* Guidance Banner */}
                {needsFeedback.length > 0 && (
                  <div className="bg-amber-50/50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-900/20 p-4 rounded-2xl flex items-start gap-3">
                    <div className="p-2 bg-amber-100 dark:bg-amber-900/30 rounded-xl text-amber-600 dark:text-amber-400">
                      <AlertCircle size={20} />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-amber-900 dark:text-amber-100">Action Required: Candidate Evaluation</h4>
                      <p className="text-xs text-amber-700/80 dark:text-amber-400/80 mt-1 leading-relaxed">
                        The interviews for these candidates have finished. Please provide your scores and final hiring recommendations to move them to the next stage.
                      </p>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {needsFeedback.length === 0 ? (
                    <div className="col-span-full py-20 text-center text-slate-400">
                      <CheckCircle size={48} className="mx-auto mb-4 opacity-10 text-emerald-500" />
                      <p className="font-bold">All evaluations are completed!</p>
                    </div>
                  ) : needsFeedback.map(interview => {
                    const applicant = applicants.find(a => a.id === interview.applicantId);
                    return (
                      <motion.div
                        key={interview.id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        onClick={() => setSelectedInterviewId(interview.id)}
                        className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-amber-200 dark:border-amber-900/30 shadow-sm hover:shadow-md cursor-pointer hover:border-amber-500/30 transition-all group"
                      >
                        <div className="flex items-center gap-4 mb-4">
                          <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center font-bold text-amber-600 dark:text-amber-400 text-lg">
                            {applicant?.name?.[0] || 'U'}
                          </div>
                          <div>
                            <h4 className="font-bold text-slate-900 dark:text-white leading-tight">{applicant?.name || 'Candidate'}</h4>
                            <div className="flex flex-col gap-0.5 mt-0.5">
                              <p className="text-[10px] text-amber-600/80 dark:text-amber-500/80 font-bold uppercase tracking-widest">{interview.type} Round</p>
                              {applicant?.phone && (
                                <p className="text-[10px] text-slate-400 font-bold flex items-center gap-1">
                                  <Phone size={10} /> {applicant.phone}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 mb-4 px-1">
                          <Calendar size={12} className="text-amber-500" />
                          {interview.date} at {interview.time}
                        </div>
                        <Button className="w-full font-bold bg-amber-50 hover:bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:hover:bg-amber-900/50 dark:text-amber-400 border-0 h-10 rounded-xl">
                          Evaluate Now <ChevronRight size={14} className="ml-1" />
                        </Button>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            )}

            {activeTab === 'finalized' && (
              <div className="space-y-6">
                {/* Guidance Banner */}
                {completed.length > 0 && (
                  <div className="bg-emerald-50/50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-900/20 p-4 rounded-2xl flex items-start gap-3">
                    <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl text-emerald-600 dark:text-emerald-400">
                      <CheckCircle size={20} />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-emerald-900 dark:text-emerald-100">Evaluations Complete</h4>
                      <p className="text-xs text-emerald-700/80 dark:text-emerald-400/80 mt-1 leading-relaxed">
                        These candidates have been reviewed. Their profiles in the main dashboard have been updated based on your final recommendations.
                      </p>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {completed.length === 0 ? (
                    <div className="col-span-full py-20 text-center text-slate-400">
                      <p className="font-bold">No completed evaluations found</p>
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
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        onClick={() => setSelectedInterviewId(interview.id)}
                        className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-emerald-100 dark:border-emerald-900/20 shadow-sm hover:shadow-md cursor-pointer transition-all opacity-80 hover:opacity-100"
                      >
                        <div className="flex items-center gap-4 mb-4">
                          <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-slate-600 dark:text-slate-300 text-lg">
                            {applicant?.name?.[0] || 'U'}
                          </div>
                          <div>
                            <h4 className="font-bold text-slate-900 dark:text-white leading-tight">{applicant?.name || 'Candidate'}</h4>
                            <div className="flex flex-col gap-0.5 mt-0.5">
                              <div className="flex items-center gap-1.5">
                                <Star size={12} className="text-amber-500 fill-amber-500" />
                                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{avgScore} Score</span>
                              </div>
                              {applicant?.phone && (
                                <p className="text-[10px] text-slate-400 font-bold flex items-center gap-1">
                                  <Phone size={10} /> {applicant.phone}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                        <Badge className={`w-full py-1.5 text-[10px] uppercase font-black ${decisionColor}`}>
                          {interview.feedback?.decision?.replace('_', ' ') || 'Reviewed'}
                        </Badge>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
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

      <AnimatePresence>
        {schedulingApplicant && (
          <ScheduleInterviewModal
            applicant={schedulingApplicant}
            onClose={() => setSchedulingApplicant(null)}
            onSchedule={async (data) => {
              await scheduleInterview({
                ...data,
                applicantId: schedulingApplicant.id,
                candidateId: schedulingApplicant.userId,
                jobId: schedulingApplicant.jobId
              });

              // Send notification email with safety catch
              try {
                await sendInterviewEmail(
                  schedulingApplicant.email,
                  schedulingApplicant.name,
                  data.date,
                  data.time,
                  data.type,
                  data.meetingLink
                );
              } catch (emailError) {
                console.error('Email notification failed:', emailError);
              }

              setSchedulingApplicant(null);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
