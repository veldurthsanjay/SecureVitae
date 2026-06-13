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
  CheckCheck,
  BadgeCheck,
  Pencil,
  Trash2,
  Send,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../Shared/context/AuthContext';
import { useRealtime, RealtimeApplication } from '../Shared/context/RealtimeContext';
import { db } from '../Shared/lib/firebase';
import { doc, updateDoc, onSnapshot } from 'firebase/firestore';
import type { User } from '../Shared/context/AuthContext';
import { Card } from '../Shared/Card';
import { Badge } from '../Shared/Badge';
import { Button } from '../Shared/Button';
import { ContentRenderer } from '../Shared/ContentRenderer';
import { getCandidateMatches } from '../Shared/lib/recommendationEngine';
import { Brain } from 'lucide-react';
import { jsPDF } from 'jspdf';
import { cn } from '../Shared/lib/utils';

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
  const { scheduleInterview, addApplicantNote, editApplicantNote, deleteApplicantNote, rateApplicant, jobs, allUsers, sendAssignment } = useAuth();
  const { applications, updateStatus } = useRealtime();
  const [selectedApplicantId, setSelectedApplicantId] = useState<string | null>(null);
  const [selectedJobId, setSelectedJobId] = useState<string>('');
  const [showJobDropdown, setShowJobDropdown] = useState(false);
  const selectedApplicant = applications.find(a => a.id === selectedApplicantId) || null;
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  useEffect(() => {
    if (!selectedApplicant?.userId) {
      setSelectedUser(null);
      return;
    }

    const userRef = doc(db, 'users', selectedApplicant.userId);
    const unsubscribe = onSnapshot(userRef, (docSnap) => {
      if (docSnap.exists()) {
        setSelectedUser({ ...docSnap.data(), id: docSnap.id } as User);
      } else {
        setSelectedUser(null);
      }
    }, (error) => {
      console.error('Error listening to applicant user document:', error);
      setSelectedUser(null);
    });

    return () => unsubscribe();
  }, [selectedApplicant?.userId]);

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
  const [editingNoteIndex, setEditingNoteIndex] = useState<number | null>(null);
  const [editingNoteText, setEditingNoteText] = useState('');
  const [showAssignmentModal, setShowAssignmentModal] = useState(false);
  const [assignmentForm, setAssignmentForm] = useState({ title: '', description: '', dueDate: '', resourceLink: '', estimatedTime: '' });
  const [isSendingAssignment, setIsSendingAssignment] = useState(false);

  // Toast State
  const [toastMessage, setToastMessage] = useState<{ text: string, type: 'success' | 'error' } | null>(null);

  const showToast = (text: string, type: 'success' | 'error' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Auto-update to 'viewed' when HR selects an 'applied' applicant
  useEffect(() => {
    if (selectedApplicant && selectedApplicant.status === 'applied') {
      updateStatus(selectedApplicant.id, 'viewed', 10);
    }
  }, [selectedApplicantId, selectedApplicant?.status]);

  const handleSaveNote = async () => {
    if (!selectedApplicantId || !noteText.trim()) return;
    try {
      await addApplicantNote(selectedApplicantId, noteText);
      setNoteText('');
      showToast('Note saved successfully!');
    } catch (err: any) {
      showToast('Failed to save note: ' + err.message, 'error');
    }
  };

  const handleUpdateNote = async (index: number) => {
    if (!selectedApplicantId || !editingNoteText.trim()) return;
    try {
      await editApplicantNote(selectedApplicantId, index, editingNoteText);
      setEditingNoteIndex(null);
      setEditingNoteText('');
      showToast('Note updated successfully!');
    } catch (err: any) {
      showToast('Failed to update note: ' + err.message, 'error');
    }
  };

  const handleDeleteNote = async (index: number) => {
    if (!selectedApplicantId) return;
    if (!window.confirm('Are you sure you want to delete this note?')) return;
    try {
      await deleteApplicantNote(selectedApplicantId, index);
      showToast('Note deleted successfully!');
    } catch (err: any) {
      showToast('Failed to delete note: ' + err.message, 'error');
    }
  };

  const handleRate = async (rating: number) => {
    if (!selectedApplicantId) return;
    try {
      await rateApplicant(selectedApplicantId, rating);
    } catch (err: any) {
      showToast('Failed to update rating: ' + err.message, 'error');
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
      showToast('Failed to update applicant status: ' + err.message, 'error');
    }
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDownloadResume = async (e: React.MouseEvent, applicant: any) => {
    e.preventDefault();
    const url = applicant.resumeUrl || applicant.resume?.resumeBase64;
    const filename = applicant.resumeFileName || 'Candidate_Resume.pdf';

    try {
      if (url && url.startsWith('data:')) {
        try {
          const parts = url.split(',');
          const mimeMatch = parts[0].match(/:(.*?);/);
          const mimeType = mimeMatch ? mimeMatch[1] : 'application/octet-stream';
          const b64Data = parts[1];
          const byteCharacters = atob(b64Data);
          const byteNumbers = new Array(byteCharacters.length);
          for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);
          }
          const byteArray = new Uint8Array(byteNumbers);
          const blob = new Blob([byteArray], { type: mimeType });
          const blobUrl = window.URL.createObjectURL(blob);
          
          const link = document.createElement('a');
          link.href = blobUrl;
          link.download = filename;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          window.URL.revokeObjectURL(blobUrl);
        } catch (downloadErr) {
          console.error("Base64 blob download failed, falling back to direct data URL", downloadErr);
          const link = document.createElement('a');
          link.href = url;
          link.download = filename;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        }
      } else if (url) {
        try {
          const response = await fetch(url);
          const blob = await response.blob();
          const blobUrl = window.URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = blobUrl;
          link.download = filename;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          window.URL.revokeObjectURL(blobUrl);
        } catch (fetchErr) {
          console.warn("Direct fetch download failed, opening URL in new tab:", fetchErr);
          window.open(url, '_blank');
        }
      } else {
        // Fallback: Generate a clean PDF resume from profile data
        const doc = new jsPDF();
        let yPos = 20;

        // Helper
        const addSection = (title: string, content: string) => {
          doc.setFontSize(14);
          doc.setFont("helvetica", "bold");
          doc.setTextColor(0, 150, 80); // Emerald-ish color
          doc.text(title, 20, yPos);
          yPos += 8;

          doc.setFontSize(11);
          doc.setFont("helvetica", "normal");
          doc.setTextColor(50, 50, 50);

          const splitText = doc.splitTextToSize(content, 170);
          doc.text(splitText, 20, yPos);
          yPos += (splitText.length * 6) + 10;

          if (yPos > 280) {
            doc.addPage();
            yPos = 20;
          }
        };

        // Header
        doc.setFontSize(24);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(20, 20, 20);
        doc.text(applicant.name || 'Candidate Name', 20, yPos);
        yPos += 10;

        doc.setFontSize(11);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(100, 100, 100);
        doc.text(`Email: ${applicant.email || 'N/A'} | Phone: ${applicant.phone || 'N/A'} | Location: ${applicant.location || 'N/A'}`, 20, yPos);
        yPos += 15;

        // Skills
        const skillsText = (applicant.skills || []).join(', ') || 'Not specified';
        addSection("SKILLS", skillsText);

        // Experience
        const expText = (applicant.experience || []).map((exp: any) =>
          `${exp.title || exp.role} at ${exp.company}\nDuration: ${exp.duration || exp.period}\n${exp.description || ''}`
        ).join('\n\n') || 'Not specified';
        addSection("EXPERIENCE", expText);

        // Education
        const eduText = (applicant.education || []).map((edu: any) =>
          `${edu.degree} from ${edu.school} (Class of ${edu.year})`
        ).join('\n') || 'Not specified';
        addSection("EDUCATION", eduText);

        doc.save(filename.endsWith('.pdf') ? filename : `${filename}.pdf`);
      }
    } catch (error) {
      console.error("Download failed, opening in new tab", error);
      if (url) window.open(url, '_blank');
    }
  };

  const filteredApplicants = applications.filter(a => a.status === activeStatus);

  // ── Suggested Candidates (ML Match) ──────────────────────────────────────
  const activeJob = jobs.find(j => j.id === selectedJobId) || jobs[0];
  const suggestedCandidates = (activeJob && allUsers)
    ? getCandidateMatches(activeJob, allUsers).filter(m => !applications.some(a => a.userId === m.user.id && a.jobId === activeJob.id))
    : [];

  // Helper to format years of experience safely
  const formatYearsOfExp = (val: string | null | undefined): string => {
    if (!val) return 'Not provided';
    const clean = val.trim();
    if (clean === 'One year Present') return '1 Year';
    if (clean.toLowerCase().includes('present')) {
      const match = clean.match(/(\d+)\s*years?/i);
      if (match) return `${match[1]} Years`;
      const matchOne = clean.match(/one\s*year/i);
      if (matchOne) return '1 Year';
      return '1 Year';
    }
    return clean;
  };

  // Helper to format CTC safely with currency symbol and LPA suffix
  const formatCTC = (val: string | number | undefined | null): string => {
    if (val === undefined || val === null || val === '' || String(val).toUpperCase() === 'N/A') return 'Not Specified';
    const num = Number(val);
    if (isNaN(num) || num <= 0) return String(val);
    if (num >= 50000) {
      const lpa = num / 100000;
      return `₹${Number(lpa.toFixed(1))} LPA`;
    }
    return `₹${num} LPA`;
  };

  // Safe Profile Values with Fallbacks
  const nameValue = selectedUser?.name || selectedApplicant?.name || '';
  const emailValue = selectedUser?.email || selectedApplicant?.email || '';
  const phoneValue = selectedUser?.phone || selectedApplicant?.phone || 'N/A';
  const locationValue = selectedUser?.location || selectedApplicant?.location || 'Not Specified';
  const titleValue = selectedUser?.headline || selectedApplicant?.currentTitle || 'Professional';
  const linkedinValue = selectedUser?.linkedin || selectedUser?.linkedinUrl || selectedApplicant?.linkedinUrl || '';
  const portfolioValue = selectedUser?.portfolio || selectedUser?.portfolioUrl || selectedApplicant?.portfolioUrl || '';
  const noticePeriodValue = selectedUser?.noticePeriod || selectedApplicant?.noticePeriod || 'Immediate';
  
  // Current CTC parsing
  const rawCurrentSalary = selectedUser?.currentSalary !== undefined ? selectedUser.currentSalary : selectedApplicant?.currentSalary;
  const currentSalaryValue = formatCTC(rawCurrentSalary);

  // Expected CTC parsing
  const rawExpectedSalary = selectedUser?.expectedSalary !== undefined ? selectedUser.expectedSalary : selectedApplicant?.expectedSalary;
  const expectedSalaryValue = formatCTC(rawExpectedSalary);

  const workModeValue = selectedUser?.workModePreference || selectedUser?.preferredWorkMode || selectedApplicant?.workModePreference || 'Remote';
  const languagesValue = selectedUser?.languageProficiency || selectedApplicant?.languageProficiency || 'Not Specified';

  // Resume and professional history fallbacks
  const resumeFileNameValue = selectedUser?.resume?.resumeFileName || selectedApplicant?.resumeFileName || '';
  const resumeUrlValue = selectedUser?.resume?.resumeUrl || selectedUser?.resume?.resumeBase64 || selectedApplicant?.resumeUrl || selectedApplicant?.resume?.resumeBase64 || '';
  const skillsValue = selectedUser?.resume?.skills || selectedApplicant?.skills || [];
  const experienceValue = selectedUser?.resume?.experience || selectedApplicant?.experience || [];
  const educationValue = selectedUser?.resume?.education || selectedApplicant?.education || [];
  const projectsValue = selectedUser?.resume?.projects || selectedApplicant?.projects || [];
  const certificationsValue = selectedUser?.resume?.certifications || selectedApplicant?.certifications || [];
  
  const yearsOfExpValue = formatYearsOfExp(selectedApplicant?.yearsOfExperience || selectedUser?.resume?.experience?.[0]?.period || selectedUser?.seekerVerificationDetails?.latestExperience?.duration);

  return (
    <div className="space-y-6">
      {/* Job Selector for Filtering/Matching */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-3">
        <div className="flex items-center gap-3 relative">
          <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-lg shadow-emerald-500/20 overflow-hidden border border-emerald-500/50">
            {activeJob?.companyLogo ? (
              <img src={activeJob.companyLogo} alt="Logo" className="w-full h-full object-contain p-1.5 bg-white" />
            ) : (
              <Briefcase size={20} />
            )}
          </div>
          
          <div className="relative">
            <button
              onClick={() => setShowJobDropdown(!showJobDropdown)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors group max-w-[200px] sm:max-w-none"
            >
              <h2 className="text-base sm:text-lg md:text-xl font-black text-slate-900 dark:text-white truncate">
                {jobs.find(j => j.id === selectedJobId)?.title || "All Active Jobs"}
              </h2>
              <ChevronDown 
                size={18} 
                className={cn(
                  "text-slate-400 transition-transform duration-300 shrink-0",
                  showJobDropdown && "rotate-180"
                )} 
              />
            </button>

            <AnimatePresence>
              {showJobDropdown && (
                <>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setShowJobDropdown(false)}
                    className="fixed inset-0 z-40"
                  />
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute top-full left-0 mt-2 w-72 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-2xl z-50 overflow-hidden"
                  >
                    <div className="p-2 space-y-1">
                      <button
                        onClick={() => {
                          setSelectedJobId('');
                          setShowJobDropdown(false);
                        }}
                        className={cn(
                          "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all",
                          selectedJobId === '' 
                            ? "bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400"
                            : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                        )}
                      >
                        <div className={cn(
                          "w-1.5 h-1.5 rounded-full",
                          selectedJobId === '' ? "bg-emerald-500" : "bg-slate-300 dark:bg-slate-700"
                        )} />
                        All Active Jobs
                      </button>
                      
                      {jobs.map(job => (
                        <button
                          key={job.id}
                          onClick={() => {
                            setSelectedJobId(job.id);
                            setShowJobDropdown(false);
                          }}
                          className={cn(
                            "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all text-left",
                            selectedJobId === job.id 
                              ? "bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400"
                              : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                          )}
                        >
                          <div className={cn(
                            "w-1.5 h-1.5 rounded-full",
                            selectedJobId === job.id ? "bg-emerald-500" : "bg-slate-300 dark:bg-slate-700"
                          )} />
                          {job.title}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>
        </div>
      </div>
      {/* Status Tabs - Reverted to individual button style but responsive */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 scroll-smooth">
        {columns.map((status) => (
          <button
            key={status.id}
            onClick={() => setActiveStatus(status.id)}
            className={`flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold whitespace-nowrap transition-all border shrink-0 ${activeStatus === status.id
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-lg shadow-emerald-600/20'
                : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
          >
            <div className={`w-2 h-2 rounded-full ${activeStatus === status.id ? 'bg-white' : status.color}`} />
            {status.label}
            <span className={`text-[10px] px-2 py-0.5 rounded-full ${activeStatus === status.id ? 'bg-white/20' : 'bg-slate-50 dark:bg-slate-800'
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

                <div className="flex flex-wrap items-center justify-end pt-4 sm:pt-5 border-t border-slate-50 dark:border-slate-800 gap-3">
                  <div className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-bold text-[10px] sm:text-xs group-hover:translate-x-1 transition-transform">
                    View
                    <ChevronRight size={14} sm:size={16} />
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
                      {nameValue?.[0] || '?'}
                    </div>
                    <div>
                      <div className="flex items-center gap-3">
                        <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white flex-shrink-0">{nameValue}</h2>
                        {(selectedApplicant.status === 'applied' || selectedApplicant.status === 'viewed') && (
                          <Badge icon={null} className="bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border-emerald-100 dark:border-emerald-800 text-[10px] md:text-xs whitespace-nowrap">
                            {selectedApplicant.matchScore}% Match
                          </Badge>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-3 mt-1">
                        <p className="text-slate-500 dark:text-slate-400 font-medium text-sm md:text-base">{emailValue}</p>
                        <Badge className="bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-800/50 px-2 py-0.5 text-[10px] flex items-center gap-1.5 whitespace-nowrap">
                          Verified Candidate
                        </Badge>
                      </div>
                      {titleValue && (
                        <p className="text-emerald-600 dark:text-emerald-400 font-bold text-sm mt-1 flex items-center gap-1.5">
                          <Briefcase size={14} />
                          {titleValue}
                        </p>
                      )}

                      <div className="flex items-center gap-4 mt-4">
                        <div className="flex flex-wrap gap-4 md:gap-6">
                          {linkedinValue && (
                            <a href={linkedinValue.startsWith('http') ? linkedinValue : `https://${linkedinValue}`}
                              target="_blank" rel="noreferrer"
                              className="text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors flex items-center gap-1.5 font-medium text-sm"
                              title="LinkedIn Profile">
                              <ExternalLink size={18} />
                              <span>LinkedIn</span>
                            </a>
                          )}
                          {portfolioValue && (
                            <a href={portfolioValue.startsWith('http') ? portfolioValue : `https://${portfolioValue}`}
                              target="_blank" rel="noreferrer"
                              className="text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors flex items-center gap-1.5 font-medium text-sm"
                              title="Portfolio / GitHub">
                              <Link size={18} />
                              <span>Portfolio</span>
                            </a>
                          )}
                          <a href={`mailto:${emailValue}`} className="text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors flex items-center gap-1.5 font-medium text-sm">
                            <Mail size={18} />
                            <span>Email</span>
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedApplicantId(null)}
                    className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors shrink-0"
                  >
                    <XCircle size={24} className="text-slate-400 dark:text-slate-500" />
                  </button>
                </div>

                {/* Interview Phase Guidance */}
                {selectedApplicant.status === 'interview' && (
                  <div className="mb-8 p-4 bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-800/30 rounded-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-4">
                    <div className="w-10 h-10 rounded-full bg-amber-600 text-white flex items-center justify-center shadow-lg shadow-amber-500/20 shrink-0">
                      <Calendar size={20} />
                    </div>
                    <div>
                      <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-widest">Interview Phase Active</h4>
                      <p className="text-[11px] text-amber-700 dark:text-amber-400 font-bold uppercase mt-0.5 leading-relaxed">
                        Manage scheduling, meeting links, and candidate evaluations in the main <span className="underline decoration-2 underline-offset-4 font-black">"Interviews"</span> tab in Header
                      </p>
                    </div>
                  </div>
                )}

                {/* Progress Control removed as per user request */}

                {/* Technical Assignment Section */}
                {(selectedApplicant.status === 'shortlisted' || selectedApplicant.status === 'assignment') && (
                  <Card className="p-4 sm:p-6 border-orange-100 dark:border-orange-900/30 bg-orange-50/30 dark:bg-orange-900/10 rounded-xl mb-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-sm font-bold text-orange-700 dark:text-orange-400 uppercase tracking-wider flex items-center gap-2">
                        <ClipboardList size={16} /> Technical Assignment
                      </h3>
                      {selectedApplicant.assignment ? (
                        <span className={`text-[10px] font-black uppercase px-2 py-1 rounded-full ${selectedApplicant.assignment.status === 'submitted' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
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
                        <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
                          {selectedApplicant.assignment.dueDate && (
                            <div className="flex items-center gap-1.5 text-slate-500">
                              <Clock size={14} className="text-orange-500" />
                              <span>Due: {selectedApplicant.assignment.dueDate}</span>
                            </div>
                          )}
                          {selectedApplicant.assignment.estimatedTime && (
                            <div className="flex items-center gap-1.5 text-slate-500">
                              <Briefcase size={14} className="text-emerald-500" />
                              <span>Time: {selectedApplicant.assignment.estimatedTime}</span>
                            </div>
                          )}
                        </div>
                        {selectedApplicant.assignment.resourceLink && (
                          <div className="pt-2">
                            <a
                              href={selectedApplicant.assignment.resourceLink.startsWith('http') ? selectedApplicant.assignment.resourceLink : `https://${selectedApplicant.assignment.resourceLink}`}
                              target="_blank"
                              rel="noreferrer"
                              className="text-xs font-bold text-emerald-600 hover:underline flex items-center gap-1.5"
                            >
                              <Link size={12} /> View Starter Resource
                            </a>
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
                    <p className="font-bold text-slate-900 dark:text-white text-xs md:text-sm">{yearsOfExpValue}</p>
                  </div>
                  <div className="p-3 md:p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800/50">
                    <p className="text-[9px] md:text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider mb-1">Notice Period</p>
                    <p className="font-bold text-slate-900 dark:text-white text-xs md:text-sm">{noticePeriodValue}</p>
                  </div>
                  <div className="p-3 md:p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800/50">
                    <p className="text-[9px] md:text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider mb-1">Current CTC</p>
                    <p className="font-bold text-slate-900 dark:text-white text-xs md:text-sm">
                      {currentSalaryValue}
                    </p>
                  </div>
                  <div className="p-3 md:p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800/50">
                    <p className="text-[9px] md:text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider mb-1">Expected CTC</p>
                    <p className="font-bold text-emerald-600 dark:text-emerald-400 text-xs md:text-sm">
                      {expectedSalaryValue}
                    </p>
                  </div>
                  <div className="p-3 md:p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800/50">
                    <p className="text-[9px] md:text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider mb-1">Work Mode</p>
                    <p className="font-bold text-indigo-600 dark:text-indigo-400 text-xs md:text-sm">{workModeValue}</p>
                  </div>
                  <div className="p-3 md:p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800/50">
                    <p className="text-[9px] md:text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider mb-1">Languages</p>
                    <p className="font-bold text-slate-900 dark:text-white text-xs md:text-sm">{languagesValue}</p>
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
                    <p className="font-bold text-slate-900 dark:text-white text-xs md:text-sm">{locationValue}</p>
                  </div>
                </div>

                <div className="space-y-8 md:space-y-10">

                  <section>
                    <h3 className="text-base md:text-lg font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                      <Award size={20} className="text-emerald-600" />
                      Skills & Expertise
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {skillsValue && skillsValue.length > 0 ? (
                        skillsValue.map((skill: string, i: number) => (
                          <span key={i} className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold rounded-xl">
                            {skill}
                          </span>
                        ))
                      ) : (
                        <p className="text-xs text-slate-400 italic">No skills specified</p>
                      )}
                    </div>
                  </section>

                  {experienceValue && experienceValue.length > 0 && typeof experienceValue !== 'string' && (
                    <section>
                      <h3 className="text-base md:text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                        <TrendingUp size={20} className="text-emerald-600" />
                        Employment History
                      </h3>
                      <div className="space-y-4">
                        {experienceValue.map((exp: any, i: number) => (
                          <div key={i} className="relative pl-6 pb-2 border-l-2 border-slate-100 dark:border-slate-800 last:border-0 last:pb-0">
                            <div className="absolute left-[-9px] top-0 w-4 h-4 rounded-full bg-white dark:bg-slate-900 border-2 border-emerald-500" />
                            <div className="flex flex-col md:flex-row md:justify-between items-start mb-1 gap-1">
                              <div>
                                <h4 className="text-sm font-bold text-slate-900 dark:text-white flex flex-wrap items-center gap-2">
                                  {exp.title || exp.role}
                                  {exp.employmentType && (
                                    <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-[9px] text-slate-500 rounded-md font-medium uppercase tracking-wider">{exp.employmentType}</span>
                                  )}
                                </h4>
                                <div className="flex flex-wrap items-center gap-2 mt-0.5">
                                  <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400">{exp.company}</p>
                                  {(exp.location || exp.locationType) && (
                                    <p className="text-[10px] text-slate-400 font-medium">
                                      • {exp.location}{exp.location && exp.locationType ? ' (' + exp.locationType + ')' : exp.locationType}
                                    </p>
                                  )}
                                </div>
                              </div>
                              <span className="text-[10px] font-bold text-slate-400 uppercase bg-slate-50 dark:bg-slate-800/50 px-2 py-1 rounded-lg text-right mt-1 md:mt-0 whitespace-nowrap">
                                {exp.startDate && exp.endDate ? `${exp.startDate} - ${exp.endDate}` : (exp.duration || exp.period)}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mt-2">{exp.description}</p>
                            {exp.skills && exp.skills.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 mt-2.5">
                                {exp.skills.map((skill: string, j: number) => (
                                  <span key={j} className="text-[9px] px-2 py-0.5 bg-emerald-50 dark:bg-emerald-900/10 text-emerald-600 dark:text-emerald-400 rounded-md border border-emerald-100/50 dark:border-emerald-800/30">
                                    {skill}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </section>
                  )}

                  {educationValue && educationValue.length > 0 && (
                    <section>
                      <h3 className="text-base md:text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                        <GraduationCap size={20} className="text-emerald-600" />
                        Education
                      </h3>
                      <div className="space-y-4">
                        {educationValue.map((edu: any, i: number) => (
                          <div key={i} className="relative pl-6 pb-2 border-l-2 border-slate-100 dark:border-slate-800 last:border-0 last:pb-0">
                            <div className="absolute left-[-9px] top-0 w-4 h-4 rounded-full bg-white dark:bg-slate-900 border-2 border-emerald-500" />
                            <div className="flex flex-col md:flex-row md:justify-between items-start mb-1 gap-1">
                              <div>
                                <h4 className="text-sm font-bold text-slate-900 dark:text-white">{edu.degree}</h4>
                                <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400">{edu.school}</p>
                              </div>
                              <span className="text-[10px] font-bold text-slate-400 uppercase bg-slate-50 dark:bg-slate-800/50 px-2 py-1 rounded-lg text-right mt-1 md:mt-0 whitespace-nowrap">
                                {edu.startDate && edu.completionDate
                                  ? `${edu.startDate} - ${edu.completionDate}`
                                  : edu.year
                                  ? `Class of ${edu.year}`
                                  : ''}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}

                  {projectsValue && projectsValue.length > 0 && typeof projectsValue !== 'string' && (
                    <section>
                      <h3 className="text-base md:text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                        <Zap size={20} className="text-emerald-600" />
                        Key Projects
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {projectsValue.map((proj: any, i: number) => (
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

                  {certificationsValue && certificationsValue.length > 0 && typeof certificationsValue !== 'string' && (
                    <section>
                      <h3 className="text-base md:text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                        <Award size={20} className="text-emerald-600" />
                        Certifications
                      </h3>
                      <div className="space-y-3">
                        {certificationsValue.map((cert: any, i: number) => (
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
                      <Link size={20} className="text-emerald-600" />
                      Contact & Documents
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-700">
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Resume File</p>
                        {resumeFileNameValue || resumeUrlValue ? (
                          <div className="flex flex-wrap items-center gap-3 mt-1">
                            <button
                              onClick={(e) => handleDownloadResume(e, { ...selectedApplicant, resumeFileName: resumeFileNameValue, resumeUrl: resumeUrlValue })}
                              className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1.5 cursor-pointer bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-3 py-1.5 rounded-xl transition-all hover:shadow-sm"
                              title="Download Resume File"
                            >
                              <Download size={13} />
                              Download
                            </button>
                            <button
                              onClick={(e) => {
                                e.preventDefault();
                                const url = resumeUrlValue;
                                if (url) {
                                  if (url.startsWith('data:')) {
                                    const win = window.open();
                                    win?.document.write(`<iframe src="${url}" frameborder="0" style="border:0; top:0px; left:0px; bottom:0px; right:0px; width:100%; height:100%;" allowfullscreen></iframe>`);
                                  } else {
                                    window.open(url, '_blank');
                                  }
                                }
                              }}
                              className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1.5 cursor-pointer bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-3 py-1.5 rounded-xl transition-all hover:shadow-sm"
                              title="View Resume in New Tab"
                            >
                              <Eye size={13} />
                              View
                            </button>
                          </div>
                        ) : (
                          <p className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2 opacity-60">
                            <FileText size={14} className="text-slate-400" />
                            No resume link provided
                          </p>
                        )}
                      </div>
                      <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-700">
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Phone</p>
                        {phoneValue && phoneValue !== 'N/A' ? (
                          <a href={`tel:${phoneValue}`} className="text-sm font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-2 transition-colors">
                            <Phone size={14} />
                            {phoneValue}
                          </a>
                        ) : (
                          <p className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2 opacity-60">
                            <Phone size={14} className="text-slate-400" />
                            Not provided
                          </p>
                        )}
                      </div>
                      <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-700">
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Location</p>
                        <p className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                          <MapPin size={14} className="text-emerald-600" />
                          {locationValue}
                        </p>
                      </div>
                    </div>
                  </section>


                  {/* Screening Answers Section */}
                  {selectedApplicant.screeningAnswers && selectedApplicant.screeningAnswers.length > 0 && (
                    <section>
                      <h3 className="text-base md:text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                        <HelpCircle size={20} className="text-emerald-600" />
                        Screening Answers
                      </h3>
                      <div className="space-y-3">
                        {selectedApplicant.screeningAnswers.map((ans: any, idx: number) => (
                          <div key={idx} className={`p-4 rounded-2xl border ${ans.isKnockout ? 'border-red-100 bg-red-50/30 dark:border-red-900/20 dark:bg-red-900/5' : 'border-slate-100 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-800/30'
                            }`}>
                            <div className="flex justify-between items-start gap-4 mb-2">
                              <p className="text-xs font-bold text-slate-900 dark:text-white flex-1">{ans.question}</p>
                              {ans.isKnockout && (
                                <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 flex items-center gap-1 shrink-0">
                                  <Check size={9} /> Required Qualification
                                </span>
                              )}
                            </div>
                            <p className={`text-sm font-bold ${ans.answer === 'No' && ans.isKnockout ? 'text-red-500' : 'text-emerald-600 dark:text-emerald-400'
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

                  {/* AI Insights Section (Visual Score - Minimal) */}
                  {(selectedApplicant.status === 'applied' || selectedApplicant.status === 'viewed') && (
                    <section className="p-4 bg-emerald-50/50 dark:bg-emerald-900/10 rounded-2xl border border-emerald-100/50 dark:border-emerald-800/30 flex items-center justify-between gap-4 mb-6">
                      <div className="flex items-center gap-4">
                        <div className="relative w-14 h-14 flex items-center justify-center bg-white dark:bg-slate-900 rounded-full shadow-sm border-[4px] border-emerald-50 dark:border-emerald-900/20 shrink-0">
                          <svg className="absolute inset-0 w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                            <circle cx="50" cy="50" r="46" stroke="currentColor" strokeWidth="8" fill="none" className="text-emerald-50 dark:text-emerald-900/20" />
                            <circle cx="50" cy="50" r="46" stroke="currentColor" strokeWidth="8" fill="none" strokeDasharray="289.026" strokeDashoffset={289.026 * (1 - (selectedApplicant.matchScore || 0) / 100)} className="transition-all duration-1000 text-emerald-500" />
                          </svg>
                          <div className="relative flex flex-col items-center">
                            <span className="text-[15px] font-black text-emerald-600 dark:text-emerald-400 leading-none">{selectedApplicant.matchScore || 0}%</span>
                          </div>
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                            <Brain size={14} className="text-emerald-600" /> Shortlist Match Percentage
                          </h3>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                            Candidate meets {selectedApplicant.matchScore || 0}% of the required criteria for shortlisting.
                          </p>
                        </div>
                      </div>
                      <div>
                        <div className="hidden sm:inline-flex items-center px-3 py-1.5 bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold uppercase tracking-wider rounded-lg shadow-sm border border-emerald-100 dark:border-emerald-800/50">
                          {selectedApplicant.matchScore >= 75 ? 'Highly Recommended' : selectedApplicant.matchScore >= 50 ? 'Average Match' : 'Weak Match'}
                        </div>
                      </div>
                    </section>
                  )}

                  <section>
                    <h3 className="text-base md:text-lg font-bold text-slate-900 dark:text-white mb-3 md:mb-4">Internal Notes</h3>

                    {/* Display existing notes */}
                    {selectedApplicant.notes && Array.isArray(selectedApplicant.notes) && selectedApplicant.notes.length > 0 && (
                      <div className="mb-6 space-y-3">
                        {selectedApplicant.notes.map((note: any, index: number) => (
                          <div key={index} className="p-4 bg-emerald-50/50 dark:bg-emerald-900/10 border border-emerald-100/50 dark:border-emerald-800/30 rounded-xl group relative">
                            {editingNoteIndex === index ? (
                              <div className="space-y-3">
                                <textarea
                                  className="w-full p-3 bg-white dark:bg-slate-800 border border-emerald-200 dark:border-emerald-700 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 min-h-[80px] text-sm dark:text-slate-200 resize-y"
                                  value={editingNoteText}
                                  onChange={(e) => setEditingNoteText(e.target.value)}
                                />
                                <div className="flex items-center justify-end gap-2">
                                  <button
                                    onClick={() => {
                                      setEditingNoteIndex(null);
                                      setEditingNoteText('');
                                    }}
                                    className="px-3 py-1.5 text-xs font-bold text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
                                  >
                                    Cancel
                                  </button>
                                  <button
                                    onClick={() => handleUpdateNote(index)}
                                    disabled={!editingNoteText.trim()}
                                    className="px-3 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg disabled:opacity-50 transition-colors"
                                  >
                                    Save Changes
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <>
                                <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">{note.text}</p>
                                <div className="flex items-center justify-between mt-3">
                                  <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-500 uppercase tracking-wider flex items-center gap-1.5">
                                    {note.authorName} {note.editedAt && <span className="opacity-60 lowercase font-normal">(edited)</span>}
                                  </span>
                                  <span className="text-[10px] text-slate-400">
                                    {note.editedAt?.toDate
                                      ? new Date(note.editedAt.toDate()).toLocaleDateString()
                                      : note.createdAt?.toDate
                                        ? new Date(note.createdAt.toDate()).toLocaleDateString()
                                        : 'Just now'}
                                  </span>
                                </div>
                                <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                                  <button
                                    onClick={() => {
                                      setEditingNoteIndex(index);
                                      setEditingNoteText(note.text);
                                    }}
                                    className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-md transition-colors"
                                    title="Edit Note"
                                  >
                                    <Pencil size={14} />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteNote(index)}
                                    className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition-colors"
                                    title="Delete Note"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              </>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-3 md:mb-4">Add a new note</p>
                    <textarea
                      className="w-full p-4 md:p-6 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-2xl md:rounded-[2rem] outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 min-h-[120px] md:min-h-[150px] text-sm md:text-base dark:text-slate-200 resize-y"
                      placeholder="Type your note here... (only visible to HR team)"
                      value={noteText}
                      onChange={(e) => setNoteText(e.target.value)}
                    />
                    <div className="flex justify-end mt-3 md:mt-4">
                      <button
                        onClick={handleSaveNote}
                        disabled={!noteText.trim()}
                        className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        Save Note
                      </button>
                    </div>
                  </section>
                </div>

                <div className="sticky bottom-0 bg-white dark:bg-slate-900 pt-6 pb-24 md:pb-8 border-t border-slate-200 dark:border-slate-800 mt-10 flex flex-wrap gap-3 md:gap-4 transition-colors duration-200">
                  {selectedApplicant.status === 'applied' || selectedApplicant.status === 'viewed' ? (
                    <Button
                      variant="secondary"
                      className="flex-1 py-3 md:py-4 rounded-xl md:rounded-2xl font-bold text-sm md:text-base"
                      onClick={() => {
                        updateStatus(selectedApplicant.id, 'shortlisted', 40);
                        showToast('Candidate shortlisted!');
                        setSelectedApplicantId(null);
                      }}
                    >
                      Shortlist
                    </Button>
                  ) : selectedApplicant.status === 'shortlisted' ? (
                    <Button
                      variant="secondary"
                      className="flex-1 py-3 md:py-4 rounded-xl md:rounded-2xl font-bold text-sm md:text-base bg-emerald-600 hover:bg-emerald-700 !text-white"
                      onClick={() => setShowAssignmentModal(true)}
                    >
                      Send Assignment
                    </Button>
                  ) : selectedApplicant.status === 'assignment' ? (
                    <Button
                      variant="secondary"
                      className="flex-1 py-3 md:py-4 rounded-xl md:rounded-2xl font-bold text-sm md:text-base bg-emerald-600 hover:bg-emerald-700 !text-white"
                      disabled={selectedApplicant.assignment?.status !== 'submitted' && selectedApplicant.assignment?.status !== 'reviewed'}
                      onClick={() => {
                        updateStatus(selectedApplicant.id, 'interview', 80);
                        showToast('Interview stage started!');
                        setSelectedApplicantId(null);
                      }}
                    >
                      {selectedApplicant.assignment?.status === 'submitted' || selectedApplicant.assignment?.status === 'reviewed'
                        ? 'Schedule Interview'
                        : 'Awaiting Assignment...'}
                    </Button>
                  ) : selectedApplicant.status === 'interview' ? (
                    <div className="w-full p-4 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 rounded-xl text-center font-bold text-sm">
                      Interview in Progress
                    </div>
                  ) : selectedApplicant.status === 'offer' ? (
                    <div className="w-full p-4 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 rounded-xl text-center font-bold">
                      Offer Sent to Candidate
                    </div>
                  ) : null}

                  {selectedApplicant.status !== 'rejected' &&
                    selectedApplicant.status !== 'offer' &&
                    selectedApplicant.status !== 'interview' && (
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
              className="relative w-full max-w-4xl max-h-[90vh] bg-white dark:bg-slate-900 rounded-3xl shadow-2xl overflow-hidden flex flex-col"
            >
              {/* Header - Fixed at top */}
              <div className="px-6 md:px-10 py-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-white dark:bg-slate-900 z-10 shrink-0">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center">
                    <ClipboardList size={24} className="text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">Send Technical Assignment</h3>
                    <p className="text-sm text-slate-400">To: {selectedApplicant.name}</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowAssignmentModal(false)}
                  className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
                >
                  <XCircle size={24} className="text-slate-300 hover:text-slate-500" />
                </button>
              </div>

              {/* Body - Scrollable */}
              <div className="px-6 md:px-10 py-8 space-y-8 overflow-y-auto custom-scrollbar flex-1">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Assignment Title *</label>
                  <input
                    value={assignmentForm.title}
                    onChange={(e) => setAssignmentForm(f => ({ ...f, title: e.target.value }))}
                    placeholder="e.g. Build a REST API in Node.js"
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/30 text-sm dark:text-white transition-all"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Task Description *</label>
                  <textarea
                    value={assignmentForm.description}
                    onChange={(e) => setAssignmentForm(f => ({ ...f, description: e.target.value }))}
                    rows={8}
                    placeholder="Describe the scope, objectives, and expected deliverables..."
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/30 text-sm dark:text-white transition-all resize-none"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Due Date *</label>
                    <input
                      type="date"
                      value={assignmentForm.dueDate}
                      onChange={(e) => setAssignmentForm(f => ({ ...f, dueDate: e.target.value }))}
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/30 text-sm dark:text-white transition-all"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Resource / Starter Code Link *</label>
                    <input
                      value={assignmentForm.resourceLink}
                      onChange={(e) => setAssignmentForm(f => ({ ...f, resourceLink: e.target.value }))}
                      placeholder="GitHub Repo, Drive Link..."
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/30 text-sm dark:text-white transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Estimated Time to Complete</label>
                  <input
                    value={assignmentForm.estimatedTime}
                    onChange={(e) => setAssignmentForm(f => ({ ...f, estimatedTime: e.target.value }))}
                    placeholder="e.g. 3-4 Hours, 2 Days..."
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/30 text-sm dark:text-white transition-all"
                  />
                </div>
              </div>

              {/* Footer - Fixed at bottom */}
              <div className="px-6 md:px-10 py-6 border-t border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-800/20 shrink-0">
                <button
                  disabled={!assignmentForm.title || !assignmentForm.description || !assignmentForm.dueDate || !assignmentForm.resourceLink || isSendingAssignment}
                  onClick={async () => {
                    if (!assignmentForm.title || !assignmentForm.description || !assignmentForm.dueDate || !assignmentForm.resourceLink) return;
                    setIsSendingAssignment(true);
                    try {
                      await sendAssignment(selectedApplicant.id, assignmentForm);
                      updateStatus(selectedApplicant.id, 'assignment', 60);
                      showToast('Assignment sent successfully!');
                      setShowAssignmentModal(false);
                      setSelectedApplicantId(null);
                      setAssignmentForm({ title: '', description: '', dueDate: '', resourceLink: '', estimatedTime: '' });
                    } catch (e: any) {
                      showToast('Failed to send assignment: ' + e.message, 'error');
                    } finally {
                      setIsSendingAssignment(false);
                    }
                  }}
                  className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-500/20"
                >
                  <Send size={18} />
                  {isSendingAssignment ? 'Sending...' : 'Send Assignment to Candidate'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Global Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9, x: '-50%' }}
            animate={{ opacity: 1, y: 0, scale: 1, x: '-50%' }}
            exit={{ opacity: 0, y: 20, scale: 0.9, x: '-50%' }}
            className={`fixed bottom-8 left-1/2 z-[100] px-5 py-3.5 rounded-full shadow-2xl flex items-center gap-3 whitespace-nowrap border ${toastMessage.type === 'error'
              ? 'bg-red-50 text-red-600 border-red-200 dark:bg-red-900/90 dark:text-red-100 dark:border-red-800'
              : 'bg-slate-900 text-white border-slate-700 dark:bg-white dark:text-slate-900 dark:border-slate-200'
              }`}
          >
            {toastMessage.type === 'error' ? (
              <XCircle size={18} className="shrink-0" />
            ) : (
              <CheckCheck size={18} className="text-emerald-500 shrink-0" />
            )}
            <span className="font-bold text-sm">{toastMessage.text}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
