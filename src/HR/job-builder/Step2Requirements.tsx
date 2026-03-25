import React from 'react';
import { Trash2 } from 'lucide-react';
import { cn } from '../../Shared/lib/utils';
import { StepProps } from './types';
import { educationOptions } from './constants';

export const Step2Requirements: React.FC<StepProps> = ({ formData, handleInputChange }) => {
  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Required Skills (Mandatory)</label>
        <div className="flex flex-wrap gap-3 p-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg min-h-[120px]">
          {formData.requiredSkills.map((skill, i) => (
            <span key={i} className="px-4 py-2 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 text-sm font-semibold rounded-xl flex items-center gap-2">
              {skill}
              <button onClick={() => handleInputChange('requiredSkills', formData.requiredSkills.filter((_, idx) => idx !== i))}>
                <Trash2 size={14} />
              </button>
            </span>
          ))}
          <input
            onKeyDown={e => {
              if (e.key === 'Enter') {
                const val = (e.target as HTMLInputElement).value.trim();
                if (val) {
                  handleInputChange('requiredSkills', [...formData.requiredSkills, val]);
                  (e.target as HTMLInputElement).value = '';
                }
              }
            }}
            className="bg-transparent outline-none text-sm flex-1 min-w-[140px] dark:text-slate-200"
            placeholder="Type skill and press Enter..."
          />
        </div>
      </div>

      <div className="space-y-3">
        <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Target Education Levels (Mandatory)</label>
        <div className="flex flex-wrap gap-3 p-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg min-h-[100px]">
          {formData.education.map((edu, i) => (
            <span key={i} className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-sm font-semibold rounded-xl flex items-center gap-2 border border-slate-200 dark:border-slate-700">
              {edu}
              <button onClick={() => handleInputChange('education', formData.education.filter((_, idx) => idx !== i))}>
                <Trash2 size={14} />
              </button>
            </span>
          ))}
          <select
            onChange={e => {
              const val = e.target.value;
              if (val && !formData.education.includes(val)) {
                handleInputChange('education', [...formData.education, val]);
              }
              e.target.value = '';
            }}
            className="bg-transparent outline-none text-sm flex-1 min-w-[200px] dark:text-slate-200 cursor-pointer"
          >
            <option value="" className="dark:bg-slate-900">+ Add Education Requirement...</option>
            {educationOptions.map(opt => <option key={opt} value={opt} className="dark:bg-slate-900">{opt}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-3">
          <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Notice Period</label>
          <select
            value={formData.noticePeriod}
            onChange={e => handleInputChange('noticePeriod', e.target.value)}
            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 appearance-none transition-all dark:text-slate-200"
          >
            <option value="">Select Notice Period</option>
            <option>Immediate</option>
            <option>15 Days</option>
            <option>30 Days</option>
            <option>60 Days</option>
            <option>90 Days</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-3">
          <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Gender Preference</label>
          <div className="flex gap-3">
            {['Any', 'Male', 'Female'].map(g => (
              <button
                key={g}
                onClick={() => handleInputChange('genderPreference', g)}
                className={cn(
                  "flex-1 py-3 text-sm font-semibold rounded-xl border transition-all",
                  formData.genderPreference === g
                    ? "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400"
                    : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600"
                )}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Age Range (Optional)</label>
          <input
            value={formData.ageRange}
            onChange={e => handleInputChange('ageRange', e.target.value)}
            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all dark:text-slate-200"
            placeholder="e.g. 22 - 35"
          />
        </div>
      </div>
    </div>
  );
};
