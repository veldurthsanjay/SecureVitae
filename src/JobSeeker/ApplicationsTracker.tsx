import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Briefcase, MapPin, Calendar, CheckCircle2, Eye, Award,
  XCircle, Gift, ChevronDown, ChevronUp, FileText, Phone,
  Clock, Sparkles, User
} from 'lucide-react';
import { Card } from '../Shared/Card';
import { Badge } from '../Shared/Badge';
import { cn } from '../Shared/lib/utils';
import { useAuth } from '../Shared/context/AuthContext';

// Status pipeline steps (rejected/offer are terminal states shown separately)
const PIPELINE_STEPS = [
  { id: 'applied',     label: 'Applied',     icon: CheckCircle2 },
  { id: 'viewed',      label: 'Viewed',      icon: Eye },
  { id: 'shortlisted', label: 'Shortlisted', icon: Award },
  { id: 'interview',   label: 'Interview',   icon: Calendar },
  { id: 'offer',       label: 'Offer',       icon: Gift },
];

function getStepIndex(status: string): number {
  const idx = PIPELINE_STEPS.findIndex(s => s.id === status);
  return idx >= 0 ? idx : 0;
}

function statusBadgeClass(status: string) {
  switch (status) {
    case 'applied':     return 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800';
    case 'viewed':      return 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800';
    case 'shortlisted': return 'bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400 border-purple-200 dark:border-purple-800';
    case 'interview':   return 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800';
    case 'offer':       return 'bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800';
    case 'rejected':    return 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800';
    default:            return 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200';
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
  const { applicants, jobs, user } = useAuth();
  const [expanded, setExpanded] = useState<string | null>(null);

  // Only show current user's applications
  const myApplications = applicants
    .filter(app => app.userId === user?.id)
    .sort((a, b) => {
      const ta = a.appliedAt?.toDate?.() ?? new Date(a.appliedAt ?? 0);
      const tb = b.appliedAt?.toDate?.() ?? new Date(b.appliedAt ?? 0);
      return tb.getTime() - ta.getTime();
    });

  const getJob = (jobId: string) => jobs.find(j => j.id === jobId);

  if (myApplications.length === 0) {
    return (
      <div className="space-y-8">
        <div>
          <h2 className="text-2xl md:text-4xl font-bold text-slate-900 dark:text-white mb-2">My Applications</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm md:text-lg">Track the status of your job applications in real-time.</p>
        </div>
        <Card className="p-16 text-center border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-2xl">
          <div className="w-20 h-20 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Briefcase className="text-slate-200 dark:text-slate-700" size={40} />
          </div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No applications yet</h3>
          <p className="text-slate-400 max-w-sm mx-auto">Go to the <strong>Jobs</strong> tab, find a role you like, and click <strong>Apply Now</strong> to get started.</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between">
        <div>
          <h2 className="text-2xl md:text-4xl font-bold text-slate-900 dark:text-white mb-2">My Applications</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm md:text-lg">
            {myApplications.length} application{myApplications.length !== 1 ? 's' : ''} · Track your progress in real-time.
          </p>
        </div>
        <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 bg-emerald-50 dark:bg-emerald-900/20 px-3 py-1.5 rounded-full border border-emerald-100 dark:border-emerald-900/40">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          Live Updates
        </div>
      </div>

      <div className="space-y-5">
        {myApplications.map((app, i) => {
          const job = getJob(app.jobId);
          const isRejected = app.status === 'rejected';
          const isOffer = app.status === 'offer';
          const stepIndex = isRejected ? -1 : getStepIndex(app.status);
          const isExpanded = expanded === app.id;

          // Progress bar width: prefer app.progress from HR, fallback to step-based
          const progressPct = isRejected ? 0 : 
            (app.progress !== undefined ? app.progress : Math.round((stepIndex / (PIPELINE_STEPS.length - 1)) * 100));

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
                {/* Offer banner */}
                {isOffer && (
                  <div className="px-6 py-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold text-center tracking-wider flex items-center justify-center gap-2">
                    <Sparkles size={14} /> CONGRATULATIONS — YOU HAVE AN OFFER LETTER!
                  </div>
                )}
                {/* Rejected banner */}
                {isRejected && (
                  <div className="px-6 py-1.5 bg-red-50 dark:bg-red-900/20 border-b border-red-100 dark:border-red-900/30 text-red-500 text-xs font-semibold text-center tracking-wide">
                    This application was not selected. Don't give up — keep applying!
                  </div>
                )}

                <div className="p-5 sm:p-8">
                  {/* Header row */}
                  <div className="flex flex-col sm:flex-row items-start justify-between gap-4 mb-6">
                    <div className="flex items-start gap-3 sm:gap-4 min-w-0">
                      <div className={cn(
                        "w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center shrink-0 border",
                        isOffer ? "bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800" :
                        isRejected ? "bg-red-50 dark:bg-red-900/20 border-red-100 dark:border-red-800" :
                        "bg-slate-50 dark:bg-slate-800 border-slate-100 dark:border-slate-700"
                      )}>
                        <Briefcase size={22} sm:size={26} className={cn(
                          isOffer ? "text-amber-600" : isRejected ? "text-red-400" : "text-emerald-600"
                        )} />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-tight truncate">
                          {job?.title || app.jobTitle || 'Position'}
                        </h3>
                        <p className="text-emerald-600 dark:text-emerald-400 font-bold text-xs sm:text-sm mt-0.5 truncate">
                          {job?.companyName || app.companyName || 'Company'}
                        </p>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 text-[10px] sm:text-xs text-slate-400">
                          {(job?.location || job?.city) && (
                            <span className="flex items-center gap-1"><MapPin size={10} />{job.location || job.city}</span>
                          )}
                          {(job?.jobType || job?.type) && (
                            <span className="flex items-center gap-1"><Briefcase size={10} />{job.jobType || job.type}</span>
                          )}
                          <span className="flex items-center gap-1">
                            <Clock size={10} /> {formatDate(app.appliedAt)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-start w-full sm:w-auto gap-2 shrink-0 border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-50 dark:border-slate-800/50">
                      <Badge className={cn("px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full text-[9px] sm:text-xs font-bold uppercase tracking-wider border", statusBadgeClass(app.status))}>
                        {app.status === 'offer' ? '🎉 Offer' :
                         app.status === 'rejected' ? '✕ Not Selected' :
                         app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                      </Badge>
                      {app.matchScore > 0 && (
                        <span className="text-[10px] sm:text-xs text-slate-400">
                          Match: <strong className="text-slate-600 dark:text-emerald-400">{app.matchScore}%</strong>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Progress Pipeline */}
                  {!isRejected && (
                    <div className="mb-6">
                      {/* Step labels + icons */}
                      <div className="flex items-start justify-between relative z-10 mb-3 gap-1">
                        {PIPELINE_STEPS.map((step, idx) => {
                          const done = idx <= stepIndex;
                          const current = idx === stepIndex;
                          return (
                            <div key={step.id} className="flex flex-col items-center gap-1.5 flex-1 min-w-0">
                              <div className={cn(
                                "w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl flex items-center justify-center transition-all duration-500 shrink-0",
                                done && !current ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/30" :
                                current && isOffer ? "bg-amber-500 text-white shadow-md shadow-amber-500/30 ring-2 sm:ring-4 ring-amber-100 dark:ring-amber-900/40" :
                                current ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/30 ring-2 sm:ring-4 ring-emerald-100 dark:ring-emerald-900/30" :
                                "bg-slate-100 dark:bg-slate-800 text-slate-300 dark:text-slate-600"
                              )}>
                                <step.icon size={14} sm:size={17} />
                              </div>
                              <span className={cn(
                                "text-[8px] sm:text-[10px] font-bold uppercase tracking-tighter sm:tracking-wider text-center leading-tight truncate w-full px-0.5",
                                done ? (isOffer && current ? "text-amber-600 dark:text-amber-400" : "text-emerald-600 dark:text-emerald-400") :
                                "text-slate-300 dark:text-slate-600"
                              )}>{step.label}</span>
                            </div>
                          );
                        })}
                      </div>

                      {/* Progress bar */}
                      <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <motion.div
                          className={cn("h-full rounded-full", isOffer ? "bg-amber-500" : "bg-emerald-500")}
                          initial={{ width: 0 }}
                          animate={{ width: `${progressPct}%` }}
                          transition={{ duration: 0.8, ease: 'easeOut' }}
                        />
                      </div>
                      <p className="text-[10px] text-slate-400 text-right mt-1 font-semibold">{progressPct}% complete</p>
                    </div>
                  )}

                  {/* Rejected state — no pipeline bar */}
                  {isRejected && (
                    <div className="flex items-center gap-3 p-4 rounded-2xl bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/30 mb-5">
                      <XCircle size={22} className="text-red-400 shrink-0" />
                      <div>
                        <p className="text-sm font-bold text-red-600 dark:text-red-400">Application Not Selected</p>
                        <p className="text-xs text-red-400 dark:text-red-500 mt-0.5">The recruiter has moved forward with other candidates. Keep applying!</p>
                      </div>
                    </div>
                  )}

                  {/* Expandable details */}
                  <button
                    onClick={() => setExpanded(isExpanded ? null : app.id)}
                    className="flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                  >
                    {isExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                    {isExpanded ? 'Hide details' : 'Show application details'}
                  </button>

                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="pt-5 mt-5 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {app.phone && (
                            <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                              <Phone size={14} className="text-slate-400" />
                              <span>{app.phone}</span>
                            </div>
                          )}
                          {app.coverLetter && (
                            <div className="sm:col-span-2">
                              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                                <FileText size={11} /> Cover Letter
                              </p>
                              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-4 whitespace-pre-line">{app.coverLetter}</p>
                            </div>
                          )}
                          {app.noticePeriod && (
                            <div className="text-sm">
                              <span className="text-xs text-slate-400 font-semibold block mb-0.5">Notice Period</span>
                              <span className="text-slate-700 dark:text-slate-300">{app.noticePeriod}</span>
                            </div>
                          )}
                          {app.expectedSalary && (
                            <div className="text-sm">
                              <span className="text-xs text-slate-400 font-semibold block mb-0.5">Expected CTC</span>
                              <span className="text-slate-700 dark:text-slate-300">{Math.round(Number(app.expectedSalary)) || app.expectedSalary}</span>
                            </div>
                          )}
                          {app.resumeFileName && (
                            <div className="text-sm sm:col-span-2 flex items-center gap-2">
                              <FileText size={14} className="text-emerald-600" />
                              <span className="text-slate-600 dark:text-slate-300">{app.resumeFileName}</span>
                            </div>
                          )}
                          {app.aiInsights && (
                            <div className="sm:col-span-2 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-900/30">
                              <p className="text-xs font-bold text-emerald-600 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                                <Sparkles size={11} /> AI Match Insight
                              </p>
                              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{app.aiInsights}</p>
                            </div>
                          )}
                          
                          {job?.isWalkIn && (
                            <div className="sm:col-span-2 p-5 rounded-2xl bg-amber-50/50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-800/50">
                              <div className="flex items-center justify-between mb-4">
                                <p className="text-xs font-bold text-amber-600 uppercase tracking-wider flex items-center gap-1.5">
                                  <MapPin size={11} /> Walk-in Details
                                </p>
                                {job.walkInGoogleMapsLink && (
                                  <a 
                                    href={job.walkInGoogleMapsLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-[10px] font-black uppercase text-amber-700 bg-amber-100 px-2 py-1 rounded hover:bg-amber-200 transition-colors"
                                  >
                                    Get Directions
                                  </a>
                                )}
                              </div>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                  <p className="text-xs text-slate-400 font-semibold mb-1">Interview Venue</p>
                                  <p className="text-sm text-slate-700 dark:text-slate-300 font-bold">{job.walkInAddress}</p>
                                </div>
                                <div>
                                  <p className="text-xs text-slate-400 font-semibold mb-1">Schedule</p>
                                  <div className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                                    <Clock size={14} className="text-amber-500" />
                                    <span>{job.walkInDateTime}</span>
                                  </div>
                                </div>
                                {job.walkInContactPerson && (
                                  <div>
                                    <p className="text-xs text-slate-400 font-semibold mb-1">Contact Person</p>
                                    <div className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                                      <User size={14} className="text-amber-500" />
                                      <span>{job.walkInContactPerson}</span>
                                    </div>
                                  </div>
                                )}
                                {job.walkInContactPhone && (
                                  <div>
                                    <p className="text-xs text-slate-400 font-semibold mb-1">Contact Phone</p>
                                    <a href={`tel:${job.walkInContactPhone}`} className="flex items-center gap-2 text-sm text-amber-600 hover:underline font-bold">
                                      <Phone size={14} />
                                      <span>{job.walkInContactPhone}</span>
                                    </a>
                                  </div>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                        
                        {/* Action footer for expanded view */}
                        {!isOffer && !isRejected && (
                          <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                            <button
                              onClick={() => {
                                if (window.confirm('Are you sure you want to withdraw this application? This action cannot be undone.')) {
                                  // Local simulation: In real app, this calls Firebase
                                  alert('Application withdrawn successfully.');
                                }
                              }}
                              className="px-4 py-2 text-xs font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-xl border border-red-100 dark:border-red-900/30 transition-all flex items-center gap-2"
                            >
                              <XCircle size={14} />
                              Withdraw Application
                            </button>
                          </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
