import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Filter, Briefcase, MapPin, CheckCircle, Eye, PartyPopper, ShieldCheck } from 'lucide-react';
import { useAuth } from '../Shared/context/AuthContext';
import { Card } from '../Shared/Card';
import { Button } from '../Shared/Button';
import { Badge } from '../Shared/Badge';
import { cn } from '../Shared/lib/utils';
import { JobDetailsModal } from '../Shared/JobDetailsModal';
import { JobApplicationModal } from '../Shared/JobApplicationModal';
import { extractFeatures, calculateCosineSimilarity } from '../Shared/lib/mlEngine';
import { Brain } from 'lucide-react';

export function JobsSearch() {
  const { jobs, user, applicants } = useAuth();
  const [selectedJob, setSelectedJob] = useState<any>(null);
  const [applyingJob, setApplyingJob] = useState<any>(null);
  const [successJob, setSuccessJob] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    location: '',
    experience: '',
    salaryRange: '',
    industry: '',
    department: '',
    verifiedOnly: false,
  });
  const [sortBy, setSortBy] = useState<'date' | 'relevance'>('date');

  const experienceLevels = ['Entry Level', 'Mid Level', 'Senior Level', 'Lead/Manager'];
  const salaryRanges = [
    { label: 'Any Salary', value: '' },
    { label: '₹0 - ₹10L', value: '0-10' },
    { label: '₹10L - ₹25L', value: '10-25' },
    { label: '₹25L - ₹50L', value: '25-50' },
    { label: '₹50L+', value: '50+' },
  ];

  const industries = ['IT & Software', 'SaaS', 'E-commerce', 'BFSI', 'Healthcare', 'EdTech', 'FinTech', 'Manufacturing', 'Automobile', 'Real Estate', 'Logistics', 'Entertainment', 'Other'];
  const departments = ['Engineering', 'Design', 'Product', 'Marketing', 'Sales', 'Customer Success', 'HR', 'Finance', 'Operations', 'Legal', 'Quality Assurance', 'Research & Development', 'Support', 'Other'];

  const filteredJobs = jobs.filter(job => {
    const jobTitle = String(job.title || '');
    const jobCompany = String(job.companyName || '');
    const jobLocation = String(job.location || job.city || '');
    const jobExperience = String(job.experience || job.experienceLevel || '');

    // Handle salary string construction if it doesn't exist but min/max do
    let jobSalary = String(job.salary || '');
    if (!jobSalary && (job.salaryMin || job.salaryMax)) {
      if (job.salaryMin && job.salaryMax) {
        jobSalary = `${job.salaryMin} - ${job.salaryMax}`;
      } else if (job.salaryMin) {
        jobSalary = `${job.salaryMin}+`;
      }
    }
    if (!jobSalary) jobSalary = '0';

    const matchesSearch =
      jobTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      jobCompany.toLowerCase().includes(searchQuery.toLowerCase()) ||
      jobLocation.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesLocation = !filters.location || jobLocation.toLowerCase().includes(filters.location.toLowerCase());

    const matchesExperience = !filters.experience || jobExperience.toLowerCase().includes(filters.experience.toLowerCase());

    const matchesIndustry = !filters.industry || (job.industry || '').toLowerCase() === filters.industry.toLowerCase();
    
    const matchesDepartment = !filters.department || (job.department || '').toLowerCase() === filters.department.toLowerCase();
    
    const matchesVerified = !filters.verifiedOnly || job.verified || job.companyVerified;

    // Robust salary matching logic that won't crash on undefined/weird salary strings
    const matchesSalary = !filters.salaryRange || (() => {
      try {
        const jobSalaryNum = parseInt(jobSalary.replace(/[^0-9]/g, '')) || 0;
        if (filters.salaryRange === '50+') return jobSalaryNum >= 50;

        const parts = filters.salaryRange.split('-');
        if (parts.length < 2) return true;

        const min = parseInt(parts[0]) || 0;
        const max = parseInt(parts[1]) || 999;

        return jobSalaryNum >= min && jobSalaryNum <= max;
      } catch (e) {
        return true; // If somehow it still parses wrong, don't drop the job
      }
    })();

    return matchesSearch && matchesLocation && matchesExperience && matchesSalary && matchesIndustry && matchesDepartment && matchesVerified;
  // exclude already-applied jobs so they only appear in Applications tab
  }).filter(job => !applicants.some(a => a.jobId === job.id && a.userId === user?.id))
    .map(job => {
      // If searching, calculate real-time relevance score
      if (searchQuery.length > 2) {
        const queryVec = extractFeatures(searchQuery);
        const jobVec = extractFeatures([job.title, job.description || '', job.requirements || '', ...(job.skills || [])]);
        return { ...job, relevanceScore: calculateCosineSimilarity(queryVec, jobVec) };
      }
      return { ...job, relevanceScore: 0 };
    });

  // ── Sorting Logic (Date vs. ML Relevance) ──────────────────────────────────
  const sortedJobs = [...filteredJobs].sort((a, b) => {
    if (sortBy === 'relevance' && searchQuery.length > 2) {
      return (b.relevanceScore || 0) - (a.relevanceScore || 0);
    }
    // Default: Sort by Date
    const dateA = a.postedAt?.seconds || 0;
    const dateB = b.postedAt?.seconds || 0;
    return dateB - dateA;
  });

  const clearFilters = () => {
    setFilters({ location: '', experience: '', salaryRange: '', industry: '', department: '', verifiedOnly: false });
    setSearchQuery('');
  };

  const isApplied = (jobId: string) =>
    applicants.some(a => a.jobId === jobId && a.userId === user?.id);

  const handleApplyClick = (job: any) => {
    if (!user) { alert('Please login to apply for jobs'); return; }
    setApplyingJob(job);
  };

  return (
    <div className="space-y-8">
      {/* Search & Filter Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold uppercase tracking-widest mb-4 transition-colors duration-200">
            <CheckCircle size={12} />
            Trust Shield Active
          </div>
          <h2 className="text-2xl md:text-4xl font-bold text-slate-900 dark:text-white">Verified Opportunities</h2>
          <p className="text-slate-500 dark:text-slate-400 mt-2 text-sm md:text-lg">Hand-picked jobs from registered organizations.</p>
        </div>

        <div className="flex gap-3">
          <select 
            value={sortBy} 
            onChange={(e) => setSortBy(e.target.value as any)}
            className="hidden md:block px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl outline-none text-sm font-bold text-slate-600 dark:text-slate-300 focus:ring-2 focus:ring-emerald-500"
          >
            <option value="date">Sort by Date</option>
            <option value="relevance" disabled={searchQuery.length <= 2}>Sort by Relevance</option>
          </select>
          <div className="relative flex-1 md:flex-none">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={20} />
            <input
              type="text"
              placeholder="Search verified jobs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full md:w-80 pl-12 pr-6 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none text-base transition-all text-slate-900 dark:text-white"
            />
          </div>
          <Button
            variant={showFilters ? "primary" : "outline"}
            onClick={() => setShowFilters(!showFilters)}
            className="rounded-2xl px-6 dark:border-slate-800 dark:text-slate-300"
          >
            <Filter size={20} className="md:mr-2" />
            <span className="hidden md:inline">Filters</span>
          </Button>
        </div>
      </div>

      {/* Advanced Filters Panel */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <Card className="p-6 md:p-8 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-2xl shadow-sm">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Location Filter */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Location</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input
                      type="text"
                      placeholder="e.g. Bangalore, Remote"
                      value={filters.location}
                      onChange={(e) => setFilters({ ...filters, location: e.target.value })}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-transparent rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-sm text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                {/* Experience Filter */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Experience Level</label>
                  <select
                    value={filters.experience}
                    onChange={(e) => setFilters({ ...filters, experience: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-transparent rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-sm text-slate-900 dark:text-white appearance-none"
                  >
                    <option value="">All Experience Levels</option>
                    {experienceLevels.map(level => (
                      <option key={level} value={level}>{level}</option>
                    ))}
                  </select>
                </div>

                {/* Salary Filter */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Salary Range</label>
                  <select
                    value={filters.salaryRange}
                    onChange={(e) => setFilters({ ...filters, salaryRange: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-transparent rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-sm text-slate-900 dark:text-white appearance-none"
                  >
                    {salaryRanges.map(range => (
                      <option key={range.label} value={range.value}>{range.label}</option>
                    ))}
                  </select>
                </div>

                {/* Industry Filter */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Industry</label>
                  <select
                    value={filters.industry}
                    onChange={(e) => setFilters({ ...filters, industry: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-transparent rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-sm text-slate-900 dark:text-white appearance-none"
                  >
                    <option value="">All Industries</option>
                    {industries.map(ind => (
                      <option key={ind} value={ind}>{ind}</option>
                    ))}
                  </select>
                </div>

                {/* Department Filter */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Department</label>
                  <select
                    value={filters.department}
                    onChange={(e) => setFilters({ ...filters, department: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-transparent rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-sm text-slate-900 dark:text-white appearance-none"
                  >
                    <option value="">All Departments</option>
                    {departments.map(dept => (
                      <option key={dept} value={dept}>{dept}</option>
                    ))}
                  </select>
                </div>

                {/* Verified Only Toggle */}
                <div className="md:col-span-3 flex items-center gap-3 p-4 bg-emerald-50/30 dark:bg-emerald-900/10 rounded-xl border border-emerald-100/50 dark:border-emerald-800/30 cursor-pointer hover:bg-emerald-50 transition-colors"
                  onClick={() => setFilters({ ...filters, verifiedOnly: !filters.verifiedOnly })}
                >
                  <div className={cn(
                    "w-10 h-6 rounded-full p-1 transition-colors duration-200",
                    filters.verifiedOnly ? "bg-emerald-600" : "bg-slate-300 dark:bg-slate-700"
                  )}>
                    <div className={cn(
                      "w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-200",
                      filters.verifiedOnly ? "translate-x-4" : "translate-x-0"
                    )} />
                  </div>
                  <div className="flex items-center gap-2">
                    <ShieldCheck size={16} className="text-emerald-600" />
                    <span className="text-sm font-bold text-slate-700 dark:text-slate-300 tracking-tight">Show Only Verified Jobs</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-slate-50 dark:border-slate-800 flex justify-end gap-4">
                <Button variant="ghost" size="sm" onClick={clearFilters} className="text-slate-500">
                  Clear All
                </Button>
                <Button size="sm" onClick={() => setShowFilters(false)} className="rounded-xl px-6">
                  Apply Filters
                </Button>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Job Grid */}
      {filteredJobs.length === 0 ? (
        <div className="py-32 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 transition-colors duration-200">
          <div className="w-20 h-20 bg-slate-50 dark:bg-slate-800 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-sm">
            <Briefcase className="text-slate-200 dark:text-slate-700" size={40} />
          </div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No jobs found</h3>
          <p className="text-slate-400 dark:text-slate-500 max-w-xs mx-auto px-4">Try adjusting your search or filters to find more opportunities.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {sortedJobs.map((job) => (
            <motion.div
              key={job.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              layout
            >
              <Card className="flex flex-col h-full hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 border-blue-100 dark:border-slate-800 p-6 md:p-8 rounded-2xl bg-white dark:bg-slate-900 group">
                <div className="flex justify-between items-start mb-8">
                  <div className="w-14 h-14 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center shadow-inner group-hover:bg-emerald-50 dark:group-hover:bg-emerald-900/20 transition-colors">
                    <Briefcase className="text-emerald-600 dark:text-emerald-400" size={28} />
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <Badge className="bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/40 text-xs py-1 px-3">
                      Verified
                    </Badge>
                    {(job.relevanceScore || 0) > 0.3 && (
                      <span className="flex items-center gap-1 text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-tighter">
                        <Brain size={12} /> {Math.round((job.relevanceScore || 0) * 100)}% Relevance
                      </span>
                    )}
                  </div>
                </div>

                <div className="mb-6">
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-1 group-hover:text-emerald-600 transition-colors leading-tight">{job.title}</h3>
                  <p className="text-emerald-600 dark:text-emerald-400 font-bold text-sm tracking-tight">{job.companyName}</p>
                </div>

                <div className="grid grid-cols-1 gap-4 mb-8">
                  <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400 text-sm font-medium">
                    <div className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-800 flex items-center justify-center">
                      <MapPin size={16} />
                    </div>
                    {job.location || job.city || 'Location not specified'}
                  </div>
                  <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400 text-sm font-medium">
                    <div className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-800 flex items-center justify-center">
                      <Briefcase size={16} />
                    </div>
                    {job.type || job.jobType || 'Full-time'}
                  </div>
                  <div className="flex items-center gap-3 text-slate-900 dark:text-white font-bold text-base">
                    <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center">
                      <span className="text-emerald-600 dark:text-emerald-400 text-xs">{job.currency?.includes('USD') ? '$' : '₹'}</span>
                    </div>
                    {job.salary || (job.salaryMin ? (job.salaryMax ? `${job.salaryMin} – ${job.salaryMax}` : `${job.salaryMin}+`) : 'Negotiable')}
                  </div>
                </div>

                <div className="mt-auto pt-6 border-t border-slate-50 dark:border-slate-800">
                  <div className="flex flex-col gap-3">
                    <Button
                      variant="outline"
                      className="w-full py-3 rounded-2xl font-bold border-2"
                      onClick={() => setSelectedJob(job)}
                    >
                      <Eye size={18} className="mr-2" />
                      View Details
                    </Button>

                    {isApplied(job.id) ? (
                      <div className="w-full py-3.5 rounded-2xl flex items-center justify-center gap-2 bg-emerald-50 dark:bg-emerald-900/10 text-emerald-600 dark:text-emerald-400 border-2 border-emerald-100 dark:border-emerald-900/30 font-bold text-sm">
                        <CheckCircle size={18} className="stroke-[2.5px]" /> Application Submitted
                      </div>
                    ) : (
                      <Button
                        className="w-full py-4 rounded-2xl font-bold shadow-lg shadow-emerald-600/10"
                        onClick={() => handleApplyClick(job)}
                      >
                        Apply Now
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {/* Job Details Modal */}
      <JobDetailsModal
        job={selectedJob}
        isOpen={!!selectedJob}
        onClose={() => setSelectedJob(null)}
        showApply={true}
        onApply={(jobId: string, hrId: string) => {
          const job = jobs.find(j => j.id === jobId);
          if (job) { setSelectedJob(null); handleApplyClick(job); }
        }}
        isApplying={false}
        isApplied={isApplied(selectedJob?.id)}
      />

      {/* Multi-step Application Modal */}
      <AnimatePresence>
        {applyingJob && (
          <JobApplicationModal
            job={applyingJob}
            onClose={() => setApplyingJob(null)}
            onSuccess={() => {
              setSuccessJob(applyingJob.title);
              setApplyingJob(null);
              setTimeout(() => setSuccessJob(''), 4000);
            }}
          />
        )}
      </AnimatePresence>

      {/* Success Toast */}
      <AnimatePresence>
        {successJob && (
          <motion.div
            initial={{ opacity: 0, y: 60 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 60 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800 rounded-2xl shadow-2xl px-6 py-4 flex items-center gap-4 min-w-[320px]"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
              <PartyPopper size={20} className="text-emerald-600" />
            </div>
            <div>
              <p className="font-bold text-slate-900 dark:text-white text-sm">Application Submitted!</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Your application for <strong>{successJob}</strong> was sent successfully.</p>
            </div>
            <CheckCircle size={20} className="text-emerald-600 ml-auto shrink-0" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

