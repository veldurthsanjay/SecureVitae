import React from 'react';
import { Card } from '../../Shared/Card';
import { Briefcase, Users, FileText, Activity, TrendingUp, Building2, ShieldCheck } from 'lucide-react';
import type { Job, User, Applicant } from '../../Shared/context/AuthContext';
import { motion } from 'motion/react';

interface AdminOverviewProps {
  jobs: Job[];
  allUsers: User[];
  applicants: Applicant[];
}

export function AdminOverview({ jobs, allUsers, applicants }: AdminOverviewProps) {
  const activeJobs = jobs.filter(j => j.status === 'open').length;
  const hrUsers = allUsers.filter(u => u.role === 'hr');
  const jobSeekers = allUsers.filter(u => u.role === 'jobseeker');
  
  const stats = [
    { label: 'Total Active Jobs', value: activeJobs, total: jobs.length, icon: Briefcase, color: 'text-indigo-600', bg: 'bg-indigo-50 dark:bg-indigo-900/20' },
    { label: 'Registered HRs', value: hrUsers.filter(h => h.verificationStatus === 'approved').length, total: hrUsers.length, icon: Building2, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
    { label: 'Job Seekers', value: jobSeekers.length, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-900/20' },
    { label: 'Total Applications', value: applicants.length, icon: FileText, color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-900/20' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          Dashboard Overview
          <TrendingUp className="text-emerald-500" size={24} />
        </h2>
        <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">Real-time metrics and overall platform health.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
            <Card className="p-6 relative overflow-hidden group hover:shadow-xl transition-all duration-300 border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900">
              <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full ${stat.bg} opacity-50 group-hover:scale-150 transition-transform duration-500`} />
              
              <div className="relative">
                {(() => {
                  const Icon = stat.icon;
                  return (
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${stat.bg}`}>
                      <Icon className={stat.color} size={24} />
                    </div>
                  );
                })()}
                <h3 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">{stat.value}</h3>
                <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mt-1">{stat.label}</p>
                {stat.total && (
                  <p className="text-[10px] uppercase font-bold text-slate-400 mt-2 tracking-wider">
                    Out of {stat.total} Total
                  </p>
                )}
              </div>
            </Card>
          </motion.div>
        ))}
      </div>


    </div>
  );
}
