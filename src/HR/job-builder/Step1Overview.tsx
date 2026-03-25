import React from 'react';
import { Sparkles } from 'lucide-react';
import { Button } from '../../Shared/Button';
import { cn } from '../../Shared/lib/utils';
import { StepProps } from './types';
import { organizationTypes, departments, industryOptions, jobTypes, workModes, experienceLevels, currencies } from './constants';

export const Step1Overview: React.FC<StepProps> = ({ formData, handleInputChange, isGenerating, generateWithAI }) => {
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Organization Type</label>
        <div className="flex flex-wrap gap-2">
          {organizationTypes.map(type => (
            <button
              key={type}
              onClick={() => handleInputChange('organizationType', type)}
              className={cn(
                "px-4 py-2 text-sm font-medium rounded-xl border transition-all",
                formData.organizationType === type
                  ? "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400"
                  : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600"
              )}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Company Name</label>
        <input
          value={formData.companyName}
          onChange={e => handleInputChange('companyName', e.target.value)}
          className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all dark:text-slate-200"
          placeholder="e.g. Acme Corp"
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Company Website</label>
        <input
          value={formData.companyWebsite}
          onChange={e => handleInputChange('companyWebsite', e.target.value)}
          className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all dark:text-slate-200"
          placeholder="e.g. https://www.acme.com"
        />
      </div>

      <div className="space-y-2">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Job Title</label>
          <Button
            variant="primary"
            size="sm"
            loading={isGenerating}
            onClick={generateWithAI}
            className="w-full sm:w-auto gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-lg shadow-emerald-600/20"
          >
            <Sparkles size={16} />
            Magic Generate (AI)
          </Button>
        </div>
        <input
          value={formData.title}
          onChange={e => handleInputChange('title', e.target.value)}
          className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all dark:text-slate-200"
          placeholder="e.g. Senior Product Designer"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Industry</label>
          <select
            value={formData.industry}
            onChange={e => handleInputChange('industry', e.target.value)}
            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 appearance-none transition-all dark:text-slate-200"
          >
            <option value="">Select Industry</option>
            {industryOptions.map(ind => <option key={ind} value={ind}>{ind}</option>)}
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Department</label>
          <select
            value={formData.department}
            onChange={e => handleInputChange('department', e.target.value)}
            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 appearance-none transition-all dark:text-slate-200"
          >
            <option value="">Select Department</option>
            {departments.map(dept => <option key={dept} value={dept}>{dept}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Job Type</label>
          <select
            value={formData.type}
            onChange={e => handleInputChange('type', e.target.value)}
            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 appearance-none transition-all dark:text-slate-200"
          >
            {jobTypes.map(type => <option key={type} value={type}>{type}</option>)}
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Work Mode</label>
          <select
            value={formData.workMode}
            onChange={e => handleInputChange('workMode', e.target.value)}
            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 appearance-none transition-all dark:text-slate-200"
          >
            {workModes.map(mode => <option key={mode} value={mode}>{mode}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Number of Openings</label>
          <input
            type="number"
            value={formData.openings}
            onChange={e => handleInputChange('openings', e.target.value)}
            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all dark:text-slate-200"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Experience Level</label>
          <select
            value={formData.experienceLevel}
            onChange={e => handleInputChange('experienceLevel', e.target.value)}
            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 appearance-none transition-all dark:text-slate-200"
          >
            {experienceLevels.map(level => <option key={level} value={level}>{level}</option>)}
          </select>
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Salary Range</label>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
          <select
            value={formData.salaryCurrency}
            onChange={e => handleInputChange('salaryCurrency', e.target.value)}
            className="w-full sm:w-1/3 px-3 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 appearance-none transition-all dark:text-slate-200 text-sm"
          >
            {currencies.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <div className="flex items-center gap-3 w-full">
            <input
              placeholder="Min"
              type="number"
              value={formData.salaryMin}
              onChange={e => handleInputChange('salaryMin', e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all dark:text-slate-200"
            />
            <span className="text-slate-400">-</span>
            <input
              placeholder="Max"
              type="number"
              value={formData.salaryMax}
              onChange={e => handleInputChange('salaryMax', e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all dark:text-slate-200"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
