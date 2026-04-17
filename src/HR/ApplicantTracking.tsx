import React, { useState, useEffect } from 'react';
import {
  MoreHorizontal,
  Mail,
  Calendar,
  Briefcase,
  Award,
  TrendingUp,
  Download,
  Phone,
  MapPin,
  ExternalLink,
  ChevronRight,
  ChevronDown,
  Check,
  Users,
  Building2,
  Clock,
  Sparkles,
  Zap,
  HelpCircle,
  FileText,
  Star,
  Eye,
  MessageSquare,
  Link,
  XCircle,
  GraduationCap,
  Sparkle,
  ClipboardList,
  Send,
  CheckCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../Shared/context/AuthContext';
import { useRealtime, RealtimeApplication } from '../Shared/context/RealtimeContext';
import { db } from '../Shared/lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { Card } from '../Shared/Card';
import { Badge } from '../Shared/Badge';
import { Button } from '../Shared/Button';
import { ContentRenderer } from '../Shared/ContentRenderer';
import { getCandidateMatches } from '../Shared/lib/recommendationEngine';
import { Brain } from 'lucide-react';

const columns: { id: RealtimeApplication['status'], label: string, color: string }[] = [
  { id: 'applied', label: 'Applied', color: 'bg-blue-500' },
  { id: 'viewed', label: 'Viewed', color: 'bg-amber-500' },
  { id: 'shortlisted', label: 'Shortlisted', color: 'bg-indigo-500' },
  { id: 'assignment', label: 'Assignment', color: 'bg-orange-500' },
  { id: 'interview', label: 'Interview', color: 'bg-purple-500' },
  { id: 'offer', label: 'Offer', color: 'bg-emerald-500' },
  { id: 'rejected', label: 'Rejected', color: 'bg-red-500' },
];

export function ApplicantTracking() {
  const { scheduleInterview, addApplicantNote, rateApplicant, jobs, allUsers, sendAssignment } = useAuth();
  const { applications, updateStatus } = useRealtime();
  const [selectedApplicantId, setSelectedApplicantId] = useState<string | null>(null);
  const [selectedJobId, setSelectedJobId] = useState<string>('');
  const selectedApplicant = applications.find(a => a.id === selectedApplicantId) || null;

  const handleSelectApplicant = (id: string) => {
    setSelectedApplicantId(id);
    setNoteText('');
    const applicant = applications.find(a => a.id === id);
    // Automatically mark as viewed if it's currently in 'applied' status
    if (applicant && applicant.status === 'applied') {
      updateStatus(applicant.id, 'viewed', 25);
    }
  };

  const [activeStatus, setActiveStatus] = useState<RealtimeApplication['status']>('applied');
  const [noteText, setNoteText] = useState('');
  const [showAssignmentModal, setShowAssignmentModal] = useState(false);
  const [assignmentForm, setAssignmentForm] = useState({ title: '', description: '', dueDate: '', submissionLink: '' });
  const [isSendingAssignment, setIsSendingAssignment] = useState(false);

  // Auto-update to 'viewed' when HR selects an 'applied' applicant
  useEffect(() => {
    if (selectedApplicant && selectedApplicant.status === 'applied') {
      updateStatus(selectedApplicant.id, 'viewed', 10);
    }
  }, [selectedApplicantId, selectedApplicant?.status]);

  const handleSaveNote = async () => {
    if (!selectedApplicantId) return;
    try {
      await addApplicantNote(selectedApplicantId, noteText);
      alert('Note saved successfully!');
    } catch (err: any) {
      alert('Failed to save note: ' + err.message);
    }
  };

  const handleRate = async (rating: number) => {
    if (!selectedApplicantId) return;
    try {
      await rateApplicant(selectedApplicantId, rating);
    } catch (err: any) {
      alert('Failed to update rating: ' + err.message);
    }
  };

  const onDragStart = (e: React.DragEvent, id: string) => {
    e.dataTransfer.setData('applicantId', id);
  };

  const onDrop = async (e: React.DragEvent, status: RealtimeApplication['status']) => {
    const id = e.dataTransfer.getData('applicantId');
    try {
      const progressMap = {
        'applied': 0,
        'viewed': 20,
        'shortlisted': 40,
        'assignment': 60,
        'interview': 80,
        'offer': 100,
        'rejected': 0
      };
      const progress = progressMap[status] || 0;
      updateStatus(id, status, progress);
    } catch (err: any) {
      alert('Failed to update applicant status: ' + err.message);
    }
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const filteredApplicants = applications.filter(a => a.status === activeStatus);

  // ── Suggested Candidates (ML Match) ──────────────────────────────────────
  const activeJob = jobs.find(j => j.id === selectedJobId) || jobs[0];
  const suggestedCandidates = (activeJob && allUsers) 
    ? getCandidateMatches(activeJob, allUsers).filter(m => !applications.some(a => a.userId === m.user.id && a.jobId === activeJob.id))
    : [];

  return (
    <div className="space-y-6">
      {/* Job Selector for Filtering/Matching */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white">
            <Briefcase size={20} />
          </div>
          <select 
            value={selectedJobId} 
            onChange={(e) => setSelectedJobId(e.target.value)}
            className="bg-transparent border-none font-bold text-lg md:text-xl text-slate-900 dark:text-white focus:ring-0 outline-none cursor-pointer"
          >
            <option value="">All Active Jobs</option>
            {jobs.map(j => <option key={j.id} value={j.id}>{j.title}</option>)}
          </select>
        </div>
      </div>
      {/* Status Tabs - Unified for all screens */}
      <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar scroll-smooth overscroll-x-contain">
        {columns.map((status) => (
          <button
            key={status.id}
            onClick={() => setActiveStatus(status.id)}
            className={`flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold whitespace-nowrap transition-all border ${
              activeStatus === status.id 
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-lg shadow-emerald-600/20' 
                : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
            }`}
          >
            <div className={`w-2 h-2 rounded-full ${activeStatus === status.id ? 'bg-white' : status.color}`} />
            {status.label}
            <span className={`text-[10px] px-2 py-0.5 rounded-full ${
              activeStatus === status.id ? 'bg-white/20' : 'bg-slate-50 dark:bg-slate-800'
            }`}>
              {applications.filter(a => a.status === status.id).length}
            </span>
          </button>
        ))}
      </div>

      {/* List View - Unified for all screens */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredApplicants.length === 0 ? (
          <div className="col-span-full py-24 text-center bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors duration-200">
            <div className="w-20 h-20 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Star className="text-slate-200 dark:text-slate-700" size={40} />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No candidates found</h3>
            <p className="text-slate-400 dark:text-slate-500 text-sm max-w-xs mx-auto">There are no applicants in the "{columns.find(c => c.id === activeStatus)?.label}" stage yet.</p>
          </div>
        ) : (
          filteredApplicants.map((applicant) => (
            <motion.div
              key={applicant.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={() => {
                handleSelectApplicant(applicant.id);
              }}
              className="cursor-pointer"
            >
              <Card className="p-4 sm:p-6 border-slate-100 dark:border-slate-800 hover:shadow-xl hover:border-emerald-200 dark:hover:border-emerald-800 transition-all duration-300 group rounded-xl sm:rounded-2xl">
                <div className="flex justify-between items-start mb-4 sm:mb-6 gap-2">
                  <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-400 font-bold group-hover:bg-emerald-50 dark:group-hover:bg-emerald-900/20 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors shrink-0">
                      {applicant.name?.[0] || '?'}
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 transition-colors truncate text-sm sm:text-base">{applicant.name}</h4>
                       <p className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">Applied {(() => {
                          const raw = applicant.appliedAt;
                          if (!raw) return 'Recently';
                          const d = raw?.seconds ? new Date(raw.seconds * 1000) : new Date(raw);
                          return isNaN(d.getTime()) ? 'Recently' : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
                        })()}</p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1.5 shrink-0">
                    <div className="flex items-center gap-1 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 text-[9px] sm:text-[10px] font-bold px-1.5 sm:py-0.5 rounded-lg border border-emerald-100 dark:border-emerald-800">
                      <Star size={10} fill="currentColor" />
                      {applicant.matchScore}%
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className="text-[8px] sm:text-[9px] font-bold text-slate-400 uppercase tracking-tighter">Progress</span>
                      <div className="w-14 sm:w-20 h-1 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden border border-slate-200/50 dark:border-slate-700/50">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${applicant.progress}%` }}
                          className={`h-full ${applicant.progress === 100 ? 'bg-emerald-500' : 'bg-amber-500'}`}
                        />
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="flex flex-wrap items-center justify-between pt-4 sm:pt-5 border-t border-slate-50 dark:border-slate-800 gap-3">
                  <div className="flex gap-2">
                    <button className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400 dark:text-slate-500 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-all">
                      <Mail size={14} sm:size={16} />
                    </button>
                    <button className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400 dark:text-slate-500 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-all">
                      <Calendar size={14} sm:size={16} />
                    </button>
                  </div>
                  <div className="flex items-center gap-3 ml-auto">
                    {applicant.status === 'applied' && (
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          updateStatus(applicant.id, 'shortlisted', 50);
                        }}
                        className="px-3 sm:px-4 py-1.5 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 text-[9px] sm:text-[10px] font-bold rounded-lg border border-emerald-100 dark:border-emerald-800 hover:bg-emerald-600 hover:text-white transition-all shadow-sm"
                      >
                        Shortlist
                      </button>
                    )}
                    {applicant.status === 'viewed' && (
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          updateStatus(applicant.id, 'shortlisted', 50);
                        }}
                        className="px-3 sm:px-4 py-1.5 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 text-[9px] sm:text-[10px] font-bold rounded-xl border border-indigo-100 dark:border-indigo-800 hover:bg-indigo-600 hover:text-white transition-all shadow-sm"
                      >
                        Shortlist
                      </button>
                    )}
                    <div className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-bold text-[10px] sm:text-xs group-hover:translate-x-1 transition-transform">
                      View
                      <ChevronRight size={14} sm:size={16} />
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))
        )}
      </div>

      {/* Suggested Candidates Sidebar/Section */}
      {activeJob && suggestedCandidates.length > 0 && (
        <section className="mt-12">
          <div className="flex items-center gap-2 mb-6">
            <Sparkle size={20} className="text-emerald-600" />
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Suggested Candidates for this Role</h3>
            <Badge className="bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-800 text-[10px]">ML MATCH</Badge>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {suggestedCandidates.map(({ user: candidate, matchRank }) => (
              <Card key={candidate.id} className="p-4 border-emerald-100 dark:border-slate-800 bg-emerald-50/10 dark:bg-slate-900 hover:shadow-lg transition-all rounded-2xl group">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-800 border border-emerald-100 dark:border-slate-700 flex items-center justify-center font-bold text-slate-400">
                    {candidate.name?.[0]}
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-slate-900 dark:text-white truncate">{candidate.name}</p>
                    <p className="text-[10px] text-slate-500 truncate">{candidate.headline || 'No headline'}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between mt-auto">
                  <div className="flex items-center gap-1 text-emerald-600 font-bold text-xs">
                    <Brain size={12} /> {Math.round(matchRank * 100)}%
                  </div>
                  <Button size="sm" variant="outline" className="h-7 px-3 text-[10px] rounded-lg">Invite to Apply</Button>
                </div>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Candidate Profile Panel (Responsive) */}

      <AnimatePresence>
        {selectedApplicant && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedApplicantId(null)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: '100%', y: 0 }}
              animate={{ x: 0, y: 0 }}
              exit={{ x: '100%', y: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="relative w-full max-w-2xl bg-white dark:bg-slate-900 h-full shadow-2xl overflow-y-auto transition-colors duration-200"
            >
              {/* Mobile handle */}
              <div className="md:hidden w-12 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full mx-auto mt-4 mb-2" onClick={() => setSelectedApplicantId(null)} />
              
              <div className="p-4 sm:p-6 md:p-8">
                <div className="flex justify-between items-start mb-6 md:mb-10">
                  <div className="flex flex-col md:flex-row gap-4 md:gap-6">
                    <div className="w-16 h-16 md:w-20 md:h-20 rounded-xl md:rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 text-2xl md:text-3xl font-bold">
                      {selectedApplicant.name?.[0] || '?'}
                    </div>
                    <div>
                      <div className="flex items-center gap-3">
                        <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white">{selectedApplicant.name}</h2>
                        <Badge className="bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border-emerald-100 dark:border-emerald-800 text-[10px] md:text-xs">
                          {selectedApplicant.matchScore}% Match
                        </Badge>
                      </div>
                      <p className="text-slate-500 dark:text-slate-400 mt-1 font-medium text-sm md:text-base">{selectedApplicant.email}</p>
                      {selectedApplicant.currentTitle && (
                        <p className="text-emerald-600 dark:text-emerald-400 font-bold text-sm mt-1 flex items-center gap-1.5">
                          <Briefcase size={14} />
                          {selectedApplicant.currentTitle}
                        </p>
                      )}
                      
                      <div className="flex items-center gap-4 mt-4">
                        <div className="flex gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              onClick={() => handleRate(star)}
                              className={`transition-colors ${
                                (0) >= star 
                                  ? 'text-amber-400' 
                                  : 'text-slate-200 dark:text-slate-700 hover:text-amber-200'
                              }`}
                            >
                              <Star size={20} fill="currentColor" />
                            </button>
                          ))}
                        </div>
                        <div className="w-px h-4 bg-slate-200 dark:bg-slate-800" />
                        <div className="flex gap-4">
                          {selectedApplicant.linkedinUrl && (
                            <a href={selectedApplicant.linkedinUrl.startsWith('http') ? selectedApplicant.linkedinUrl : `https://${selectedApplicant.linkedinUrl}`} 
                               target="_blank" rel="noreferrer" 
                               className="text-slate-400 dark:text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors flex items-center gap-1.5"
                               title="LinkedIn Profile">
                              <ExternalLink size={20} />
                            </a>
                          )}
                          {selectedApplicant.portfolioUrl && (
                            <a href={selectedApplicant.portfolioUrl.startsWith('http') ? selectedApplicant.portfolioUrl : `https://${selectedApplicant.portfolioUrl}`} 
                               target="_blank" rel="noreferrer" 
                               className="text-slate-400 dark:text-slate-500 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors flex items-center gap-1.5"
                               title="Portfolio / GitHub">
                              <Link size={20} />
                            </a>
                          )}
                          <a href={`mailto:${selectedApplicant.email}`} className="text-slate-400 dark:text-slate-500 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">
                            <Mail size={20} />
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                  <button 
                    onClick={() => setSelectedApplicantId(null)}
                    className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                  >
                    <XCircle size={24} className="text-slate-400 dark:text-slate-500" />
                  </button>
                </div>

                {/* Real-time Progress Control for HR */}
                {(selectedApplicant.status === 'viewed' || selectedApplicant.status === 'shortlisted' || selectedApplicant.status === 'interview') && (
                  <Card className="p-4 sm:p-6 border-indigo-100 dark:border-slate-800 bg-indigo-50/10 dark:bg-slate-800/20 rounded-xl mb-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-sm font-bold text-indigo-900 dark:text-indigo-400 uppercase tracking-wider flex items-center gap-2">
                        <TrendingUp size={16} /> Progress Control
                      </h3>
                      <Badge className="bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400">
                        {selectedApplicant.progress}% Complete
                      </Badge>
                    </div>
                    <div className="space-y-4">
                      <input 
                        type="range" 
                        min="0" 
                        max="100" 
                        step="5"
                        value={selectedApplicant.progress} 
                        onChange={(e) => updateStatus(selectedApplicant.id, selectedApplicant.status, parseInt(e.target.value))}
                        className="w-full h-3 bg-indigo-100 dark:bg-slate-700 rounded-full appearance-none cursor-pointer accent-indigo-600"
                      />
                      <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                        <span>Initiated</span>
                        <span>Evaluation In-Progress</span>
                        <span>Completed</span>
                      </div>
                    </div>
                  </Card>
                )}

                {/* Technical Assignment Section */}
                {selectedApplicant.status === 'shortlisted' && (
                  <Card className="p-4 sm:p-6 border-orange-100 dark:border-orange-900/30 bg-orange-50/30 dark:bg-orange-900/10 rounded-xl mb-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-sm font-bold text-orange-700 dark:text-orange-400 uppercase tracking-wider flex items-center gap-2">
                        <ClipboardList size={16} /> Technical Assignment
                      </h3>
                      {selectedApplicant.assignment ? (
                        <span className={`text-[10px] font-black uppercase px-2 py-1 rounded-full ${
                          selectedApplicant.assignment.status === 'submitted' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                          selectedApplicant.assignment.status === 'reviewed' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' :
                          'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'
                        }`}>
                          {selectedApplicant.assignment.status === 'submitted' ? '✓ Submitted' :
                           selectedApplicant.assignment.status === 'reviewed' ? '✓ Reviewed' : '⏳ Pending'}
                        </span>
                      ) : null}
                    </div>

                    {selectedApplicant.assignment ? (
                      <div className="space-y-3">
                        <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-orange-100 dark:border-orange-900/20">
                          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Title</p>
                          <p className="text-sm font-bold text-slate-800 dark:text-white">{selectedApplicant.assignment.title}</p>
                        </div>
                        <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-orange-100 dark:border-orange-900/20">
                          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Description</p>
                          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{selectedApplicant.assignment.description}</p>
                        </div>
                        {selectedApplicant.assignment.dueDate && (
                          <div className="flex items-center gap-2 text-sm">
                            <Clock size={14} className="text-orange-500" />
                            <span className="text-slate-600 dark:text-slate-300 font-medium">Due: {selectedApplicant.assignment.dueDate}</span>
                          </div>
                        )}
                        {selectedApplicant.assignment.submissionUrl && (
                          <div className="p-4 bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-900/30 rounded-xl">
                            <p className="text-xs font-bold text-emerald-600 uppercase tracking-wider mb-2 flex items-center gap-1.5"><Send size={12} /> Candidate Submitted Work</p>
                            <a href={selectedApplicant.assignment.submissionUrl.startsWith('http') ? selectedApplicant.assignment.submissionUrl : `https://${selectedApplicant.assignment.submissionUrl}`} target="_blank" rel="noreferrer" className="text-sm text-emerald-700 dark:text-emerald-400 hover:underline font-bold break-all flex items-center gap-2">
                              <ExternalLink size={14} /> View Candidate Solution
                            </a>
                            {selectedApplicant.assignment.status === 'submitted' && (
                              <button
                                onClick={async () => {
                                  await updateDoc(doc(db, 'applicants', selectedApplicant.id), { 'assignment.status': 'reviewed' });
                                }}
                                className="mt-2 flex items-center gap-1.5 text-[10px] font-black uppercase text-emerald-700 bg-emerald-100 px-3 py-1.5 rounded-lg hover:bg-emerald-200 transition-colors"
                              >
                                <CheckCheck size={12} /> Mark as Reviewed
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    ) : (
                      <button
                        onClick={() => setShowAssignmentModal(true)}
                        className="w-full py-3 border-2 border-dashed border-orange-200 dark:border-orange-800/40 rounded-xl text-orange-500 hover:border-orange-400 hover:bg-orange-50 dark:hover:bg-orange-900/10 transition-all text-sm font-bold flex items-center justify-center gap-2"
                      >
                        <ClipboardList size={16} /> Send Technical Assignment
                      </button>
                    )}
                  </Card>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4 mb-8 md:mb-10">
                  <div className="p-3 md:p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800/50">
                    <p className="text-[9px] md:text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider mb-1">Total Exp</p>
                    <p className="font-bold text-slate-900 dark:text-white text-xs md:text-sm">{selectedApplicant.yearsOfExperience || 'Not provided'}</p>
                  </div>
                  <div className="p-3 md:p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800/50">
                    <p className="text-[9px] md:text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider mb-1">Notice Period</p>
                    <p className="font-bold text-slate-900 dark:text-white text-xs md:text-sm">{selectedApplicant.noticePeriod || 'Immediate'}</p>
                  </div>
                  <div className="p-3 md:p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800/50">
                    <p className="text-[9px] md:text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider mb-1">Current CTC</p>
                    <p className="font-bold text-slate-900 dark:text-white text-xs md:text-sm">
                      {selectedApplicant.currentSalary ? (Math.round(Number(selectedApplicant.currentSalary)) || selectedApplicant.currentSalary) : 'N/A'}
                    </p>
                  </div>
                  <div className="p-3 md:p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800/50">
                    <p className="text-[9px] md:text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider mb-1">Expected CTC</p>
                    <p className="font-bold text-emerald-600 dark:text-emerald-400 text-xs md:text-sm">
                      {selectedApplicant.expectedSalary ? (Math.round(Number(selectedApplicant.expectedSalary)) || selectedApplicant.expectedSalary) : 'N/A'}
                    </p>
                  </div>
                  <div className="p-3 md:p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800/50">
                    <p className="text-[9px] md:text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider mb-1">Work Mode</p>
                    <p className="font-bold text-indigo-600 dark:text-indigo-400 text-xs md:text-sm">{selectedApplicant.workModePreference || 'Remote'}</p>
                  </div>
                  <div className="p-3 md:p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800/50">
                     <p className="text-[9px] md:text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider mb-1">Languages</p>
                     <p className="font-bold text-slate-900 dark:text-white text-xs md:text-sm">{selectedApplicant.languageProficiency || 'Not Specified'}</p>
                  </div>
                  <div className="p-3 md:p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800/50">
                    <p className="text-[9px] md:text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider mb-1">Applied Date</p>
                    <p className="font-bold text-slate-900 dark:text-white text-xs md:text-sm">
                       {(() => {
                          const raw = selectedApplicant.appliedAt;
                          if (!raw) return 'Recently';
                          const d = raw?.seconds ? new Date(raw.seconds * 1000) : new Date(raw);
                          return isNaN(d.getTime()) ? 'Recently' : d.toLocaleDateString();
                        })()}
                    </p>
                  </div>
                  <div className="p-3 md:p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800/50">
                    <p className="text-[9px] md:text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider mb-1">Location</p>
                    <p className="font-bold text-slate-900 dark:text-white text-xs md:text-sm">{selectedApplicant.location || 'Not Specified'}</p>
                  </div>
                </div>

                <div className="space-y-8 md:space-y-10">
                  {/* Screening Answers Section */}
                  {selectedApplicant.screeningAnswers && selectedApplicant.screeningAnswers.length > 0 && (
                    <section>
                      <h3 className="text-base md:text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                        <HelpCircle size={20} className="text-emerald-600" />
                        Screening Answers
                      </h3>
                      <div className="space-y-3">
                        {selectedApplicant.screeningAnswers.map((ans: any, idx: number) => (
                          <div key={idx} className={`p-4 rounded-2xl border ${
                            ans.isKnockout ? 'border-red-100 bg-red-50/30 dark:border-red-900/20 dark:bg-red-900/5' : 'border-slate-100 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-800/30'
                          }`}>
                            <div className="flex justify-between items-start gap-4 mb-2">
                              <p className="text-xs font-bold text-slate-900 dark:text-white flex-1">{ans.question}</p>
                              {ans.isKnockout && (
                                <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 flex items-center gap-1 shrink-0">
                                  <Check size={9} /> Required Qualification
                                </span>
                              )}
                            </div>
                            <p className={`text-sm font-bold ${
                              ans.answer === 'No' && ans.isKnockout ? 'text-red-500' : 'text-emerald-600 dark:text-emerald-400'
                            }`}>
                              {ans.answer}
                            </p>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}

                  {/* Cover Letter Section */}
                  {selectedApplicant.coverLetter && (
                    <section>
                      <h3 className="text-base md:text-lg font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                        <FileText size={20} className="text-emerald-600" />
                        Cover Letter
                      </h3>
                      <div className="p-4 sm:p-6 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-xl text-sm text-slate-600 dark:text-slate-300 leading-relaxed overflow-hidden">
                        <ContentRenderer content={selectedApplicant.coverLetter} />
                      </div>
                    </section>
                  )}

                  <section>
                    <h3 className="text-base md:text-lg font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                      <Award size={20} className="text-emerald-600" />
                      Skills & Expertise
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedApplicant.skills && selectedApplicant.skills.length > 0 ? (
                        selectedApplicant.skills.map((skill: string, i: number) => (
                          <span key={i} className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold rounded-xl">
                            {skill}
                          </span>
                        ))
                      ) : (
                        <p className="text-xs text-slate-400 italic">No skills specified</p>
                      )}
                    </div>
                  </section>

                  {selectedApplicant.experience && selectedApplicant.experience.length > 0 && typeof selectedApplicant.experience !== 'string' && (
                    <section>
                      <h3 className="text-base md:text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                        <TrendingUp size={20} className="text-emerald-600" />
                        Employment History
                      </h3>
                      <div className="space-y-4">
                        {selectedApplicant.experience.map((exp: any, i: number) => (
                          <div key={i} className="relative pl-6 pb-2 border-l-2 border-slate-100 dark:border-slate-800 last:border-0 last:pb-0">
                            <div className="absolute left-[-9px] top-0 w-4 h-4 rounded-full bg-white dark:bg-slate-900 border-2 border-emerald-500" />
                            <div className="flex flex-col md:flex-row md:justify-between items-start mb-1 gap-1">
                              <div>
                                <h4 className="text-sm font-bold text-slate-900 dark:text-white">{exp.title || exp.role}</h4>
                                <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400">{exp.company}</p>
                              </div>
                              <span className="text-[10px] font-bold text-slate-400 uppercase bg-slate-50 dark:bg-slate-800/50 px-2 py-1 rounded-lg">
                                {exp.duration || exp.period}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mt-2">{exp.description}</p>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}

                  {selectedApplicant.education && selectedApplicant.education.length > 0 && (
                    <section>
                      <h3 className="text-base md:text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                        <GraduationCap size={20} className="text-emerald-600" />
                        Education
                      </h3>
                      <div className="space-y-4">
                        {selectedApplicant.education.map((edu: any, i: number) => (
                          <div key={i} className="p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 rounded-2xl">
                            <h4 className="text-sm font-bold text-slate-900 dark:text-white">{edu.degree}</h4>
                            <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400">{edu.school}</p>
                            <p className="text-[10px] text-slate-400 mt-1">Class of {edu.year}</p>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}

                  {selectedApplicant.projects && selectedApplicant.projects.length > 0 && typeof selectedApplicant.projects !== 'string' && (
                    <section>
                      <h3 className="text-base md:text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                        <Zap size={20} className="text-emerald-600" />
                        Key Projects
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {selectedApplicant.projects.map((proj: any, i: number) => (
                          <div key={i} className="p-5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-sm">
                            <div className="flex justify-between items-start mb-2">
                               <h4 className="font-bold text-slate-800 dark:text-white text-sm">{proj.title}</h4>
                               {proj.link && (
                                 <a href={proj.link} target="_blank" rel="noreferrer" className="text-emerald-600 hover:text-emerald-700">
                                   <ExternalLink size={14} />
                                 </a>
                               )}
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{proj.description}</p>
                            {proj.technologies && (
                              <div className="flex flex-wrap gap-1.5 mt-3">
                                {proj.technologies.split(',').map((tech: string, j: number) => (
                                  <span key={j} className="px-2 py-0.5 bg-slate-50 dark:bg-slate-800 text-[9px] font-bold text-slate-500 rounded-md">
                                    {tech.trim()}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </section>
                  )}

                  {selectedApplicant.certifications && selectedApplicant.certifications.length > 0 && typeof selectedApplicant.certifications !== 'string' && (
                    <section>
                      <h3 className="text-base md:text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                        <Award size={20} className="text-emerald-600" />
                        Certifications
                      </h3>
                      <div className="space-y-3">
                        {selectedApplicant.certifications.map((cert: any, i: number) => (
                          <div key={i} className="flex items-center gap-4 p-4 bg-emerald-50/30 dark:bg-emerald-900/10 border border-emerald-100/50 dark:border-emerald-900/20 rounded-2xl">
                             <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-900 flex items-center justify-center text-emerald-600 shadow-sm">
                               <Award size={20} />
                             </div>
                             <div>
                               <h4 className="text-sm font-bold text-slate-800 dark:text-white">{cert.name}</h4>
                               <p className="text-xs text-slate-500 dark:text-slate-400">{cert.issuer} • {cert.year}</p>
                             </div>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}

                  <section>
                    <h3 className="text-base md:text-lg font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                      <ExternalLink size={20} className="text-emerald-600" />
                      Candidate Experience
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-700">
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Resume File</p>
                        {selectedApplicant.resumeUrl ? (
                          <a 
                            href={selectedApplicant.resumeUrl} 
                            target="_blank" 
                            rel="noreferrer"
                            className="text-sm font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-2"
                          >
                            <Download size={14} />
                            {selectedApplicant.resumeFileName || 'Download Resume'}
                          </a>
                        ) : (
                          <p className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2 opacity-60">
                            <FileText size={14} className="text-slate-400" />
                            {selectedApplicant.resumeFileName || 'No resume link provided'}
                          </p>
                        )}
                      </div>
                      <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-700">
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Phone</p>
                        <p className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                          <Phone size={14} className="text-emerald-600" />
                          {selectedApplicant.phone || 'Not provided'}
                        </p>
                      </div>
                      <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-700">
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Location</p>
                        <p className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                          <MapPin size={14} className="text-emerald-600" />
                          {selectedApplicant.location || 'Remote'}
                        </p>
                      </div>
                    </div>
                  </section>
                  {/* AI Insights Section */}
                  <section className="p-6 bg-gradient-to-br from-emerald-50 to-blue-50 dark:from-emerald-900/10 dark:to-blue-900/10 rounded-[2rem] border border-emerald-100/50 dark:border-emerald-800/30">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white">
                        <Sparkles size={16} />
                      </div>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white">AI Candidate Insights</h3>
                    </div>
                    <div className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed overflow-hidden">
                      <ContentRenderer content={selectedApplicant.aiInsights || "AI is analyzing this candidate's profile based on the job requirements. Insights will appear here shortly."} />
                    </div>
                    
                    {selectedApplicant.suggestedQuestions && selectedApplicant.suggestedQuestions.length > 0 && (
                      <div className="mt-6 space-y-3">
                        <h4 className="text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider flex items-center gap-2">
                          <MessageSquare size={14} /> Suggested Interview Questions
                        </h4>
                        <div className="space-y-2">
                          {selectedApplicant.suggestedQuestions.map((q, i) => (
                            <div key={i} className="p-3 bg-white/60 dark:bg-slate-900/60 rounded-xl text-xs text-slate-600 dark:text-slate-400 border border-emerald-50 dark:border-emerald-900/20">
                              {q}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </section>

                  <section>
                    <h3 className="text-base md:text-lg font-bold text-slate-900 dark:text-white mb-3 md:mb-4">Internal Notes</h3>
                    <div className="flex items-center justify-between mb-3 md:mb-4">
                      <button 
                        onClick={handleSaveNote}
                        className="text-xs font-bold text-emerald-600 hover:text-emerald-700 transition-colors"
                      >
                        Save Note
                      </button>
                    </div>
                    <textarea 
                      className="w-full p-4 md:p-6 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-2xl md:rounded-[2rem] outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 min-h-[120px] md:min-h-[150px] text-sm md:text-base dark:text-slate-200"
                      placeholder="Add private notes about this candidate..."
                      value={noteText}
                      onChange={(e) => setNoteText(e.target.value)}
                    />
                  </section>
                </div>

                <div className="sticky bottom-0 bg-white dark:bg-slate-900 pt-6 pb-24 md:pb-8 border-t border-slate-200 dark:border-slate-800 mt-10 flex flex-wrap gap-3 md:gap-4 transition-colors duration-200">
                  {selectedApplicant.status === 'applied' || selectedApplicant.status === 'viewed' ? (
                    <Button 
                      variant="secondary" 
                      className="flex-1 py-3 md:py-4 rounded-xl md:rounded-2xl font-bold text-sm md:text-base"
                      onClick={() => {
                        updateStatus(selectedApplicant.id, 'shortlisted', 40);
                        alert('Candidate shortlisted!');
                      }}
                    >
                      Shortlist
                    </Button>
                  ) : selectedApplicant.status === 'shortlisted' ? (
                    <Button 
                      variant="secondary" 
                      className="flex-1 py-3 md:py-4 rounded-xl md:rounded-2xl font-bold text-sm md:text-base bg-orange-600 hover:bg-orange-700"
                      onClick={() => setShowAssignmentModal(true)}
                    >
                      Send Assignment
                    </Button>
                  ) : selectedApplicant.status === 'assignment' ? (
                    <Button 
                      variant="secondary" 
                      className="flex-1 py-3 md:py-4 rounded-xl md:rounded-2xl font-bold text-sm md:text-base bg-indigo-600 hover:bg-indigo-700"
                      onClick={() => {
                        updateStatus(selectedApplicant.id, 'interview', 80);
                        alert('Interview stage started!');
                      }}
                    >
                      Schedule Interview
                    </Button>
                  ) : selectedApplicant.status === 'interview' ? (
                    <Button 
                      variant="secondary" 
                      className="flex-1 py-3 md:py-4 rounded-xl md:rounded-2xl font-bold text-sm md:text-base bg-emerald-600 hover:bg-emerald-700"
                      onClick={() => {
                        updateStatus(selectedApplicant.id, 'offer', 100);
                        alert('Offer stage started!');
                      }}
                    >
                      Make Offer
                    </Button>
                  ) : selectedApplicant.status === 'offer' ? (
                    <div className="w-full p-4 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 rounded-xl text-center font-bold">
                      Offer Sent to Candidate
                    </div>
                  ) : null}

                  {selectedApplicant.status !== 'rejected' && selectedApplicant.status !== 'offer' && (
                    <Button 
                      variant="outline" 
                      className="flex-1 py-3 md:py-4 rounded-xl md:rounded-2xl font-bold text-sm md:text-base text-red-600 dark:text-red-400 border-red-100 dark:border-red-900/20 hover:bg-red-50 dark:hover:bg-red-900/30"
                      onClick={() => {
                        updateStatus(selectedApplicant.id, 'rejected', 0);
                        setSelectedApplicantId(null);
                      }}
                    >
                      Reject
                    </Button>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Assignment Compose Modal */}
      <AnimatePresence>
        {showAssignmentModal && selectedApplicant && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAssignmentModal(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl shadow-2xl p-6 space-y-5"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center">
                    <ClipboardList size={20} className="text-orange-600 dark:text-orange-400" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">Send Technical Assignment</h3>
                    <p className="text-xs text-slate-400">To: {selectedApplicant.name}</p>
                  </div>
                </div>
                <button onClick={() => setShowAssignmentModal(false)}>
                  <XCircle size={22} className="text-slate-300 hover:text-slate-500" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Assignment Title *</label>
                  <input
                    value={assignmentForm.title}
                    onChange={(e) => setAssignmentForm(f => ({ ...f, title: e.target.value }))}
                    placeholder="e.g. Build a REST API in Node.js"
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500 text-sm dark:text-white transition-all"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Task Description *</label>
                  <textarea
                    value={assignmentForm.description}
                    onChange={(e) => setAssignmentForm(f => ({ ...f, description: e.target.value }))}
                    rows={4}
                    placeholder="Describe the scope, objectives, and expected deliverables..."
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500 text-sm dark:text-white transition-all resize-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Due Date</label>
                    <input
                      type="date"
                      value={assignmentForm.dueDate}
                      onChange={(e) => setAssignmentForm(f => ({ ...f, dueDate: e.target.value }))}
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-orange-500/30 text-sm dark:text-white transition-all"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Submission URL</label>
                    <input
                      value={assignmentForm.submissionLink}
                      onChange={(e) => setAssignmentForm(f => ({ ...f, submissionLink: e.target.value }))}
                      placeholder="GitHub, Drive..."
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-orange-500/30 text-sm dark:text-white transition-all"
                    />
                  </div>
                </div>
              </div>

              <button
                disabled={!assignmentForm.title || !assignmentForm.description || isSendingAssignment}
                onClick={async () => {
                  if (!assignmentForm.title || !assignmentForm.description) return;
                  setIsSendingAssignment(true);
                  try {
                    await sendAssignment(selectedApplicant.id, assignmentForm);
                    updateStatus(selectedApplicant.id, 'assignment', 60);
                    setShowAssignmentModal(false);
                    setAssignmentForm({ title: '', description: '', dueDate: '', submissionLink: '' });
                  } catch (e) {
                    alert('Failed to send assignment');
                  } finally {
                    setIsSendingAssignment(false);
                  }
                }}
                className="w-full py-3 bg-orange-600 hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all"
              >
                <Send size={16} />
                {isSendingAssignment ? 'Sending...' : 'Send Assignment'}
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
