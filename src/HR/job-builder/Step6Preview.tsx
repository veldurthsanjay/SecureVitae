import React from 'react';
import { Building2, Info, Check, MapPin, Briefcase, UserCheck, ShieldAlert, Award } from 'lucide-react';
import { motion } from 'motion/react';
import { ContentRenderer } from '../../Shared/ContentRenderer';
import { StepProps } from './types';

export const Step6Preview: React.FC<StepProps> = ({ formData }) => {
  const calculateJobStrength = () => {
    let score = 0;
    if (formData.title) score += 15;
    if (formData.companyName) score += 10;
    if (formData.responsibilities) score += 15;
    if (formData.requirements) score += 15;
    if (formData.requiredSkills.length > 0) score += 15;
    if (formData.salaryMax) score += 10;
    if (formData.questions.length > 0) score += 10;
    if (formData.benefits.length > 0) score += 10;
    return score;
  };

  const jobStrength = calculateJobStrength();

  return (
    <div className="space-y-8">
      <div className="p-4 sm:p-8 bg-emerald-50/40 dark:bg-emerald-950/10 border border-emerald-100 dark:border-emerald-900/20 rounded-2xl shadow-inner transition-colors duration-200">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 mb-8 mt-2 sm:mt-0">
          <div className="flex items-center gap-4 sm:gap-5 w-full sm:w-auto">
            <div className="w-14 h-14 sm:w-16 sm:h-16 bg-white dark:bg-slate-800 rounded-xl flex items-center justify-center shadow-md shrink-0 overflow-hidden">
              {formData.companyLogo ? (
                <img src={formData.companyLogo} alt="Logo" className="w-full h-full object-contain p-2" />
              ) : (
                <Building2 className="text-emerald-600 dark:text-emerald-400 w-7 h-7 sm:w-8 sm:h-8" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-3">
                <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white truncate">{formData.title || 'Untitled Job'}</h3>
                {formData.isUrgent && (
                  <span className="px-2 py-0.5 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-[10px] font-bold uppercase rounded-md shrink-0 animate-pulse">Urgent Hire</span>
                )}
              </div>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-1 truncate">
                {formData.companyName} • {formData.city || 'Remote'} • <span className="text-slate-400 font-semibold">Posted: {new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
              </p>
              {formData.companyWebsite && (
                <a href={formData.companyWebsite.startsWith('http') ? formData.companyWebsite : `https://${formData.companyWebsite}`} target="_blank" rel="noopener noreferrer" className="text-xs text-emerald-600 hover:underline mt-0.5 block truncate font-bold">
                  {formData.companyWebsite.replace(/^https?:\/\//, '')}
                </a>
              )}
            </div>
          </div>
          <div className="text-left sm:text-right w-full sm:w-auto bg-white/40 dark:bg-slate-800/40 p-3 sm:p-0 rounded-xl sm:bg-transparent">
            <p className="text-xs sm:text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Job Strength</p>
            <div className="flex items-center gap-3 mt-2">
              <div className="w-full sm:w-40 h-3 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden flex-1 sm:flex-none">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${jobStrength}%` }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                  className="h-full bg-gradient-to-r from-emerald-400 to-emerald-600" 
                />
              </div>
              <span className="text-base sm:text-lg font-extrabold text-emerald-600 dark:text-emerald-400 shrink-0">{jobStrength}%</span>
            </div>
          </div>
        </div>

        {/* Section 1: Job Profile & Settings */}
        <div className="space-y-4 mb-6">
          <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800/50 pb-2">
            <Briefcase size={12} />
            Job Profile & Compensation
          </p>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {[
              { label: 'Experience', value: `${formData.experienceMin}-${formData.experienceMax} Years` },
              { label: 'Salary Budget', value: formData.salaryMax ? `₹${formData.salaryMin} LPA – ₹${formData.salaryMax} LPA` : 'Negotiable' },
              { label: 'Job Mode', value: formData.workMode || 'Not specified' },
              { label: 'Job Type', value: formData.type || 'Not specified' },
              { label: 'Notice Period', value: formData.noticePeriod || 'Immediately' },
              { label: 'Openings Available', value: formData.openings || '1' },
              { label: 'Shift Timing', value: formData.shiftTiming || 'Not specified' },
              { label: 'Interview Type', value: formData.interviewType || 'Not specified' },
              { label: 'Application Deadline', value: formData.deadline || 'No deadline' },
            ].map((item, i) => (
              <div key={i} className="bg-white/70 dark:bg-slate-900/60 p-4 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm">
                <p className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">{item.label}</p>
                <p className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white mt-1.5">{item.value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Section 2: Candidate Requirements */}
        <div className="space-y-4 mb-6">
          <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800/50 pb-2">
            <UserCheck size={12} />
            Candidate Requirements & Filtering
          </p>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {[
              { label: 'Education Levels', value: formData.education.length > 0 ? (formData.education.length > 2 ? `${formData.education[0]} +${formData.education.length - 1}` : formData.education.join(', ')) : 'Any Education' },
              { label: 'Target Batches', value: formData.targetGraduationYears?.length > 0 ? formData.targetGraduationYears.map(y => `${y}`).join(', ') : 'Any Batch' },
              { label: 'Gender Preference', value: formData.genderPreference || 'Any' },
              { label: 'Age Requirements', value: (formData.ageMin && formData.ageMax) ? `${formData.ageMin}-${formData.ageMax} Yrs` : 'Any Age' },
            ].map((item, i) => (
              <div key={i} className="bg-white/70 dark:bg-slate-900/60 p-4 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm">
                <p className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">{item.label}</p>
                <p className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white mt-1.5">{item.value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Section 3: Company Details & System Info */}
        <div className="space-y-4 mb-6">
          <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800/50 pb-2">
            <Award size={12} />
            Company Profile & AI Systems
          </p>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {[
              { label: 'Company Type', value: formData.companyType || 'Not specified' },
              { label: 'Department', value: formData.department || 'Not specified' },
              { label: 'Industry Sector', value: formData.industry || 'Not specified' },
              { label: 'Contact Method', value: formData.contactMethod === 'Platform' ? 'Platform' : `${formData.contactMethod} (${formData.contactVisibility || 'public'})` },
              { label: 'AI Match Screening', value: formData.aiScreening ? 'Enabled (Active)' : 'Disabled (Manual)' },
            ].map((item, i) => (
              <div key={i} className="bg-white/70 dark:bg-slate-900/60 p-4 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm">
                <p className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">{item.label}</p>
                <p className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white mt-1.5">{item.value}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-5 mb-8">
          <div className="flex flex-col gap-6">
            <div>
              <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">Required Skills</h4>
              <div className="flex flex-wrap gap-2">
                {formData.requiredSkills.map((skill, i) => (
                  <span key={i} className="px-4 py-2 bg-white dark:bg-slate-900 border border-emerald-100 dark:border-emerald-800/50 text-emerald-700 dark:text-emerald-400 text-xs font-bold rounded-xl shadow-sm">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
            {formData.benefits.length > 0 && (
              <div>
                <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">Company Benefits</h4>
                <div className="flex flex-wrap gap-2">
                  {formData.benefits.map((benefit, i) => (
                    <span key={i} className="px-4 py-2 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/20 text-emerald-600 dark:text-emerald-400 text-[11px] font-bold rounded-xl">
                      {benefit}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="border-t border-slate-200 dark:border-slate-800 pt-8 space-y-8">
          {((formData.languages || []).length > 0 || (formData.interviewSteps || []).length > 0) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pb-8 border-b border-slate-100 dark:border-slate-800/50">
              {(formData.languages || []).length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Language Requirements</h4>
                  <div className="flex flex-wrap gap-2">
                    {formData.languages.map((lang, idx) => (
                      <div key={idx} className="px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-lg flex items-center gap-2 shadow-sm">
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{lang.name}</span>
                        <span className="text-[9px] font-bold text-emerald-600 dark:text-emerald-400 uppercase bg-emerald-50 dark:bg-emerald-900/20 px-1.5 py-0.5 rounded-md">
                          {lang.proficiency}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {(formData.interviewSteps || []).length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Interview Roadmap</h4>
                  <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-hide">
                    {formData.interviewSteps.map((step, idx) => (
                      <React.Fragment key={idx}>
                        <div className="flex-shrink-0 text-center">
                          <div className="w-7 h-7 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px] font-bold mx-auto shadow-sm">
                            {idx + 1}
                          </div>
                          <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 mt-1.5 max-w-[70px] truncate">{step}</p>
                        </div>
                        {idx < formData.interviewSteps.length - 1 && (
                          <div className="flex-shrink-0 w-4 h-px bg-slate-200 dark:bg-slate-700 mb-4" />
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Responsibilities</h4>
            <div className="bg-white/40 dark:bg-slate-900/20 p-5 rounded-xl border border-slate-100 dark:border-slate-800">
              <ContentRenderer content={formData.responsibilities || 'No responsibilities listed.'} />
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Requirements</h4>
            <div className="bg-white/40 dark:bg-slate-900/20 p-5 rounded-xl border border-slate-100 dark:border-slate-800">
              <ContentRenderer content={formData.requirements || 'No requirements listed.'} />
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">About Company</h4>
            <div className="bg-white/40 dark:bg-slate-900/20 p-5 rounded-xl border border-slate-100 dark:border-slate-800">
              <ContentRenderer content={formData.aboutCompany || 'No company description listed.'} />
            </div>
          </div>

          {(formData.questions || []).length > 0 && formData.aiScreening && (
            <div className="space-y-4 pt-6 mt-6 border-t border-slate-100 dark:border-slate-800">
              <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                AI Screening Questions ({formData.questions.length})
              </h4>
              <div className="flex flex-col gap-3">
                {formData.questions.map((q, i) => (
                  <div key={i} className="p-4 bg-white/70 dark:bg-slate-900/60 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm">
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{i + 1}. {q.text}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <span className="text-[9px] font-bold text-emerald-600 dark:text-emerald-400 uppercase bg-emerald-50 dark:bg-emerald-900/20 px-2 py-1 rounded">
                        {q.type}
                      </span>
                      {q.isKnockout && (
                        <span className="text-[9px] font-bold text-red-600 dark:text-red-400 uppercase bg-red-50 dark:bg-red-900/20 px-2 py-1 rounded">
                          Knockout Requirement
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {formData.isWalkIn && (
            <div className="p-5 bg-emerald-50/50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-800 rounded-xl space-y-4">
              <h4 className="text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-widest flex items-center gap-2">
                <MapPin size={16} /> Walk-in Interview Details
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1">
                  <p className="text-[9px] font-bold text-slate-400 uppercase">Venue Address</p>
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-300">{formData.walkInAddress}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[9px] font-bold text-slate-400 uppercase">Date & Time</p>
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-300">{formData.walkInDate} {formData.walkInStartTime} - {formData.walkInEndTime}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[9px] font-bold text-slate-400 uppercase">Contact Person</p>
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-300">{formData.walkInContactPerson} • {formData.walkInContactPhone}</p>
                </div>
                {formData.walkInGoogleMapsLink && (
                  <div className="space-y-1">
                    <p className="text-[9px] font-bold text-slate-400 uppercase">Maps Link</p>
                    <a href={formData.walkInGoogleMapsLink} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-emerald-600 hover:underline">View on Google Maps</a>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-4 p-6 bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-800 rounded-xl">
        <Info className="text-amber-600 dark:text-amber-400 shrink-0" size={24} />
        <p className="text-xs text-amber-700 dark:text-amber-300 leading-relaxed font-semibold">
          By publishing, this job will be visible to millions of candidates on SecureVitae and partner networks.
        </p>
      </div>
    </div>
  );
};
