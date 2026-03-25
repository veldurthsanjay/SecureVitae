import React from 'react';
import { GraduationCap } from 'lucide-react';
import { Card } from '../../Shared/Card';
import { UserResume } from './types';

interface EducationSectionProps {
  education?: UserResume['education'];
}

export function EducationSection({ education }: EducationSectionProps) {
  return (
    <Card className="p-4 sm:p-6 lg:p-8 border-indigo-100 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl sm:rounded-2xl">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-blue-600">
          <GraduationCap size={20} />
        </div>
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">Education</h3>
      </div>
      <div className="space-y-6">
        {education && education.length > 0 ? (
          education.map((edu, idx) => (
            <div key={idx}>
              <div className="flex flex-col sm:flex-row justify-between items-start gap-1">
                <div className="min-w-0">
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base truncate">{edu.degree}</h4>
                  <p className="text-xs sm:text-sm text-blue-600 font-bold mb-1 truncate">{edu.school}</p>
                </div>
                <span className="text-[10px] sm:text-xs font-bold text-slate-400 shrink-0">
                  {edu.startDate && edu.completionDate ? `${edu.startDate} to ${edu.completionDate}` : `Class of ${edu.year}`}
                </span>
              </div>
            </div>
          ))
        ) : (
          <p className="text-sm text-slate-400 italic">No education added yet. Click Edit Profile to add your educational background.</p>
        )}
      </div>
    </Card>
  );
}
