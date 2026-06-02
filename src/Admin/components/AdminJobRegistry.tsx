import React, { useState } from 'react';
import { Card } from '../../Shared/Card';
import { Button } from '../../Shared/Button';
import { Badge } from '../../Shared/Badge';
import { Briefcase, Users, Search, X, MapPin, Building2, Calendar } from 'lucide-react';
import type { Job } from '../../Shared/context/AuthContext';
import { useToast } from '../../Shared/context/ToastContext';
import { motion } from 'motion/react';

interface AdminJobRegistryProps {
  jobs: Job[];
  deleteJob: (jobId: string) => Promise<void>;
}

export function AdminJobRegistry({ jobs, deleteJob }: AdminJobRegistryProps) {
  const { success: showToastSuccess, error: showToastError } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'closed'>('all');

  const filteredJobs = jobs.filter(j => {
    if (statusFilter !== 'all' && j.status !== statusFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (j.title?.toLowerCase().includes(q) || j.companyName?.toLowerCase().includes(q));
    }
    return true;
  });

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            Job Registry
            <span className="bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-400 px-3 py-1 rounded-full text-xs font-bold">{jobs.length}</span>
          </h2>
          <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">Monitor and moderate all active platform job postings.</p>
        </div>
        
        <div className="flex w-full sm:w-auto gap-3">
          <div className="relative flex-1 sm:w-64">
            <input 
              type="text" 
              placeholder="Search jobs or companies..." 
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-900 dark:text-white"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          </div>
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | 'open' | 'closed')}
            className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-lg text-sm px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <option value="all">All Status</option>
            <option value="open">Open Jobs</option>
            <option value="closed">Closed Jobs</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filteredJobs.length === 0 ? (
          <div className="col-span-1 lg:col-span-2 p-12 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl bg-white/50 dark:bg-slate-900/50">
            <Briefcase className="mx-auto text-slate-300 dark:text-slate-600 mb-4" size={48} />
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">No Jobs Found</h3>
            <p className="text-slate-500 dark:text-slate-400">Try adjusting your search filters.</p>
          </div>
        ) : (
          filteredJobs.map((job, idx) => (
            <motion.div key={job.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.05 }}>
              <Card className="p-5 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:shadow-xl transition-shadow flex flex-col h-full group">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex gap-4">
                     <div className="w-12 h-12 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 flex items-center justify-center shrink-0 text-slate-400">
                        <Building2 size={24} />
                     </div>
                     <div>
                        <h4 className="font-bold text-lg text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-1">{job.title}</h4>
                        <p className="text-sm text-slate-500 dark:text-slate-400 font-medium mt-0.5">{job.companyName}</p>
                     </div>
                  </div>
                  
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <Badge className={job.status === 'open' ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border-none' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-none'}>
                      {job.status.toUpperCase()}
                    </Badge>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-3 mb-4 mt-auto">
                  <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 p-2 rounded-lg">
                    <MapPin size={14} className="text-slate-400" />
                    <span className="truncate font-medium">{job.location || 'Remote'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 p-2 rounded-lg">
                    <Users size={14} className="text-slate-400" />
                    <span className="truncate font-medium">{job.applicantsCount} Applicants</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 p-2 rounded-lg">
                    <Briefcase size={14} className="text-slate-400" />
                    <span className="truncate font-medium">{job.type}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 p-2 rounded-lg">
                    <Calendar size={14} className="text-slate-400" />
                    <span className="truncate font-medium">ID: {job.id.slice(0, 6)}...</span>
                  </div>
                </div>
                
                <div className="border-t border-slate-100 dark:border-slate-800 pt-4 flex justify-between items-center opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">
                    Admin Controls
                  </p>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={async () => {
                      if (confirm(`Delete job "${job.title}"? This will officially permanently delete the job and all its linked applicant data.`)) {
                        try {
                          await deleteJob(job.id);
                          showToastSuccess('Job terminated successfully.');
                        } catch (e: any) { showToastError('Failed to delete job: ' + e.message); }
                      }
                    }}
                    className="h-8 px-3 text-xs uppercase font-bold text-red-600 bg-red-50 dark:text-red-400 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors"
                  >
                    <X size={14} className="mr-1" /> Terminate Job
                  </Button>
                </div>
              </Card>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
