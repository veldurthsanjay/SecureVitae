import React, { useState } from 'react';
import {
  Users,
  Briefcase,
  Calendar,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  Zap,
  ShieldCheck,
  Award,
  Video,
  ChevronRight,
  Sparkles,
  MessageSquare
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
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('30d');

  const isVerified = user?.verificationStatus === 'approved';

  // Stats KPIs calculation
  const stats = [
    { 
      label: 'Active Jobs', 
      value: jobs.filter(j => j.status === 'open').length, 
      trend: '+12%', 
      up: true, 
      icon: Briefcase, 
      color: 'text-emerald-500', 
      bg: 'bg-emerald-500/10' 
    },
    { 
      label: 'Total Candidates', 
      value: applications.length, 
      trend: '+24%', 
      up: true, 
      icon: Users, 
      color: 'text-violet-500', 
      bg: 'bg-violet-500/10' 
    },
    { 
      label: 'Interviews Booked', 
      value: interviews.length, 
      trend: '+5%', 
      up: true, 
      icon: Calendar, 
      color: 'text-amber-500', 
      bg: 'bg-amber-500/10' 
    },
    { 
      label: 'Offer Status', 
      value: applications.filter(a => a.status === 'offer').length, 
      trend: '+18%', 
      up: true, 
      icon: TrendingUp, 
      color: 'text-cyan-500', 
      bg: 'bg-cyan-500/10' 
    },
  ];

  // Pipeline Chart Data
  const chartData = [
    { name: 'Week 1', Candidates: 12, Interviews: 3, Offers: 1 },
    { name: 'Week 2', Candidates: 25, Interviews: 7, Offers: 2 },
    { name: 'Week 3', Candidates: 38, Interviews: 12, Offers: 4 },
    { name: 'Week 4', Candidates: applications.length || 45, Interviews: interviews.length || 15, Offers: applications.filter(a => a.status === 'offer').length || 6 }
  ];

  // SecureAI Sourcing Candidates Recommendations
  const aiRecommendations = [
    {
      name: 'Aarav Mehta',
      role: 'Senior React Developer',
      match: 96,
      avatar: 'AM',
      skills: ['React', 'TypeScript', 'Next.js'],
      exp: '5 Years'
    },
    {
      name: 'Neha Gupta',
      role: 'UI/UX Product Designer',
      match: 94,
      avatar: 'NG',
      skills: ['Figma', 'Mobile Systems', 'Wireframing'],
      exp: '3 Years'
    },
    {
      name: 'Amit Patel',
      role: 'Node.js Backend Architect',
      match: 91,
      avatar: 'AP',
      skills: ['Node.js', 'Postgres', 'Docker'],
      exp: '7 Years'
    }
  ];

  const getDisplayName = () => {
    if (user?.name) return user.name.split(' ')[0];
    const emailHandle = user?.email?.split('@')[0] || 'Recruiter';
    return emailHandle.charAt(0).toUpperCase() + emailHandle.slice(1);
  };

  return (
    <div className="space-y-6 md:space-y-8">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-3xl font-black text-slate-800 dark:text-white tracking-tight flex items-center gap-2">
            Welcome back, {getDisplayName()}! <span className="text-wave">👋</span>
          </h2>
          <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1 font-semibold">
            {isVerified 
              ? "Here's what's happening with your recruitment pipelines today."
              : "Complete your organization's verification to publish live jobs."}
          </p>
        </div>
      </div>

      {/* Verification Guard Alert Banner */}
      {isVerified ? (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 dark:border-emerald-500/10 rounded-2xl flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center">
              <ShieldCheck size={20} className="text-emerald-500" />
            </div>
            <div>
              <p className="text-xs md:text-sm font-extrabold text-slate-800 dark:text-white">Official Verified Organization</p>
              <p className="text-[10px] md:text-xs text-slate-400 dark:text-slate-500">Your job listings are active and feature a prominent "Verified" seal of trust.</p>
            </div>
          </div>
          <Badge className="bg-emerald-600/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30">Active Shield</Badge>
        </div>
      ) : (
        <div className="p-5 bg-amber-500/10 border border-amber-500/20 dark:border-amber-500/10 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4 text-left">
            <div className="w-12 h-12 rounded-xl bg-amber-500/20 flex items-center justify-center shrink-0">
              <ShieldCheck size={24} className="text-amber-500" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-extrabold text-slate-800 dark:text-white">
                {user?.verificationStatus === 'pending' ? 'Verification in Progress' :
                  user?.verificationStatus === 'rejected' ? 'Verification Action Required' :
                    'Company Verification Required'}
              </h3>
              <p className="text-[11px] sm:text-xs text-slate-400 dark:text-slate-500 mt-0.5 leading-relaxed font-semibold">
                {user?.verificationStatus === 'pending' ? 'Our vetting team is reviewing your documents. You can draft jobs, which will go live immediately on approval.' :
                  user?.verificationStatus === 'rejected' ? 'We were unable to verify your registration details. Please resubmit credentials to reactivate your drafted postings.' :
                    'Draft jobs immediately with our Smart AI builder. Complete official verification to begin sourcing and accepting applicants.'}
              </p>
            </div>
          </div>
          <Button
            variant="secondary"
            className="w-full sm:w-auto px-6 py-2.5 bg-amber-600 hover:bg-amber-700 text-white border-none shadow-lg shadow-amber-600/15"
            onClick={() => window.location.href = user?.verificationStatus === 'pending' ? '/hr/waiting' : '/hr/verify'}
          >
            {user?.verificationStatus === 'pending' ? 'View Status' :
              user?.verificationStatus === 'rejected' ? 'Re-verify Now' :
                'Verify Now'}
          </Button>
        </div>
      )}

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {stats.map((stat, i) => (
          <Card key={i} className="p-4 md:p-5 rounded-2xl border-slate-100 dark:border-slate-900 bg-white dark:bg-slate-900 hover:scale-[1.02] transition-transform duration-250 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-slate-50 dark:from-slate-800/20 to-transparent opacity-50 rounded-bl-full pointer-events-none" />
            <div className="flex items-center justify-between mb-3.5 relative">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${stat.color} ${stat.bg} shadow-inner`}>
                <stat.icon size={18} />
              </div>
              <div className="flex items-center gap-0.5 text-[10px] font-black text-emerald-500">
                <ArrowUpRight size={12} />
                {stat.trend}
              </div>
            </div>
            <p className="text-[10px] md:text-[11px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest leading-none">{stat.label}</p>
            <h3 className="text-xl md:text-3xl font-black text-slate-800 dark:text-white mt-1.5 leading-none">{stat.value}</h3>
          </Card>
        ))}
      </div>

      {/* Main Layout Grid */}
      <div className="grid lg:grid-cols-3 gap-6 md:gap-8">
        
        {/* Left Columns (Recharts Analytics & Jobs) */}
        <div className="lg:col-span-2 space-y-6 md:space-y-8">
          
          {/* Recharts Analytics Card */}
          <Card className="p-5 md:p-6 rounded-2xl border-slate-100 dark:border-slate-900 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              <div>
                <h3 className="font-extrabold text-sm md:text-base text-slate-850 dark:text-white uppercase tracking-wider">Recruitment Pipeline Flow</h3>
                <p className="text-[10px] md:text-xs text-slate-400 dark:text-slate-500 mt-0.5">Applicant source performance trends</p>
              </div>
              <div className="flex items-center gap-1 bg-slate-50 dark:bg-slate-900 p-1 rounded-xl shrink-0">
                {(['7d', '30d', '90d'] as const).map(range => (
                  <button
                    key={range}
                    onClick={() => setTimeRange(range)}
                    className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase transition-all ${
                      timeRange === range
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                    }`}
                  >
                    {range}
                  </button>
                ))}
              </div>
            </div>

            <div className="h-64 sm:h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorCandidates" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorInterviews" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" className="dark:stroke-slate-800/40" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ 
                      borderRadius: '12px', 
                      background: 'rgba(255, 255, 255, 0.96)', 
                      border: '1px solid #e2e8f0', 
                      fontSize: '11px',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
                    }} 
                  />
                  <Area type="monotone" dataKey="Candidates" stroke="#8b5cf6" strokeWidth={2.5} fillOpacity={1} fill="url(#colorCandidates)" />
                  <Area type="monotone" dataKey="Interviews" stroke="#f59e0b" strokeWidth={2.5} fillOpacity={1} fill="url(#colorInterviews)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Active Job Postings pipelines status */}
          <Card className="p-5 md:p-6 rounded-2xl border-slate-100 dark:border-slate-900 shadow-sm">
            <h3 className="font-extrabold text-sm md:text-base text-slate-850 dark:text-white uppercase tracking-wider mb-5">Job Postings Status</h3>
            <div className="space-y-4">
              {jobs.length === 0 ? (
                <div className="text-center py-10 text-slate-400">
                  <Briefcase size={28} className="mx-auto mb-2 opacity-30" />
                  <p className="text-xs font-bold">No jobs posted yet</p>
                </div>
              ) : (
                jobs.slice(0, 3).map(job => {
                  const jobAppsCount = applications.filter(a => a.jobId === job.id).length;
                  const intCount = applications.filter(a => a.jobId === job.id && a.status === 'interview').length;
                  
                  return (
                    <div key={job.id} className="p-4 bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-900/60 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 flex items-center justify-center shadow-inner shrink-0">
                          {job.companyLogo ? (
                            <img src={job.companyLogo} alt="Logo" className="w-full h-full object-contain p-1.5" />
                          ) : (
                            <Briefcase size={16} className="text-emerald-500" />
                          )}
                        </div>
                        <div>
                          <h4 className="font-extrabold text-xs text-slate-800 dark:text-white leading-tight">{job.title}</h4>
                          <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 font-bold">
                            {job.department} • {job.location} • {job.type}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-6 shrink-0 justify-between md:justify-end">
                        <div className="text-center">
                          <span className="block text-xs font-black text-slate-800 dark:text-white leading-none">{jobAppsCount}</span>
                          <span className="text-[9px] text-slate-400 dark:text-slate-500 font-extrabold uppercase tracking-wider mt-1 block">Applicants</span>
                        </div>
                        <div className="text-center">
                          <span className="block text-xs font-black text-slate-800 dark:text-white leading-none">{intCount}</span>
                          <span className="text-[9px] text-slate-400 dark:text-slate-500 font-extrabold uppercase tracking-wider mt-1 block">Interviews</span>
                        </div>
                        <Badge className={`text-[8px] font-black uppercase border shadow-sm ${
                          job.status === 'open' 
                            ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/25' 
                            : 'bg-slate-500/10 text-slate-600 border-slate-500/25'
                        }`}>
                          {job.status === 'open' ? 'Sourcing' : 'Closed'}
                        </Badge>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </Card>
        </div>

        {/* Right Column (SecureAI Sourcing Feed & Calendar) */}
        <div className="space-y-6 md:space-y-8">
          
          {/* SecureAI Sourcing Recommended Feed (LinkedIn Recruiter Style) */}
          <Card className="p-5 md:p-6 rounded-2xl border-slate-100 dark:border-slate-900 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 w-12 h-12 bg-emerald-500/5 rounded-bl-full flex items-center justify-center">
              <Sparkles size={14} className="text-emerald-500" />
            </div>
            
            <div className="mb-4">
              <h3 className="font-extrabold text-sm text-slate-850 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                <Zap size={14} className="text-emerald-500 fill-emerald-500 animate-pulse" />
                SecureAI Recommendations
              </h3>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 font-bold uppercase tracking-widest">Matches In Database</p>
            </div>

            <div className="space-y-4">
              {aiRecommendations.map((candidate, i) => (
                <div key={i} className="p-3.5 bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-900/60 rounded-2xl relative flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center font-black text-xs relative shrink-0 border border-slate-200/40 dark:border-slate-850">
                    {candidate.avatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-extrabold text-xs text-slate-800 dark:text-white truncate leading-tight">{candidate.name}</h4>
                      <span className="text-[8px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 shrink-0">
                        {candidate.match}% Match
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 font-extrabold tracking-wider leading-none mt-1">{candidate.role}</p>
                    
                    {/* Key skills tags */}
                    <div className="flex flex-wrap gap-1 mt-2.5">
                      {candidate.skills.map((skill, k) => (
                        <span key={k} className="text-[9px] bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 px-1.5 py-0.5 rounded-lg text-slate-500 dark:text-slate-400 font-bold">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            <button className="w-full mt-5 py-3 text-xs font-black uppercase text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50/30 dark:hover:bg-emerald-950/15 border border-emerald-500/20 rounded-xl transition-all flex items-center justify-center gap-1 group">
              <span>View All Recommended</span>
              <ChevronRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
            </button>
          </Card>

          {/* Today's Recruitment Schedule */}
          <Card className="p-5 md:p-6 rounded-2xl border-slate-100 dark:border-slate-900 shadow-sm">
            <h3 className="font-extrabold text-sm text-slate-850 dark:text-white uppercase tracking-wider mb-5">Today's Schedule</h3>
            
            {interviews.length === 0 ? (
              <div className="text-center py-10 text-slate-400">
                <Clock size={28} className="mx-auto mb-2 opacity-30" />
                <p className="text-xs font-bold">No interviews scheduled today</p>
              </div>
            ) : (
              <div className="space-y-4">
                {interviews.slice(0, 3).map((interview) => {
                  const intTime = interview.time || '10:00 AM';
                  const appSnap = applications.find(a => a.id === interview.applicantId);
                  
                  return (
                    <div key={interview.id} className="flex items-start gap-3 p-3.5 bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-900/60 rounded-2xl relative">
                      <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-500 shrink-0 shadow-inner">
                        <Video size={16} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-extrabold text-xs text-slate-800 dark:text-white leading-tight">{appSnap?.name || 'Candidate'}</h4>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 font-bold">
                          {interview.title || 'Technical Round'} • {intTime}
                        </p>
                        <a 
                          href={interview.meetingLink || '#'} 
                          target="_blank" 
                          rel="noreferrer"
                          className="mt-3.5 inline-flex items-center gap-1 text-[10px] font-black uppercase text-amber-600 hover:text-amber-700 bg-amber-500/10 px-3 py-1.5 rounded-xl border border-amber-500/20"
                        >
                          Join Meeting
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>

      </div>

      {/* Recruiter Reviews Feed */}
      <LiveReviewsFeed />
    </div>
  );
}
