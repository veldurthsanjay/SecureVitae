import React, { useState } from 'react';
import { Check, X, Building2, User, Mail, Shield, LogOut, Briefcase, Users, Calendar, MessageSquare, Activity, Globe, Linkedin, Sun, Moon } from 'lucide-react';
import { useAuth } from '../Shared/context/AuthContext';
import { useTheme } from '../Shared/context/ThemeContext';
import { Button } from '../Shared/Button';
import { Card } from '../Shared/Card';

import { motion } from 'motion/react';
import { Badge } from '../Shared/Badge';
import { SignOutCard } from '../Shared/components/SignOutCard';

export default function AdminDashboard() {
  const { 
    user, 
    loading, 
    allUsers, 
    jobs, 
    applicants, 
    interviews, 
    messages, 
    updateVerificationStatus, 
    logout,
    adminBlockUser,
    adminDeleteUser,
    deleteJob
  } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [isConfirmingLogout, setIsConfirmingLogout] = useState(false);

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
      </div>
    );
  }

  if (user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-8 text-center">
        <div>
          <Shield className="text-red-500 mx-auto mb-4" size={48} />
          <h1 className="text-2xl font-bold text-slate-900">Access Denied</h1>
          <p className="text-slate-500 mt-2">You do not have administrative privileges.</p>
          <Button className="mt-6" onClick={logout}>Logout</Button>
        </div>
      </div>
    );
  }

  const pendingHRs = allUsers.filter(u => u.role === 'hr' && u.verificationStatus === 'pending');
  const verifiedCompanies = allUsers.filter(u => u.role === 'hr' && u.verificationStatus === 'approved');
  const rejectedCompanies = allUsers.filter(u => u.role === 'hr' && u.verificationStatus === 'rejected');
  const allJobSeekers = allUsers.filter(u => u.role === 'jobseeker');
  const allHRs = allUsers.filter(u => u.role === 'hr');

  const isDataLoading = allUsers.length === 0;

  if (isDataLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600 mx-auto mb-4"></div>
          <p className="text-slate-500 font-medium">Synchronizing global data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 transition-colors duration-200">
      <header className="bg-slate-900 text-white px-4 md:px-8 lg:px-10 xl:px-12 py-4 md:py-6 lg:py-7 xl:py-8 sticky top-0 z-20 shadow-lg transition-all duration-300">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2 md:gap-3">
            <div className="w-8 h-8 md:w-10 md:h-10 lg:w-12 lg:h-12 xl:w-[56px] xl:h-[56px] shrink-0 transition-all duration-300">
              <img 
                src="/assets/securevitae.png" 
                alt="SecureVitae Logo" 
                className="w-full h-full object-contain rounded-lg md:rounded-xl shadow-lg shadow-emerald-600/20"
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <h1 className="text-lg md:text-xl lg:text-2xl xl:text-3xl font-bold tracking-tight transition-all duration-300">SecureVitae Admin</h1>
              <p className="hidden xs:block text-[8px] md:text-[10px] lg:text-xs xl:text-sm text-slate-400 font-bold uppercase tracking-widest transition-all duration-300">Compliance Control</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 md:gap-4">
            <button 
              onClick={toggleTheme}
              className="p-2 lg:p-2.5 xl:p-3 text-slate-400 hover:text-white hover:bg-white/10 rounded-xl transition-all"
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {theme === 'dark' ? <Sun className="w-5 h-5 lg:w-6 lg:h-6 xl:w-7 xl:h-7" /> : <Moon className="w-5 h-5 lg:w-6 lg:h-6 xl:w-7 xl:h-7" />}
            </button>
            
            {isConfirmingLogout ? (
              <div className="flex items-center gap-2 bg-red-500/10 p-1 rounded-xl border border-red-500/20">
                <Button 
                  variant="ghost" 
                  className="text-slate-300 hover:text-white hover:bg-white/5 py-1.5 h-auto text-xs font-bold"
                  onClick={() => setIsConfirmingLogout(false)}
                >
                  Cancel
                </Button>
                <Button 
                  className="bg-red-600 hover:bg-red-700 text-white py-1.5 h-auto text-xs font-bold px-3 rounded-lg shadow-lg shadow-red-600/20"
                  onClick={logout}
                >
                  Confirm Exit
                </Button>
              </div>
            ) : (
              <Button 
                variant="ghost" 
                className="text-slate-300 hover:text-white hover:bg-white/10 px-3 lg:px-4 xl:px-5 py-2 lg:py-2.5 xl:py-3 h-auto text-sm lg:text-base xl:text-lg transition-all duration-300" 
                onClick={() => setIsConfirmingLogout(true)}
              >
                <LogOut className="w-[18px] h-[18px] lg:w-5 lg:h-5 xl:w-6 xl:h-6 md:mr-2" />
                <span className="hidden sm:inline">Logout</span>
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 md:px-8 py-8 md:py-12">
        <div className="grid lg:grid-cols-3 gap-12">
          {/* Main Column: Pending Verifications & Activity */}
          <div className="lg:col-span-2 space-y-12">
            <section>
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
                  Pending Verifications
                  <span className="bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400 px-3 py-1 rounded-full text-xs font-bold">{pendingHRs.length}</span>
                </h2>
              </div>
              
              <div className="space-y-6">
                {pendingHRs.length === 0 ? (
                  <div className="p-12 text-center border-2 border-dashed border-rose-100 dark:border-slate-800 rounded-2xl">
                    <div className="w-12 h-12 bg-slate-50 dark:bg-slate-900 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Check className="text-slate-300 dark:text-slate-700" size={24} />
                    </div>
                    <p className="text-slate-400 dark:text-slate-500 font-medium">All caught up! No pending requests.</p>
                  </div>
                ) : (
                  pendingHRs.map((hr) => (
                    <motion.div 
                      key={hr.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                    >
                      <Card className="p-6 hover:shadow-xl transition-all duration-300 border-rose-100 dark:border-slate-800 group bg-white dark:bg-slate-900">
                        <div className="flex flex-col md:flex-row justify-between gap-6">
                          <div className="space-y-4 flex-1">
                            <div className="flex items-center gap-4">
                              <div className="w-12 h-12 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center group-hover:bg-indigo-50 dark:group-hover:bg-indigo-900/20 transition-colors">
                                <Building2 className="text-slate-400 dark:text-slate-500 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors" size={24} />
                              </div>
                              <div>
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white">{hr.companyDetails?.companyName}</h3>
                                <div className="flex items-center gap-2 mt-0.5">
                                  <Badge className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 text-[10px]">
                                    CIN: {hr.companyDetails?.cin}
                                  </Badge>
                                </div>
                              </div>
                            </div>
                            
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl">
                              <div className="space-y-0.5">
                                <p className="text-[9px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">Recruiter Role</p>
                                <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-semibold text-sm">
                                  <User size={14} className="text-slate-400 dark:text-slate-500" />
                                  {hr.companyDetails?.hrRole}
                                </div>
                              </div>
                              <div className="space-y-0.5">
                                <p className="text-[9px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">Official Email</p>
                                <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-semibold text-sm">
                                  <Mail size={14} className="text-slate-400 dark:text-slate-500" />
                                  {hr.companyDetails?.officialEmail}
                                </div>
                              </div>
                              <div className="space-y-0.5">
                                <p className="text-[9px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">Work Email</p>
                                <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-semibold text-sm">
                                  <Mail size={14} className="text-slate-400 dark:text-slate-500" />
                                  {hr.companyDetails?.workEmail}
                                </div>
                              </div>
                              <div className="space-y-0.5">
                                <p className="text-[9px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">Website</p>
                                <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-semibold text-sm">
                                  <Globe size={14} className="text-slate-400 dark:text-slate-500" />
                                  <a href={hr.companyDetails?.website} target="_blank" rel="noopener noreferrer" className="hover:text-indigo-600 truncate">
                                    {hr.companyDetails?.website}
                                  </a>
                                </div>
                              </div>
                              <div className="space-y-0.5 sm:col-span-2">
                                <p className="text-[9px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">LinkedIn</p>
                                <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-semibold text-sm">
                                  <Linkedin size={14} className="text-slate-400 dark:text-slate-500" />
                                  <a href={hr.companyDetails?.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-indigo-600 truncate">
                                    {hr.companyDetails?.linkedin}
                                  </a>
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="flex md:flex-col gap-2 justify-center">
                            <Button 
                              variant="secondary"
                              className="flex-1 md:flex-none py-2 px-4 gap-2 text-sm"
                              onClick={async () => {
                                try {
                                  await updateVerificationStatus(hr.id, 'approved');
                                } catch (err: any) {
                                  alert('Failed to approve: ' + err.message);
                                }
                              }}
                            >
                              <Check size={16} />
                              Approve
                            </Button>
                            <Button 
                              variant="outline" 
                              className="flex-1 md:flex-none py-2 px-4 text-red-600 dark:text-red-400 border-red-100 dark:border-red-900/40 hover:bg-red-50 dark:hover:bg-red-900/20 gap-2 text-sm"
                              onClick={async () => {
                                try {
                                  await updateVerificationStatus(hr.id, 'rejected');
                                } catch (err: any) {
                                  alert('Failed to reject: ' + err.message);
                                }
                              }}
                            >
                              <X size={16} />
                              Reject
                            </Button>
                          </div>
                        </div>
                      </Card>
                    </motion.div>
                  ))
                )}
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-8 flex items-center gap-3">
                Global Job Postings
                <span className="bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-400 px-3 py-1 rounded-full text-xs font-bold">{jobs.length}</span>
              </h2>
              <div className="grid sm:grid-cols-2 gap-4">
                {jobs.map(job => (
                  <Card key={job.id} className="p-4 border-blue-100 dark:border-slate-800 bg-white dark:bg-slate-900 group">
                    <div className="flex justify-between items-start mb-3">
                      <div className="min-w-0">
                        <h4 className="font-bold text-slate-900 dark:text-white truncate">{job.title}</h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{job.companyName}</p>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <Badge className={job.status === 'open' ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'}>
                          {job.status}
                        </Badge>
                        <button 
                          onClick={async () => {
                            if (confirm(`Delete job "${job.title}"? This will also remove all its applicants.`)) {
                              try {
                                await deleteJob(job.id);
                              } catch (e) { alert('Failed to delete job'); }
                            }
                          }}
                          className="p-1 text-slate-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                          title="Delete Individual Job"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">
                      <span className="flex items-center gap-1">
                        <Users size={12} />
                        {job.applicantsCount} Applicants
                      </span>
                      <span className="flex items-center gap-1">
                        <Briefcase size={12} />
                        {job.type}
                      </span>
                    </div>
                  </Card>
                ))}
                {jobs.length === 0 && <p className="text-slate-400 dark:text-slate-500 italic col-span-2 text-center py-8">No jobs posted yet.</p>}
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-8 flex items-center gap-3">
                Recent Applicant Activity
                <span className="bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-400 px-3 py-1 rounded-full text-xs font-bold">{applicants.length}</span>
              </h2>
              <div className="space-y-3">
                {applicants.slice(0, 10).map(applicant => (
                  <div key={applicant.id} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-white dark:bg-slate-800 rounded-lg flex items-center justify-center border border-slate-200 dark:border-slate-700">
                        <User size={16} className="text-slate-400 dark:text-slate-500" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900 dark:text-white">{applicant.name}</p>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400">Applied for Job ID: {applicant.jobId}</p>
                      </div>
                    </div>
                    <Badge className="bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700">
                      {applicant.status}
                    </Badge>
                  </div>
                ))}
                {applicants.length === 0 && <p className="text-slate-400 dark:text-slate-500 italic text-center py-8">No applicant activity recorded.</p>}
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-8 flex items-center gap-3">
                System Activity Overview
                <Activity className="text-indigo-500 dark:text-indigo-400" size={24} />
              </h2>
              <div className="grid sm:grid-cols-2 gap-6">
                <Card className="p-6 border-amber-100 dark:border-slate-800 bg-white dark:bg-slate-900">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-10 h-10 bg-amber-50 dark:bg-amber-900/20 rounded-xl flex items-center justify-center">
                      <Calendar className="text-amber-600 dark:text-amber-400" size={20} />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-white">Interviews</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{interviews.length} Total Scheduled</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    {interviews.slice(0, 3).map(interview => (
                      <div key={interview.id} className="text-[10px] p-2 bg-slate-50 dark:bg-slate-800 rounded-lg flex justify-between text-slate-700 dark:text-slate-300">
                        <span>{interview.type.toUpperCase()}</span>
                        <span className="font-bold">{interview.status}</span>
                      </div>
                    ))}
                    {interviews.length === 0 && <p className="text-[10px] text-slate-400 dark:text-slate-500 italic">No interviews yet.</p>}
                  </div>
                </Card>

                <Card className="p-6 border-amber-100 dark:border-slate-800 bg-white dark:bg-slate-900">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/20 rounded-xl flex items-center justify-center">
                      <MessageSquare className="text-blue-600 dark:text-blue-400" size={20} />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-white">Messages</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{messages.length} Total Exchanged</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    {messages.slice(0, 3).map(msg => (
                      <div key={msg.id} className="text-[10px] p-2 bg-slate-50 dark:bg-slate-800 rounded-lg truncate text-slate-700 dark:text-slate-300">
                        {msg.content}
                      </div>
                    ))}
                    {messages.length === 0 && <p className="text-[10px] text-slate-400 dark:text-slate-500 italic">No messages yet.</p>}
                  </div>
                </Card>
              </div>
            </section>
          </div>

          {/* Sidebar: Stats & Lists */}
          <div className="space-y-12">
            <section>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
                User Management
                <span className="text-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 px-2 py-0.5 rounded text-xs">{allUsers.length}</span>
              </h2>
              
              <div className="space-y-8">
                {/* HR Management */}
                <div>
                  <h3 className="text-sm font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-4 flex items-center justify-between">
                    HR Directory
                    <span className="text-[10px] bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">{allHRs.length}</span>
                  </h3>
                  <div className="space-y-3">
                    {allHRs.map(hr => (
                      <div key={hr.id} className={`p-4 bg-white dark:bg-slate-900 border ${hr.blocked ? 'border-red-200 bg-red-50/10 dark:border-red-900/30' : 'border-slate-200 dark:border-slate-800'} rounded-2xl shadow-sm transition-all`}>
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg flex items-center justify-center">
                              <Building2 size={16} className="text-emerald-600 dark:text-emerald-400" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-slate-700 dark:text-slate-300 truncate">{hr.companyDetails?.companyName || hr.email}</p>
                              {hr.blocked && <Badge className="bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-none px-1.5 py-0 text-[8px] uppercase font-black">Blocked</Badge>}
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className={`flex-1 text-[10px] h-8 font-bold uppercase tracking-wider ${hr.blocked ? 'text-emerald-600 hover:bg-emerald-50' : 'text-amber-600 hover:bg-amber-50'}`}
                            onClick={() => {
                              adminBlockUser(hr.id, !hr.blocked);
                            }}
                          >
                            {hr.blocked ? 'Unblock' : 'Block'}
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="flex-1 text-[10px] h-8 font-bold uppercase tracking-wider text-red-600 hover:bg-red-50"
                            onClick={async () => {
                              if (confirm(`NUCLEAR OPTION: This will delete all jobs, applicants, and data for ${hr.companyDetails?.companyName || hr.email}. Are you absolutely sure?`)) {
                                try {
                                  await adminDeleteUser(hr);
                                } catch (e) { alert('Deletion failed'); }
                              }
                            }}
                          >
                            Delete
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Job Seeker Management */}
                <div>
                  <h3 className="text-sm font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-4 flex items-center justify-between">
                    Job Seekers
                    <span className="text-[10px] bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">{allJobSeekers.length}</span>
                  </h3>
                  <div className="space-y-3">
                    {allJobSeekers.map(js => (
                      <div key={js.id} className={`p-4 bg-white dark:bg-slate-900 border ${js.blocked ? 'border-red-200 bg-red-50/10 dark:border-red-900/30' : 'border-slate-200 dark:border-slate-800'} rounded-2xl shadow-sm transition-all`}>
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-blue-50 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                              <User size={16} className="text-blue-600 dark:text-blue-400" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-slate-700 dark:text-slate-300 truncate">{js.name || js.email}</p>
                              {js.blocked && <Badge className="bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-none px-1.5 py-0 text-[8px] uppercase font-black">Blocked</Badge>}
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className={`flex-1 text-[10px] h-8 font-bold uppercase tracking-wider ${js.blocked ? 'text-emerald-600 hover:bg-emerald-50' : 'text-amber-600 hover:bg-amber-50'}`}
                            onClick={() => {
                              adminBlockUser(js.id, !js.blocked);
                            }}
                          >
                            {js.blocked ? 'Unblock' : 'Block'}
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="flex-1 text-[10px] h-8 font-bold uppercase tracking-wider text-red-600 hover:bg-red-50"
                            onClick={async () => {
                              if (confirm(`NUCLEAR OPTION: Delete all applications and profile data for ${js.name || js.email}?`)) {
                                try {
                                  await adminDeleteUser(js);
                                } catch (e) { alert('Deletion failed'); }
                              }
                            }}
                          >
                            Delete
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
                Status Overviews
              </h2>
              <div className="space-y-6">
                <div>
                  <h3 className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3">Verified Network</h3>
                  <div className="space-y-2">
                    {verifiedCompanies.slice(0, 5).map(c => (
                      <div key={c.id} className="p-3 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-600 dark:text-slate-400">{c.companyDetails?.companyName}</span>
                        <Check className="text-emerald-500" size={12} />
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3">Rejected Requests</h3>
                  <div className="space-y-2">
                    {rejectedCompanies.slice(0, 5).map(c => (
                      <div key={c.id} className="p-3 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl flex items-center justify-between opacity-60">
                        <span className="text-xs font-bold text-slate-600 dark:text-slate-400">{c.companyDetails?.companyName || c.email}</span>
                        <X className="text-red-500" size={12} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
        
        <SignOutCard className="mt-12 lg:hidden" />
      </main>
    </div>
  );
}
