import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  MapPin, 
  Briefcase, 
  TrendingUp, 
  Users, 
  Calendar, 
  Building2, 
  CheckCircle2, 
  Award, 
  Clock, 
  ExternalLink, 
  Phone, 
  User, 
  ShieldCheck,
  Navigation,
  FileText,
  Share2,
  Globe,
  Linkedin
} from 'lucide-react';
import { Button } from './Button';
import { Card } from './Card';
import { ContentRenderer } from './ContentRenderer';
import { CompanyLogo } from './components/CompanyLogo';
import { isJobExpired } from './lib/jobUtils';

interface WalkInJobDetailsModalProps {
  job: any;
  isOpen: boolean;
  onClose: () => void;
}

export function WalkInJobDetailsModal({
  job,
  isOpen,
  onClose
}: WalkInJobDetailsModalProps) {
  const [isScrolling, setIsScrolling] = useState(false);
  const lastScrollYRef = useRef(0);

  if (!isOpen || !job) return null;

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;

    // Reset header when at top of scroll
    if (scrollTop <= 10) {
      if (isScrolling) setIsScrolling(false);
      lastScrollYRef.current = scrollTop;
      return;
    }

    // Ignore scroll events near bottom boundary to prevent layout bounce / shaking loop
    if (scrollHeight - scrollTop - clientHeight < 60) {
      return;
    }

    // Require minimum 15px delta to prevent micro-shaking
    const delta = scrollTop - lastScrollYRef.current;
    if (Math.abs(delta) < 15) return;

    if (delta > 0 && scrollTop > 60) {
      if (!isScrolling) setIsScrolling(true);
    } else if (delta < 0) {
      if (isScrolling) setIsScrolling(false);
    }

    lastScrollYRef.current = scrollTop;
  };

  const displayCompany = job.companyName || job.company || 'Verified Company';
  const displayTitle = job.title || 'Walk-in Interview Drive';
  const displayLocation = job.city || job.location || 'Bangalore';
  const displaySalary = (job.salaryMin && job.salaryMax) 
    ? `₹${job.salaryMin} LPA – ₹${job.salaryMax} LPA` 
    : job.salary || 'Competitive';
  const displayExp = (job.experienceMin !== undefined && job.experienceMax !== undefined && job.experienceMin !== '' && job.experienceMax !== '')
    ? `${job.experienceMin} - ${job.experienceMax} Yrs`
    : job.experienceLevel || job.experience || 'Fresher / Experienced';

  const expired = isJobExpired(job);
  const companySlug = (displayCompany || 'company').toLowerCase().replace(/[^a-z0-9]/g, '');
  const displayWebsite = job.companyWebsite || job.website || job.companyDetails?.website || `https://${companySlug}.com`;
  const displayLinkedin = job.companyLinkedin || job.linkedin || job.companyDetails?.linkedin || `https://www.linkedin.com/company/${companySlug}`;
  const displayPostedDate = job.createdAt 
    ? new Date(job.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : job.postedDate || 'Recently Posted';

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-md overflow-hidden">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 15 }}
          className="relative w-full max-w-4xl max-h-[90vh] bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden"
        >
          {/* Always Visible Top Floating Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-all z-30"
          >
            <X size={20} />
          </button>

          {/* Collapsible Header on Scroll */}
          <motion.div
            initial={false}
            animate={{ height: isScrolling ? 0 : 'auto', opacity: isScrolling ? 0 : 1 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="w-full shrink-0 border-b border-slate-100 dark:border-slate-800 bg-gradient-to-r from-emerald-900/10 via-teal-900/5 to-transparent dark:from-emerald-950/40 dark:to-slate-900 z-20 overflow-hidden"
          >
            <div className="p-6 md:p-7 pr-14">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
                <CompanyLogo
                  companyId={job.companyId || job.userId}
                  fallbackLogo={job.companyLogo || job.logo}
                  className="w-16 h-16 rounded-2xl border-2 border-emerald-500/20 shadow-md shrink-0 flex items-center justify-center bg-white dark:bg-slate-800"
                />

                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight truncate">
                      {displayTitle}
                    </h2>
                    <span className={`px-3 py-1 text-[11px] font-black uppercase tracking-wider ${expired ? 'bg-rose-500 text-white' : 'bg-emerald-500 text-white'} rounded-full shadow-sm flex items-center gap-1 shrink-0`}>
                      <Building2 size={12} /> {expired ? 'Drive Ended' : 'Walk-in Drive'}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 text-xs font-bold text-slate-500 dark:text-slate-400">
                    <span className="text-slate-900 dark:text-white font-extrabold">{displayCompany}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1 text-slate-700 dark:text-slate-300">
                      <MapPin size={13} className="text-emerald-500" /> {displayLocation}
                    </span>
                    <span>•</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-extrabold">{displaySalary}</span>
                  </div>

                  {/* External Links & Posted Date Badge */}
                  <div className="flex flex-wrap items-center gap-2 pt-1.5">
                    {displayWebsite && (
                      <a
                        href={displayWebsite.startsWith('http') ? displayWebsite : `https://${displayWebsite}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-bold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg border border-slate-200 dark:border-slate-700 transition-colors"
                      >
                        <Globe size={12} className="text-emerald-500" />
                        <span>Website</span>
                        <ExternalLink size={10} className="opacity-60" />
                      </a>
                    )}
                    {displayLinkedin && (
                      <a
                        href={displayLinkedin.startsWith('http') ? displayLinkedin : `https://${displayLinkedin}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-bold bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/40 dark:hover:bg-blue-900/40 text-blue-700 dark:text-blue-300 rounded-lg border border-blue-200 dark:border-blue-800 transition-colors"
                      >
                        <Linkedin size={12} className="text-blue-600" />
                        <span>LinkedIn Page</span>
                        <ExternalLink size={10} className="opacity-60" />
                      </a>
                    )}
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 rounded-lg border border-emerald-200 dark:border-emerald-800">
                      <Clock size={12} className="text-emerald-500" />
                      <span>Posted: {displayPostedDate}</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Scrollable Body with Auto-collapsing Header */}
          <div 
            className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8 no-scrollbar"
            onScroll={handleScroll}
          >
            {/* SECTION 1: PROMINENT VENUE & TIMINGS HERO CARD */}
            <div className="p-6 md:p-8 bg-gradient-to-br from-emerald-500/10 via-emerald-500/5 to-transparent dark:from-emerald-950/40 dark:via-slate-900 dark:to-slate-900 border-2 border-emerald-500/30 rounded-3xl shadow-xl space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-emerald-500/20">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shadow-lg shadow-emerald-500/30 shrink-0">
                    <Navigation size={22} />
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight">
                      Interview Venue & Date Slot
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                      Walk in directly to the physical venue below. No prior online appointment required.
                    </p>
                  </div>
                </div>

                {job.walkInGoogleMapsLink && (
                  <a
                    href={job.walkInGoogleMapsLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 shrink-0 transition-all"
                  >
                    <ExternalLink size={14} />
                    <span>Open in Google Maps</span>
                  </a>
                )}
              </div>

              {/* Grid Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Full Venue Address */}
                <div className="space-y-1.5 p-5 bg-white/80 dark:bg-slate-900/80 rounded-2xl border border-slate-200/60 dark:border-slate-800 shadow-sm md:col-span-2">
                  <p className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                    <MapPin size={14} /> Exact Office Address / Venue
                  </p>
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-100 leading-relaxed">
                    {job.walkInAddress || 'Corporate Venue Address'}
                  </p>
                </div>

                {/* Date & Time Slot */}
                <div className="space-y-1.5 p-5 bg-white/80 dark:bg-slate-900/80 rounded-2xl border border-slate-200/60 dark:border-slate-800 shadow-sm">
                  <p className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Calendar size={14} /> Drive Date & Timings
                  </p>
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    {job.walkInDate ? `${job.walkInDate}` : 'Scheduled Dates'}
                  </p>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-1">
                    <Clock size={12} /> {job.walkInStartTime && job.walkInEndTime ? `${job.walkInStartTime} to ${job.walkInEndTime}` : job.walkInDateTime || '10:00 AM - 04:00 PM'}
                  </p>
                </div>

                {/* HR Contact Person */}
                <div className="space-y-1.5 p-5 bg-white/80 dark:bg-slate-900/80 rounded-2xl border border-slate-200/60 dark:border-slate-800 shadow-sm">
                  <p className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                    <User size={14} /> Contact Person & Desk
                  </p>
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    {job.walkInContactPerson || job.contactPerson || 'HR Hiring Manager'}
                  </p>
                  {(job.walkInContactPhone || job.contactPhone) && (
                    <a
                      href={`tel:${job.walkInContactPhone || job.contactPhone}`}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline mt-1"
                    >
                      <Phone size={12} />
                      <span>{job.walkInContactPhone || job.contactPhone}</span>
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* SECTION 2: QUICK HIGHLIGHTS GRID */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                <p className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1 mb-1">
                  <Briefcase size={12} /> Experience
                </p>
                <p className="text-sm font-bold text-slate-900 dark:text-white">{displayExp}</p>
              </div>

              <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                <p className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1 mb-1">
                  <TrendingUp size={12} /> Salary Budget
                </p>
                <p className="text-sm font-bold text-slate-900 dark:text-white">{displaySalary}</p>
              </div>

              <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                <p className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1 mb-1">
                  <Users size={12} /> Openings
                </p>
                <p className="text-sm font-bold text-slate-900 dark:text-white">{job.openings || 1}</p>
              </div>

              <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                <p className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1 mb-1">
                  <Building2 size={12} /> Industry
                </p>
                <p className="text-sm font-bold text-slate-900 dark:text-white">{job.industry || 'Software & IT'}</p>
              </div>
            </div>

            {/* SECTION 3: REQUIRED SKILLS */}
            {job.requiredSkills && job.requiredSkills.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  Required Key Skills
                </h4>
                <div className="flex flex-wrap gap-2">
                  {job.requiredSkills.map((skill: string, i: number) => (
                    <span
                      key={i}
                      className="px-3.5 py-1.5 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800/40 rounded-xl text-xs font-bold"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* SECTION 4: DOCUMENTS TO BRING / BRIEF OVERVIEW */}
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <FileText size={16} className="text-emerald-500" />
                Walk-in Instructions & Documents to Bring
              </h4>
              <div className="p-5 bg-slate-50 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-800 rounded-2xl">
                <ContentRenderer content={job.responsibilities || job.description || 'Please bring 2 printed copies of your updated resume, Govt ID proof (Aadhaar/PAN), and recent passport-size photographs for on-the-spot registration.'} />
              </div>
            </div>

            {/* VERIFIED RECRUITER CHECKMARK */}
            <div className="p-5 bg-emerald-500/5 dark:bg-emerald-950/20 border border-emerald-500/20 rounded-2xl flex items-center gap-4">
              <ShieldCheck size={28} className="text-emerald-500 shrink-0" />
              <div>
                <h5 className="text-xs font-bold text-slate-900 dark:text-white">
                  Verified Corporate Employer Posting
                </h5>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  This Walk-in Drive has been posted by an officially verified employer on SecureVitae. Direct venue attendance is authorized.
                </p>
              </div>
            </div>
          </div>

          {/* Footer Action Bar */}
          <div className="p-4 sm:p-6 bg-slate-50 dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 shrink-0">
            <div className="text-xs text-slate-500 dark:text-slate-400 font-medium text-center sm:text-left">
              <span>Drive Location: <strong>{displayLocation}</strong></span>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              {(job.walkInContactPhone || job.contactPhone) && (
                <a
                  href={`tel:${job.walkInContactPhone || job.contactPhone}`}
                  className="flex-1 sm:flex-none px-5 py-3 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-600 dark:hover:bg-emerald-600 text-emerald-700 dark:text-emerald-300 hover:text-white dark:hover:text-white font-bold text-xs rounded-xl border border-emerald-300 dark:border-emerald-700 hover:border-emerald-600 dark:hover:border-emerald-600 transition-all flex items-center justify-center gap-2 shadow-sm"
                >
                  <Phone size={14} />
                  <span>Call HR Contact</span>
                </a>
              )}

              {job.walkInGoogleMapsLink ? (
                <a
                  href={job.walkInGoogleMapsLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 sm:flex-none px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl shadow-lg shadow-emerald-600/20 transition-all flex items-center justify-center gap-2"
                >
                  <Navigation size={14} />
                  <span>Get Directions</span>
                </a>
              ) : (
                <Button onClick={onClose} className="px-8 py-3 bg-emerald-600 text-white font-bold rounded-xl">
                  Close Details
                </Button>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
