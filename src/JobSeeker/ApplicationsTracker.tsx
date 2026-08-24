import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Briefcase, MapPin, Calendar, CheckCircle2, Eye, Award,
  XCircle, Gift, Phone, Info,
  Clock, Sparkles, User, ClipboardList, Send, ExternalLink, Video, Mail
} from 'lucide-react';
import { Card } from '../Shared/Card';
import { Badge } from '../Shared/Badge';
import { cn } from '../Shared/lib/utils';
import { useAuth } from '../Shared/context/AuthContext';
import { useRealtimeStore } from '../Shared/store/useRealtimeStore';
import { Button } from '../Shared/Button';
import { CompanyLogo } from '../Shared/components/CompanyLogo';
import { JobDetailsModal } from '../Shared/JobDetailsModal';

// Status pipeline steps (rejected/offer are terminal states shown separately)
const PIPELINE_STEPS = [
  { id: 'applied', label: 'Applied', icon: CheckCircle2 },
  { id: 'viewed', label: 'Viewed', icon: Eye },
  { id: 'shortlisted', label: 'Shortlisted', icon: Award },
  { id: 'assignment', label: 'Assignment', icon: ClipboardList },
  { id: 'interview', label: 'Interview', icon: Calendar },
  { id: 'offer', label: 'Offer', icon: Gift },
];

function getStepIndex(status: string): number {
  const idx = PIPELINE_STEPS.findIndex(s => s.id === status);
  return idx >= 0 ? idx : 0;
}

function statusBadgeClass(status: string) {
  switch (status) {
    case 'applied': return 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800';
    case 'viewed': return 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800';
    case 'shortlisted': return 'bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400 border-purple-200 dark:border-purple-800';
    case 'interview': return 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800';
    case 'offer': return 'bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800';
    case 'rejected': return 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800';
    default: return 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200';
  }
}

function formatDate(ts: any): string {
  if (!ts) return '—';
  try {
    const date = ts?.toDate ? ts.toDate() : new Date(ts);
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  } catch {
    return '—';
  }
}

