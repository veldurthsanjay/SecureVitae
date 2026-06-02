import React from 'react';
import { Card } from '../../Shared/Card';
import { Button } from '../../Shared/Button';
import { Badge } from '../../Shared/Badge';
import { Check, X, Building2, User, Mail, Globe, Linkedin, Search, Github, ExternalLink, Calendar, Award } from 'lucide-react';
import type { User as AuthUser } from '../../Shared/context/AuthContext';
import { motion, AnimatePresence } from 'motion/react';
import { useToast } from '../../Shared/context/ToastContext';

interface AdminVerificationsProps {
  pendingHRs: AuthUser[];
  pendingJobSeekers: AuthUser[];
  updateVerificationStatus: (id: string, status: 'approved' | 'rejected') => Promise<void>;
}

export function AdminVerifications({ pendingHRs, pendingJobSeekers, updateVerificationStatus }: AdminVerificationsProps) {
  const { success: showToastSuccess, error: showToastError } = useToast();
  const totalPending = pendingHRs.length + pendingJobSeekers.length;
  const [activeView, setActiveView] = React.useState<'hr' | 'jobseeker'>('hr');
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
            Pending Verifications
            <span className="bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400 px-3 py-1 rounded-full text-xs font-bold">{totalPending}</span>
          </h2>
          <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">Review and approve requests to maintain platform security.</p>
        </div>

        <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
          <button
            onClick={() => setActiveView('hr')}
            className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
              activeView === 'hr' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500'
            }`}
          >
            <Building2 size={14} /> HR ({pendingHRs.length})
          </button>
          <button
            onClick={() => setActiveView('jobseeker')}
            className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
              activeView === 'jobseeker' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500'
            }`}
          >
            <User size={14} /> Seekers ({pendingJobSeekers.length})
          </button>
        </div>
        
        <div className="relative w-full sm:w-64">
          <input 
            type="text" 
            placeholder={`Search ${activeView === 'hr' ? 'companies' : 'candidates'}...`} 
            className="w-full pl-10 pr-4 py-2 bg-slate-100/50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all text-slate-900 dark:text-white"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
        </div>
      </div>

      <div className="space-y-4">
        {activeView === 'hr' ? (
          pendingHRs.length === 0 ? (
            <div className="p-16 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl bg-white/50 dark:bg-slate-900/50">
              <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                <Check className="text-emerald-500" size={32} />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">HR Flow Clear</h3>
              <p className="text-slate-500 dark:text-slate-400 font-medium max-w-sm mx-auto">All HR verification requests have been handled.</p>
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
                              HR Verification
                            </Badge>
                          </div>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 bg-slate-50 dark:bg-slate-800/30 p-5 rounded-2xl border border-slate-100 dark:border-slate-800">
                        <div className="space-y-1">
                          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">Name & Role</p>
                          <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-semibold text-sm">
                            <User size={14} className="text-slate-400" />
                            <span className="truncate">{hr.name || hr.companyDetails?.hrRole}</span>
                          </div>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">Email</p>
                          <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-semibold text-sm">
                            <Mail size={14} className="text-slate-400" />
                            <span className="truncate">{hr.companyDetails?.officialEmail}</span>
                          </div>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">Website</p>
                          <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-semibold text-sm">
                            <Globe size={14} className="text-slate-400" />
                            <a href={hr.companyDetails?.website} target="_blank" rel="noopener noreferrer" className="hover:text-indigo-600 transition-colors truncate">
                              {hr.companyDetails?.website || 'N/A'}
                            </a>
                          </div>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">LinkedIn</p>
                          <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-semibold text-sm">
                            <Linkedin size={14} className="text-slate-400" />
                            <a href={hr.companyDetails?.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-indigo-600 transition-colors truncate">
                              {hr.companyDetails?.linkedin}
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
                            showToastSuccess('HR verified successfully!');
                          } catch (err: any) {
                            showToastError('Failed to approve: ' + err.message);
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
                            showToastSuccess('HR request rejected.');
                          } catch (err: any) {
                            showToastError('Failed to reject: ' + err.message);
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
          )
        ) : (
          pendingJobSeekers.length === 0 ? (
            <div className="p-16 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl bg-white/50 dark:bg-slate-900/50">
              <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                <Check className="text-emerald-500" size={32} />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Talent Pool Verified</h3>
              <p className="text-slate-500 dark:text-slate-400 font-medium max-w-sm mx-auto">No job seekers are currently awaiting professional verification.</p>
            </div>
          ) : (
            pendingJobSeekers.map((seeker, idx) => (
              <motion.div key={seeker.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.05 }}>
                <Card className="p-6 hover:shadow-xl transition-all duration-300 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                  <div className="flex flex-col xl:flex-row justify-between gap-6">
                    <div className="space-y-6 flex-1">
                      <div className="flex items-start gap-4">
                        <div className="w-14 h-14 bg-emerald-50 dark:bg-emerald-900/20 rounded-2xl flex items-center justify-center shrink-0 border border-emerald-100 dark:border-emerald-800">
                          <User className="text-emerald-600 dark:text-emerald-400" size={28} />
                        </div>
                        <div className="flex-1">
                          <h3 className="text-xl font-bold text-slate-900 dark:text-white leading-tight">{seeker.seekerVerificationDetails?.fullName}</h3>
                          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                            <Badge variant="outline" className="text-[10px] text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 italic">
                              Professional ID: {seeker.id.slice(-6).toUpperCase()}
                            </Badge>
                            <Badge variant="outline" className="text-[10px] text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/10">
                              Candidate Verification
                            </Badge>
                            {seeker.seekerVerificationDetails?.latestExperience?.isFresher && (
                              <Badge variant="outline" className="text-[10px] text-purple-600 dark:text-purple-400 border-purple-200 dark:border-purple-800 bg-purple-50 dark:bg-purple-900/10">
                                Fresher Pipeline
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 bg-slate-50 dark:bg-slate-800/30 p-5 rounded-2xl border border-slate-100 dark:border-slate-800">
                        {/* Identify Verification */}
                        <div className="space-y-3">
                          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200 dark:border-slate-700 pb-1.5">Social Proof</p>
                          <div className="space-y-2">
                             <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-semibold text-xs">
                               <Linkedin size={14} className="text-indigo-500" />
                               <a href={seeker.seekerVerificationDetails?.linkedin} target="_blank" className="hover:underline truncate">View LinkedIn</a>
                             </div>
                             {seeker.seekerVerificationDetails?.github && (
                               <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-semibold text-xs">
                                 <Github size={14} className="text-slate-900 dark:text-slate-100" />
                                 <a href={seeker.seekerVerificationDetails?.github} target="_blank" className="hover:underline truncate">View GitHub</a>
                               </div>
                             )}
                             <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-semibold text-xs">
                               <Globe size={14} className="text-emerald-500" />
                               <a href={seeker.seekerVerificationDetails?.portfolio} target="_blank" className="hover:underline truncate">View Portfolio</a>
                             </div>
                          </div>
                        </div>

                        {/* Professional Claim */}
                        <div className="space-y-3 md:col-span-1 lg:col-span-2">
                          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200 dark:border-slate-700 pb-1.5">
                            {seeker.seekerVerificationDetails?.latestExperience?.isFresher ? 'Educational Verification' : 'Latest Professional Role'}
                          </p>
                          <div className="space-y-1">
                            <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                              {seeker.seekerVerificationDetails?.latestExperience?.title}
                            </h4>
                            <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                              at {seeker.seekerVerificationDetails?.latestExperience?.company}
                              {seeker.seekerVerificationDetails?.latestExperience?.employmentType && (
                                <span className="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-[8px] font-bold uppercase tracking-widest text-slate-500">
                                  {seeker.seekerVerificationDetails.latestExperience.employmentType}
                                </span>
                              )}
                            </p>
                            <p className="text-[10px] font-medium text-slate-400 italic">
                             Duration: {seeker.seekerVerificationDetails?.latestExperience?.duration || 'New Candidate'}
                             {seeker.seekerVerificationDetails?.latestExperience?.startDate && (
                               <span> ({seeker.seekerVerificationDetails.latestExperience.startDate} — {seeker.seekerVerificationDetails.latestExperience.isCurrentlyWorking ? 'Present' : seeker.seekerVerificationDetails.latestExperience.endDate})</span>
                             )}
                            </p>
                          </div>
                          {seeker.seekerVerificationDetails?.latestExperience?.proofImage && (
                            <button 
                              onClick={() => {
                                const win = window.open();
                                if (win) {
                                  win.document.write(`<iframe src="${seeker.seekerVerificationDetails?.latestExperience?.proofImage}" frameborder="0" style="border:0; top:0px; left:0px; bottom:0px; right:0px; width:100%; height:100%;" allowfullscreen></iframe>`);
                                }
                              }}
                              className="w-full mt-2 py-2 px-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-[10px] font-black uppercase tracking-widest hover:border-emerald-400 transition-all flex items-center justify-center gap-2"
                            >
                              View Experience Proof
                            </button>
                          )}
                        </div>

                        {/* Top Certification */}
                        <div className="space-y-3">
                          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200 dark:border-slate-700 pb-1.5">Credential</p>
                          <div className="space-y-1">
                            <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{seeker.seekerVerificationDetails?.certification?.title}</p>
                            <p className="text-[10px] text-slate-500 dark:text-slate-400">{seeker.seekerVerificationDetails?.certification?.issuer}</p>
                            
                            <div className="mt-2 space-y-1">
                              <div className="flex items-center gap-1.5 text-[10px] text-slate-500 dark:text-slate-400">
                                <Calendar size={12} />
                                Issued: {seeker.seekerVerificationDetails?.certification?.issueDate}
                              </div>
                              {seeker.seekerVerificationDetails?.certification?.expirationDate && !seeker.seekerVerificationDetails?.certification?.doesNotExpire && (
                                <div className="flex items-center gap-1.5 text-[10px] text-slate-500 dark:text-slate-400">
                                  <Calendar size={12} />
                                  Expires: {seeker.seekerVerificationDetails?.certification?.expirationDate}
                                </div>
                              )}
                              {seeker.seekerVerificationDetails?.certification?.credentialId && (
                                <div className="flex items-center gap-1.5 text-[10px] text-slate-500 dark:text-slate-400">
                                  <Award size={12} />
                                  ID: {seeker.seekerVerificationDetails?.certification?.credentialId}
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-col gap-2 pt-2">
                             {seeker.seekerVerificationDetails?.certification?.credentialUrl && (
                               <a 
                                 href={seeker.seekerVerificationDetails?.certification?.credentialUrl} 
                                 target="_blank" 
                                 className="w-full py-1.5 px-3 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 rounded-lg text-[10px] font-bold flex items-center justify-center gap-2 hover:bg-indigo-100 transition-all border border-indigo-100 dark:border-indigo-800"
                               >
                                 <ExternalLink size={12} />
                                 Verify Source
                               </a>
                             )}
                             {seeker.seekerVerificationDetails?.certification?.proofImage && (
                               <button 
                                 onClick={() => {
                                   const win = window.open();
                                   if (win) {
                                     win.document.write(`<iframe src="${seeker.seekerVerificationDetails?.certification?.proofImage}" frameborder="0" style="border:0; top:0px; left:0px; bottom:0px; right:0px; width:100%; height:100%;" allowfullscreen></iframe>`);
                                   }
                                 }}
                                 className="w-full py-2 px-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-[10px] font-black uppercase tracking-widest hover:border-rose-400 transition-all flex items-center justify-center gap-2"
                               >
                                 View Certificate
                               </button>
                             )}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex xl:flex-col gap-3 justify-center shrink-0">
                      <Button 
                        className="flex-1 xl:flex-none py-2.5 px-6 gap-2 shadow-lg shadow-emerald-500/20 bg-emerald-600 hover:bg-emerald-700 text-white"
                        onClick={async () => {
                          try {
                            await updateVerificationStatus(seeker.id, 'approved');
                            showToastSuccess('Candidate verified successfully!');
                          } catch (err: any) {
                            showToastError('Failed to approve: ' + err.message);
                          }
                        }}
                      >
                        <Check size={18} />
                        Approve Candidate
                      </Button>
                      <Button 
                        variant="outline" 
                        className="flex-1 xl:flex-none py-2.5 px-6 text-red-600 dark:text-red-400 border-red-200 dark:border-red-900/40 hover:bg-red-50 dark:hover:bg-red-900/20 gap-2"
                        onClick={async () => {
                          try {
                            await updateVerificationStatus(seeker.id, 'rejected');
                            showToastSuccess('Candidate request rejected.');
                          } catch (err: any) {
                            showToastError('Failed to reject: ' + err.message);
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
          )
        )}
      </div>
    </div>
  );
}
