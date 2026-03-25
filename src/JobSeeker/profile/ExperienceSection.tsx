import React from 'react';
import { Briefcase } from 'lucide-react';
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
                <span className="text-[10px] sm:text-xs font-bold text-slate-400">
                  {exp.startDate && exp.endDate ? `${exp.startDate} to ${exp.endDate}` : exp.period}
                </span>
              </div>
              <p className="text-sm text-emerald-600 font-bold mb-2">{exp.company}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{exp.description}</p>
            </div>
          ))
        ) : (
          <p className="text-sm text-slate-400">No experience added yet. Click Edit Profile to add your work history.</p>
        )}
      </div>
    </Card>
  );
}
