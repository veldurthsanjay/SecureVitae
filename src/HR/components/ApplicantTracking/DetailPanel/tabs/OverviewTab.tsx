import React from 'react';
import { Award, TrendingUp, GraduationCap, BadgeCheck, FileText } from 'lucide-react';

interface OverviewTabProps {
  yearsOfExpValue: string;
  noticePeriodValue: string;
  currentSalaryValue: string;
  expectedSalaryValue: string;
  workModeValue: string;
  locationValue: string;
  skillsValue: string[];
  experienceValue: any[];
  educationValue: any[];
  certificationsValue: any[];
  summaryValue?: string;
}

export function OverviewTab({
  yearsOfExpValue,
  noticePeriodValue,
  currentSalaryValue,
  expectedSalaryValue,
  workModeValue,
  locationValue,
  skillsValue,
  experienceValue,
  educationValue,
  certificationsValue,
  summaryValue
}: OverviewTabProps) {
  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Profile Info Cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800/40">
          <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mb-1">Total Experience</p>
          <p className="font-bold text-slate-800 dark:text-white text-xs sm:text-sm">{yearsOfExpValue}</p>
        </div>
        <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800/40">
          <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mb-1">Notice Period</p>
          <p className="font-bold text-slate-800 dark:text-white text-xs sm:text-sm">{noticePeriodValue}</p>
        </div>
        <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800/40">
          <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mb-1">Current CTC</p>
          <p className="font-bold text-slate-800 dark:text-white text-xs sm:text-sm">{currentSalaryValue}</p>
        </div>
        <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800/40">
          <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mb-1">Expected CTC</p>
          <p className="font-bold text-emerald-600 dark:text-emerald-400 text-xs sm:text-sm">{expectedSalaryValue}</p>
        </div>
        <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800/40">
          <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mb-1">Work Mode</p>
          <p className="font-bold text-indigo-600 dark:text-indigo-400 text-xs sm:text-sm">{workModeValue}</p>
        </div>
        <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800/40">
          <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mb-1">Location</p>
          <p className="font-bold text-slate-800 dark:text-white text-xs sm:text-sm">{locationValue}</p>
        </div>
      </div>

      {/* Professional Summary */}
      {summaryValue && (
        <section className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800/40">
          <h4 className="text-sm font-bold text-slate-800 dark:text-white mb-2 flex items-center gap-1.5">
            <FileText size={16} className="text-emerald-500" /> Professional Summary
          </h4>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
            {summaryValue}
          </p>
        </section>
      )}

      {/* Skills */}
      <section>
        <h4 className="text-sm font-bold text-slate-800 dark:text-white mb-2.5 flex items-center gap-1.5">
          <Award size={16} className="text-emerald-500" /> Skills & Tech Stack
        </h4>
        <div className="flex flex-wrap gap-2">
          {skillsValue.length > 0 ? (
            skillsValue.map((skill: string, i: number) => (
              <span key={i} className="px-2.5 py-1 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold rounded-lg">
                {skill}
              </span>
            ))
          ) : (
            <p className="text-xs text-slate-400 italic">No skills listed</p>
          )}
        </div>
      </section>

      {/* Experience Timeline */}
      {experienceValue.length > 0 && typeof experienceValue !== 'string' && (
        <section>
          <h4 className="text-sm font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-1.5">
            <TrendingUp size={16} className="text-emerald-500" /> Work Experience
          </h4>
          <div className="space-y-4">
            {experienceValue.map((exp: any, i: number) => (
              <div key={i} className="relative pl-5 pb-1 border-l-2 border-slate-100 dark:border-slate-800 last:border-0 last:pb-0">
                <div className="absolute left-[-6px] top-1.5 w-2.5 h-2.5 rounded-full bg-white dark:bg-slate-900 border-2 border-emerald-500" />
                <div className="flex justify-between items-start">
                  <div>
                    <h5 className="text-xs font-bold text-slate-800 dark:text-white">{exp.title || exp.role}</h5>
                    <p className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">{exp.company}</p>
                  </div>
                  <span className="text-[9px] font-bold text-slate-400 uppercase bg-slate-50 dark:bg-slate-800/40 px-2 py-0.5 rounded-md">
                    {exp.startDate && exp.endDate ? `${exp.startDate} - ${exp.endDate}` : (exp.duration || exp.period)}
                  </span>
                </div>
                {exp.description && exp.description !== 'Core Profile Snapshot' && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">{exp.description}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Education */}
      {educationValue.length > 0 && (
        <section>
          <h4 className="text-sm font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-1.5">
            <GraduationCap size={16} className="text-emerald-500" /> Education
          </h4>
          <div className="space-y-3">
            {educationValue.map((edu: any, i: number) => (
              <div key={i} className="relative pl-5 pb-1 border-l-2 border-slate-100 dark:border-slate-800 last:border-0 last:pb-0">
                <div className="absolute left-[-6px] top-1.5 w-2.5 h-2.5 rounded-full bg-white dark:bg-slate-900 border-2 border-emerald-500" />
                <div className="flex justify-between items-start">
                  <div>
                    <h5 className="text-xs font-bold text-slate-800 dark:text-white">{edu.degree}</h5>
                    <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mt-0.5">{edu.school}</p>
                  </div>
                  <span className="text-[9px] font-bold text-slate-400 uppercase bg-slate-50 dark:bg-slate-800/40 px-2 py-0.5 rounded-md">
                    {edu.year ? `${edu.year}` : (edu.startDate && edu.completionDate ? `${edu.startDate} - ${edu.completionDate}` : '')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Certifications & Courses */}
      {certificationsValue.length > 0 && (
        <section className="space-y-3">
          <h4 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
            <BadgeCheck size={16} className="text-emerald-500" /> Certifications & Courses
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {certificationsValue.map((cert: any, i: number) => {
              let rawYear = '';
              if (cert && typeof cert === 'object') {
                const yr = cert.year || '';
                rawYear = String(yr).replace(/class\s+of\s+/i, '').trim();
              }

              return (
                <div key={i} className="flex gap-3 p-3.5 bg-emerald-50/30 dark:bg-emerald-950/10 border border-emerald-100/50 dark:border-emerald-800/20 rounded-2xl transition-all hover:border-emerald-500/30">
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
                    <BadgeCheck size={16} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h5 className="text-xs font-bold text-slate-800 dark:text-white leading-tight">
                      {typeof cert === 'string' ? cert : (cert.name || cert.title)}
                    </h5>
                    {typeof cert !== 'string' && (
                      <div className="mt-1 space-y-0.5">
                        {cert.issuer && (
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                            at {cert.issuer}
                          </p>
                        )}
                        {rawYear && (
                          <p className="text-[9px] text-emerald-600 dark:text-emerald-400/80 font-black">
                            {rawYear}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
