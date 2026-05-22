import React from 'react';
import { Building2, Info, Check, MapPin } from 'lucide-react';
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
      <div className="p-4 sm:p-8 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800 rounded-2xl shadow-inner transition-colors duration-200">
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
                  <span className="px-2 py-0.5 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-[10px] font-bold uppercase rounded-md shrink-0">Urgent Hire</span>
                )}
              </div>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-1 truncate">
                {formData.companyName} • {formData.city || 'Remote'} • <span className="text-slate-400">Posted: {new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
              </p>
              {formData.companyWebsite && (
                <a href={formData.companyWebsite.startsWith('http') ? formData.companyWebsite : `https://${formData.companyWebsite}`} target="_blank" rel="noopener noreferrer" className="text-xs text-emerald-600 hover:underline mt-0.5 block truncate">
                  {formData.companyWebsite.replace(/^https?:\/\//, '')}
                </a>
              )}
            </div>
          </div>
          <div className="text-left sm:text-right w-full sm:w-auto bg-white/40 dark:bg-slate-800/40 p-3 sm:p-0 rounded-xl sm:bg-transparent">
            <p className="text-xs sm:text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Job Strength</p>
            <div className="flex items-center gap-3 mt-2">
              <div className="w-full sm:w-40 h-3 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden flex-1 sm:flex-none">
                <div className="h-full bg-emerald-500 transition-all duration-500" style={{ width: `${jobStrength}%` }} />
              </div>
              <span className="text-base sm:text-lg font-bold text-emerald-600 dark:text-emerald-400 shrink-0">{jobStrength}%</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 mb-8">
          {[
            { label: 'Experience', value: `${formData.experienceMin}-${formData.experienceMax} Years` },
            { label: 'Salary', value: formData.salaryMax ? `₹${formData.salaryMin} LPA – ₹${formData.salaryMax} LPA` : 'Negotiable' },
            { label: 'Job Mode', value: formData.workMode },
            { label: 'Job Type', value: formData.type },
            { label: 'Company Type', value: formData.companyType },
            { label: 'Department', value: formData.department },
            { label: 'Education', value: formData.education.length > 0 ? (formData.education.length > 2 ? `${formData.education[0]} +${formData.education.length - 1}` : formData.education.join(', ')) : 'Not specified' },
            { label: 'Target Batches', value: formData.targetGraduationYears?.length > 0 ? formData.targetGraduationYears.map(y => `${y} Batch`).join(', ') : 'Any Batch' },
            { label: 'Industry', value: formData.industry || 'Not specified' },
            { label: 'Notice Period', value: formData.noticePeriod || 'Not specified' },
            { label: 'Shift Timing', value: formData.shiftTiming || 'Not specified' },
            { label: 'Interview Type', value: formData.interviewType || 'Not specified' },
            { label: 'Openings', value: formData.openings || '1' },
            { label: 'Gender Pref.', value: formData.genderPreference || 'Any' },
            { label: 'Age Range', value: (formData.ageMin && formData.ageMax) ? `${formData.ageMin}-${formData.ageMax} Yrs` : 'Any' },
            { label: 'Deadline', value: formData.deadline || 'No deadline' },
            { label: 'Contact', value: formData.contactMethod },
            { label: 'AI Screening', value: formData.aiScreening ? 'Enabled' : 'Disabled' },
          ].map((item, i) => (
            <div key={i} className="bg-white/60 dark:bg-slate-800/60 p-4 sm:p-5 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800">
              <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{item.label}</p>
              <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-white mt-2">{item.value}</p>
            </div>
          ))}
        </div>

        <div className="space-y-5 mb-8">
          <div className="flex flex-col gap-6">
            <div>
              <h4 className="text-base font-bold text-slate-900 dark:text-white mb-3">Required Skills</h4>
              <div className="flex flex-wrap gap-2">
                {formData.requiredSkills.map((skill, i) => (
                  <span key={i} className="px-4 py-2 bg-white dark:bg-slate-800 border border-emerald-100 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 text-sm font-bold rounded-xl shadow-sm">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
            {formData.benefits.length > 0 && (
              <div>
                <h4 className="text-base font-bold text-slate-900 dark:text-white mb-3">Company Benefits</h4>
                <div className="flex flex-wrap gap-2">
                  {formData.benefits.map((benefit, i) => (
                    <span key={i} className="px-4 py-2 bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400 text-xs font-bold rounded-xl">
                      {benefit}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="border-t border-slate-200 dark:border-slate-700 pt-8 space-y-8">
          {((formData.languages || []).length > 0 || (formData.interviewSteps || []).length > 0) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pb-8 border-b border-slate-100 dark:border-slate-800/50">
              {(formData.languages || []).length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-tight">Language Requirements</h4>
                  <div className="flex flex-wrap gap-2">
                    {formData.languages.map((lang, idx) => (
                      <div key={idx} className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-lg flex items-center gap-2 shadow-sm">
                        <span className="text-sm font-bold text-slate-700 dark:text-slate-300">{lang.name}</span>
                        <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase bg-emerald-50 dark:bg-emerald-900/20 px-1.5 py-0.5 rounded-md">
                          {lang.proficiency}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {(formData.interviewSteps || []).length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-tight">Interview Roadmap</h4>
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
            <h4 className="text-base font-bold text-slate-900 dark:text-white">Responsibilities</h4>
            <ContentRenderer content={formData.responsibilities || 'No responsibilities listed.'} />
          </div>

          <div className="space-y-3">
            <h4 className="text-base font-bold text-slate-900 dark:text-white">Requirements</h4>
            <ContentRenderer content={formData.requirements || 'No requirements listed.'} />
          </div>

          <div className="space-y-3">
            <h4 className="text-base font-bold text-slate-900 dark:text-white">About Company</h4>
            <ContentRenderer content={formData.aboutCompany || 'No company description listed.'} />
          </div>

          {(formData.questions || []).length > 0 && formData.aiScreening && (
            <div className="space-y-4 pt-6 mt-6 border-t border-slate-100 dark:border-slate-800">
              <h4 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                AI Screening Questions ({formData.questions.length})
              </h4>
              <div className="flex flex-col gap-3">
                {formData.questions.map((q, i) => (
                  <div key={i} className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800">
                    <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{i + 1}. {q.text}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase bg-emerald-50 dark:bg-emerald-900/20 px-2 py-1 rounded">
                        {q.type}
                      </span>
                      {q.isKnockout && (
                        <span className="text-[10px] font-bold text-red-600 dark:text-red-400 uppercase bg-red-50 dark:bg-red-900/20 px-2 py-1 rounded">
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
              <h4 className="text-sm font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-widest flex items-center gap-2">
                <MapPin size={16} /> Walk-in Interview Details
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Venue Address</p>
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{formData.walkInAddress}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Date & Time</p>
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{formData.walkInDateTime}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Contact Person</p>
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{formData.walkInContactPerson} • {formData.walkInContactPhone}</p>
                </div>
                {formData.walkInGoogleMapsLink && (
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Maps Link</p>
                    <a href={formData.walkInGoogleMapsLink} target="_blank" rel="noopener noreferrer" className="text-sm font-bold text-emerald-600 hover:underline">View on Google Maps</a>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-4 p-6 bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 rounded-xl">
        <Info className="text-blue-600 dark:text-blue-400 shrink-0" size={24} />
        <p className="text-sm text-blue-700 dark:text-blue-300 leading-relaxed">
          By publishing, this job will be visible to millions of candidates on SecureVitae and partner networks.
        </p>
      </div>
    </div>
  );
};
