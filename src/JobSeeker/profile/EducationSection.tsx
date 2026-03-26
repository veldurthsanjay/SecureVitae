import React from 'react';
import { GraduationCap } from 'lucide-react';
import { Card } from '../../Shared/Card';
import { UserResume } from './types';

interface EducationSectionProps {
  education?: UserResume['education'];
}

const formatEduDate = (raw: string | undefined): string => {
  if (!raw) return '';
  const trimmed = raw.trim();
  // Year-only (e.g. "2024")
  if (/^\d{4}$/.test(trimmed)) return trimmed;
  // DD-MM-YYYY
  const parts = trimmed.split('-');
  if (parts.length === 3) {
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const day = parseInt(parts[0], 10);
    const monthIdx = parseInt(parts[1], 10) - 1;
    const year = parts[2];
    if (monthIdx >= 0 && monthIdx < 12 && !isNaN(day) && day > 0) {
      return `${months[monthIdx]} ${year}`;
    }
    return year; // fallback to just the year
  }
  // ISO string (e.g. "2024-01-15T...")
  try {
    const d = new Date(trimmed);
    if (!isNaN(d.getTime())) {
      return d.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
    }
  } catch { /* ignore */ }
  return trimmed;
};

export function EducationSection({ education }: EducationSectionProps) {
  return (
    <Card className="p-4 sm:p-6 lg:p-8 border-indigo-100 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl sm:rounded-2xl">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-blue-600">
          <GraduationCap size={20} />
        </div>
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">Education</h3>
      </div>
      <div className="space-y-8">
        {education && education.length > 0 ? (
          education.map((edu, idx) => (
            <div key={idx} className="relative pl-8 border-l-2 border-slate-100 dark:border-slate-800">
              <div className="absolute left-[-9px] top-0 w-4 h-4 rounded-full bg-blue-600 border-4 border-white dark:border-slate-900" />
              <div className="flex flex-col sm:flex-row justify-between items-start gap-1 mb-1">
                <div className="min-w-0">
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base truncate">{edu.degree}</h4>
                </div>
                <span className="text-[10px] sm:text-xs font-bold text-slate-400 shrink-0 mt-1 sm:mt-0">
                  {edu.startDate && edu.completionDate
                    ? `${formatEduDate(edu.startDate)} – ${formatEduDate(edu.completionDate)}`
                    : edu.year
                    ? `Class of ${edu.year}`
                    : ''}
                </span>
              </div>
              <p className="text-sm text-blue-600 font-bold">{edu.school}</p>
            </div>
          ))
        ) : (
          <p className="text-sm text-slate-400 italic">No education added yet. Click Edit Profile to add your educational background.</p>
        )}
      </div>
    </Card>
  );
}
