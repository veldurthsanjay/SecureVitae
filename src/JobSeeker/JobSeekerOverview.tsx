import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Briefcase, CheckCircle2, Calendar, ArrowRight, TrendingUp, ShieldCheck, Zap,
  Sparkles, Target, Brain, ChevronDown, ChevronUp, AlertCircle, Star, Eye, Send, Award, Bookmark
} from 'lucide-react';
import { Card } from '../Shared/Card';
import { useAuth } from '../Shared/context/AuthContext';
import { Button } from '../Shared/Button';
import { calculateTrustScoreML } from '../Shared/lib/mlEngine';
import { getJobRecommendations } from '../Shared/lib/recommendationEngine';

export function JobSeekerOverview({ onNavigate }: { onNavigate: (tab: string) => void }) {
  const { jobs, user, applicants, interviews } = useAuth();
  const [showSkillsGap, setShowSkillsGap] = useState(false);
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

  // ── Skills Gap Analysis ────────────────────────────────────────────────────
  const allJobSkills: Record<string, number> = {};
  jobs.forEach(job => {
    (job.skills || []).forEach(s => {
      const sk = s.toLowerCase();
      allJobSkills[sk] = (allJobSkills[sk] || 0) + 1;
    });
  });
  const missingSkills = Object.entries(allJobSkills)
    .filter(([sk]) => !userSkills.includes(sk))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  // ── Stats Calculation (Keep logic for internal use/banners) ──────────────
  const totalApps = applicants.length;
  const respondedApps = applicants.filter(a => a.status !== 'applied').length;
  const responseRate = totalApps > 0 ? Math.round((respondedApps / totalApps) * 100) : 0;

  // ── Recommended jobs (ML-Matched) ────────────────────────────────────────
  const recommendedJobs = getJobRecommendations(user!, jobs, applicants).slice(0, 6);

  return (
    <div className="space-y-6 md:space-y-8 pb-4">
      {/* Welcome Header */}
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
        <div className="flex items-center gap-2 p-1 bg-white dark:bg-slate-900 border border-purple-100 dark:border-slate-800 rounded-xl shadow-sm overflow-hidden shrink-0">
          <div className="px-3 py-1.5 md:py-2">
            <p className="text-[8px] md:text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">Profile Strength</p>
            <div className="flex items-center gap-2">
              <div className="w-20 sm:w-32 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full transition-all duration-1000" style={{ width: `${profileStrength}%` }} />
              </div>
              <span className="text-[10px] md:text-xs font-bold text-emerald-600">{profileStrength}%</span>
            </div>
          </div>
          <Button size="sm" className="rounded-xl px-3 md:px-4 py-1.5 md:py-2 h-auto text-[10px] md:text-xs" onClick={() => onNavigate('profile')}>
            Complete
          </Button>
        </div>
      </div>

      {/* Metrics have been relocated to Profile for a cleaner dashboard */}


      <div className="space-y-6">
        {/* Smart Recommendations - Full Width Horizontal Banners */}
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
                onClick={() => onNavigate('jobs')}
              >
                <Card className="p-4 md:p-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl hover:shadow-xl hover:border-emerald-200 transition-all cursor-pointer relative overflow-hidden group">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-6">
                    <div className="flex items-center gap-4 md:gap-6 flex-1 min-w-0">
                      <div className="w-12 md:w-16 h-12 md:h-16 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center border border-slate-100 dark:border-slate-700 shrink-0 group-hover:bg-emerald-50 dark:group-hover:bg-emerald-900/20 transition-colors">
                        <Briefcase size={28} className="text-slate-400 group-hover:text-emerald-600 transition-colors" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 transition-colors truncate text-base md:text-lg">
                            {job.title || 'Job Posting'}
                          </h4>
                          <span className="flex items-center gap-0.5 px-2 py-0.5 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 text-[10px] font-bold rounded-lg uppercase tracking-tight">
                            {Math.round((job.matchRank || 0) * 100)}% Match
                          </span>
                        </div>
                        <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 truncate mb-2">
                          {job.companyName || 'Verified Partner'} • {job.location || 'Remote'} • {job.salary || 'Competitive Pay'}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {skillMatch && (
                            <span className="px-2 py-0.5 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 text-[9px] font-bold rounded-md border border-emerald-100/50 dark:border-emerald-900/30">
                              Skills Alignment
                            </span>
                          )}
                          {locationMatch && (
                            <span className="px-2 py-0.5 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 text-[9px] font-bold rounded-md border border-blue-100/50 dark:border-blue-900/30">
                              Geographic Match
                            </span>
                          )}
                          {roleMatch && (
                            <span className="px-2 py-0.5 bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 text-[9px] font-bold rounded-md border border-purple-100/50 dark:border-purple-900/30">
                              Strategic Role
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4 shrink-0 justify-end md:border-l md:border-slate-100 md:dark:border-slate-800 md:pl-6 md:h-12">
                      <div className="text-right hidden sm:block">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Match Reason</p>
                        <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                          {skillMatch ? 'Core Skills' : roleMatch ? 'Career Path' : 'Location Fit'}
                        </p>
                      </div>
                      <Button size="sm" className="rounded-xl px-4 md:px-6 py-2 h-auto text-xs font-bold shadow-lg shadow-emerald-600/20">
                        Details <ArrowRight size={14} className="ml-2" />
                      </Button>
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
    </div>
  );
}
