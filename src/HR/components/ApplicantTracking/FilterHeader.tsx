import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Briefcase, ChevronDown, Search, FileDown, BarChart3 } from 'lucide-react';
import { cn } from '../../../Shared/lib/utils';

export interface Job {
  id: string;
  companyId: string;
  companyName: string;
  companyType: string;
  title: string;
  location: string;
  type: string;
  salary: string;
  experience: string;
  experienceMin?: string;
  experienceMax?: string;
  experienceLevel?: string;
  industry?: string;
  department?: string;
  openings?: number;
  skills?: string[];
  description?: string;
  responsibilities?: string;
  requirements?: string;
  aboutCompany?: string;
  deadline?: string;
  isUrgent?: boolean;
  postedAt: any;
  status: 'open' | 'closed';
  applicantsCount: number;
  isVerified?: boolean;
  reportsCount?: number;
  benefits?: string[];
  education?: string | string[];
  noticePeriod?: string;
  contactMethod?: string;
  contactEmail?: string;
  contactPhone?: string;
  questions?: any[];
  interviewSteps?: string[];
  companyLogo?: string;
  targetGraduationYears?: string[];
  genderPreference?: string;
  ageMin?: string;
  ageMax?: string;
  shiftTiming?: string;
  interviewType?: string;
  languages?: { name: string; proficiency: string }[];
}

interface FilterHeaderProps {
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedJobId: string;
  setSelectedJobId: (id: string) => void;
  jobs: Job[];
  minMatchScore: number;
  setMinMatchScore: (val: number) => void;
  filterNoticePeriod: string;
  setFilterNoticePeriod: (val: string) => void;
  sortBy: 'matchScore' | 'experience' | 'appliedDate';
  setSortBy: (val: 'matchScore' | 'experience' | 'appliedDate') => void;
  filteredCount: number;
  hasActiveFilters: boolean;
  handleExportCSV: () => void;
}

