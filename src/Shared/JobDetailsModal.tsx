import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, MapPin, Briefcase, TrendingUp, Users, Calendar, Building2, CheckCircle2, Award, Zap, HelpCircle, Clock, Heart, Mail } from 'lucide-react';
import { Button } from './Button';
import { Badge } from './Badge';
import { Card } from './Card';
import { ContentRenderer } from './ContentRenderer';
import { useAuth } from './context/AuthContext';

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
  const { applicants } = useAuth();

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
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  return (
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
            className="relative w-full max-w-4xl max-h-[90vh] bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col border border-slate-200 dark:border-slate-800"
          >
            {/* Header */}
            <div className="p-6 md:p-8 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/50">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 md:w-16 md:h-16 bg-white dark:bg-slate-800 rounded-2xl flex items-center justify-center shadow-sm border border-slate-100 dark:border-slate-700">
                  <Building2 className="text-emerald-600" size={24} md:size={32} />
                </div>
                <div>
                  <h2 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white">{job.title}</h2>
                  <div className="flex items-center gap-3 mt-1">
                    <p className="text-emerald-600 dark:text-emerald-400 font-bold">{job.companyName}</p>
                    <div className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-700 hidden md:block" />
                    <span className="text-xs text-slate-400 font-medium hidden md:block">Posted {formatDate(job.postedAt)}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="hidden md:flex items-center gap-2 mr-4">
                  <Badge className="bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border-emerald-100 dark:border-emerald-800 px-3 py-1 rounded-lg flex items-center gap-1.5 text-[10px] font-bold">
                    <CheckCircle2 size={12} />
                    Verified
                  </Badge>
                  {job.isUrgent && (
                    <Badge className="bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 border-amber-100 dark:border-amber-800 px-3 py-1 rounded-lg flex items-center gap-1.5 text-[10px] font-bold">
                      <Zap size={12} />
                      Urgent
                    </Badge>
                  )}
                  {job.deadline && (
                    <Badge className="bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-400 border-rose-100 dark:border-rose-800 px-3 py-1 rounded-lg flex items-center gap-1.5 text-[10px] font-bold">
                      <Clock size={12} />
                      Deadline: {job.deadline}
                    </Badge>
                  )}
                </div>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-white dark:hover:bg-slate-800 rounded-xl transition-colors text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X size={24} />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6 md:p-10 space-y-6 md:space-y-10 no-scrollbar">
              {/* Mobile Badges (Visible only on small screens) at the top as requested */}
              <div className="md:hidden flex flex-wrap gap-2">
                <Badge className="bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border-emerald-100 dark:border-emerald-800 px-3 py-1 rounded-lg flex items-center gap-1.5 text-[10px] font-bold">
                  <CheckCircle2 size={12} />
                  Verified Posting
                </Badge>
                {job.isUrgent && (
                  <Badge className="bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 border-amber-100 dark:border-amber-800 px-3 py-1 rounded-lg flex items-center gap-1.5 text-[10px] font-bold">
                    <Zap size={12} />
                    Urgent Hiring
                  </Badge>
                )}
                {job.deadline && (
                  <Badge className="bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-400 border-rose-100 dark:border-rose-800 px-3 py-1 rounded-lg flex items-center gap-1.5 text-[10px] font-bold">
                    <Clock size={12} />
                    Deadline: {job.deadline}
                  </Badge>
                )}
                <Badge className="bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border-blue-100 dark:border-blue-800 px-3 py-1 rounded-lg flex items-center gap-1.5 text-[10px] font-bold">
                  <Calendar size={12} />
                  Posted {formatDate(job.postedAt)}
                </Badge>
              </div>

              {/* Quick Info Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { icon: Building2, label: 'Org Type', value: job.companyType || 'Not specified' },
                  { icon: MapPin, label: 'Location', value: job.location || job.city || 'Remote' },
                  { icon: Briefcase, label: 'Job Type', value: job.type || 'Full-time' },
                  { icon: TrendingUp, label: 'Salary', value: job.salary || 'Negotiable' },
                  { icon: Award, label: 'Exp Level', value: job.experienceLevel || job.experience || 'Mid Level' },
                  { icon: Building2, label: 'Department', value: job.department || 'Not specified' },
                  { icon: HelpCircle, label: 'Education', value: job.education || 'Not specified' },
                  { icon: Clock, label: 'Notice Period', value: job.noticePeriod || 'Not specified' },
                  { icon: Users, label: 'Openings', value: job.openings || 1 },
                ].map((item, i) => (
                  <div key={i} className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-2 text-slate-400 dark:text-slate-500 mb-1">
                      <item.icon size={14} />
                      <span className="text-[10px] font-bold uppercase tracking-wider">{item.label}</span>
                    </div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white truncate" title={item.value as string}>{item.value}</p>
                  </div>
                ))}
              </div>


              {/* Main Details */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                <div className="lg:col-span-2 space-y-10">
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
                          <div key={i} className="p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 rounded-2xl flex items-start gap-3">
                            <HelpCircle size={18} className="text-emerald-600 mt-0.5" />
                            <div>
                              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">{q.text}</p>
                              <div className="flex gap-2 mt-1.5">
                                <span className="text-[10px] font-bold uppercase py-0.5 px-2 bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400 rounded-md">{q.type}</span>
                                {q.isKnockout && <span className="text-[10px] font-bold uppercase py-0.5 px-2 bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 rounded-md">Knockout</span>}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}
                </div>

                <div className="space-y-8">
                  <Card className="p-6 border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-800/20 rounded-3xl">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-4 uppercase tracking-wider flex items-center gap-2">
                      <Heart size={14} className="text-rose-500" />
                      Job Benefits
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {(job.benefits || []).length > 0 ? (
                        job.benefits.map((benefit: string, i: number) => (
                          <span key={i} className="px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold rounded-lg shadow-sm">
                            {benefit}
                          </span>
                        ))
                      ) : (
                        <p className="text-xs text-slate-400 italic">Competitive benefits package</p>
                      )}
                    </div>
                  </Card>

                  <Card className="p-6 border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-800/20 rounded-3xl">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-4 uppercase tracking-wider flex items-center gap-2">
                      <Mail size={14} className="text-blue-500" />
                      Application Contact
                    </h4>
                    <div className="space-y-3">
                      {job.contactEmail ? (
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Email HR</p>
                          <p className="text-sm font-bold text-slate-700 dark:text-slate-300 break-all">{job.contactEmail}</p>
                        </div>
                      ) : null}
                      {job.contactPhone ? (
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Phone</p>
                          <p className="text-sm font-bold text-slate-700 dark:text-slate-300">{job.contactPhone}</p>
                        </div>
                      ) : null}
                      {!job.contactEmail && !job.contactPhone && (
                        <p className="text-xs text-slate-400 italic">Apply directly via the platform button below.</p>
                      )}
                    </div>
                  </Card>

                  <Card className="p-6 border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-800/20 rounded-3xl">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-4 uppercase tracking-wider">Required Skills</h4>
                    <div className="flex flex-wrap gap-2">
                      {(job.skills || job.tags || []).map((skill: string, i: number) => (
                        <span key={i} className="px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold rounded-lg shadow-sm">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </Card>

                  <Card className="p-6 border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-800/20 rounded-3xl">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-4 uppercase tracking-wider">About Company</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      {job.aboutCompany || 'A verified organization on SecureVitae.'}
                    </p>
                  </Card>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-6 md:p-8 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex -space-x-2">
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

              <div className="flex gap-3">
                {showApply && (
                  <Button
                    onClick={() => onApply?.(job.id, job.companyId)}
                    loading={isApplying}
                    disabled={isApplied}
                    className={`rounded-2xl px-10 py-3 shadow-lg ${isApplied ? 'bg-slate-200 text-slate-500' : 'shadow-emerald-600/20'}`}
                  >
                    {isApplied ? 'Already Applied' : 'Apply Now'}
                  </Button>
                )}
                <Button variant="outline" onClick={onClose} className="rounded-2xl px-6 py-3">
                  Close
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
