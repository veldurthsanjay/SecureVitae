import React from 'react';
import {
  Users,
  Briefcase,
  Calendar,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  Zap,
  ShieldCheck
} from 'lucide-react';
import { Card } from '../Shared/Card';
import { Badge } from '../Shared/Badge';
import { Button } from '../Shared/Button';
import { useAuth } from '../Shared/context/AuthContext';
import { useRealtimeStore } from '../Shared/store/useRealtimeStore';
import { LiveReviewsFeed } from '../Shared/components/LiveReviewsFeed';
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';

export function DashboardOverview() {
  const { jobs, interviews, user } = useAuth();
  const applications = useRealtimeStore(state => state.applications);

  const isVerified = user?.verificationStatus === 'approved';

  const stats = [
    { label: 'Total Jobs', value: jobs.length, trend: '0%', up: true, icon: Briefcase, color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-900/20' },
    { label: 'Total Applicants', value: applications.length, trend: '+Instant', up: true, icon: Users, color: 'text-purple-600 dark:text-purple-400', bg: 'bg-purple-50 dark:bg-purple-900/20' },
    { label: 'Interviews', value: interviews.length, trend: '0%', up: false, icon: Calendar, color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-900/20' },
    { label: 'Shortlisted', value: applications.filter(a => a.status === 'shortlisted').length, trend: '+Realtime', up: true, icon: TrendingUp, color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
  ];

  const getDisplayName = () => {
    if (user?.name) return user.name.split(' ')[0];
    const emailHandle = user?.email?.split('@')[0] || 'Recruiter';
    return emailHandle.charAt(0).toUpperCase() + emailHandle.slice(1);
  };

  return (
    <div className="space-y-6 md:space-y-8">
      <div className="mb-2">
        <h2 className="text-lg md:text-2xl lg:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
          Welcome back, {getDisplayName()}!
        </h2>
        <p className="text-xs md:text-base text-slate-500 dark:text-slate-400 mt-1 font-medium">
          {isVerified 
            ? "Your organization is verified. All your job postings are live and trusted."
            : "Complete your organization's verification to unlock full recruitment potential."}
        </p>
      </div>

      {isVerified ? (
        <div className="p-4 bg-emerald-50/50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-800/30 rounded-2xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
              <ShieldCheck size={20} className="text-emerald-600" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">Official Verified Organization</p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">Your jobs are now prioritized with the "Verified" trust badge.</p>
            </div>
          </div>
          <Badge className="bg-emerald-600 text-white border-none shadow-lg shadow-emerald-600/20">Active Shield</Badge>
        </div>
      ) : (
        <div className="p-5 bg-amber-50/50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-800/30 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4 text-left">
            <div className="w-12 h-12 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center shrink-0">
              <ShieldCheck size={24} className="text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                {user?.verificationStatus === 'pending' ? 'Verification in Progress' :
                  user?.verificationStatus === 'rejected' ? 'Verification Action Required' :
                    'Company Verification Status'}
              </h3>
              <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                {user?.verificationStatus === 'pending' ? 'Our team is reviewing your credentials. You can draft jobs while waiting; they will publish automatically upon approval.' :
                  user?.verificationStatus === 'rejected' ? 'There was an issue with your credentials. Please resubmit your verification details to activate drafted jobs.' :
                    'Draft job postings immediately with the Smart AI Job Builder. Complete company verification to activate your listings and go live.'}
              </p>
            </div>
          </div>
          <Button
            variant="secondary"
            className="w-full sm:w-auto px-6 py-2.5 bg-amber-600 hover:bg-amber-700 text-white border-none shadow-lg shadow-amber-600/20"
            onClick={() => window.location.href = user?.verificationStatus === 'pending' ? '/hr/waiting' : '/hr/verify'}
          >
            {user?.verificationStatus === 'pending' ? 'View Status' :
              user?.verificationStatus === 'rejected' ? 'Re-verify Now' :
                'Verify Now'}
          </Button>
        </div>
      )}

      <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {stats.map((stat, i) => (
          <Card key={i} className="p-4 md:p-6 rounded-2xl border-amber-100 dark:border-slate-800 bg-white dark:bg-slate-900 hover:shadow-lg transition-all duration-300">
            <div className="flex items-center justify-between mb-3 md:mb-4">
              <div className={`w-10 h-10 md:w-12 md:h-12 rounded-xl flex items-center justify-center ${stat.bg}`}>
                <stat.icon className={stat.color} size={20} />
              </div>
              <div className={`flex items-center gap-1 text-[9px] md:text-[10px] font-bold px-2 py-1 rounded-lg ${stat.up ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400' : 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400'}`}>
                {stat.up ? <ArrowUpRight size={12} className="md:w-3.5 md:h-3.5" /> : <ArrowDownRight size={12} className="md:w-3.5 md:h-3.5" />}
                {stat.trend}
              </div>
            </div>
            <p className="text-[10px] md:text-sm font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider md:tracking-widest">{stat.label}</p>
            <h3 className="text-xl md:text-3xl font-black text-slate-900 dark:text-white mt-1">{stat.value}</h3>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6 md:gap-8">
        <Card className="p-5 md:p-8 rounded-2xl border-slate-200 dark:border-slate-800 shadow-sm md:shadow-none">
          <div className="flex items-center justify-between mb-4 md:mb-6">
            <h3 className="text-lg md:text-xl font-bold text-slate-900 dark:text-white">Live Activity</h3>
            <div className="flex items-center gap-2 text-[10px] font-bold text-emerald-600 uppercase tracking-widest animate-pulse">
              <Zap size={12} fill="currentColor" />
              Live Sync
            </div>
          </div>
          <div className="space-y-4 md:space-y-6">
            {applications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 md:py-12 text-slate-400 dark:text-slate-600">
                <Clock size={32} className="md:w-12 md:h-12 mb-2 md:mb-4 opacity-20" />
                <p className="text-sm md:text-lg font-bold">No recent activity</p>
                <p className="hidden md:block text-sm">When applicants apply, they will appear here.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {applications.slice(0, 5).map((app) => (
                  <div key={app.id} className="flex items-center gap-4 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                    <div className="w-10 h-10 rounded-lg bg-white dark:bg-slate-900 flex items-center justify-center overflow-hidden border border-slate-100 dark:border-slate-700 shadow-sm shrink-0">
                      {jobs.find(j => j.id === app.jobId)?.companyLogo ? (
                        <img src={jobs.find(j => j.id === app.jobId)?.companyLogo} alt="Logo" className="w-full h-full object-contain p-1.5" />
                      ) : (
                        <Briefcase size={18} className="text-emerald-600" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{app.name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">Applied for Job #{app.jobId.slice(-4)}</p>
                    </div>
                    <Badge className="text-[9px] bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 border-emerald-100">
                      {app.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </div>
          <button className="w-full mt-4 md:mt-8 py-3 text-sm font-bold text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/10 rounded-lg transition-colors">
            View All Activity
          </button>
        </Card>
      </div>

      <LiveReviewsFeed />
    </div>
  );
}