export function FilterHeader({
  searchQuery,
  setSearchQuery,
  selectedJobId,
  setSelectedJobId,
  jobs,
  minMatchScore,
  setMinMatchScore,
  filterNoticePeriod,
  setFilterNoticePeriod,
  sortBy,
  setSortBy,
  filteredCount,
  hasActiveFilters,
  handleExportCSV
}: FilterHeaderProps) {
  const [showJobDropdown, setShowJobDropdown] = useState(false);
  const activeJob = jobs.find(j => j.id === selectedJobId) || null;

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        {/* Active Job Selector */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-650 flex items-center justify-center text-white shadow-lg shadow-emerald-500/25 overflow-hidden border border-emerald-400/30 shrink-0">
            {selectedJobId !== '' && activeJob?.companyLogo ? (
              <img src={activeJob.companyLogo} alt="Logo" className="w-full h-full object-contain p-1.5 bg-white" />
            ) : (
              <Briefcase size={20} className="text-white" />
            )}
          </div>
          
          <div className="relative">
            <button
              onClick={() => setShowJobDropdown(!showJobDropdown)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors group text-left cursor-pointer"
            >
              <span className="text-base font-bold text-slate-800 dark:text-white truncate max-w-[200px] sm:max-w-[300px]">
                {selectedJobId === '' ? "All Active Jobs" : activeJob?.title}
              </span>
              <ChevronDown 
                size={16} 
                className={cn(
                  "text-slate-400 transition-transform duration-300 shrink-0",
                  showJobDropdown && "rotate-180"
                )} 
              />
            </button>

            <AnimatePresence>
              {showJobDropdown && (
                <>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setShowJobDropdown(false)}
                    className="fixed inset-0 z-40"
                  />
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute top-full left-0 mt-2 w-72 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-2xl z-50 overflow-hidden"
                  >
                    <div className="p-2 space-y-1">
                      <button
                        onClick={() => {
                          setSelectedJobId('');
                          setShowJobDropdown(false);
                        }}
                        className={cn(
                          "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all text-left cursor-pointer",
                          selectedJobId === '' 
                            ? "bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400"
                            : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                        )}
                      >
                        <div className={cn(
                          "w-1.5 h-1.5 rounded-full",
                          selectedJobId === '' ? "bg-emerald-500" : "bg-slate-300 dark:bg-slate-700"
                        )} />
                        All Active Jobs
                      </button>
                      
                      {jobs.map(job => (
                        <button
                          key={job.id}
                          onClick={() => {
                            setSelectedJobId(job.id);
                            setShowJobDropdown(false);
                          }}
                          className={cn(
                            "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all text-left cursor-pointer",
                            selectedJobId === job.id 
                              ? "bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400"
                              : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                          )}
                        >
                          <div className={cn(
                            "w-1.5 h-1.5 rounded-full",
                            selectedJobId === job.id ? "bg-emerald-500" : "bg-slate-300 dark:bg-slate-700"
                          )} />
                          {job.title}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Search Input Filter */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64 md:flex-none">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="text"
              placeholder="Search name, skills, title..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white"
            />
          </div>
        </div>
      </div>

      {/* Filter Sliders, Dropdowns & Sorting */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 pt-4 border-t border-slate-100 dark:border-slate-800/80">
        
        {/* Match Score Slider */}
        <div className="space-y-1.5">
          <div className="flex justify-between items-center text-xs font-bold text-slate-500 uppercase tracking-wider">
            <span>Min Match Score</span>
            <span className="text-emerald-500 dark:text-emerald-400 bg-emerald-500/10 dark:bg-emerald-500/20 px-2 py-0.5 rounded-full text-[10px] font-black border border-emerald-500/20">
              {minMatchScore}%
            </span>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={minMatchScore}
              onChange={(e) => setMinMatchScore(Number(e.target.value))}
              className="premium-range-slider cursor-pointer"
              style={{
                background: `linear-gradient(to right, #10b981 ${minMatchScore}%, var(--slider-track-bg) ${minMatchScore}%)`
              }}
            />
          </div>
        </div>

        {/* Notice Period Filter */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Notice Period</label>
          <select
            value={filterNoticePeriod}
            onChange={(e) => setFilterNoticePeriod(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 text-xs font-bold text-slate-600 dark:text-slate-300 cursor-pointer"
          >
            <option value="all">All Candidates</option>
            <option value="immediate">Immediate Joiners Only</option>
            <option value="15">Joiners in &lt;= 15 Days</option>
            <option value="30">Joiners in &lt;= 30 Days</option>
            <option value="greater">Joiners &gt; 30 Days</option>
          </select>
        </div>

        {/* Sorting Dropdown */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Sort Columns By</label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 text-xs font-bold text-slate-600 dark:text-slate-300 cursor-pointer"
          >
            <option value="matchScore">Match Score (High to Low)</option>
            <option value="experience">Experience (Highest First)</option>
            <option value="appliedDate">Applied Date (Newest First)</option>
          </select>
        </div>

        {/* Pipeline Actions Panel */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Pipeline Actions</label>
          <div className="flex flex-col gap-2">
            {/* Live count badge row */}
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <BarChart3 size={12} className="text-emerald-500" />
                <span className="text-xs font-black text-slate-700 dark:text-slate-200">
                  {filteredCount}
                </span>
                <span className="text-xs text-slate-400 font-semibold">
                  {filteredCount === 1 ? 'candidate' : 'candidates'}
                </span>
              </div>
              {hasActiveFilters && (
                <span className="text-[10px] font-bold text-amber-500 bg-amber-500/10 border border-amber-500/20 px-2 py-1 rounded-full">
                  Filtered
                </span>
              )}
            </div>

            {/* Export CSV button */}
            <button
              onClick={handleExportCSV}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white text-xs font-extrabold transition-all duration-150 shadow-sm shadow-emerald-500/30 w-full cursor-pointer"
            >
              <FileDown size={13} />
              Export CSV
            </button>

            {/* Conditional Reset Filters */}
            {hasActiveFilters && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setMinMatchScore(0);
                  setFilterNoticePeriod('all');
                  setSortBy('matchScore');
                }}
                className="text-[11px] font-extrabold text-red-500 hover:text-red-600 flex items-center justify-center gap-1 bg-transparent border-none cursor-pointer p-0 transition-colors w-full"
              >
                ✕ Reset All Filters
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
