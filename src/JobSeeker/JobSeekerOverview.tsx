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
  const recommendedJobs = getJobRecommendations(user!, jobs, applicants).slice(0, 3);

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

      {/* Response Rate Banner (only show if they have applications) */}
      {totalApps > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
          <Card className="p-4 md:p-5 bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 border-emerald-100 dark:border-emerald-900/30 rounded-xl flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6">
            <div className="flex items-center gap-3 flex-1">
              <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center shrink-0 shadow-md shadow-emerald-600/20">
                <Send size={20} className="text-white" />
              </div>
              <div>
                <p className="font-bold text-slate-900 dark:text-white text-sm md:text-base">Application Response Rate</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {respondedApps} of {totalApps} application{totalApps !== 1 ? 's' : ''} received a response
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <div className="w-28 h-2 bg-emerald-100 dark:bg-emerald-900/50 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full transition-all duration-1000"
                  style={{ width: `${responseRate}%` }}
                />
              </div>
              <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400 min-w-[3rem] text-right">{responseRate}%</span>
            </div>
          </Card>
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Feed */}
        <div className="lg:col-span-2 space-y-6">

          {/* Skills Gap Analysis (Restored to Home) */}
          <Card className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
            <button
              onClick={() => setShowSkillsGap(v => !v)}
              className="w-full flex items-center justify-between p-4 md:p-6 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center">
                  <Target size={20} className="text-indigo-600" />
                </div>
                <div className="text-left">
                  <p className="font-bold text-slate-900 dark:text-white text-sm md:text-base">Market Skills Insight</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {missingSkills.length > 0
                      ? `${missingSkills.length} highly demanded skills you could add`
                      : 'Your skills align perfectly with the market!'}
                  </p>
                </div>
              </div>
              {showSkillsGap ? <ChevronUp size={18} className="text-slate-400 shrink-0" /> : <ChevronDown size={18} className="text-slate-400 shrink-0" />}
            </button>
            <AnimatePresence>
              {showSkillsGap && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="px-4 md:px-6 pb-5 pt-1 border-t border-slate-100 dark:border-slate-800">
                    <div className="space-y-3 mt-3">
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest">Trending in your industry</p>
                      {missingSkills.map(([skill, count]) => (
                        <div key={skill} className="flex items-center justify-between gap-3 p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                          <div className="flex items-center gap-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                            <span className="text-sm font-semibold text-slate-700 dark:text-slate-300 capitalize">{skill}</span>
                          </div>
                          <span className="text-[10px] font-bold text-slate-400">{Math.round((count / Math.max(1, jobs.length)) * 100)}% demand</span>
                        </div>
                      ))}
                      <Button variant="outline" size="sm" className="mt-2 w-full border-indigo-100 text-indigo-600 hover:bg-indigo-50" onClick={() => onNavigate('profile')}>
                        Update Profile Skills
                      </Button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </Card>

          {/* Professional insights relocated to Profile */}

          {/* AI Quick Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Card className="p-4 md:p-6 border-indigo-100 dark:border-emerald-900/30 bg-emerald-50/30 dark:bg-emerald-900/10 rounded-xl flex items-center gap-4 cursor-pointer hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-colors" onClick={() => onNavigate('jobs')}>
              <div className="w-12 h-12 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-lg shadow-emerald-600/20 shrink-0">
                <Zap size={24} />
              </div>
              <div>
                <p className="font-bold text-slate-900 dark:text-white">Quick Apply</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Apply to matched jobs instantly</p>
              </div>
            </Card>
            <Card className="p-4 md:p-6 border-blue-100 dark:border-blue-900/30 bg-blue-50/30 dark:bg-blue-900/10 rounded-xl flex items-center gap-4 cursor-pointer hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors" onClick={() => onNavigate('profile')}>
              <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-600/20 shrink-0">
                <ShieldCheck size={24} />
              </div>
              <div>
                <p className="font-bold text-slate-900 dark:text-white">Verify Experience</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Unlock verified badge & more jobs</p>
              </div>
            </Card>
          </div>

          {/* Recent Applications */}
          <Card className="p-4 md:p-6 border-emerald-100 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-2xl">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Active Applications</h3>
              <button onClick={() => onNavigate('applications')} className="text-sm font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 transition-colors">
                View All <ArrowRight size={14} />
              </button>
            </div>
            <div className="space-y-4">
              {applicants.slice(0, 3).map((app) => {
                const job = jobs.find(j => j.id === app.jobId);
                return (
                  <div key={app.id} className="flex items-center justify-between p-3 md:p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-3 md:gap-4 min-w-0">
                      <div className="w-10 h-10 bg-white dark:bg-slate-900 rounded-xl flex items-center justify-center border border-emerald-100 dark:border-slate-700 shrink-0">
                        <Briefcase size={20} className="text-emerald-600" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-slate-900 dark:text-white text-sm truncate max-w-[140px] md:max-w-[200px]">
                          {job?.title || `Job #${app.jobId.slice(-4)}`}
                        </p>
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4">
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {job?.companyName || 'Verified Company'}
                          </p>
                          <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">
                            {app.status === 'shortlisted' ? 'Next step: Interview Prep' :
                              app.status === 'applied' ? 'Awaiting HR review' :
                                app.status === 'offered' ? 'Congratulations!' :
                                  app.status === 'rejected' ? 'Keep exploring' : 'Processing...'}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1.5 ml-2 shrink-0">
                      <div className="px-2 md:px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 text-[9px] md:text-[10px] font-bold uppercase tracking-wider">
                        {app.status || 'Applied'}
                      </div>
                      <div className="w-16 h-1 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 transition-all duration-500"
                          style={{ width: `${app.progress || 0}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
              {applicants.length === 0 && (
                <div className="text-center py-8">
                  <Briefcase size={28} className="text-slate-200 dark:text-slate-700 mx-auto mb-3" />
                  <p className="text-sm text-slate-400 italic">No active applications yet.</p>
                  <Button size="sm" className="mt-3" onClick={() => onNavigate('jobs')}>Browse Jobs</Button>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Saved Jobs Quick Access */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
            <Card 
              className="p-4 md:p-6 border-blue-50 dark:border-blue-900/30 bg-blue-50/20 dark:bg-blue-900/10 rounded-2xl cursor-pointer hover:shadow-lg transition-all border-dashed border-2 group"
              onClick={() => onNavigate('jobs')}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-600/20">
                  <Bookmark size={20} className="fill-current" />
                </div>
                <span className="text-xl font-bold text-blue-600 dark:text-blue-400">
                  {(user?.savedJobIds || []).length}
                </span>
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors">Saved for Later</h3>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">Review and apply to your bookmarked jobs</p>
            </Card>
          </motion.div>

          {/* Recommended Jobs */}
          <Card className="p-4 md:p-6 border-blue-100 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-2xl">
            <div className="flex items-center gap-2 mb-5">
              <Sparkles size={18} className="text-emerald-600" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Smart Recommendations</h3>
            </div>
            <div className="space-y-5">
              {recommendedJobs.length > 0 ? recommendedJobs.map((job) => {
                const jobRequirements = `${job.requirements || ''} ${(job.skills || []).join(' ')}`.toLowerCase();
                const isMatch = userSkills.some(skill => jobRequirements.includes(skill));
                return (
                  <div key={job.id} className="group cursor-pointer" onClick={() => onNavigate('jobs')}>
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 bg-slate-50 dark:bg-slate-800 rounded-xl flex items-center justify-center shrink-0 group-hover:bg-emerald-50 dark:group-hover:bg-emerald-900/20 transition-colors">
                        <Briefcase size={18} className="text-slate-400 dark:text-slate-500 group-hover:text-emerald-600 transition-colors" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <p className="font-bold text-slate-900 dark:text-white text-sm truncate group-hover:text-emerald-600 transition-colors">{job.title || 'Job Posting'}</p>
                          {(job.matchRank || 0) > 0.4 && (
                            <span className="flex items-center gap-0.5 px-1.5 py-0.5 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 text-[8px] font-bold rounded uppercase tracking-tighter whitespace-nowrap">
                              <Brain size={8} /> {Math.round((job.matchRank || 0) * 100)}% Match
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{job.companyName || 'Verified Partner'} • {job.location || 'Remote'}</p>
                        <p className="text-[10px] font-bold text-emerald-600 mt-1 uppercase tracking-wider">{job.salary || 'Salary Negotiable'}</p>
                      </div>
                    </div>
                  </div>
                );
              }) : (
                <p className="text-sm text-slate-400 text-center py-4 italic">No recommendations yet.</p>
              )}
            </div>
            <button onClick={() => onNavigate('jobs')} className="w-full mt-6 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-sm font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all">
              Explore More Jobs
            </button>
          </Card>

          {/* Profile insights relocated to Profile page */}

          {/* Verified Network Widget */}
          <Card className="p-5 md:p-6 bg-gradient-to-br from-emerald-600 to-emerald-700 rounded-2xl text-white">
            <ShieldCheck size={28} className="mb-3 opacity-80" />
            <h3 className="text-base font-bold mb-1">Verified Network</h3>
            <p className="text-xs text-emerald-50/80 leading-relaxed mb-5">
              Connect with verified recruiters. Your Trust Score gives you priority visibility.
            </p>
            <button onClick={() => onNavigate('companies')} className="w-full py-2.5 bg-white/10 hover:bg-white/20 rounded-xl text-sm font-bold transition-colors">
              Explore Companies
            </button>
          </Card>
        </div>
      </div>
    </div>
  );
}
