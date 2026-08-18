import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, MapPin, Briefcase, TrendingUp, Users, Calendar, Building2, CheckCircle2, Award, Zap, HelpCircle, Clock, Heart, Mail, Globe, ChevronRight, Brain, Sparkles, Info, User, Layout, ArrowRight, Sun, MessageSquare, Lock, ExternalLink, Phone, Linkedin } from 'lucide-react';
import { Button } from './Button';
import { Badge } from './Badge';
import { Card } from './Card';
import { ContentRenderer } from './ContentRenderer';
import { useAuth } from './context/AuthContext';
import { useRealtimeStore } from './store/useRealtimeStore';
import { InterviewPrepModal } from './InterviewPrepModal';
import { AIResumeMatcher } from './AIResumeMatcher';
import { CompanyLogo } from './components/CompanyLogo';
import { WalkInJobDetailsModal } from './WalkInJobDetailsModal';

interface JobDetailsModalProps {
  job: any;
  isOpen: boolean;
  onClose: () => void;
  showApply?: boolean;
  onApply?: (jobId: string, hrId: string) => void;
  isApplying?: boolean;
  isApplied?: boolean;
}

export function JobDetailsModal({
  job,
  isOpen,
  onClose,
  showApply = false,
  onApply,
  isApplying = false,
  isApplied = false
}: JobDetailsModalProps) {
  const isWalkInDrive = Boolean(
    job?.isWalkIn === true ||
    job?.isWalkIn === 'true' ||
    job?.walkInAddress ||
    job?.walkInDate ||
    job?.walkInDateTime ||
    (job?.interviewType && String(job.interviewType).toLowerCase().includes('walk')) ||
    (job?.jobType && String(job.jobType).toLowerCase().includes('walk')) ||
    (job?.title && String(job.title).toLowerCase().includes('walk-in'))
  );

  if (isWalkInDrive) {
    return <WalkInJobDetailsModal job={job} isOpen={isOpen} onClose={onClose} />;
  }
  const { user } = useAuth();
  const applicants = useRealtimeStore(state => state.applications);
  const [showInterviewPrep, setShowInterviewPrep] = useState(false);
  const [isScrolling, setIsScrolling] = useState(false); // isScrolling actually acts as isHidden now
  const lastScrollYRef = useRef(0);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;

    // Reset header when at top of scroll
    if (scrollTop <= 10) {
      if (isScrolling) setIsScrolling(false);
      lastScrollYRef.current = scrollTop;
      return;
    }

    // Ignore scroll events near bottom boundary to prevent layout bounce / shaking loop
    if (scrollHeight - scrollTop - clientHeight < 60) {
      return;
    }

    // Require minimum 15px delta to prevent micro-shaking
    const delta = scrollTop - lastScrollYRef.current;
    if (Math.abs(delta) < 15) return;

    if (delta > 0 && scrollTop > 60) {
      if (!isScrolling) setIsScrolling(true);
    } else if (delta < 0) {
      if (isScrolling) setIsScrolling(false);
    }

    lastScrollYRef.current = scrollTop;
  };

  if (!job) return null;


  // Real-time applicant data for this specific job
  const jobApplicants = applicants.filter(a => a.jobId === job.id);
  const applicantsCount = jobApplicants.length;

  const formatDate = (date: any) => {
    if (!date) return 'N/A';
    let d: Date;
    if (date.seconds) {
      d = new Date(date.seconds * 1000);
    } else {
      d = new Date(date);
    }
    if (isNaN(d.getTime())) return 'Just now';
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const displayCompanyName = job.companyName && job.companyName !== 'Unknown Company'
    ? job.companyName
    : (job.companyId === user?.id ? user?.companyDetails?.companyName : 'Unknown Company');

  const displayCompanyLogo = job.companyLogo || (job.companyId === user?.id ? user?.companyDetails?.logoImage : '');

  const companySlug = (displayCompanyName || 'company').toLowerCase().replace(/[^a-z0-9]/g, '');
  const displayWebsite = job.companyWebsite || job.website || (job.companyId === user?.id ? user?.companyDetails?.website : '') || `https://${companySlug}.com`;
  const displayLinkedin = job.companyLinkedin || job.linkedin || (job.companyId === user?.id ? user?.companyDetails?.linkedin : '') || `https://www.linkedin.com/company/${companySlug}`;

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6">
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
              className="relative w-full max-w-6xl max-h-[90vh] bg-white dark:bg-slate-900 rounded-2xl shadow-2xl overflow-hidden flex flex-col border border-slate-200 dark:border-slate-800"
            >
              {/* Header */}
              <motion.div
                initial={false}
                animate={{ height: isScrolling ? 0 : 'auto', opacity: isScrolling ? 0 : 1 }}
                transition={{ duration: 0.3, ease: 'easeInOut' }}
                className="w-full shrink-0 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 z-10"
                style={{ overflow: 'hidden' }}
              >
                <div className="p-4 sm:p-6 md:p-8 w-full">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <CompanyLogo
                        companyId={job.companyId}
                        fallbackLogo={job.companyLogo}
                        className="w-12 h-12 md:w-16 md:h-16 bg-white dark:bg-slate-800 rounded-xl flex items-center justify-center shadow-sm border border-slate-100 dark:border-slate-700 shrink-0 overflow-hidden"
                        imageClassName="w-full h-full object-contain p-2"
                        fallbackIcon={<Building2 className="text-emerald-600" size={28} />}
                      />
                      <div>
                        <h2 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white">{job.title}</h2>
                        <p className="text-emerald-600 dark:text-emerald-400 font-bold mt-0.5">{displayCompanyName}</p>
                      </div>
                    </div>
                    <button
                      onClick={onClose}
                      className="p-2 hover:bg-white dark:hover:bg-slate-800 rounded-xl transition-colors text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 shrink-0"
                    >
                      <X size={24} />
                    </button>
                  </div>

                  {/* Badge row - individual flexible wrapping */}
                  <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 mt-4 w-full">
                    <Badge className="bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 px-2 sm:px-3 py-1.5 rounded-lg flex items-center justify-center sm:justify-start gap-1.5 text-[9px] sm:text-[10px] font-bold shrink-0 whitespace-nowrap">
                      <CheckCircle2 size={12} className="shrink-0" />
                      Verified Posting
                    </Badge>
                    <Badge className="bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800 px-2 sm:px-3 py-1.5 rounded-lg flex items-center justify-center sm:justify-start gap-1.5 text-[9px] sm:text-[10px] font-bold shrink-0 whitespace-nowrap">
                      <Calendar size={12} className="text-blue-500 shrink-0" />
                      Posted {formatDate(job.postedAt)}
                    </Badge>

                    {job.isUrgent && (
                      <Badge className="bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800 px-2 sm:px-3 py-1.5 rounded-lg flex items-center justify-center sm:justify-start gap-1.5 text-[9px] sm:text-[10px] font-bold shrink-0 whitespace-nowrap">
                        <Zap size={12} className="text-amber-500 shrink-0" />
                        Urgent Hiring
                      </Badge>
                    )}
                    {job.deadline && (
                      <Badge className="bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800 px-2 sm:px-3 py-1.5 rounded-lg flex items-center justify-center sm:justify-start gap-1.5 text-[9px] sm:text-[10px] font-bold shrink-0 whitespace-nowrap">
                        <Clock size={12} className="text-rose-500 shrink-0" />
                        Deadline: {job.deadline}
                      </Badge>
                    )}

                    {displayWebsite && (
                      <a
                        href={displayWebsite.startsWith('http') ? displayWebsite : `https://${displayWebsite}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 text-xs font-extrabold px-3.5 py-2 rounded-xl border bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 border-violet-200 dark:border-violet-800 hover:bg-violet-100 transition-all shrink-0 whitespace-nowrap shadow-sm hover:scale-105"
                      >
                        <Globe size={13} className="text-violet-600 dark:text-violet-400" />
                        Website
                        <ExternalLink size={10} className="opacity-60" />
                      </a>
                    )}
                    {displayLinkedin && (
                      <a
                        href={displayLinkedin.startsWith('http') ? displayLinkedin : `https://${displayLinkedin}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 text-xs font-extrabold px-3.5 py-2 rounded-xl border bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800 hover:bg-blue-100 transition-all shrink-0 whitespace-nowrap shadow-sm hover:scale-105"
                      >
                        <Linkedin size={13} className="text-blue-600 dark:text-blue-400" />
                        LinkedIn Page
                        <ExternalLink size={10} className="opacity-60" />
                      </a>
                    )}
                  </div>
                </div>
              </motion.div>

              {/* Content */}
              <div
                className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-10 space-y-6 md:space-y-10 no-scrollbar"
                onScroll={handleScroll}
              >
                {/* Badges are now in the header for all screen sizes */}

                {/* Quick Info Grid (Deduplicated & Cleaned) */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {(() => {
                    const rawItems = [
                      { icon: Building2, label: 'Org Type', value: job.companyType },
                      { icon: Layout, label: 'Department', value: job.department },
                      { icon: MapPin, label: 'Location', value: job.location || job.city },
                      { icon: Briefcase, label: 'Job Type', value: job.type },
                      {
                        icon: TrendingUp,
                        label: 'Salary (LPA)',
                        value: (job.salaryMin && job.salaryMax)
                          ? `₹${job.salaryMin} LPA – ₹${job.salaryMax} LPA`
                          : job.salary
                      },
                      {
                        icon: Award,
                        label: 'Experience',
                        value: (job.experienceMin !== undefined && job.experienceMax !== undefined && job.experienceMin !== '' && job.experienceMax !== '')
                          ? `${job.experienceMin} - ${job.experienceMax} Yrs`
                          : job.experienceLevel || job.experience
                      },
                      { icon: Clock, label: 'Notice Period', value: job.noticePeriod },
                      { icon: Users, label: 'Openings', value: job.openings },
                      { icon: Building2, label: 'Industry', value: job.industry },
                      { icon: User, label: 'Gender Pref.', value: (job.genderPreference && job.genderPreference !== 'Any') ? job.genderPreference : null },
                      { icon: Calendar, label: 'Age Range', value: (job.ageMin && job.ageMax) ? `${job.ageMin}-${job.ageMax} Yrs` : null },
                      { icon: Sun, label: 'Shift Timing', value: (job.shiftTiming && job.shiftTiming !== 'Not specified') ? job.shiftTiming : null },
                      { icon: MessageSquare, label: 'Interview Type', value: job.interviewType },
                    ];

                    const itemMap = new Map<string, any>();
                    rawItems.forEach(item => {
                      const valStr = String(item.value || '').trim().toLowerCase();
                      if (
                        item.value &&
                        valStr !== '' &&
                        valStr !== 'any' &&
                        valStr !== 'not specified' &&
                        valStr !== 'null' &&
                        valStr !== 'undefined' &&
                        !itemMap.has(item.label)
                      ) {
                        itemMap.set(item.label, item);
                      }
                    });

                    return Array.from(itemMap.values()).map((item, i) => (
                      <div key={i} className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800 transition-all hover:bg-slate-100 dark:hover:bg-slate-800">
                        <div className="flex items-center gap-2 text-slate-400 dark:text-slate-500 mb-1">
                          <item.icon size={14} />
                          <span className="text-[10px] font-bold uppercase tracking-wider">{item.label}</span>
                        </div>
                        <p className="text-sm font-bold text-slate-900 dark:text-white truncate" title={String(item.value)}>{item.value}</p>
                      </div>
                    ));
                  })()}
                </div>

                {/* Education & Graduation Batch Row */}
                {((Array.isArray(job.education) ? job.education.length > 0 : job.education) || (job.targetGraduationYears && job.targetGraduationYears.length > 0)) && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {(Array.isArray(job.education) ? job.education.length > 0 : job.education) && (
                      <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800 border-l-4 border-l-indigo-500">
                        <div className="flex items-center gap-2 text-slate-400 dark:text-slate-500 mb-2">
                          <Award size={14} className="text-indigo-500" />
                          <span className="text-[10px] font-bold uppercase tracking-wider">Required Education</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {Array.isArray(job.education)
                            ? job.education.map((edu: string, i: number) => (
                              <span key={i} className="px-3 py-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 text-xs font-bold rounded-lg">{edu}</span>
                            ))
                            : <span className="text-sm font-bold text-slate-900 dark:text-white">{job.education}</span>
                          }
                        </div>
                      </div>
                    )}
                    {job.targetGraduationYears && job.targetGraduationYears.length > 0 && (
                      <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800 border-l-4 border-l-emerald-500">
                        <div className="flex items-center gap-2 text-slate-400 dark:text-slate-500 mb-2">
                          <Calendar size={14} className="text-emerald-500" />
                          <span className="text-[10px] font-bold uppercase tracking-wider">Target Graduation Batches</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {job.targetGraduationYears.map((year: string, i: number) => (
                            <span key={i} className="px-3 py-1 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 text-xs font-bold rounded-lg">{year} Batch</span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}


                {/* Main Details */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                  <div className="lg:col-span-2 space-y-10">
                    {/* Walk-in Drive Hero Banner */}
                    {job.isWalkIn && (
                      <div className="p-6 md:p-8 bg-gradient-to-br from-emerald-500/10 via-emerald-500/5 to-transparent dark:from-emerald-950/40 dark:via-slate-900 dark:to-slate-900 border-2 border-emerald-500/30 rounded-3xl shadow-xl space-y-6 relative overflow-hidden">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-emerald-500/20">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shadow-lg shadow-emerald-500/30 shrink-0">
                              <MapPin size={20} />
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight">
                                  Walk-in Interview Drive
                                </h3>
                                <span className="px-2.5 py-0.5 text-[10px] font-black uppercase bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 rounded-full border border-emerald-300 dark:border-emerald-700">
                                  Direct Venue Interview
                                </span>
                              </div>
                              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                                Walk-in directly to the office venue on the scheduled date & time for on-the-spot interviews.
                              </p>
                            </div>
                          </div>

                          {job.walkInGoogleMapsLink && (
                            <a
                              href={job.walkInGoogleMapsLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 shrink-0 transition-all"
                            >
                              <ExternalLink size={14} />
                              <span>Open Google Maps</span>
                            </a>
                          )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-1.5 p-4 bg-white/70 dark:bg-slate-900/70 rounded-2xl border border-slate-200/60 dark:border-slate-800">
                            <p className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                              <MapPin size={12} /> Venue Address
                            </p>
                            <p className="text-sm font-bold text-slate-800 dark:text-slate-200 leading-relaxed">
                              {job.walkInAddress || 'Exact venue details provided upon request'}
                            </p>
                          </div>

                          <div className="space-y-1.5 p-4 bg-white/70 dark:bg-slate-900/70 rounded-2xl border border-slate-200/60 dark:border-slate-800">
                            <p className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                              <Calendar size={12} /> Interview Date & Slot
                            </p>
                            <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
                              {job.walkInDate ? `${job.walkInDate}` : 'Scheduled Dates'} {job.walkInStartTime && job.walkInEndTime ? `(${job.walkInStartTime} - ${job.walkInEndTime})` : ''}
                            </p>
                            {job.walkInDateTime && !job.walkInDate && (
                              <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{job.walkInDateTime}</p>
                            )}
                          </div>

                          <div className="space-y-1.5 p-4 bg-white/70 dark:bg-slate-900/70 rounded-2xl border border-slate-200/60 dark:border-slate-800 md:col-span-2">
                            <p className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                              <User size={12} /> HR Contact Person
                            </p>
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-sm font-bold text-slate-800 dark:text-slate-200">
                                {job.walkInContactPerson || job.contactPerson || 'HR Desk'}
                              </span>
                              {(job.walkInContactPhone || job.contactPhone) && (
                                <a
                                  href={`tel:${job.walkInContactPhone || job.contactPhone}`}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 font-bold text-xs rounded-xl border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 transition-colors"
                                >
                                  <Phone size={12} />
                                  <span>{job.walkInContactPhone || job.contactPhone}</span>
                                </a>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="space-y-4">
                      <h4 className="flex items-center gap-2 text-sm md:text-base font-bold text-slate-900 dark:text-white mb-4">
                        <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center">
                          <Briefcase size={16} className="text-emerald-600" />
                        </div>
                        Job Responsibilities
                      </h4>
                      <ContentRenderer content={job.responsibilities || job.description} />
                    </div>

                    <div className="space-y-4">
                      <h4 className="flex items-center gap-2 text-sm md:text-base font-bold text-slate-900 dark:text-white mb-4">
                        <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center">
                          <Award size={16} className="text-emerald-600" />
                        </div>
                        Job Requirements
                      </h4>
                      <ContentRenderer content={job.requirements || 'Contact employer for detailed requirements.'} />
                    </div>

                    {job.questions && job.questions.length > 0 && (
                      <section className="space-y-4">
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                          <div className="w-1.5 h-6 bg-emerald-500 rounded-full" />
                          Screening Questions
                        </h3>
                        <div className="space-y-3">
                          {job.questions.map((q: any, i: number) => (
                            <div key={i} className="p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 rounded-xl flex items-start gap-3">
                              <HelpCircle size={18} className="text-emerald-600 mt-0.5" />
                              <div>
                                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">{q.text}</p>
                                <div className="flex gap-2 mt-1.5">
                                  <span className="text-[10px] font-bold uppercase py-0.5 px-2 bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400 rounded-md">{q.type}</span>
                                  <span className="text-[10px] font-bold uppercase py-0.5 px-2 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-md">Required</span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </section>
                    )}

                    {/* Interview Roadmap Visual */}
                    {job.interviewSteps && job.interviewSteps.length > 0 && (
                      <section className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                        <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
                          <div className="w-1.5 h-3 bg-blue-500 rounded-full" />
                          Interview Process Roadmap
                        </h3>
                        <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
                          {job.interviewSteps.map((step: string, idx: number) => (
                            <React.Fragment key={idx}>
                              <div className="flex-shrink-0">
                                <div className="py-2 px-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-center shadow-sm min-w-[100px] max-w-[120px]">
                                  <span className="text-[8px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">Round {idx + 1}</span>
                                  <p className="text-xs font-extrabold text-slate-800 dark:text-slate-200 mt-0.5 truncate" title={step}>{step}</p>
                                </div>
                              </div>
                              {idx < job.interviewSteps.length - 1 && (
                                <ChevronRight className="text-slate-300 dark:text-slate-600 shrink-0" size={14} />
                              )}
                            </React.Fragment>
                          ))}
                        </div>
                      </section>
                    )}
                  </div>

                  <div className="space-y-8">
                    <Card className="p-6 border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-800/20 rounded-xl border-t-4 border-t-emerald-500">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-4 uppercase tracking-wider flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Zap size={14} className="text-emerald-500" />
                          <span>Required Skills</span>
                        </div>
                        <Badge className="bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 text-[9px] font-black uppercase">Mandatory</Badge>
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {(job.requiredSkills || job.skills || job.tags || []).map((skill: string, i: number) => (
                          <span key={i} className="px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold rounded-lg shadow-sm">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </Card>

                    {job.languages && job.languages.length > 0 && (
                      <Card className="p-6 border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-800/20 rounded-xl">
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-4 uppercase tracking-wider flex items-center gap-2">
                          <Globe size={14} className="text-indigo-500" />
                          Languages
                        </h4>
                        <div className="space-y-2">
                          {job.languages.map((lang: any, i: number) => (
                            <div key={i} className="flex items-center justify-between p-2.5 bg-white dark:bg-slate-900 rounded-lg border border-slate-100 dark:border-slate-700">
                              <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{lang.name}</span>
                              <span className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 px-2 py-0.5 rounded-full">{lang.proficiency}</span>
                            </div>
                          ))}
                        </div>
                      </Card>
                    )}

                    <Card className="p-6 border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-800/20 rounded-xl">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-4 uppercase tracking-wider flex items-center gap-2">
                        <Heart size={14} className="text-rose-500" />
                        Job Benefits
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {(job.benefits || []).length > 0 ? (
                          job.benefits.map((benefit: string, i: number) => (
                            <span key={i} className="px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold rounded-lg shadow-sm">
                              {benefit}
                            </span>
                          ))
                        ) : (
                          <p className="text-xs text-slate-400 italic">Competitive benefits package</p>
                        )}
                      </div>
                    </Card>

                    {job.contactMethod !== 'Platform' && (job.contactEmail || job.contactPhone) && (
                      <Card className="p-6 border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-800/20 rounded-xl">
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-4 uppercase tracking-wider flex items-center gap-2">
                          <Mail size={14} className="text-blue-500" />
                          Application Contact
                        </h4>
                        {job.contactVisibility === 'private' ? (
                          <p className="text-xs font-medium text-slate-400 dark:text-slate-500 italic leading-relaxed">
                            Recruiter prefers application via platform. Shortlisted candidates will be contacted directly.
                          </p>
                        ) : job.contactVisibility === 'application' && !isApplied ? (
                          <div className="p-4 bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-900/40 rounded-xl text-center">
                            <p className="text-xs font-bold text-amber-700 dark:text-amber-400 flex items-center justify-center gap-1.5">
                              <Lock size={13} className="text-amber-500 shrink-0" />
                              Apply to unlock contact details
                            </p>
                            <p className="text-[10px] text-amber-800/80 dark:text-slate-400 mt-1 font-medium">
                              This recruiter shares direct contact info only with active applicants.
                            </p>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {job.contactEmail && (
                              <div>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Email HR</p>
                                <a href={`mailto:${job.contactEmail}`} className="text-sm font-extrabold text-slate-700 dark:text-slate-300 hover:text-emerald-500 transition-colors break-all">{job.contactEmail}</a>
                              </div>
                            )}
                            {job.contactPhone && (
                              <div>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Phone</p>
                                <a href={`tel:${job.contactPhone}`} className="text-sm font-extrabold text-slate-700 dark:text-slate-300 hover:text-emerald-500 transition-colors">{job.contactPhone}</a>
                              </div>
                            )}
                          </div>
                        )}
                      </Card>
                    )}

                    <Card className="p-5 border-emerald-100 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-900/10 rounded-xl relative overflow-hidden group">
                      <div className="absolute -right-4 -top-4 w-24 h-24 bg-emerald-500/10 dark:bg-emerald-500/20 rounded-full blur-2xl group-hover:bg-emerald-500/20 transition-all duration-300" />
                      <div className="flex items-start gap-4 relative z-10">
                        <div className="w-10 h-10 rounded-full bg-white dark:bg-slate-800 shadow-[0_0_15px_rgba(16,185,129,0.15)] flex items-center justify-center shrink-0 border border-emerald-100 dark:border-emerald-800">
                          <CheckCircle2 size={20} className="text-emerald-500" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            Verified Recruiter
                          </h4>
                          <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed font-medium">
                            This job was posted by a verified organization on SecureVitae. Apply with confidence.
                          </p>
                        </div>
                      </div>
                    </Card>

                    <Card className="p-6 border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-800/20 rounded-xl">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-4 uppercase tracking-wider">About Company</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                        {job.aboutCompany || 'A verified organization on SecureVitae.'}
                      </p>
                    </Card>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <motion.div
                initial={false}
                animate={{ height: isScrolling ? 0 : 'auto', opacity: isScrolling ? 0 : 1 }}
                transition={{ duration: 0.3, ease: 'easeInOut' }}
                className="w-full shrink-0 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 mt-auto z-10"
                style={{ overflow: 'hidden' }}
              >
                <div className="p-6 md:p-8 flex flex-col sm:flex-row w-full items-center justify-between gap-6 sm:gap-4">
                  <div className="flex items-center gap-3 w-full sm:w-auto">
                    <div className="flex -space-x-2 shrink-0">
                      {applicantsCount > 0 ? (
                        jobApplicants.slice(0, 3).map((app, i) => (
                          <div key={app.id} className="w-8 h-8 rounded-full border-2 border-white dark:border-slate-900 bg-emerald-500 text-white flex items-center justify-center text-[10px] font-bold overflow-hidden">
                            {app.name?.[0] || 'A'}
                          </div>
                        ))
                      ) : (
                        [1, 2, 3].map(i => (
                          <div key={i} className="w-8 h-8 rounded-full border-2 border-white dark:border-slate-900 bg-slate-200 dark:bg-slate-700 overflow-hidden" />
                        ))
                      )}
                      {applicantsCount > 3 && (
                        <div className="w-8 h-8 rounded-full border-2 border-white dark:border-slate-900 bg-slate-800 text-white flex items-center justify-center text-[10px] font-bold">
                          +{applicantsCount - 3}
                        </div>
                      )}
                    </div>
                    <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                      <span className="text-emerald-600 dark:text-emerald-400">{applicantsCount} candidates</span> applied
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                    {showApply && (
                      isApplied ? (
                        <div className="rounded-xl px-10 py-3.5 bg-emerald-50 dark:bg-emerald-900/10 text-emerald-600 dark:text-emerald-400 border-2 border-emerald-100 dark:border-emerald-900/30 flex items-center justify-center gap-2 font-bold text-sm w-full sm:w-auto">
                          <CheckCircle2 size={18} className="stroke-[2.5px]" /> Applied
                        </div>
                      ) : (
                        <Button
                          onClick={() => {
                            onApply?.(job.id, job.companyId);
                          }}
                          loading={isApplying}
                          className="rounded-xl px-10 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-500/20 w-full sm:w-auto font-bold transition-all"
                        >
                          Apply Now
                        </Button>
                      )
                    )}
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* AI Interview Prep Modal */}
      <InterviewPrepModal
        job={job}
        isOpen={showInterviewPrep}
        onClose={() => setShowInterviewPrep(false)}
      />
    </>
  );
}

