import React, { useState, KeyboardEvent, useRef, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Filter, Briefcase, MapPin, CheckCircle, Eye, PartyPopper, ShieldCheck, Bookmark, X, Brain, Sparkles, ChevronDown, Info, ArrowRight, Building2 } from 'lucide-react';
import { useAuth } from '../Shared/context/AuthContext';
import { useRealtimeStore } from '../Shared/store/useRealtimeStore';
import { useToast } from '../Shared/context/ToastContext';
import { Card } from '../Shared/Card';
import { Button } from '../Shared/Button';
import { Badge } from '../Shared/Badge';
import { cn } from '../Shared/lib/utils';
import { JobDetailsModal } from '../Shared/JobDetailsModal';
import { JobApplicationModal } from '../Shared/JobApplicationModal';
import { extractFeatures, calculateCosineSimilarity } from '../Shared/lib/mlEngine';
import { JobsFilter } from './components/JobsFilter';
import { CompanyLogo } from '../Shared/components/CompanyLogo';
import { Skeleton } from '../Shared/components/Skeleton';
import { LOCATIONS, ROLES } from '../Shared/data/searchData';
import { isJobExpired, isWalkInDrive, formatSalary } from '../Shared/lib/jobUtils';

// --- Helper Component: TagInput with Autocomplete ---
interface TagInputProps {
  placeholder: string;
  tags: string[];
  setTags: (tags: string[]) => void;
  max?: number;
  icon?: React.ReactNode;
  suggestions?: string[];
}