export function ApplicationsTracker() {
  const { jobs, user, submitAssignment, interviews } = useAuth();
  const applicants = useRealtimeStore(state => state.applications);
  const [subTab, setSubTab] = useState<'hunt' | 'assignments' | 'selection'>('hunt');
  const [submissionUrls, setSubmissionUrls] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState<string | null>(null);
  const [selectedJob, setSelectedJob] = useState<any>(null);

  // Group applications by status
  const myApplications = applicants
    .filter(app => app.userId === user?.id)
    .sort((a, b) => {
      const ta = (a.appliedAt as any)?.toDate?.() ?? new Date(a.appliedAt ?? 0);
      const tb = (b.appliedAt as any)?.toDate?.() ?? new Date(b.appliedAt ?? 0);
      return tb.getTime() - ta.getTime();
    });

  const huntApps = myApplications;

  const assignmentApps = myApplications.filter(app =>
    app.status === 'assignment' || (app.assignment && app.assignment.status === 'pending')
  );

  const selectionApps = myApplications.filter(app =>
    ['interview', 'offer'].includes(app.status)
  );

  const activeApps = subTab === 'hunt' ? huntApps :
    subTab === 'assignments' ? assignmentApps :
      selectionApps;

  const getJob = (jobId: string) => jobs.find(j => j.id === jobId);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="text-2xl md:text-4xl font-bold text-slate-900 dark:text-white mb-2">My Applications</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm md:text-lg">
            {myApplications.length} total applications · Track your progress in real-time.
          </p>
        </div>
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 scroll-smooth w-full md:w-auto">
          {[
            { id: 'hunt', label: 'Applications', count: huntApps.length, icon: Send },
            { id: 'assignments', label: 'Assignments', count: assignmentApps.length, icon: ClipboardList },
            { id: 'selection', label: 'Interviews', count: selectionApps.length, icon: Calendar }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSubTab(tab.id as any)}
              className={cn(
                "flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all border shrink-0 whitespace-nowrap",
                subTab === tab.id 
                  ? "bg-emerald-600 text-white border-emerald-600 shadow-lg shadow-emerald-600/20" 
                  : "bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
              )}
            >
              <tab.icon size={12} />
              {tab.label}
              <span className={cn(
                "ml-1 text-[9px] px-2 py-0.5 rounded-full",
                subTab === tab.id ? "bg-white/20 text-white" : "bg-slate-50 dark:bg-slate-800 text-slate-500"
              )}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-5">
        <AnimatePresence mode="wait">
          {activeApps.length > 0 ? (
            <motion.div
              key={subTab}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="space-y-5"
            >
              {activeApps.map((app, i) => {
                const job = getJob(app.jobId);
                const isRejected = app.status === 'rejected';
                const isOffer = app.status === 'offer';
                const stepIndex = isRejected ? -1 : getStepIndex(app.status);

                // Progress bar logic
                const progressPct = isRejected ? 0 :
                  (app.progress !== undefined ? app.progress : Math.round((getStepIndex(app.status) / (PIPELINE_STEPS.length - 1)) * 100));

                const appInterviews = interviews.filter(it => it.applicantId === app.id);

                return (
                  <motion.div
                    key={app.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.06 }}
                  >
                    <Card className={cn(
                      "overflow-hidden border transition-all duration-300 rounded-2xl",
                      isRejected ? "border-red-100 dark:border-red-900/30 bg-white dark:bg-slate-900" :
                        isOffer ? "border-amber-200 dark:border-amber-800 bg-white dark:bg-slate-900 shadow-amber-100 dark:shadow-amber-900/10 shadow-xl" :
                          "border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 hover:shadow-lg"
                    )}>
                      {/* Banners */}
                      {isOffer && (
                        <div className="px-6 py-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold text-center tracking-wider flex items-center justify-center gap-2">
                          <Sparkles size={14} /> CONGRATULATIONS — YOU HAVE AN OFFER LETTER!
                        </div>
                      )}

                      {isRejected && (
                        <div className="px-6 py-2 bg-gradient-to-r from-violet-600 via-fuchsia-500 to-pink-500 text-white text-[10px] sm:text-xs font-black uppercase text-center tracking-widest flex items-center justify-center gap-2">
                          <Sparkles size={14} /> KEEP GOING — EVERY REDIRECTION IS A SETUP FOR A COMEBACK!
                        </div>
                      )}

                      {!isOffer && app.status === 'interview' && appInterviews.length > 0 && (
                        <div className="px-6 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-[10px] font-black text-center tracking-widest flex items-center justify-center gap-2 uppercase">
                          <Video size={14} /> Interview Scheduled — Check details below
                        </div>
                      )}

                      <div className="p-5 sm:p-8">
                        {/* Header */}
                        <div className="flex flex-col sm:flex-row items-start justify-between gap-4 mb-6">
                          <div className="flex items-start gap-4 flex-1 min-w-0">
                            <CompanyLogo
                              companyId={job?.companyId || app?.hrId}
                              fallbackLogo={job?.companyLogo || app?.companyLogo}
                              className={cn(
                                "w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center shrink-0 border overflow-hidden bg-white dark:bg-slate-900",
                                isOffer ? "border-amber-200 dark:border-amber-800 shadow-md" :
                                  isRejected ? "border-red-100 dark:border-red-800" :
                                    "border-slate-100 dark:border-slate-700 shadow-sm"
                              )}
                              imageClassName="w-full h-full object-contain p-2"
                              fallbackIcon={<Briefcase size={22} className={cn(isOffer ? "text-amber-600" : isRejected ? "text-red-400" : "text-emerald-600")} />}
                            />
                             <div className="min-w-0 flex-1 text-left">
                              <h3 
                                onClick={() => job && setSelectedJob(job)}
                                className={cn(
                                  "text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate",
                                  job ? "hover:text-emerald-500 cursor-pointer transition-colors" : ""
                                )}
                              >
                                {job?.title || app.jobTitle || 'Position'}
                              </h3>
                              <p 
                                onClick={() => job && setSelectedJob(job)}
                                className={cn(
                                  "text-emerald-600 dark:text-emerald-400 font-bold text-xs sm:text-sm mt-0.5 truncate",
                                  job ? "hover:text-emerald-700 cursor-pointer transition-colors" : ""
                                )}
                              >
                                {job?.companyName || app.companyName || 'Verified Company'}
                              </p>
                              <div className="flex flex-wrap items-center gap-3 mt-1.5 text-[10px] sm:text-xs text-slate-400">
                                <span className="flex items-center gap-1"><MapPin size={10} />{job?.location || 'Remote'}</span>
                                <span className="flex items-center gap-1"><Clock size={10} /> {formatDate(app.appliedAt)}</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-2">
                            <Badge className={cn("px-2.5 py-0.5 rounded-full text-[9px] sm:text-xs font-bold uppercase tracking-wider", statusBadgeClass(app.status))}>
                              {app.status === 'offer' ? '🎉 Offer' : 
                               app.status === 'rejected' ? '✕ Not Selected' : 
                               (app.status === 'interview' && appInterviews.length === 0) ? '⏳ To be Scheduled' : 
                               app.status}
                            </Badge>
                            <span className="text-[10px] text-slate-400">Match: <strong className="text-emerald-600">{app.matchScore}%</strong></span>
                          </div>
                        </div>
                        {/* GLOBAL PIPELINE PROGRESS - ONLY IN APPLICATIONS TAB */}
                        {subTab === 'hunt' && (
                          <div className="mb-10 px-1 py-6 bg-slate-50/50 dark:bg-slate-900/30 rounded-3xl border border-slate-100 dark:border-slate-800/50 relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-3">
                              <Sparkles size={40} className="text-emerald-500/5" />
                            </div>

                            <div className="flex items-center justify-between mb-6 px-4">
                              <div>
                                <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-widest mb-1">Application Status</h4>
                                <p className="text-[10px] text-slate-400 font-bold uppercase">Step {stepIndex + 1} of {PIPELINE_STEPS.length}: <span className="text-emerald-600">
                                  {(app.status === 'interview' && appInterviews.length === 0) ? 'Scheduling Interview' : PIPELINE_STEPS[stepIndex]?.label}
                                </span></p>
                              </div>
                              <Badge className="bg-emerald-600 text-white text-[9px] uppercase font-black px-3 py-1 shadow-md shadow-emerald-600/20">
                                {Math.round(((stepIndex + 1) / PIPELINE_STEPS.length) * 100)}% Complete
                              </Badge>
                            </div>

                            <div className="w-full overflow-x-auto no-scrollbar pb-2">
                              <div className="flex items-center justify-between relative gap-1 px-4 min-w-[500px] md:min-w-0">
                                {/* Background Line */}
                                <div className="absolute top-[18px] left-8 right-8 h-[4px] bg-slate-200/50 dark:bg-slate-800/50 z-0 rounded-full" />

                                {/* Progress Line */}
                                <motion.div
                                  initial={{ width: 0 }}
                                  animate={{ width: `calc(${((stepIndex < PIPELINE_STEPS.length - 1 ? stepIndex + 0.5 : stepIndex) / (PIPELINE_STEPS.length - 1)) * 100}%)` }}
                                  className="absolute top-[18px] left-8 h-[4px] bg-emerald-500 z-0 rounded-full shadow-[0_0_12px_rgba(16,185,129,0.6)]"
                                />

                                {PIPELINE_STEPS.map((step, idx) => {
                                  const done = idx <= stepIndex;
                                  const current = idx === stepIndex;
                                  return (
                                    <div key={step.id} className="flex flex-col items-center gap-3 relative z-10">
                                      <div className={cn(
                                        "w-9 h-9 sm:w-10 sm:h-10 rounded-2xl flex items-center justify-center transition-all duration-500 border-2",
                                        done && !current ? "bg-emerald-600 border-emerald-600 text-white shadow-lg shadow-emerald-500/20" :
                                          current ? "bg-emerald-600 border-emerald-400 text-white ring-4 ring-emerald-100 dark:ring-emerald-900/20 shadow-xl shadow-emerald-500/30" :
                                            "bg-white dark:bg-slate-900 text-slate-300 dark:text-slate-600 border-slate-100 dark:border-slate-800"
                                      )}>
                                        <step.icon size={current ? 18 : 16} />
                                      </div>
                                      <span className={cn(
                                        "text-[9px] font-black uppercase tracking-tighter whitespace-nowrap",
                                        done ? "text-emerald-600" : "text-slate-400"
                                      )}>
                                        {step.label}
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        )}

                        {/* REVEAL RECRUITER CONTACT DETAILS FOR ACTIVE APPLICANTS */}
                        {subTab === 'hunt' && job && job.contactMethod !== 'Platform' && (job.contactEmail || job.contactPhone) && (
                          (job.contactVisibility === 'public' || job.contactVisibility === 'application') && (
                            <div className="mb-6 p-5 bg-blue-50/30 dark:bg-blue-950/10 border border-blue-100/50 dark:border-blue-900/30 rounded-2xl text-left">
                              <h4 className="text-[10px] font-black text-blue-900 dark:text-blue-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                                <Mail size={12} className="text-blue-500" /> Recruiter Contact (Revealed on Application)
                              </h4>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {job.contactEmail && (
                                  <div>
                                    <p className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-0.5">Email</p>
                                    <a href={`mailto:${job.contactEmail}`} className="text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-emerald-500 transition-colors break-all">
                                      {job.contactEmail}
                                    </a>
                                  </div>
                                )}
                                {job.contactPhone && (
                                  <div>
                                    <p className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-0.5">Phone</p>
                                    <a href={`tel:${job.contactPhone}`} className="text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-emerald-500 transition-colors">
                                      {job.contactPhone}
                                    </a>
                                  </div>
                                )}
                              </div>
                            </div>
                          )
                        )}

                        {/* PROMINENT ASSIGNMENT VIEW */}
                        {subTab === 'assignments' && app.assignment && (
                          <div className="mt-6">
                            <div className="relative p-6 rounded-3xl bg-gradient-to-br from-emerald-50/80 to-emerald-100/50 dark:from-emerald-900/10 dark:to-emerald-800/10 border border-emerald-200/50 dark:border-emerald-800/30 overflow-hidden">
                              <div className="absolute top-0 right-0 p-4 opacity-10 dark:opacity-5 text-emerald-600">
                                <ClipboardList size={80} />
                              </div>

                              <div className="relative z-10">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
                                  <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-2xl bg-white dark:bg-slate-900 shadow-sm flex items-center justify-center text-emerald-600 border border-emerald-100 dark:border-emerald-800">
                                      <ClipboardList size={20} />
                                    </div>
                                    <div>
                                      <h4 className="text-base font-black text-slate-900 dark:text-white leading-tight">{app.assignment.title}</h4>
                                      <div className="flex items-center gap-2 mt-1">
                                        <Badge className={cn(
                                          "text-[9px] uppercase tracking-widest px-2 py-0.5 border-none font-black",
                                          app.assignment.status === 'pending' 
                                            ? "bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400" 
                                            : "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300"
                                        )}>
                                          {app.assignment.status}
                                        </Badge>
                                        {app.assignment.dueDate && (
                                          <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                                            <Clock size={10} /> Deadline: {app.assignment.dueDate}
                                          </span>
                                        )}
                                        {app.assignment.estimatedTime && (
                                          <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                                            <Briefcase size={10} /> Time: {app.assignment.estimatedTime}
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                  {app.assignment.resourceLink && (
                                    <a
                                      href={app.assignment.resourceLink.startsWith('http') ? app.assignment.resourceLink : `https://${app.assignment.resourceLink}`}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="flex items-center gap-1.5 text-[10px] font-black text-emerald-600 bg-white dark:bg-slate-900 px-3 py-1.5 rounded-xl border border-emerald-100 dark:border-emerald-900/30 hover:bg-emerald-50 transition-colors shadow-sm"
                                    >
                                      <ExternalLink size={12} /> VIEW BRIEF
                                    </a>
                                  )}
                                </div>

                                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-6 bg-white/40 dark:bg-slate-950/20 p-4 rounded-2xl border border-white/60 dark:border-slate-800/40">
                                  {app.assignment.description}
                                </p>

                                {app.assignment.status === 'pending' ? (
                                  <div className="space-y-4">
                                    <div className="flex flex-col gap-3">
                                      <div className="flex items-center gap-2 px-1">

                                        <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Submit Your Solution</label>
                                      </div>
                                      <div className="flex flex-col sm:flex-row gap-2">
                                        <div className="relative flex-1 group">
                                          <input
                                            value={submissionUrls[app.id] || ''}
                                            onChange={(e) => setSubmissionUrls(prev => ({ ...prev, [app.id]: e.target.value }))}
                                            placeholder="Paste your solution link (e.g., GitHub, Drive)"
                                            className="w-full px-5 py-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 text-sm dark:text-white transition-all shadow-sm"
                                          />
                                        </div>
                                        <Button
                                          loading={submitting === app.id}
                                          disabled={!submissionUrls[app.id]}
                                          onClick={async () => {
                                            setSubmitting(app.id);
                                            try {
                                              await submitAssignment(app.id, submissionUrls[app.id]);
                                              setSubmissionUrls(prev => ({ ...prev, [app.id]: '' }));
                                            } finally { setSubmitting(null); }
                                          }}
                                          className="bg-[#00df82] hover:bg-[#00c572] !text-white rounded-xl px-6 py-2 text-xs font-[900] uppercase tracking-wider shadow-none border-none ring-0 h-auto min-h-0 [text-shadow:0_0_1px_rgba(255,255,255,0.8)]"
                                        >
                                          Submit Solution
                                        </Button>
                                      </div>
                                    </div>
                                    <p className="px-1 text-[10px] text-slate-400 italic">Please ensure your link is public for the hiring team to review.</p>
                                  </div>
                                ) : (
                                  <div className="flex items-center justify-between p-4 bg-emerald-500/10 dark:bg-emerald-500/5 rounded-2xl border border-emerald-500/20">
                                    <div className="flex items-center gap-3">
                                      <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center">
                                        <CheckCircle2 size={16} />
                                      </div>
                                      <div>
                                        <p className="text-sm font-bold text-emerald-700 dark:text-emerald-400">Solution successfully submitted</p>
                                        <p className="text-[10px] text-emerald-600/70">Awaiting recruiter review</p>
                                      </div>
                                    </div>
                                    <a href={app.assignment.submissionUrl} target="_blank" rel="noreferrer" className="px-4 py-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-[10px] font-black rounded-xl transition-colors">VIEW LINK</a>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        )}

                        {/* PROMINENT INTERVIEW VIEW - ONLY IN SELECTION/INTERVIEW TAB */}
                        {subTab === 'selection' && (app.status === 'interview' || app.status === 'offer') && (
                          <div className="mt-6">
                            {appInterviews.length > 0 ? (
                              <div className="space-y-4">
                                {appInterviews.map((interview) => (
                                  <div key={interview.id} className="group relative bg-white dark:bg-slate-900/50 rounded-3xl border border-emerald-100 dark:border-slate-800 overflow-hidden hover:shadow-xl hover:border-emerald-200 dark:hover:border-emerald-900/50 transition-all duration-300">
                                    <div className="flex flex-col sm:flex-row sm:items-stretch">
                                      {/* Date Stripe */}
                                      <div className="w-full sm:w-24 bg-emerald-50/50 dark:bg-emerald-900/10 border-b sm:border-b-0 sm:border-r border-emerald-100/50 dark:border-emerald-800/50 flex flex-row sm:flex-col items-center justify-center p-4 gap-2 sm:gap-1">
                                        <span className="text-[10px] font-black text-emerald-600/60 dark:text-emerald-400/60 uppercase tracking-tighter">
                                          {new Date(interview.date).toLocaleDateString('en-US', { month: 'short' })}
                                        </span>
                                        <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                                          {new Date(interview.date).getDate()}
                                        </span>
                                      </div>

                                      {/* Content */}
                                      <div className="flex-1 p-5 sm:p-6">
                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                          <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-2">
                                              <Badge className="bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 text-[9px] uppercase tracking-widest font-black border-none px-2 py-0.5">
                                                {interview.type} ROUND
                                              </Badge>
                                              <div className="flex items-center gap-1.5">
                                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                                <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-tighter">Confirmed</span>
                                              </div>
                                            </div>
                                            <h4 className="text-lg font-black text-slate-900 dark:text-white capitalize">Scheduled Interview</h4>
                                            <div className="flex flex-wrap items-center gap-4 mt-3 text-xs font-bold text-slate-500">
                                              <span className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                                                <Clock size={14} className="text-emerald-500" /> {interview.time}
                                              </span>
                                              {interview.meetingLink && (
                                                <span className="flex items-center gap-1.5 text-slate-400">
                                                  <MapPin size={14} className="text-emerald-500" /> Online Meeting (Video Call)
                                                </span>
                                              )}
                                            </div>
                                          </div>

                                          {interview.meetingLink && (
                                            <Button
                                              onClick={() => window.open(interview.meetingLink, '_blank')}
                                              className="bg-[#00df82] hover:bg-[#00c572] !text-white rounded-2xl px-10 py-4 text-[13px] font-[900] uppercase tracking-wider shadow-none border-none ring-0 h-auto min-h-0 [text-shadow:0_0_1px_rgba(255,255,255,0.8)]"
                                            >
                                              Join Interview
                                            </Button>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : subTab === 'selection' ? (
                              <div className="p-10 rounded-[2.5rem] bg-emerald-50/30 dark:bg-emerald-900/5 border-2 border-dashed border-emerald-100 dark:border-emerald-900/20 flex flex-col items-center text-center">
                                <div className="w-16 h-16 rounded-3xl bg-white dark:bg-slate-900 shadow-sm flex items-center justify-center text-emerald-400 mb-4 border border-emerald-50 dark:border-emerald-900/30">
                                  <Sparkles size={32} />
                                </div>
                                <h4 className="text-lg font-black text-emerald-900 dark:text-emerald-300">Coordinating Schedule</h4>
                                <p className="text-xs text-emerald-600/60 dark:text-emerald-400/50 max-w-xs mt-2 leading-relaxed">
                                  The hiring team is currently coordinating with interviewers to pick the best slot for your next round. You'll receive an instant notification once the date and time are confirmed.
                                </p>
                              </div>
                            ) : null}
                          </div>
                        )}

                        {/* Tab Guidance Footer - ONLY IN MAIN APPLICATIONS TAB */}
                        {subTab === 'hunt' && (
                          <div className="mt-8 pt-5 border-t border-slate-50 dark:border-slate-800/50">
                            {app.status === 'assignment' ? (
                              <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 px-4 py-2.5 rounded-xl border border-emerald-100 dark:border-emerald-900/30">
                                <ClipboardList size={14} />
                                Check Assignment Brief & Submit in the "Assignments" Tab
                              </div>
                            ) : app.status === 'interview' ? (
                              <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-amber-600 bg-amber-50 dark:bg-amber-900/20 px-4 py-2.5 rounded-xl border border-amber-100 dark:border-amber-900/30 animate-pulse">
                                <Calendar size={14} />
                                Manage Meetings & Timing in the "Interviews" Tab
                              </div>
                            ) : (
                              <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400">
                                <Info size={14} />
                                {isOffer ? 'Review your offer details above' : 'Application record active — stay tuned for updates'}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </Card>
                  </motion.div>
                );
              })}
            </motion.div>
          ) : (
            <motion.div
              key={`${subTab}-empty`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="py-16 sm:py-24 text-center bg-white dark:bg-slate-900 rounded-3xl border-2 border-dashed border-slate-100 dark:border-slate-800 shadow-sm px-6"
            >
              <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-6">
                {subTab === 'hunt' ? <Send className="text-slate-300" size={32} /> :
                  subTab === 'assignments' ? <ClipboardList className="text-slate-300" size={32} /> :
                    <Calendar className="text-slate-300" size={32} />}
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                {subTab === 'hunt' ? 'Ready to find your match?' :
                  subTab === 'assignments' ? 'No assignments yet' : 'Ready for the interview stage?'}
              </h3>
              <p className="text-slate-400 max-w-xs mx-auto text-xs leading-relaxed mb-8">
                {subTab === 'hunt' ? "Explore thousands of verified jobs and start your high-trust career journey today." :
                  subTab === 'assignments' ? "Keep tracking your applications. Technical tasks will appear here once requested by HR." :
                    "Scheduled interviews and final job offers will appear here when you reach this stage."}
              </p>
              {subTab === 'hunt' && (
                <button onClick={() => window.dispatchEvent(new CustomEvent('navigate-to-jobs'))} className="px-8 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-sm shadow-lg">Explore Jobs</button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {selectedJob && (
        <JobDetailsModal
          job={selectedJob}
          isOpen={!!selectedJob}
          onClose={() => setSelectedJob(null)}
          showApply={false}
          isApplied={true}
        />
      )}
    </div>
  );
}
