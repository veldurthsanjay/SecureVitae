import React from 'react';
import { Card } from '../../Shared/Card';
import { Button } from '../../Shared/Button';
import { Badge } from '../../Shared/Badge';
import { Check, X, Building2, User, Mail, Globe, Linkedin, Search } from 'lucide-react';
import type { User as AuthUser } from '../../Shared/context/AuthContext';
import { motion } from 'framer-motion';

interface AdminVerificationsProps {
  pendingHRs: AuthUser[];
  updateVerificationStatus: (id: string, status: 'approved' | 'rejected') => Promise<void>;
}

export function AdminVerifications({ pendingHRs, updateVerificationStatus }: AdminVerificationsProps) {
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
            Pending Verifications
            <span className="bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400 px-3 py-1 rounded-full text-xs font-bold">{pendingHRs.length}</span>
          </h2>
          <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">Review and approve company signups to maintain platform security.</p>
        </div>
        
        {/* Mock search for visual completeness */}
        <div className="relative w-full sm:w-64">
          <input 
            type="text" 
            placeholder="Search companies..." 
            className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
        </div>
      </div>

      <div className="space-y-4">
        {pendingHRs.length === 0 ? (
          <div className="p-16 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl bg-white/50 dark:bg-slate-900/50">
            <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <Check className="text-emerald-500" size={32} />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">All Caught Up!</h3>
            <p className="text-slate-500 dark:text-slate-400 font-medium max-w-sm mx-auto">There are currently no HR accounts waiting for verification.</p>
          </div>
        ) : (
          pendingHRs.map((hr, idx) => (
            <motion.div key={hr.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.05 }}>
              <Card className="p-6 hover:shadow-xl transition-all duration-300 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                <div className="flex flex-col xl:flex-row justify-between gap-6">
                  <div className="space-y-6 flex-1">
                    <div className="flex items-start gap-4">
                      <div className="w-14 h-14 bg-indigo-50 dark:bg-indigo-900/20 rounded-2xl flex items-center justify-center shrink-0 border border-indigo-100 dark:border-indigo-800">
                        <Building2 className="text-indigo-600 dark:text-indigo-400" size={28} />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white leading-tight">{hr.companyDetails?.companyName}</h3>
                        <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                          <Badge variant="outline" className="text-[10px] text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
                            CIN: {hr.companyDetails?.cin}
                          </Badge>
                          <Badge variant="outline" className="text-[10px] text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-900/10">
                            Awaiting Action
                          </Badge>
                        </div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 bg-slate-50 dark:bg-slate-800/30 p-5 rounded-2xl border border-slate-100 dark:border-slate-800">
                      <div className="space-y-1">
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">Recruiter Name & Role</p>
                        <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-semibold text-sm">
                          <User size={14} className="text-slate-400" />
                          <span className="truncate">{hr.name || hr.companyDetails?.hrRole}</span>
                        </div>
                      </div>
                      <div className="space-y-1">
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">Official Company Email</p>
                        <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-semibold text-sm">
                          <Mail size={14} className="text-slate-400" />
                          <span className="truncate">{hr.companyDetails?.officialEmail}</span>
                        </div>
                      </div>
                      <div className="space-y-1">
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">Website URL</p>
                        <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-semibold text-sm">
                          <Globe size={14} className="text-slate-400" />
                          <a href={hr.companyDetails?.website} target="_blank" rel="noopener noreferrer" className="hover:text-indigo-600 transition-colors truncate">
                            {hr.companyDetails?.website || 'N/A'}
                          </a>
                        </div>
                      </div>
                      <div className="space-y-1">
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">LinkedIn Page</p>
                        <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-semibold text-sm">
                          <Linkedin size={14} className="text-slate-400" />
                          <a href={hr.companyDetails?.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-indigo-600 transition-colors truncate">
                            {hr.companyDetails?.linkedin || 'N/A'}
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex xl:flex-col gap-3 justify-center shrink-0">
                    <Button 
                      className="flex-1 xl:flex-none py-2.5 px-6 gap-2 shadow-lg shadow-emerald-500/20 bg-emerald-600 hover:bg-emerald-700 text-white"
                      onClick={async () => {
                        try {
                          await updateVerificationStatus(hr.id, 'approved');
                        } catch (err: any) {
                          alert('Failed to approve: ' + err.message);
                        }
                      }}
                    >
                      <Check size={18} />
                      Approve HR
                    </Button>
                    <Button 
                      variant="outline" 
                      className="flex-1 xl:flex-none py-2.5 px-6 text-red-600 dark:text-red-400 border-red-200 dark:border-red-900/40 hover:bg-red-50 dark:hover:bg-red-900/20 gap-2"
                      onClick={async () => {
                        try {
                          await updateVerificationStatus(hr.id, 'rejected');
                        } catch (err: any) {
                          alert('Failed to reject: ' + err.message);
                        }
                      }}
                    >
                      <X size={18} />
                      Reject
                    </Button>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
