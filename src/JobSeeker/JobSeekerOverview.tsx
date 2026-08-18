import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Briefcase, CheckCircle2, Calendar, ArrowRight, TrendingUp, ShieldCheck, Zap,
  Sparkles, Target, Brain, ChevronDown, ChevronUp, AlertCircle, Star, Eye, Send, Award, Bookmark, Building2
} from 'lucide-react';
import { Card } from '../Shared/Card';
import { Badge } from '../Shared/Badge';
import { useAuth } from '../Shared/context/AuthContext';
import { useToast } from '../Shared/context/ToastContext';
import { useRealtimeStore } from '../Shared/store/useRealtimeStore';
import { Button } from '../Shared/Button';
import { calculateTrustScoreML } from '../Shared/lib/mlEngine';
import { getJobRecommendations, getActivityBasedRecommendations } from '../Shared/lib/recommendationEngine';
import { JobDetailsModal } from '../Shared/JobDetailsModal';
import { JobApplicationModal } from '../Shared/JobApplicationModal';
import { LiveReviewsFeed } from '../Shared/components/LiveReviewsFeed';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Job } from '../Shared/context/AuthContext';
import { CompanyLogo } from '../Shared/components/CompanyLogo';
import { VerifiedFlexModal } from './components/VerifiedFlexModal';
import { isWalkInDrive, formatSalary } from '../Shared/lib/jobUtils';