function TagInput({ placeholder, tags, setTags, max = 3, icon, suggestions = [] }: TagInputProps) {
  const [input, setInput] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const filteredSuggestions = suggestions
    .filter(s => s.toLowerCase().includes(input.toLowerCase()) && !tags.includes(s))
    .slice(0, 10);

  const processInput = (val: string) => {
    const newTags = val.split(',').map(t => t.trim()).filter(t => t && !tags.includes(t));
    if (newTags.length > 0) {
      const combined = [...tags, ...newTags].slice(0, max);
      setTags(combined);
      setInput('');
      setShowSuggestions(false);
    }
  };

  const addTag = (tag: string) => {
    if (tags.length < max && !tags.includes(tag)) {
      setTags([...tags, tag]);
      setInput('');
      setShowSuggestions(false);
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(t => t !== tagToRemove));
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (showSuggestions && filteredSuggestions[selectedIndex]) {
        addTag(filteredSuggestions[selectedIndex]);
      } else {
        processInput(input);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => Math.min(prev + 1, filteredSuggestions.length - 1));
      setShowSuggestions(true);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => Math.max(prev - 1, 0));
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
    } else if (e.key === 'Backspace' && !input && tags.length > 0) {
      removeTag(tags[tags.length - 1]);
    }
  };

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <div className="relative flex-1 group" ref={dropdownRef}>
      <div className={cn(
        "flex flex-wrap items-center gap-2 w-full pl-4 pr-4 py-2 min-h-[52px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl focus-within:ring-2 focus-within:ring-emerald-500 transition-all shadow-sm",
        tags.length >= max && "opacity-90"
      )}>
        {icon && <div className="shrink-0">{icon}</div>}
        <div className="flex flex-wrap gap-1.5 flex-1 min-w-[120px]">
          {tags.map(tag => (
            <span key={tag} className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 rounded-lg text-xs font-bold border border-emerald-100 dark:border-emerald-800/50 animate-in zoom-in-95 duration-200">
              {tag}
              <button onClick={() => removeTag(tag)} className="hover:text-emerald-900 dark:hover:text-white transition-colors">
                <X size={12} />
              </button>
            </span>
          ))}
          {tags.length < max && (
            <input
              type="text"
              value={input}
              onChange={(e) => {
                const val = e.target.value;
                setInput(val);
                if (val.includes(',')) {
                  processInput(val);
                } else {
                  setShowSuggestions(val.length > 0);
                  setSelectedIndex(0);
                }
              }}
              onFocus={() => input.length > 0 && setShowSuggestions(true)}
              onKeyDown={handleKeyDown}
              placeholder={tags.length === 0 ? placeholder : ""}
              className="flex-1 bg-transparent outline-none text-sm text-slate-900 dark:text-white min-w-[60px]"
            />
          )}
        </div>
        {tags.length > 0 && (
          <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-tighter">
            {tags.length}/{max}
          </div>
        )}
      </div>

      {/* Autocomplete Dropdown */}
      <AnimatePresence>
        {showSuggestions && filteredSuggestions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute left-0 right-0 top-full mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl z-[100] overflow-hidden max-h-[300px] overflow-y-auto no-scrollbar"
          >
            {filteredSuggestions.map((s, i) => (
              <button
                key={s}
                onClick={() => addTag(s)}
                onMouseEnter={() => setSelectedIndex(i)}
                className={cn(
                  "w-full text-left px-4 py-3 text-sm font-medium transition-colors border-b last:border-0 border-slate-50 dark:border-slate-800",
                  i === selectedIndex
                    ? "bg-emerald-50 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60"
                )}
              >
                <div className="flex items-center justify-between">
                  <span>{s}</span>
                  {i === selectedIndex && <ChevronDown size={14} className="-rotate-90 opacity-50" />}
                </div>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// --- Helper Component: Experience Selector (Custom Dropdown) ---
interface ExperienceSelectorProps {
  value: string;
  onChange: (val: string) => void;
  icon?: React.ReactNode;
}

const EXPERIENCE_OPTIONS = [
  { label: 'Fresher', sub: 'less than 1 year', value: 'Entry Level' },
  { label: '1 year', value: '1 year' },
  { label: '2 years', value: '2 years' },
  { label: '3 years', value: '3 years' },
  { label: '4 years', value: '4 years' },
  { label: '5 years', value: '5 years' },
  { label: '5+ years', value: 'Senior Level' }
];

function ExperienceSelector({ value, onChange, icon }: ExperienceSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const selectedOption = EXPERIENCE_OPTIONS.find(opt => opt.value === value);

  return (
    <div className="relative group min-w-[180px]" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between w-full pl-4 pr-3 py-3 min-h-[52px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl focus:ring-2 focus:ring-emerald-500 transition-all shadow-sm hover:border-slate-300 dark:hover:border-slate-700"
      >
        <div className="flex items-center gap-3 overflow-hidden text-left">
          {icon && <div className="shrink-0">{icon}</div>}
          <div className="truncate">
            {selectedOption ? (
              <span className="text-sm font-bold text-slate-900 dark:text-white">
                {selectedOption.label} <span className="text-[10px] text-slate-400 font-medium ml-1">{selectedOption.sub}</span>
              </span>
            ) : (
              <span className="text-sm text-slate-400">Select experience</span>
            )}
          </div>
        </div>
        <ChevronDown size={18} className={cn("text-slate-400 transition-transform duration-300", isOpen && "rotate-180")} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute left-0 right-0 top-full mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl z-[110] overflow-hidden"
          >
            <div className="py-2">
              <button
                onClick={() => { onChange(''); setIsOpen(false); }}
                className="w-full text-left px-5 py-3 text-sm font-bold text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                Clear Selection
              </button>
              <div className="h-px bg-slate-50 dark:bg-slate-800 mx-5 mb-1" />
              {EXPERIENCE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => { onChange(opt.value); setIsOpen(false); }}
                  className={cn(
                    "w-full text-left px-5 py-3 transition-all flex items-center justify-between group/opt",
                    value === opt.value
                      ? "bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400"
                      : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                  )}
                >
                  <div className="flex flex-col">
                    <span className="text-sm font-bold">{opt.label}</span>
                    {opt.sub && <span className="text-[10px] text-slate-400 group-hover/opt:text-emerald-500/60 transition-colors">{opt.sub}</span>}
                  </div>
                  {value === opt.value && <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function JobsSearch() {
  const { jobs, user, toggleSaveJob } = useAuth();
  const applicants = useRealtimeStore(state => state.applications);
  const { warning: showToastWarning } = useToast();
  const [selectedJob, setSelectedJob] = useState<any>(null);

  const [searchParams, setSearchParams] = useSearchParams();
  const applyJobId = searchParams.get('apply');
  const [applyingJob, setApplyingJob] = useState<any>(null);

  useEffect(() => {
    if (applyJobId && jobs.length > 0) {
      const matchedJob = jobs.find(j => j.id === applyJobId);
      if (matchedJob) {
        setApplyingJob(matchedJob);
      } else {
        setApplyingJob(null);
      }
    } else {
      setApplyingJob(null);
    }
  }, [applyJobId, jobs]);

  const [successJob, setSuccessJob] = useState<string>('');
  const [searchRoles, setSearchRoles] = useState<string[]>([]);
  const [searchLocations, setSearchLocations] = useState<string[]>([]);
  const [searchExperience, setSearchExperience] = useState<string>('');
  const [activeSearchRoles, setActiveSearchRoles] = useState<string[]>([]);
  const [activeSearchLocations, setActiveSearchLocations] = useState<string[]>([]);
  const [activeSearchExperience, setActiveSearchExperience] = useState<string>('');

  const [isSearching, setIsSearching] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsSearching(false), 450);
    return () => clearTimeout(timer);
  }, []);

  const [viewMode, setViewMode] = useState<'explore' | 'saved'>('explore');
  const hasSearched = activeSearchRoles.length > 0 || activeSearchLocations.length > 0;
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    experience: '',
    salaryRange: '',
    industry: '',
    department: '',
    employmentType: '',
    applicationsRange: '',
    datePosted: '',
    minRelevance: 0,
    verifiedOnly: false,
    graduationYear: '',
  });

  const triggerSearch = () => {
    setIsSearching(true);
    setActiveSearchRoles(searchRoles);
    setActiveSearchLocations(searchLocations);
    setActiveSearchExperience(searchExperience);
    setSearchRoles([]);
    setSearchLocations([]);
    window.scrollTo({ top: 400, behavior: 'smooth' });
    setTimeout(() => setIsSearching(false), 450);
  };

  const filteredJobs = jobs.filter(job => {
    const jobTitle = String(job.title || '');
    const jobLocation = String(job.location || job.city || '');
    const jobExperience = String(job.experience || job.experienceLevel || '');

    const matchesSearch =
      activeSearchRoles.length === 0 || activeSearchRoles.some(role =>
        jobTitle.toLowerCase().includes(role.toLowerCase()) ||
        (job.skills || []).some((s: string) => s.toLowerCase().includes(role.toLowerCase()))
      );

    const matchesLocation =
      activeSearchLocations.length === 0 || activeSearchLocations.some(loc =>
        jobLocation.toLowerCase().includes(loc.toLowerCase())
      );

    const matchesExperience = !filters.experience && !activeSearchExperience
      ? true
      : (() => {
        const targetExp = activeSearchExperience || filters.experience;
        if (!targetExp) return true;
        return jobExperience.toLowerCase().includes(targetExp.toLowerCase());
      })();
    const matchesIndustry = !filters.industry || (job.industry || '').toLowerCase() === filters.industry.toLowerCase();
    const matchesDepartment = !filters.department || (job.department || '').toLowerCase() === filters.department.toLowerCase();
    const matchesEmployment = !filters.employmentType || (job.type || '').toLowerCase() === filters.employmentType.toLowerCase();

    const jobApplicants = applicants.filter(a => a.jobId === job.id).length;
    const matchesAppCount = !filters.applicationsRange || (() => {
      const parts = filters.applicationsRange.split('-');
      const min = parseInt(parts[0]);
      const max = parseInt(parts[1]);
      if (filters.applicationsRange === '100+') return jobApplicants >= 100;
      return jobApplicants >= min && jobApplicants <= (max || 999);
    })();

    const matchesDate = !filters.datePosted || (() => {
      if (!job.postedAt) return true;
      const postedDate = job.postedAt.seconds ? new Date(job.postedAt.seconds * 1000) : new Date(job.postedAt);
      const diffDays = (new Date().getTime() - postedDate.getTime()) / (1000 * 3600 * 24);
      return diffDays <= parseInt(filters.datePosted);
    })();

    const matchesVerified = !filters.verifiedOnly || job.verified || job.companyVerified;
    const matchesGraduationYear = !filters.graduationYear || !job.targetGraduationYears || job.targetGraduationYears.length === 0 || job.targetGraduationYears.includes(filters.graduationYear);
    const isJobSaved = (user?.savedJobIds || []).includes(job.id);
    const matchesViewMode = viewMode === 'explore' ? true : isJobSaved;
    const isNotExpired = !isJobExpired(job);

    return isNotExpired && matchesSearch && matchesLocation && matchesExperience && matchesIndustry && matchesDepartment && matchesEmployment && matchesAppCount && matchesDate && matchesVerified && matchesGraduationYear && matchesViewMode;
  }).filter(job => !applicants.some(a => a.jobId === job.id && a.userId === user?.id))
    .map(job => {
      if (activeSearchRoles.length > 0) {
        const queryVec = extractFeatures(activeSearchRoles.join(' '));
        const jobVec = extractFeatures([job.title, job.description || '', job.requirements || '', ...(job.skills || [])]);
        return { ...job, relevanceScore: calculateCosineSimilarity(queryVec, jobVec) };
      }
      return { ...job, relevanceScore: 0 };
    }).filter(job => !filters.minRelevance || (job.relevanceScore * 100) >= filters.minRelevance);

  const sortedJobs = [...filteredJobs].sort((a, b) => {
    if (activeSearchRoles.length > 0 && (b.relevanceScore || 0) !== (a.relevanceScore || 0)) {
      return (b.relevanceScore || 0) - (a.relevanceScore || 0);
    }
    const dateA = a.postedAt?.seconds ? a.postedAt.seconds : new Date(a.postedAt || 0).getTime() / 1000;
    const dateB = b.postedAt?.seconds ? b.postedAt.seconds : new Date(b.postedAt || 0).getTime() / 1000;
    return dateB - dateA;
  });

  const clearFilters = () => {
    setFilters({ experience: '', salaryRange: '', industry: '', department: '', employmentType: '', applicationsRange: '', datePosted: '', minRelevance: 0, verifiedOnly: false, graduationYear: '' });
    setSearchRoles([]);
    setSearchLocations([]);
    setSearchExperience('');
    setActiveSearchRoles([]);
    setActiveSearchLocations([]);
    setActiveSearchExperience('');
    setViewMode('explore');
  };

  const isApplied = (jobId: string) => applicants.some(a => a.jobId === jobId && a.userId === user?.id);
  const navigate = useNavigate();

  const handleApplyClick = (job: any) => {
    if (!user) { showToastWarning('Please login to apply for jobs'); return; }
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      next.set('apply', job.id);
      return next;
    });
  };

  return (
    <div className="space-y-8">
      {/* Search & Filter Header */}
      <div className="flex flex-col gap-8 mb-10">
        <div className="flex flex-col gap-3 w-full">
          <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white tracking-tight leading-tight">Verified Opportunities</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm md:text-lg font-medium max-w-2xl px-1">Hand-picked jobs from verified companies.</p>
        </div>

        {user?.role === 'jobseeker' && user?.verificationStatus !== 'approved' && (
          <>
            {/* DESKTOP VIEW (hidden sm:flex) — 100% Unchanged */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`hidden sm:flex p-4 rounded-2xl border flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm ${user.verificationStatus === 'approved'
                  ? 'bg-emerald-50 border-emerald-100 dark:bg-emerald-900/10 dark:border-emerald-800/85'
                  : user.verificationStatus === 'pending' || !user.verificationStatus || user.verificationStatus === 'none'
                    ? 'bg-amber-50 border-amber-100 dark:bg-amber-900/10 dark:border-amber-800'
                    : 'bg-rose-50 border-rose-100 dark:bg-rose-900/10 dark:border-rose-800'
                }`}
            >
              <div className="flex items-start gap-4 w-full">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 mt-0.5 sm:mt-0 ${user.verificationStatus === 'approved' ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400' :
                    user.verificationStatus === 'pending' || !user.verificationStatus || user.verificationStatus === 'none' ? 'bg-amber-100 text-amber-600 dark:bg-amber-950 dark:text-amber-400' :
                      'bg-rose-100 text-rose-600'
                  }`}>
                  <ShieldCheck size={24} />
                </div>
                <div className="flex-1 min-w-0 text-left">
                  <div className="flex items-center gap-2">
                    <h4 className={`text-sm ${user.verificationStatus === 'approved' ? 'text-emerald-700 dark:text-emerald-400 font-black' :
                        user.verificationStatus === 'rejected' ? 'text-rose-900 dark:text-rose-200 font-bold' : 'text-amber-900 dark:text-amber-400 font-bold'
                      }`}>
                      {user.verificationStatus === 'approved' ? 'Profile Credentials Verified' :
                        user.verificationStatus === 'rejected' ? 'Professional Verification Action Required' :
                          user.verificationStatus === 'pending' ? 'Professional Verification Pending' : 'Professional Verification'}
                    </h4>
                    <Badge
                      icon={<ShieldCheck size={10} />}
                      className={
                        user.verificationStatus === 'approved'
                          ? 'bg-emerald-100 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border-emerald-250 dark:border-emerald-800'
                          : user.verificationStatus === 'rejected'
                            ? 'bg-rose-100 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-800'
                            : 'bg-amber-100 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-800'
                      }
                    >
                      {user.verificationStatus === 'approved' ? 'Verified' :
                        user.verificationStatus === 'rejected' ? 'Rejected' :
                          user.verificationStatus === 'pending' ? 'Pending' : 'Required'}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 max-w-xl">
                    {user.verificationStatus === 'approved'
                      ? 'Your profile credentials are fully verified. View and share your verification badge with QR code and LinkedIn Integration.'
                      : user.verificationStatus === 'pending'
                        ? 'Your professional details are under review. Once approved, you can apply to verified opportunities with a verified shield.'
                        : user.verificationStatus === 'rejected'
                          ? 'Your verification was not approved. Please update your details and resubmit to unlock job applications.'
                          : 'Elevate your applications with a verified trust badge. Complete your professional profile to unlock priority exposure..'}
                  </p>
                </div>
              </div>
              <Button
                size="sm"
                className={`w-full sm:w-auto rounded-xl px-6 py-2.5 font-bold whitespace-nowrap shadow-sm ${user.verificationStatus === 'approved' ? 'bg-emerald-600 hover:bg-emerald-700' :
                    user.verificationStatus === 'pending' ? 'bg-blue-600 hover:bg-blue-700' :
                      user.verificationStatus === 'rejected' ? 'bg-rose-600 hover:bg-rose-700' : 'bg-amber-600 hover:bg-amber-700'
                  }`}
                onClick={() => {
                  navigate((user.verificationStatus === 'none' || !user.verificationStatus) ? '/jobseeker/verify' : '/jobseeker/waiting');
                }}
              >
                {user.verificationStatus === 'approved' ? 'View Badge' :
                  (user.verificationStatus === 'none' || !user.verificationStatus) ? 'Verify Now' : 'Check Status'}
              </Button>
            </motion.div>

            {/* MOBILE REDESIGN (flex sm:hidden) — Darker, Sleeker Background */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className={`flex sm:hidden flex-col p-4 rounded-2xl border relative overflow-hidden shadow-md ${user.verificationStatus === 'approved'
                  ? 'bg-emerald-950/30 dark:bg-emerald-950/40 border-emerald-500/20 text-emerald-400'
                  : user.verificationStatus === 'pending'
                    ? 'bg-blue-950/30 dark:bg-blue-950/40 border-blue-500/20 text-blue-400'
                    : user.verificationStatus === 'rejected'
                      ? 'bg-rose-950/30 dark:bg-rose-950/40 border-rose-500/20 text-rose-400'
                      : 'bg-amber-950/20 dark:bg-amber-950/30 border-amber-500/25 text-amber-400'
                }`}
            >
              {/* Ambient Background Glow (Subtle & Dark) */}
              <div className={`absolute -right-10 -top-10 w-24 h-24 rounded-full blur-2xl opacity-15 pointer-events-none ${user.verificationStatus === 'approved' ? 'bg-emerald-500' :
                  user.verificationStatus === 'pending' ? 'bg-blue-500' :
                    user.verificationStatus === 'rejected' ? 'bg-rose-500' : 'bg-amber-500'
                }`} />

              <div className="flex items-center justify-between gap-2 mb-2.5 z-10">
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-md ${user.verificationStatus === 'approved' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                      user.verificationStatus === 'pending' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' :
                        user.verificationStatus === 'rejected' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
                          'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                    }`}>
                    <ShieldCheck size={20} />
                  </div>
                  <h4 className="text-sm font-bold tracking-tight text-slate-900 dark:text-white leading-snug">
                    {user.verificationStatus === 'approved' ? 'Profile Verified' :
                      user.verificationStatus === 'rejected' ? 'Verification Rejected' :
                        user.verificationStatus === 'pending' ? 'Verification Pending' : 'Professional Verification'}
                  </h4>
                </div>

                <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full border shadow-sm shrink-0 ${user.verificationStatus === 'approved' ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-600 dark:text-emerald-300' :
                    user.verificationStatus === 'pending' ? 'bg-blue-500/20 border-blue-500/40 text-blue-600 dark:text-blue-300' :
                      user.verificationStatus === 'rejected' ? 'bg-rose-500/20 border-rose-500/40 text-rose-600 dark:text-rose-300' :
                        'bg-amber-500/20 border-amber-500/40 text-amber-700 dark:text-amber-300'
                  }`}>
                  {user.verificationStatus === 'approved' ? 'VERIFIED' :
                    user.verificationStatus === 'rejected' ? 'REJECTED' :
                      user.verificationStatus === 'pending' ? 'PENDING' : 'REQUIRED'}
                </span>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-3.5 z-10">
                {user.verificationStatus === 'approved'
                  ? 'Your credentials are live. Share your verified badge with recruiters.'
                  : user.verificationStatus === 'pending'
                    ? 'Your profile is under review by our verification team.'
                    : user.verificationStatus === 'rejected'
                      ? 'Your verification needs updates before applying to jobs.'
                      : 'Complete your professional verification to apply for verified job opportunities.'}
              </p>

              <button
                onClick={() => {
                  navigate((user.verificationStatus === 'none' || !user.verificationStatus) ? '/jobseeker/verify' : '/jobseeker/waiting');
                }}
                className={`w-full py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition-all active:scale-[0.98] z-10 ${user.verificationStatus === 'approved' ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-emerald-900/30' :
                    user.verificationStatus === 'pending' ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-blue-900/30' :
                      user.verificationStatus === 'rejected' ? 'bg-gradient-to-r from-rose-600 to-red-600 text-white shadow-rose-900/30' :
                        'bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-white shadow-amber-900/40 border border-amber-400/30'
                  }`}
              >
                <ShieldCheck size={16} />
                <span>
                  {user.verificationStatus === 'approved' ? 'View Verification Badge' :
                    (user.verificationStatus === 'none' || !user.verificationStatus) ? 'Verify Now' : 'Check Status'}
                </span>
              </button>
            </motion.div>
          </>
        )}

        <div className="flex flex-col lg:flex-row items-center gap-4 w-full">
          <div className="flex-[3] flex flex-col md:flex-row gap-4 w-full relative">
            <TagInput
              placeholder="Roles (e.g. Frontend, Java)"
              tags={searchRoles}
              setTags={setSearchRoles}
              max={3}
              icon={<Search size={18} className="text-slate-400" />}
              suggestions={ROLES}
            />
            <TagInput
              placeholder="Locations (e.g. Remote, Delhi)"
              tags={searchLocations}
              setTags={setSearchLocations}
              max={3}
              icon={<MapPin size={18} className="text-slate-400" />}
              suggestions={LOCATIONS}
            />
            <ExperienceSelector
              value={searchExperience}
              onChange={setSearchExperience}
              icon={<Briefcase size={18} className="text-slate-400" />}
            />
            <Button
              onClick={triggerSearch}
              disabled={searchRoles.length === 0 && searchLocations.length === 0 && !searchExperience}
              className="rounded-2xl px-12 py-3.5 h-auto transition-all bg-slate-900 dark:bg-emerald-600 hover:bg-black dark:hover:bg-emerald-500 text-white font-black uppercase tracking-widest shadow-xl flex items-center justify-center gap-2 group shrink-0"
            >
              <Sparkles size={20} className="group-hover:animate-spin-slow" />
              Search
            </Button>
          </div>

          <div className="flex items-center gap-3 w-full lg:w-auto overflow-x-auto no-scrollbar pb-1 lg:pb-0 shrink-0">
            <div className="group relative">
              <Button
                variant={showFilters ? "primary" : "outline"}
                disabled={!hasSearched}
                onClick={() => setShowFilters(!showFilters)}
                className={cn(
                  "rounded-2xl px-6 py-3.5 h-auto transition-all",
                  showFilters ? "bg-emerald-600 border-emerald-600" : "dark:border-slate-800 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800",
                  !hasSearched && "opacity-50 grayscale cursor-not-allowed"
                )}
              >
                <Filter size={20} className="mr-2" />
                <span className="whitespace-nowrap">Advanced Filters</span>
              </Button>
              {!hasSearched && (
                <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 px-3 py-1.5 bg-slate-900 text-white text-[10px] font-bold rounded-lg opacity-0 group-hover:opacity-100 transition-opacity z-50 whitespace-nowrap shadow-xl pointer-events-none">
                  Search first to unlock filters 🛡️
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Advanced Filters Panel */}
      <AnimatePresence mode="wait">
        {showFilters && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <JobsFilter
              filters={filters}
              setFilters={setFilters}
              clearFilters={clearFilters}
              closeFilters={() => setShowFilters(false)}
              employmentTypes={['Full-time', 'Part-time', 'Internship', 'Contract', 'Freelance', 'Remote']}
              dateOptions={[
                { label: 'Anytime', value: '' },
                { label: 'Last 24 Hours', value: '1' },
                { label: 'Last 7 Days', value: '7' },
                { label: 'Last 30 Days', value: '30' }
              ]}
              applicationRanges={[
                { label: 'Any', value: '' },
                { label: 'Under 10', value: '0-10' },
                { label: '10-50', value: '10-50' },
                { label: '50-100', value: '50-100' },
                { label: '100+', value: '100+' }
              ]}
              experienceLevels={['Entry Level', 'Mid Level', 'Senior Level', 'Lead/Manager']}
              salaryRanges={[
                { label: 'Any Salary', value: '' },
                { label: '₹0 - ₹10L', value: '0-10' },
                { label: '₹10L - ₹25L', value: '10-25' },
                { label: '₹25L - ₹50L', value: '25-50' },
                { label: '₹50L+', value: '50+' },
              ]}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Discovery Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 mb-8">
        <button
          onClick={() => setViewMode('explore')}
          className={cn(
            "px-6 py-4 text-sm font-bold transition-all relative",
            viewMode === 'explore' ? "text-emerald-600 dark:text-emerald-400" : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          )}
        >
          Explore Jobs
          {viewMode === 'explore' && (
            <motion.div layoutId="tab-indicator" className="absolute bottom-0 left-0 right-0 h-1 bg-emerald-600 dark:bg-emerald-400 rounded-t-full" />
          )}
        </button>
        <button
          onClick={() => setViewMode('saved')}
          className={cn(
            "px-6 py-4 text-sm font-bold transition-all relative flex items-center gap-2",
            viewMode === 'saved' ? "text-blue-600 dark:text-blue-400" : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          )}
        >
          Saved Collection
          <Badge className={cn("text-[10px] px-1.5 py-0", viewMode === 'saved' ? "bg-blue-100 dark:bg-blue-900/40 text-blue-600" : "bg-slate-100 dark:bg-slate-800 text-slate-500")}>
            {(user?.savedJobIds || []).length}
          </Badge>
          {viewMode === 'saved' && (
            <motion.div layoutId="tab-indicator" className="absolute bottom-0 left-0 right-0 h-1 bg-blue-600 dark:bg-blue-400 rounded-t-full" />
          )}
        </button>
      </div>

      {/* Job Grid */}
      {isSearching ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {[1, 2, 3].map((n) => (
            <div key={n} className="p-6 md:p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 shadow-sm flex flex-col gap-5">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-4 w-full">
                  <Skeleton variant="rectangular" width={56} height={56} className="rounded-2xl" />
                  <div className="flex flex-col gap-2">
                    <Skeleton variant="rectangular" width={100} height={16} />
                    <Skeleton variant="rectangular" width={60} height={10} />
                  </div>
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <Skeleton variant="text" />
                <Skeleton variant="text" width="60%" />
              </div>
              <div className="flex flex-col gap-3.5 my-3">
                <Skeleton variant="rectangular" width="90%" height={16} />
                <Skeleton variant="rectangular" width="70%" height={16} />
                <Skeleton variant="rectangular" width="50%" height={16} />
              </div>
              <div className="flex flex-col gap-3 mt-auto border-t border-slate-50 dark:border-slate-800 pt-6">
                <Skeleton variant="rectangular" width="100%" height={40} className="rounded-2xl" />
                <Skeleton variant="rectangular" width="100%" height={42} className="rounded-2xl" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredJobs.length === 0 ? (
        <div className="py-32 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
          <div className="w-20 h-20 bg-slate-50 dark:bg-slate-800 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-sm">
            <Briefcase className="text-slate-200 dark:text-slate-700" size={40} />
          </div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No matches found</h3>
          <p className="text-slate-400 dark:text-slate-500 max-w-xs mx-auto px-4">Try relaxing your filters or adjusting your search tags to see more opportunities.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {sortedJobs.map((job) => (
            <motion.div key={job.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} layout>
              <Card
                className="relative flex flex-col h-full hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 border-blue-100 dark:border-slate-800 p-6 md:p-8 rounded-2xl bg-white dark:bg-slate-900 group cursor-pointer"
                onClick={() => setSelectedJob(job)}
              >
                <button
                  onClick={(e) => { e.stopPropagation(); toggleSaveJob(job.id); }}
                  className={cn(
                    "absolute top-0 right-0 w-12 h-12 flex items-center justify-center transition-all duration-300 z-10 rounded-tr-2xl rounded-bl-2xl shadow-sm",
                    (user?.savedJobIds || []).includes(job.id)
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                      : "bg-slate-100/90 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-blue-600 hover:bg-white dark:hover:bg-slate-700 border-b border-l border-slate-200 dark:border-slate-700"
                  )}
                >
                  <Bookmark size={20} className={cn((user?.savedJobIds || []).includes(job.id) && "fill-current scale-110")} />
                </button>

                <div className="flex justify-between items-start mb-8">
                  <div className="flex items-center gap-4">
                    <CompanyLogo
                      companyId={job.companyId}
                      fallbackLogo={job.companyLogo}
                      className="w-14 h-14 bg-slate-900 dark:bg-slate-800/80 rounded-2xl flex items-center justify-center shadow-inner group-hover:bg-slate-800 transition-colors shrink-0 overflow-hidden border border-slate-800 dark:border-slate-700"
                      imageClassName="w-full h-full object-contain p-2"
                      fallbackIcon={<Briefcase className="text-emerald-500" size={28} />}
                    />
                    <div className="flex flex-col gap-2 py-1 justify-center h-14">
                      <Badge
                        icon={<CheckCircle size={12} className="shrink-0" />}
                        className="bg-emerald-500/10 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/50 text-[10px] py-1 px-3 w-fit rounded-full flex items-center gap-1.5 font-bold tracking-wide uppercase whitespace-nowrap"
                      >
                        Verified Company
                      </Badge>
                      {(job.relevanceScore || 0) > 0.3 && (
                        <span className="flex items-center gap-1 text-[9px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-tighter">
                          <Brain size={10} /> {Math.round((job.relevanceScore || 0) * 100)}% Match
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mb-6">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 transition-colors leading-tight">{job.title}</h3>
                    {isWalkInDrive(job) && (
                      <span className="px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider bg-emerald-600 text-white rounded-md shadow-sm flex items-center gap-1 shrink-0">
                        <Building2 size={11} /> Walk-in Drive {job.walkInDate ? `• ${job.walkInDate}` : ''}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-emerald-600 dark:text-emerald-400 font-bold text-sm tracking-tight">{job.companyName}</p>
                    <Badge
                      icon={<ShieldCheck size={10} className="shrink-0" />}
                      className="bg-blue-500/10 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800/50 text-[9px] py-0.5 px-2 w-fit rounded-full flex items-center gap-1 font-bold tracking-wide uppercase"
                    >
                      Verified Recruiter
                    </Badge>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 mb-8">
                  <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400 text-sm font-medium">
                    <div className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-800 flex items-center justify-center"><MapPin size={16} /></div>
                    {job.location || job.city || 'Location not specified'}
                  </div>
                  <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400 text-sm font-medium">
                    <div className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-800 flex items-center justify-center"><Briefcase size={16} /></div>
                    {job.type || job.jobType || 'Full-time'}
                  </div>
                  <div className="flex items-center gap-3 text-slate-900 dark:text-white font-bold text-base">
                    <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center">
                      <span className="text-emerald-600 dark:text-emerald-400 text-xs">{job.currency?.includes('USD') ? '$' : '₹'}</span>
                    </div>
                    {formatSalary(job)}
                  </div>
                </div>

                <div className="mt-auto pt-6 border-t border-slate-50 dark:border-slate-800 flex flex-col gap-3">
                  <Button variant="outline" className="w-full py-3 rounded-2xl font-bold border-2" onClick={(e) => { e.stopPropagation(); setSelectedJob(job); }}>
                    <Eye size={18} className="mr-2" /> See Full Description
                  </Button>
                  {isApplied(job.id) ? (
                    <div className="w-full py-3.5 rounded-2xl flex items-center justify-center gap-2 bg-emerald-50 dark:bg-emerald-900/10 text-emerald-600 dark:text-emerald-400 border-2 border-emerald-100 dark:border-emerald-900/30 font-bold text-sm">
                      <CheckCircle size={18} className="stroke-[2.5px]" /> Application Submitted
                    </div>
                  ) : (
                    <Button
                      className="w-full py-4 rounded-2xl font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-500/20 transition-all"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleApplyClick(job);
                      }}
                    >
                      Apply Now
                    </Button>
                  )}
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {/* Modals */}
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

      <AnimatePresence>
        {applyingJob && (
          <JobApplicationModal
            job={applyingJob}
            onClose={() => {
              setSearchParams(prev => {
                const next = new URLSearchParams(prev);
                next.delete('apply');
                return next;
              });
            }}
            onSuccess={() => {
              setSuccessJob(applyingJob.title);
              setSearchParams(prev => {
                const next = new URLSearchParams(prev);
                next.delete('apply');
                return next;
              });
              setTimeout(() => setSuccessJob(''), 4000);
            }}
          />
        )}
      </AnimatePresence>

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
