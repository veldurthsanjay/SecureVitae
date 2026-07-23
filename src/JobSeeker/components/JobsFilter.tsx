import React from 'react';
import { motion } from 'motion/react';
import { Card } from '../../Shared/Card';
import { Button } from '../../Shared/Button';
import { ShieldCheck } from 'lucide-react';

interface JobsFilterProps {
  filters: any;
  setFilters: (filters: any) => void;
  clearFilters: () => void;
  closeFilters: () => void;
  employmentTypes: string[];
  dateOptions: any[];
  applicationRanges: any[];
  experienceLevels: string[];
  salaryRanges: any[];
}

export function JobsFilter({
  filters,
  setFilters,
  clearFilters,
  closeFilters,
  employmentTypes,
  dateOptions,
  applicationRanges,
  experienceLevels,
  salaryRanges
}: JobsFilterProps) {
  return (
    <Card className="p-4 md:p-8 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-2xl shadow-xl">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* ML Relevance Slider */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">ML Match Relevance</label>
            <span className="text-sm font-bold text-indigo-600 bg-indigo-50 dark:bg-indigo-900/40 px-3 py-1 rounded-full">
              {filters.minRelevance}%+
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="90"
            step="10"
            value={filters.minRelevance}
            onChange={(e) => setFilters({ ...filters, minRelevance: parseInt(e.target.value) })}
            className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-600"
          />
          <p className="text-[10px] text-slate-400 italic">Filter unique jobs that match your DNA.</p>
        </div>

        {/* Employment Type */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Employment Type</label>
          <select
            value={filters.employmentType}
            onChange={(e) => setFilters({ ...filters, employmentType: e.target.value })}
            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-emerald-500 rounded-xl outline-none text-sm text-slate-900 dark:text-white transition-all appearance-none cursor-pointer"
          >
            <option value="">All Types</option>
            {employmentTypes.map(type => <option key={type} value={type}>{type}</option>)}
          </select>
        </div>

        {/* Date Posted */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Date Posted</label>
          <select
            value={filters.datePosted}
            onChange={(e) => setFilters({ ...filters, datePosted: e.target.value })}
            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-emerald-500 rounded-xl outline-none text-sm text-slate-900 dark:text-white transition-all appearance-none cursor-pointer"
          >
            {dateOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
          </select>
        </div>

        {/* Applications Volume */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Applicant Volume</label>
          <select
            value={filters.applicationsRange}
            onChange={(e) => setFilters({ ...filters, applicationsRange: e.target.value })}
            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-emerald-500 rounded-xl outline-none text-sm text-slate-900 dark:text-white transition-all appearance-none cursor-pointer"
          >
            {applicationRanges.map(range => <option key={range.value} value={range.value}>{range.label}</option>)}
          </select>
        </div>

        {/* Core Filters */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Experience Level</label>
          <select
            value={filters.experience}
            onChange={(e) => setFilters({ ...filters, experience: e.target.value })}
            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-emerald-500 rounded-xl outline-none text-sm text-slate-900 dark:text-white appearance-none cursor-pointer"
          >
            <option value="">All Experience</option>
            {experienceLevels.map(level => <option key={level} value={level}>{level}</option>)}
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Desired Salary</label>
          <select
            value={filters.salaryRange}
            onChange={(e) => setFilters({ ...filters, salaryRange: e.target.value })}
            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-emerald-500 rounded-xl outline-none text-sm text-slate-900 dark:text-white appearance-none cursor-pointer"
          >
            {salaryRanges.map(range => <option key={range.label} value={range.value}>{range.label}</option>)}
          </select>
        </div>

        {/* Graduation Batch */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Graduation Batch</label>
          <select
            value={filters.graduationYear || ''}
            onChange={(e) => setFilters({ ...filters, graduationYear: e.target.value })}
            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-emerald-500 rounded-xl outline-none text-sm text-slate-900 dark:text-white appearance-none cursor-pointer"
          >
            <option value="">All Batches</option>
            {(() => {
              const current = new Date().getFullYear();
              return [
                current.toString(),
                (current - 1).toString(),
                (current - 2).toString(),
                (current - 3).toString(),
                (current + 1).toString(),
                (current + 2).toString()
              ].map(year => (
                <option key={year} value={year}>{year} Batch</option>
              ));
            })()}
          </select>
        </div>
      </div>

      <div className="mt-8 pt-8 border-t border-slate-100 dark:border-slate-800 flex flex-col md:flex-row justify-between items-center gap-4">
         <div className="flex items-center gap-2 text-slate-400 text-xs italic">
           <ShieldCheck size={14} /> Trust Shield filters are active by default.
         </div>
        <div className="flex items-center gap-4 w-full md:w-auto">
          <Button variant="ghost" size="sm" onClick={clearFilters} className="text-slate-500 font-bold hover:text-red-500 w-full md:w-auto">
            Reset All
          </Button>
          <Button size="sm" onClick={closeFilters} className="rounded-xl px-12 shadow-lg shadow-emerald-500/20 font-bold w-full md:w-auto h-12">
            Apply Selection
          </Button>
        </div>
      </div>
    </Card>
  );
}
