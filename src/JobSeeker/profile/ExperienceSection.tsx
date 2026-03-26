import { Briefcase, MapPin, Clock, Zap } from 'lucide-react';
import { Card } from '../../Shared/Card';
import { UserResume } from './types';

interface ExperienceSectionProps {
  experience?: UserResume['experience'];
}

export function ExperienceSection({ experience }: ExperienceSectionProps) {
  return (
    <Card className="p-4 sm:p-6 lg:p-8 border-blue-100 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl sm:rounded-2xl">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center text-emerald-600">
          <Briefcase size={20} />
        </div>
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">Experience</h3>
      </div>
      <div className="space-y-8">
        {experience && experience.length > 0 ? (
          experience.map((exp, idx) => (
            <div key={idx} className="relative pl-8 border-l-2 border-slate-100 dark:border-slate-800">
              <div className="absolute left-[-9px] top-0 w-4 h-4 rounded-full bg-emerald-600 border-4 border-white dark:border-slate-900" />
              <div className="mb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <h4 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">{exp.title}</h4>
                <div className="flex items-center gap-2">
                  {exp.employmentType && (
                    <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded text-[10px] font-bold">
                      {exp.employmentType}
                    </span>
                  )}
                  <span className="text-[10px] sm:text-xs font-bold text-slate-400">
                    {exp.startDate && exp.endDate ? `${exp.startDate} to ${exp.endDate}` : exp.period}
                  </span>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mb-2">
                <p className="text-sm text-emerald-600 font-bold">{exp.company}</p>
                {(exp.location || exp.locationType) && (
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <MapPin size={12} className="text-slate-400" />
                    <span>{exp.location}{exp.location && exp.locationType ? ` (${exp.locationType})` : exp.locationType}</span>
                  </div>
                )}
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed mb-3">{exp.description}</p>
              
              {exp.skills && exp.skills.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  <div className="flex items-center gap-1 mr-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    <Zap size={10} className="text-emerald-500" /> Skills:
                  </div>
                  {exp.skills.map((skill, sIdx) => (
                    <span key={sIdx} className="px-2 py-0.5 bg-emerald-50/50 dark:bg-emerald-900/10 text-emerald-600 dark:text-emerald-400 border border-emerald-100/50 dark:border-emerald-800/30 rounded text-[10px] font-medium">
                      {skill}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))
        ) : (
          <p className="text-sm text-slate-400">No experience added yet. Click Edit Profile to add your work history.</p>
        )}
      </div>
    </Card>
  );
}