export function JobSeekerOverview({ onNavigate }: { onNavigate: (tab: string) => void }) {
  const navigate = useNavigate();
  const { jobs, user, interviews } = useAuth();
  const applicants = useRealtimeStore(state => state.applications);
  const { warning: showToastWarning } = useToast();
  const [showSkillsGap, setShowSkillsGap] = useState(false);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showVerifiedBanner, setShowVerifiedBanner] = useState(false);

  React.useEffect(() => {
    if (user?.verificationStatus === 'approved') {
      const storageKey = `sv_verified_approved_at_${user.id}`;
      let approvedAt = localStorage.getItem(storageKey);
      if (!approvedAt) {
        approvedAt = Date.now().toString();
        localStorage.setItem(storageKey, approvedAt);
      }
      const timeElapsed = Date.now() - parseInt(approvedAt, 10);
      const isWithinOneDay = timeElapsed < 24 * 60 * 60 * 1000;
      setShowVerifiedBanner(isWithinOneDay);
    } else {
      setShowVerifiedBanner(false);
    }
  }, [user?.verificationStatus, user?.id]);

  const [searchParams, setSearchParams] = useSearchParams();
  const applyJobId = searchParams.get('apply');
  const [applyingJob, setApplyingJob] = useState<Job | null>(null);

  React.useEffect(() => {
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

  const handleApplyClick = (job: Job) => {
    if (!user) { showToastWarning('Please login to apply for jobs'); return; }
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      next.set('apply', job.id);
      return next;
    });
    setSelectedJob(null);
  };

  // ── Profile Strength (Required for Header) ──────────────────────────────
  const calculateProfileStrength = () => {
    if (!user) return 0;
    let score = 0;
    if (user.name) score += 10;
    if (user.headline) score += 10;
    if (user.phone) score += 10;
    if (user.location) score += 10;
    if (user.resume?.summary) score += 20;
    if ((user.resume?.skills || []).length > 0) score += 15;
    if ((user.resume?.experience || []).length > 0) score += 15;
    if ((user.resume?.education || []).length > 0) score += 10;
    if (user.resume?.resumeFileName) score += 10;
    return Math.min(score, 100);
  };
  const profileStrength = calculateProfileStrength();

  // ── User Skills (Required for Recommendations) ──────────────────────────
  const userSkills = (user?.resume?.skills || []).map(s => s.toLowerCase());

  // ── Stats Calculation (Keep logic for internal use/banners) ──────────────
  const totalApps = applicants.length;
  const respondedApps = applicants.filter(a => a.status !== 'applied').length;
  const responseRate = totalApps > 0 ? Math.round((respondedApps / totalApps) * 100) : 0;

  // ── Recommended jobs (ML-Matched) ────────────────────────────────────────
  const recommendedJobs = getJobRecommendations(user!, jobs, applicants).slice(0, 6);
  const activityJobs = getActivityBasedRecommendations(user!, jobs, applicants);

  return (
    <div className="space-y-6 md:space-y-8 pb-4">
      {/* Welcome Header & Profile Strength (Top) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-6">
        <div>
          <h2 className="text-xl md:text-4xl font-bold text-slate-900 dark:text-white">
            Welcome back, {user?.name?.split(' ')?.[0] || 'User'}!
          </h2>
          <p className="text-xs md:text-base text-slate-500 dark:text-slate-400 mt-1">
            {profileStrength === 100
              ? 'Your profile is 100% complete! You are ready for top opportunities.'
              : profileStrength >= 70 && !(user.resume?.experience?.length)
                ? `Almost there! Add your experience to reach 100%. ${profileStrength}% done.`
                : profileStrength >= 70 && !(user.resume?.resumeFileName)
                  ? `Great profile! Upload your resume to stand out. ${profileStrength}% done.`
                  : `Complete your profile to increase visibility. ${profileStrength}% done.`}
          </p>
        </div>
        <div className="flex items-center gap-3 p-1.5 bg-white dark:bg-slate-900 border border-purple-100 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden w-full md:w-auto md:min-w-[240px]">
          <div className="px-3 py-2 flex-1">
            <p className="text-[10px] md:text-xs font-bold text-slate-400 uppercase tracking-widest leading-none mb-1.5">Profile Strength</p>
            <div className="flex items-center gap-3">
              <div className="flex-1 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden min-w-[100px] md:min-w-[140px]">
                <div className="h-full bg-emerald-500 rounded-full transition-all duration-1000" style={{ width: `${profileStrength}%` }} />
              </div>
              <span className="text-xs md:text-sm font-black text-emerald-600 shrink-0">{profileStrength}%</span>
            </div>
          </div>
          <Button size="sm" className="rounded-xl px-4 md:px-5 py-2.5 h-auto text-xs font-bold shadow-lg shadow-purple-600/10 shrink-0" onClick={() => onNavigate('profile')}>
            Complete
          </Button>
        </div>
      </div>

      {/* Verification Status Nudge (Consistent with JobsSearch) */}
      {user?.role === 'jobseeker' && (user.verificationStatus !== 'approved' || showVerifiedBanner) && (
        <>
          {/* DESKTOP VIEW (sm:flex) — 100% Unchanged */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`hidden sm:flex p-4 rounded-2xl border flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm ${
              user.verificationStatus === 'approved'
                ? 'bg-emerald-50 border-emerald-100 dark:bg-emerald-900/10 dark:border-emerald-800/85'
                : user.verificationStatus === 'pending' || !user.verificationStatus || user.verificationStatus === 'none'
                  ? 'bg-amber-50 border-amber-100 dark:bg-amber-900/10 dark:border-amber-800'
                  : 'bg-rose-50 border-rose-100 dark:bg-rose-900/10 dark:border-rose-800'
            }`}
          >
            <div className="flex items-start gap-4 w-full">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 mt-0.5 sm:mt-0 ${
                user.verificationStatus === 'approved' ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400' :
                user.verificationStatus === 'pending' || !user.verificationStatus || user.verificationStatus === 'none' ? 'bg-amber-100 text-amber-600 dark:bg-amber-950 dark:text-amber-400' : 
                'bg-rose-100 text-rose-600'
              }`}>
                <ShieldCheck size={24} />
              </div>
              <div className="flex-1 min-w-0 text-left">
                <div className="flex items-center gap-2">
                   <h4 className={`text-sm ${
                    user.verificationStatus === 'approved' ? 'text-emerald-700 dark:text-emerald-400 font-black' :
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
                        : 'Complete your professional verification to apply for verified opportunities.'}
                </p>
              </div>
            </div>
            <Button
              size="sm"
              className={`w-full sm:w-auto rounded-xl px-6 py-2.5 font-bold whitespace-nowrap shadow-sm ${
                user.verificationStatus === 'approved' ? 'bg-emerald-600 hover:bg-emerald-700' :
                user.verificationStatus === 'pending' ? 'bg-blue-600 hover:bg-blue-700' : 
                user.verificationStatus === 'rejected' ? 'bg-rose-600 hover:bg-rose-700' : 'bg-amber-600 hover:bg-amber-700'
              }`}
              onClick={() => {
                if (user.verificationStatus === 'approved') {
                  setShowShareModal(true);
                } else {
                  navigate((user.verificationStatus === 'none' || !user.verificationStatus) ? '/jobseeker/verify' : '/jobseeker/waiting');
                }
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
            className={`flex sm:hidden flex-col p-4 rounded-2xl border relative overflow-hidden shadow-md ${
              user.verificationStatus === 'approved'
                ? 'bg-emerald-950/30 dark:bg-emerald-950/40 border-emerald-500/20 text-emerald-400'
                : user.verificationStatus === 'pending'
                  ? 'bg-blue-950/30 dark:bg-blue-950/40 border-blue-500/20 text-blue-400'
                  : user.verificationStatus === 'rejected'
                    ? 'bg-rose-950/30 dark:bg-rose-950/40 border-rose-500/20 text-rose-400'
                    : 'bg-amber-950/20 dark:bg-amber-950/30 border-amber-500/25 text-amber-400'
            }`}
          >
            {/* Ambient Background Glow (Subtle & Dark) */}
            <div className={`absolute -right-10 -top-10 w-24 h-24 rounded-full blur-2xl opacity-15 pointer-events-none ${
              user.verificationStatus === 'approved' ? 'bg-emerald-500' :
              user.verificationStatus === 'pending' ? 'bg-blue-500' :
              user.verificationStatus === 'rejected' ? 'bg-rose-500' : 'bg-amber-500'
            }`} />

            <div className="flex items-center justify-between gap-2 mb-2.5 z-10">
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-md ${
                  user.verificationStatus === 'approved' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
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

              <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full border shadow-sm shrink-0 ${
                user.verificationStatus === 'approved' ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-600 dark:text-emerald-300' :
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
                if (user.verificationStatus === 'approved') {
                  setShowShareModal(true);
                } else {
                  navigate((user.verificationStatus === 'none' || !user.verificationStatus) ? '/jobseeker/verify' : '/jobseeker/waiting');
                }
              }}
              className={`w-full py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition-all active:scale-[0.98] z-10 ${
                user.verificationStatus === 'approved' ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-emerald-900/30' :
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

      <div className="space-y-6">
        {/* NEW: AI-Powered Activity Section */}
        {activityJobs.length > 0 && (
          <div className="mb-12">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-600 flex items-center justify-center text-white shadow-lg shadow-emerald-600/20">
                  <Brain size={24} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">AI-Powered Career Intelligence</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Precision matches synthesized from your recent activity and saved interests</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {activityJobs.map((job) => (
                <motion.div
                  key={`activity-${job.id}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -2 }}
                  onClick={() => setSelectedJob(job)}
                >
                  <Card className="p-5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl hover:border-emerald-200 hover:shadow-xl transition-all cursor-pointer relative group overflow-hidden">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-6">
                      <div className="flex items-center gap-4 md:gap-6 flex-1 min-w-0">
                        <CompanyLogo
                          companyId={job.companyId}
                          fallbackLogo={job.companyLogo}
                          className="w-12 h-12 bg-white dark:bg-slate-900 rounded-xl flex items-center justify-center border border-slate-100 dark:border-slate-700 shrink-0 group-hover:bg-emerald-50 dark:group-hover:bg-emerald-900/20 transition-colors overflow-hidden"
                          imageClassName="w-full h-full object-contain p-2"
                          fallbackIcon={<Briefcase size={24} className="text-slate-400 group-hover:text-emerald-600 transition-colors" />}
                        />
                        <div className="min-w-0 flex-1">
                          <h4 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base group-hover:text-emerald-600 transition-colors leading-snug mb-1">
                            {job.title}
                          </h4>
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate mb-3">{job.companyName} • {job.location}</p>
                          <div className="flex flex-wrap gap-2">
                            <span className="px-2 py-0.5 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 text-[9px] font-bold rounded-md border border-emerald-100/50 dark:border-emerald-900/30 flex items-center gap-1 text-center">
                              <Target size={10} /> Recommended for You
                            </span>
                            <span className="px-2 py-0.5 bg-slate-50 dark:bg-slate-800/50 text-slate-600 dark:text-slate-400 text-[9px] font-bold rounded-md border border-slate-100 dark:border-slate-700">
                              {job.type}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="shrink-0 flex items-center md:justify-end md:border-l md:border-slate-100 md:dark:border-slate-800 md:pl-6 md:h-12 mt-2 md:mt-0">
                        <span className="flex items-center gap-1.5 px-3 py-1 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 text-[8px] sm:text-[10px] font-extrabold rounded-lg uppercase tracking-tight shadow-sm md:shadow-none border border-emerald-200/50 dark:border-emerald-800/20 md:border-none">
                          <Sparkles size={10} className="text-emerald-500" /> AI Match
                        </span>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Existing: Smart Matches for You */}
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-600 flex items-center justify-center text-white shadow-lg shadow-emerald-600/20">
              <Sparkles size={24} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Smart Matches for You</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">Top opportunities uniquely matched to your expertise and preferences</p>
            </div>
          </div>
          <Button variant="outline" size="sm" className="hidden sm:flex items-center gap-2 border-slate-200" onClick={() => onNavigate('jobs')}>
            View All <ArrowRight size={14} />
          </Button>
        </div>

        <div className="space-y-4">
          {recommendedJobs.length > 0 ? recommendedJobs.map((job) => {
            const jobRequirements = `${job.requirements || ''} ${(job.skills || []).join(' ')}`.toLowerCase();
            const skillMatch = userSkills.some(skill => jobRequirements.includes(skill));
            const locationMatch = user?.location && (job.location || '').toLowerCase().includes(user.location.toLowerCase());
            const roleMatch = user?.headline && (job.title || '').toLowerCase().includes(user.headline.toLowerCase().split(' ')[0]);

            return (
              <motion.div
                key={job.id}
                whileHover={{ y: -2 }}
                className="group"
                onClick={() => setSelectedJob(job)}
              >
                <Card className="p-4 md:p-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl hover:shadow-xl hover:border-emerald-200 transition-all cursor-pointer relative overflow-hidden group">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-6">
                    <div className="flex items-center gap-4 md:gap-6 flex-1 min-w-0">
                      <CompanyLogo
                        companyId={job.companyId}
                        fallbackLogo={job.companyLogo}
                        className="w-12 md:w-16 h-12 md:h-16 bg-white dark:bg-slate-900 rounded-2xl flex items-center justify-center border border-slate-100 dark:border-slate-700 shrink-0 group-hover:bg-emerald-50 dark:group-hover:bg-emerald-900/20 transition-colors overflow-hidden"
                        imageClassName="w-full h-full object-contain p-2"
                        fallbackIcon={<Briefcase size={28} className="text-slate-400 group-hover:text-emerald-600 transition-colors" />}
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <h4 className="font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 transition-colors text-base md:text-lg leading-snug">
                            {job.title || 'Job Posting'}
                          </h4>
                          {isWalkInDrive(job) && (
                            <span className="px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider bg-emerald-600 text-white rounded-md shadow-sm flex items-center gap-1 shrink-0">
                              <Building2 size={11} /> Walk-in Drive {(job as any).walkInDate ? `• ${(job as any).walkInDate}` : ''}
                            </span>
                          )}
                        </div>
                        <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 truncate mb-2">
                          {job.companyName || 'Verified Partner'} • {job.location || (job as any).city || 'Remote'} • {formatSalary(job)}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {skillMatch && (
                            <span className="px-2 py-0.5 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 text-[9px] font-bold rounded-md border border-emerald-100/50 dark:border-emerald-900/30">
                              Skills Match
                            </span>
                          )}
                          {locationMatch && (
                            <span className="px-2 py-0.5 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 text-[9px] font-bold rounded-md border border-blue-100/50 dark:border-blue-900/30">
                              Location Match
                            </span>
                          )}
                          {roleMatch && (
                            <span className="px-2 py-0.5 bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 text-[9px] font-bold rounded-md border border-purple-100/50 dark:border-purple-900/30">
                              Role Match
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    {/* New: Smart Match Badge on the right */}
                    <div className="flex items-center gap-2 md:gap-4 shrink-0 md:justify-end md:border-l md:border-slate-100 md:dark:border-slate-800 md:pl-6 md:h-12 mt-2 md:mt-0">
                      <span className="flex items-center gap-0.5 px-2 py-1 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 text-[10px] font-bold rounded-lg border border-emerald-200 dark:border-emerald-800 uppercase tracking-tight">
                        {Math.round((job.matchRank || 0) * 100)}% Match
                      </span>
                      <span className="flex items-center gap-1.5 px-3 py-1 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 text-[10px] font-bold rounded-xl uppercase tracking-widest border border-emerald-200/50 dark:border-emerald-800/30 shadow-sm">
                        <Sparkles size={10} className="text-emerald-500" /> Smart Match
                      </span>
                    </div>
                  </div>

                  {/* High-fidelity progress indicator at the bottom */}
                  <div
                    className="absolute bottom-0 left-0 h-1 bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-400 transition-all duration-1000"
                    style={{ width: `${(job.matchRank || 0) * 100}%` }}
                  />
                </Card>
              </motion.div>
            );
          }) : (
            <div className="py-16 text-center bg-slate-50/50 dark:bg-slate-800/20 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800">
              <Sparkles size={48} className="text-slate-200 dark:text-slate-700 mx-auto mb-4" />
              <h4 className="text-lg font-bold text-slate-400 mb-1">Finding your perfect match</h4>
              <p className="text-xs text-slate-400 italic">We're analyzing the market for opportunities that align with your unique profile.</p>
            </div>
          )}
        </div>
      </div>
      
      {selectedJob && (
        <JobDetailsModal 
          job={selectedJob} 
          isOpen={!!selectedJob}
          onClose={() => setSelectedJob(null)} 
          showApply={true}
          isApplied={applicants.some(app => app.jobId === selectedJob.id)}
          onApply={() => handleApplyClick(selectedJob)}
        />
      )}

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
              setSearchParams(prev => {
                const next = new URLSearchParams(prev);
                next.delete('apply');
                return next;
              });
            }}
          />
        )}
      </AnimatePresence>

      <LiveReviewsFeed />
      {showShareModal && (
        <VerifiedFlexModal 
          user={user} 
          onClose={() => setShowShareModal(false)} 
          onNavigateJobs={() => onNavigate('jobs')} 
        />
      )}
    </div>
  );
}
