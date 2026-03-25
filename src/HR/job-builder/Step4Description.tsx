import React from 'react';
import { Sparkles } from 'lucide-react';
import { Button } from '../../Shared/Button';
import { StepProps } from './types';

export const Step4Description: React.FC<StepProps> = ({ 
  formData, 
  handleInputChange, 
  isGenerating, 
  generateWithAI 
}) => {
  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800 rounded-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white dark:bg-slate-800 rounded-lg flex items-center justify-center shadow-sm shrink-0">
            <Sparkles className="text-emerald-600 dark:text-emerald-400" size={20} />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900 dark:text-white">AI Assistant</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Let AI help you write the perfect job description.</p>
          </div>
        </div>
        <Button
          size="sm"
          onClick={generateWithAI}
          disabled={isGenerating || !formData.title}
          className="w-full sm:w-auto justify-center gap-2 rounded-lg px-4"
        >
          {isGenerating ? "Generating..." : "Regenerate Content"}
        </Button>
      </div>

      <div className="space-y-3">
        <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Job Responsibilities</label>
        <textarea
          value={formData.responsibilities}
          onChange={e => handleInputChange('responsibilities', e.target.value)}
          className="w-full h-40 px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all text-base resize-none dark:text-slate-200"
          placeholder="List the key responsibilities..."
        />
      </div>

      <div className="space-y-3">
        <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Job Requirements</label>
        <textarea
          value={formData.requirements}
          onChange={e => handleInputChange('requirements', e.target.value)}
          className="w-full h-40 px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all text-base resize-none dark:text-slate-200"
          placeholder="List the required qualifications and skills..."
        />
      </div>

      <div className="space-y-3">
        <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">About Company</label>
        <textarea
          value={formData.aboutCompany}
          onChange={e => handleInputChange('aboutCompany', e.target.value)}
          className="w-full h-32 px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all text-base resize-none dark:text-slate-200"
          placeholder="Briefly describe your company culture and mission..."
        />
      </div>
    </div>
  );
};
