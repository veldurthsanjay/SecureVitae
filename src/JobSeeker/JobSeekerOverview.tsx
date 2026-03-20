import React from 'react';
import { motion } from 'motion/react';
import { Briefcase, CheckCircle2, Bookmark, Calendar, ArrowRight, TrendingUp, ShieldCheck, Zap, Sparkles } from 'lucide-react';
import { Card } from '../Shared/Card';
import { useAuth } from '../Shared/context/AuthContext';
import { Button } from '../Shared/Button';

export function JobSeekerOverview({ onNavigate }: { onNavigate: (tab: string) => void }) {
  const { jobs, user, applicants, interviews } = useAuth();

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

  const stats = [
    { label: 'Applications', value: applicants.length.toString(), icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
    { label: 'Interviews', value: interviews.length.toString(), icon: Calendar, color: 'text-purple-600', bg: 'bg-purple-50 dark:bg-purple-900/20' },
    { label: 'Profile Views', value: Math.floor(applicants.length * 1.5 + 5).toString(), icon: TrendingUp, color: 'text-orange-600', bg: 'bg-orange-50 dark:bg-orange-900/20' },
    { label: 'Trust Score', value: user?.verificationStatus === 'approved' ? '980' : '450', icon: ShieldCheck, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-900/20' },
  ];

  return (
    <div className="space-y-6 md:space-y-8 pb-4">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-6">
        <div>
          <h2 className="text-xl md:text-4xl font-bold text-slate-900 dark:text-white">Welcome back, {user?.name?.split(' ')?.[0] || 'User'}!</h2>
          <p className="text-xs md:text-base text-slate-500 dark:text-slate-400 mt-1">
            {profileStrength === 100 
              ? "Your profile is complete! Recruiters are watching." 
              : "Complete your profile to increase visibility."}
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
          <Button
            size="sm"
            className="rounded-xl px-3 md:px-4 py-1.5 md:py-2 h-auto text-[10px] md:text-xs"
            onClick={() => onNavigate('profile')}
          >
            Complete
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="p-3 md:p-6 border-amber-100 dark:border-slate-800 bg-white dark:bg-slate-900 transition-all hover:shadow-md rounded-xl md:rounded-2xl">
              <div className="flex items-center gap-3 md:gap-4">
                <div className={`w-9 h-9 md:w-12 md:h-12 rounded-xl ${stat.bg} flex items-center justify-center shrink-0`}>
                  <stat.icon className={stat.color} size={18} md:size={24} />
                </div>
                <div className="min-w-0">
                  <p className="text-[9px] md:text-xs font-bold text-slate-400 uppercase tracking-wider truncate">{stat.label}</p>
                  <p className="text-base md:text-2xl font-bold text-slate-900 dark:text-white truncate">{stat.value}</p>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Feed */}
        <div className="lg:col-span-2 space-y-8">
          {/* Quick Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Card className="p-6 border-indigo-100 dark:border-emerald-900/30 bg-emerald-50/30 dark:bg-emerald-900/10 rounded-xl flex items-center gap-4 cursor-pointer hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-colors">
              <div className="w-12 h-12 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-lg shadow-emerald-600/20">
                <Zap size={24} />
              </div>
              <div>
                <p className="font-bold text-slate-900 dark:text-white">Quick Apply</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Apply to 5 matched jobs instantly</p>
              </div>
            </Card>
            <Card className="p-6 border-blue-100 dark:border-blue-900/30 bg-blue-50/30 dark:bg-blue-900/10 rounded-xl flex items-center gap-4 cursor-pointer hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors">
              <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-600/20">
                <ShieldCheck size={24} />
              </div>
              <div>
                <p className="font-bold text-slate-900 dark:text-white">Verify Experience</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Apply to matching jobs instantly with 1-click</p>
              </div>
            </Card>
          </div>

          {/* Recent Applications */}
          <Card className="p-6 md:p-8 border-emerald-100 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-2xl">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Active Applications</h3>
              <button
                onClick={() => onNavigate('applications')}
                className="text-sm font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 transition-colors"
              >
                View All <ArrowRight size={14} />
              </button>
            </div>

            <div className="space-y-4">
              {applicants.slice(0, 3).map((app, i) => {
                const job = jobs.find(j => j.id === app.jobId);
                return (
                  <div key={app.id} className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-white dark:bg-slate-900 rounded-xl flex items-center justify-center border border-emerald-100 dark:border-slate-700">
                        <Briefcase size={20} className="text-emerald-600" />
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white text-sm truncate max-w-[150px]">
                          {job?.title || `Job #${app.jobId.slice(-4)}`}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {job?.companyName || 'Verified Company'} • Applied {(() => {
                            try {
                              if (!app.appliedAt) return 'Just now';
                              const date = app.appliedAt.seconds ? new Date(app.appliedAt.seconds * 1000) : new Date(app.appliedAt);
                              return date.toLocaleDateString();
                            } catch (e) {
                              return 'Recent';
                            }
                          })()}
                        </p>
                      </div>
                    </div>
                    <div className="px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 text-[10px] font-bold uppercase tracking-wider">
                      {app.status || 'Applied'}
                    </div>
                  </div>
                );
              })}
              {applicants.length === 0 && (
                <p className="text-sm text-slate-400 text-center py-8 italic">No active applications.</p>
              )}
            </div>
          </Card>
        </div>
 
        {/* Sidebar */}
        <div className="space-y-8">
          {/* Recommended Jobs */}
          <Card className="p-6 md:p-8 border-blue-100 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-2xl">
            <div className="flex items-center gap-2 mb-6">
              <Sparkles size={18} className="text-emerald-600" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Smart Recommendations</h3>
            </div>
            <div className="space-y-6">
              {(() => {
                const userSkills = user?.resume?.skills || [];
                // 1. Get matches
                const matchingJobs = jobs.filter(job => {
                  const jobReqs = (job.requirements || '').toLowerCase();
                  return userSkills.some(skill => jobReqs.includes(skill.toLowerCase()));
                });

                // 2. Decide what to display (prioritize matches, fallback to latest)
                const recommendedJobs = matchingJobs.length > 0 
                  ? matchingJobs.slice(0, 3)
                  : jobs.slice(0, 3);

                if (recommendedJobs.length === 0) {
                  return <p className="text-sm text-slate-400 text-center py-8 italic">No recommendations yet.</p>;
                }

                return recommendedJobs.map((job) => {
                  const jobRequirements = job.requirements || '';
                  const isMatch = userSkills.some(skill =>
                    jobRequirements.toLowerCase().includes(skill.toLowerCase())
                  );
 
                  return (
                    <div key={job.id} className="group cursor-pointer">
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 bg-slate-50 dark:bg-slate-800 rounded-xl flex items-center justify-center shrink-0 group-hover:bg-emerald-50 dark:group-hover:bg-emerald-900/20 transition-colors">
                          <Briefcase size={20} className="text-slate-400 dark:text-slate-500 group-hover:text-emerald-600 transition-colors" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-bold text-slate-900 dark:text-white text-sm truncate group-hover:text-emerald-600 transition-colors">{job.title || 'Job Posting'}</p>
                            {isMatch && (
                              <span className="flex items-center gap-0.5 px-1.5 py-0.5 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 text-[8px] font-bold rounded uppercase tracking-tighter">
                                <Sparkles size={8} /> Match
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{job.companyName || 'Verified Partner'} • {job.location || job.city || 'Remote'}</p>
                          <p className="text-[10px] font-bold text-emerald-600 mt-1 uppercase tracking-wider">{job.salary || (job.salaryMin ? `₹${job.salaryMin}L+` : 'Negotiable')}</p>
                        </div>
                      </div>
                    </div>
                  );
                });
              })()}
            </div>
            <button
              onClick={() => onNavigate('jobs')}
              className="w-full mt-8 py-3 rounded-xl border border-slate-200 dark:border-slate-800 text-sm font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
            >
              Explore More Jobs
            </button>
          </Card>

          {/* Trust Network Widget */}
          <Card className="p-6 border-rose-100 dark:border-slate-800 bg-gradient-to-br from-emerald-600 to-emerald-700 rounded-2xl text-white">
            <ShieldCheck size={32} className="mb-4 opacity-80" />
            <h3 className="text-lg font-bold mb-2">Verified Network</h3>
            <p className="text-xs text-emerald-50/80 leading-relaxed mb-6">
              Connect with verified recruiters and companies in our secure professional network.
            </p>
            <button
              onClick={() => onNavigate('companies')}
              className="w-full py-3 bg-white/10 hover:bg-white/20 rounded-xl text-sm font-bold transition-colors"
            >
              Manage Network
            </button>
          </Card>
        </div>
      </div>
    </div>
  );
}
