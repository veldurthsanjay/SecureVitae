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
  X,
  Search,
  SlidersHorizontal,
  Trello,
  List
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

const columns: { id: RealtimeApplication['status'], label: string, color: string, colorBg: string }[] = [
  { id: 'applied', label: 'Applied', color: 'bg-blue-500', colorBg: 'bg-blue-500/10' },
  { id: 'viewed', label: 'Viewed', color: 'bg-amber-500', colorBg: 'bg-amber-500/10' },
  { id: 'shortlisted', label: 'Shortlisted', color: 'bg-indigo-500', colorBg: 'bg-indigo-500/10' },
  { id: 'assignment', label: 'Assignment', color: 'bg-orange-500', colorBg: 'bg-orange-500/10' },
  { id: 'interview', label: 'Interview', color: 'bg-purple-500', colorBg: 'bg-purple-500/10' },
  { id: 'offer', label: 'Offer', color: 'bg-emerald-500', colorBg: 'bg-emerald-500/10' },
  { id: 'rejected', label: 'Rejected', color: 'bg-red-500', colorBg: 'bg-red-500/10' },
];

export function ApplicantTracking() {
  const { scheduleInterview, addApplicantNote, editApplicantNote, deleteApplicantNote, rateApplicant, jobs, allUsers, sendAssignment } = useAuth();
  const { applications, updateStatus } = useRealtime();
  const [selectedApplicantId, setSelectedApplicantId] = useState<string | null>(null);
  const [selectedJobId, setSelectedJobId] = useState<string>('');
  const [showJobDropdown, setShowJobDropdown] = useState(false);
  const selectedApplicant = applications.find(a => a.id === selectedApplicantId) || null;
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  // Search & Filter State
  const [viewMode, setViewMode] = useState<'board' | 'list'>('board');
  const [searchQuery, setSearchQuery] = useState('');
  const [minMatchScore, setMinMatchScore] = useState(0);
  const [filterNoticePeriod, setFilterNoticePeriod] = useState<string>('all');
  const [panelTab, setPanelTab] = useState<'overview' | 'aimatch' | 'technical' | 'notes'>('overview');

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
    setPanelTab('overview');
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
      showToast(`Applicant status promoted to ${status}!`);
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

  // Filter implementation
  const matchesQuery = (a: RealtimeApplication) => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    const nameMatch = (a.name || '').toLowerCase().includes(query);
    const emailMatch = (a.email || '').toLowerCase().includes(query);
    
    const candidateUser = allUsers.find(u => u.id === a.userId);
    const skillsMatch = candidateUser?.resume?.skills?.some((s: string) => s.toLowerCase().includes(query)) || false;
    const titleMatch = (candidateUser?.headline || '').toLowerCase().includes(query);
    
    return nameMatch || emailMatch || skillsMatch || titleMatch;
  };

  const matchesNotice = (a: RealtimeApplication) => {
    if (filterNoticePeriod === 'all') return true;
    const np = (a.noticePeriod || '').toLowerCase();
    if (filterNoticePeriod === 'immediate') {
      return np.includes('immediate') || np.includes('0') || np.includes('no notice') || np.includes('now');
    }
    if (filterNoticePeriod === '15') {
      return np.includes('15') || np.includes('immediate') || np.includes('0') || np.includes('10');
    }
    if (filterNoticePeriod === '30') {
      return np.includes('30') || np.includes('15') || np.includes('immediate') || np.includes('20') || np.includes('0');
    }
    if (filterNoticePeriod === 'greater') {
      return !np.includes('immediate') && !np.includes('15') && !np.includes('30') && !np.includes('0') && !np.includes('20') && !np.includes('10');
    }
    return true;
  };

  const filteredAll = applications.filter(a => {
    const jobMatch = selectedJobId ? a.jobId === selectedJobId : true;
    return jobMatch && matchesQuery(a) && (a.matchScore >= minMatchScore) && matchesNotice(a);
  });

  const listFiltered = filteredAll.filter(a => a.status === activeStatus);

  // ── Suggested Candidates (ML Match) ──────────────────────────────────────
  const activeJob = jobs.find(j => j.id === selectedJobId) || jobs[0];
  const suggestedCandidates = (activeJob && allUsers)
    ? getCandidateMatches(activeJob, allUsers).filter(m => !applications.some(a => a.userId === m.user.id && a.jobId === activeJob.id))
    : [];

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

  // AI Explainable Match details computation
  const jobSkills = activeJob?.skills || [];
  const matchedSkills = skillsValue.filter((s: string) => jobSkills.some((js: string) => js.toLowerCase().includes(s.toLowerCase()) || s.toLowerCase().includes(js.toLowerCase())));
  const missingSkills = jobSkills.filter((js: string) => !skillsValue.some((s: string) => s.toLowerCase().includes(js.toLowerCase()) || js.toLowerCase().includes(s.toLowerCase())));

  return (
    <div className="space-y-6">
      {/* Search, Filter & Job Selector Header Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          {/* Active Job Selector */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-lg shadow-emerald-500/20 overflow-hidden border border-emerald-500/50 shrink-0">
              {activeJob?.companyLogo ? (
                <img src={activeJob.companyLogo} alt="Logo" className="w-full h-full object-contain p-1.5 bg-white" />
              ) : (
                <Briefcase size={20} />
              )}
            </div>
            
            <div className="relative">
              <button
                onClick={() => setShowJobDropdown(!showJobDropdown)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors group text-left"
              >
                <span className="text-base font-bold text-slate-800 dark:text-white truncate max-w-[200px] sm:max-w-[300px]">
                  {jobs.find(j => j.id === selectedJobId)?.title || "All Active Jobs"}
                </span>
                <ChevronDown 
                  size={16} 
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

          {/* Search Input, Filters & View Mode Toggles */}
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            {/* Search Bar */}
            <div className="relative flex-1 md:w-60 md:flex-none">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                type="text"
                placeholder="Search candidate/skill..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white"
              />
            </div>

            {/* View Mode Toggle Buttons */}
            <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl shrink-0">
              <button
                onClick={() => setViewMode('board')}
                className={cn(
                  "p-2 rounded-lg flex items-center gap-1.5 text-xs font-bold transition-all",
                  viewMode === 'board'
                    ? "bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-sm"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-800"
                )}
                title="Board Pipeline View"
              >
                <Trello size={14} />
                <span className="hidden sm:inline">Board</span>
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={cn(
                  "p-2 rounded-lg flex items-center gap-1.5 text-xs font-bold transition-all",
                  viewMode === 'list'
                    ? "bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-sm"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-800"
                )}
                title="Stage List View"
              >
                <List size={14} />
                <span className="hidden sm:inline">List</span>
              </button>
            </div>
          </div>
        </div>

        {/* Filter Sliders & Dropdowns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 pt-4 border-t border-slate-100 dark:border-slate-800/80">
          
          {/* Match Score Slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-xs font-bold text-slate-500 uppercase tracking-wider">
              <span>Min Match Score</span>
              <span className="text-emerald-600 font-extrabold">{minMatchScore}%</span>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={minMatchScore}
                onChange={(e) => setMinMatchScore(Number(e.target.value))}
                className="w-full accent-emerald-600 cursor-pointer h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none"
              />
            </div>
          </div>

          {/* Notice Period Filter */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Notice Period</label>
            <select
              value={filterNoticePeriod}
              onChange={(e) => setFilterNoticePeriod(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 text-xs font-bold text-slate-600 dark:text-slate-300 cursor-pointer"
            >
              <option value="all">All Candidates</option>
              <option value="immediate">Immediate Joiners Only</option>
              <option value="15">Joiners in &lt;= 15 Days</option>
              <option value="30">Joiners in &lt;= 30 Days</option>
              <option value="greater">Joiners &gt; 30 Days</option>
            </select>
          </div>

          {/* Quick Clear Filters */}
          <div className="flex items-end">
            {(searchQuery || minMatchScore > 0 || filterNoticePeriod !== 'all') && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setMinMatchScore(0);
                  setFilterNoticePeriod('all');
                }}
                className="text-xs font-extrabold text-red-500 hover:text-red-600 flex items-center gap-1.5 bg-transparent border-none cursor-pointer p-0 pb-2 transition-colors"
              >
                Clear All Filters
              </button>
            )}
          </div>
        </div>
      </div>

      {/* RENDER BOARD MODE (Kanban) */}
      {viewMode === 'board' && (
        <div className="flex items-start gap-4 overflow-x-auto pb-6 pt-2 scroll-smooth select-none min-h-[500px]">
          {columns.map((col) => {
            const colApplicants = filteredAll.filter(a => a.status === col.id);
            return (
              <div
                key={col.id}
                onDragOver={onDragOver}
                onDrop={(e) => onDrop(e, col.id)}
                className="flex-1 min-w-[280px] max-w-[320px] bg-slate-50/50 dark:bg-slate-950/40 rounded-2xl p-4 flex flex-col border border-slate-200/50 dark:border-slate-900 max-h-[75vh] overflow-hidden"
              >
                {/* Column Header */}
                <div className="flex items-center justify-between mb-4 shrink-0 px-1">
                  <div className="flex items-center gap-2">
                    <div className={cn("w-2 h-2 rounded-full", col.color)} />
                    <span className="font-extrabold text-sm text-slate-800 dark:text-white uppercase tracking-wider">{col.label}</span>
                  </div>
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-slate-200/60 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                    {colApplicants.length}
                  </span>
                </div>

                {/* Candidate Cards Stream */}
                <div className="flex-1 overflow-y-auto space-y-3 pr-1 custom-scrollbar min-h-[250px]">
                  {colApplicants.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-10 px-4 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl text-slate-400 text-center text-xs font-bold bg-white/40 dark:bg-slate-900/10">
                      Drag candidates here
                    </div>
                  ) : (
                    colApplicants.map((applicant) => {
                      const cardUser = allUsers.find(u => u.id === applicant.userId);
                      return (
                        <motion.div
                          key={applicant.id}
                          draggable
                          onDragStart={(e) => onDragStart(e, applicant.id)}
                          onClick={() => handleSelectApplicant(applicant.id)}
                          className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-xl p-4 shadow-sm hover:shadow-md cursor-grab active:cursor-grabbing transition-all hover:border-emerald-500/50 dark:hover:border-emerald-500/50 group"
                        >
                          <div className="flex justify-between items-start gap-2 mb-2">
                            <div className="min-w-0">
                              <h5 className="font-bold text-slate-800 dark:text-white group-hover:text-emerald-600 transition-colors truncate text-sm">
                                {applicant.name}
                              </h5>
                              <p className="text-[10px] text-slate-500 truncate mt-0.5">
                                {cardUser?.headline || applicant.jobTitle || 'Professional'}
                              </p>
                            </div>
                            <div className="flex items-center gap-1 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 text-[9px] font-bold px-1.5 py-0.5 rounded-md border border-emerald-100 dark:border-emerald-800/40 shrink-0">
                              <Star size={9} fill="currentColor" />
                              {applicant.matchScore}%
                            </div>
                          </div>

                          <div className="flex justify-between items-center text-[10px] font-bold text-slate-400 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
                            <span className="truncate max-w-[120px]">{applicant.location || 'Remote'}</span>
                            <span>
                              {(() => {
                                const raw = applicant.appliedAt;
                                if (!raw) return 'Recently';
                                const d = raw?.seconds ? new Date(raw.seconds * 1000) : new Date(raw);
                                return isNaN(d.getTime()) ? 'Recently' : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
                              })()}
                            </span>
                          </div>
                        </motion.div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* RENDER LIST MODE (Tabbed Stage View) */}
      {viewMode === 'list' && (
        <div className="space-y-6">
          {/* Status Tabs Navigation */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 scroll-smooth">
            {columns.map((status) => (
              <button
                key={status.id}
                onClick={() => setActiveStatus(status.id)}
                className={`flex items-center gap-2 px-5 py-3.5 rounded-xl text-sm font-bold whitespace-nowrap transition-all border shrink-0 ${activeStatus === status.id
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-lg shadow-emerald-600/20'
                    : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
              >
                <div className={`w-2 h-2 rounded-full ${activeStatus === status.id ? 'bg-white' : status.color}`} />
                {status.label}
                <span className={`text-[10px] px-2 py-0.5 rounded-full ${activeStatus === status.id ? 'bg-white/20' : 'bg-slate-50 dark:bg-slate-800'
                  }`}>
                  {filteredAll.filter(a => a.status === status.id).length}
                </span>
              </button>
            ))}
          </div>

          {/* List Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {listFiltered.length === 0 ? (
              <div className="col-span-full py-24 text-center bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="w-20 h-20 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <Star className="text-slate-200 dark:text-slate-700" size={40} />
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No candidates found</h3>
                <p className="text-slate-400 dark:text-slate-500 text-sm max-w-xs mx-auto">There are no matching applicants in the "{columns.find(c => c.id === activeStatus)?.label}" stage yet.</p>
              </div>
            ) : (
              listFiltered.map((applicant) => (
                <motion.div
                  key={applicant.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  onClick={() => handleSelectApplicant(applicant.id)}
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
                        View Profile
                        <ChevronRight size={14} sm:size={16} />
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))
            )}
          </div>
        </div>
      )}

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

      {/* Candidate Profile Splitscreen Panel Dialog (Full Width layout) */}
      <AnimatePresence>
        {selectedApplicant && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="relative w-full max-w-6xl bg-white dark:bg-slate-900 h-[92vh] shadow-2xl rounded-3xl overflow-hidden flex flex-col transition-colors duration-200"
            >
              {/* Header Panel */}
              <div className="p-4 sm:p-6 border-b border-slate-200 dark:border-slate-800 shrink-0 bg-white dark:bg-slate-900 flex justify-between items-start gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-12 h-12 md:w-14 md:h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 text-xl font-bold shrink-0">
                    {nameValue?.[0] || '?'}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-3">
                      <h2 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white truncate">{nameValue}</h2>
                      <Badge className="bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border-emerald-100 dark:border-emerald-800 text-[10px] md:text-xs">
                        {selectedApplicant.matchScore}% Match
                      </Badge>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 mt-0.5 text-xs text-slate-500">
                      <span>{emailValue}</span>
                      <span className="text-slate-300">•</span>
                      <span>{titleValue}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {linkedinValue && (
                    <a href={linkedinValue.startsWith('http') ? linkedinValue : `https://${linkedinValue}`}
                      target="_blank" rel="noreferrer"
                      className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-slate-500 hover:text-blue-600 transition-colors"
                      title="LinkedIn">
                      <ExternalLink size={18} />
                    </a>
                  )}
                  {portfolioValue && (
                    <a href={portfolioValue.startsWith('http') ? portfolioValue : `https://${portfolioValue}`}
                      target="_blank" rel="noreferrer"
                      className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-slate-500 hover:text-emerald-600 transition-colors"
                      title="Portfolio">
                      <Link size={18} />
                    </a>
                  )}
                  <button
                    onClick={() => setSelectedApplicantId(null)}
                    className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    <X size={20} />
                  </button>
                </div>
              </div>

              {/* SPLITSCREEN BODY CONTAINER */}
              <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800 overflow-hidden bg-slate-50/30 dark:bg-slate-900/10">
                
                {/* Left Side: Inline PDF Resume Viewer */}
                <div className="p-4 md:p-6 overflow-hidden flex flex-col h-full bg-slate-100/30 dark:bg-slate-950/20">
                  <div className="flex items-center justify-between mb-3 shrink-0">
                    <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center gap-2">
                      <FileText size={14} /> Resume Previewer
                    </span>
                    {(resumeFileNameValue || resumeUrlValue) && (
                      <button
                        onClick={(e) => handleDownloadResume(e, { ...selectedApplicant, resumeFileName: resumeFileNameValue, resumeUrl: resumeUrlValue })}
                        className="text-[10px] font-extrabold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2 py-1 rounded-lg transition-all"
                      >
                        <Download size={10} /> Download PDF
                      </button>
                    )}
                  </div>
                  <div className="flex-1 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800/80 overflow-hidden shadow-inner p-1 relative">
                    {resumeUrlValue ? (
                      <iframe
                        src={resumeUrlValue}
                        className="w-full h-full rounded-xl border-none"
                        title="Resume Preview"
                      />
                    ) : (
                      <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                        <FileText size={48} className="text-slate-200 dark:text-slate-800 mb-4" />
                        <h4 className="font-bold text-slate-500 dark:text-slate-400 text-sm">No Resume Uploaded</h4>
                        <p className="text-xs text-slate-400 max-w-xs mt-1">
                          This candidate has not attached a PDF resume file. Showing fallback generated resume from details in the Overview tab.
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Side: Tabbed Details & Review Panel */}
                <div className="flex flex-col h-full min-h-0 bg-white dark:bg-slate-900">
                  {/* Tab Navigation */}
                  <div className="flex border-b border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/20 shrink-0 px-2 sm:px-4">
                    {(['overview', 'aimatch', 'technical', 'notes'] as const).map((tab) => (
                      <button
                        key={tab}
                        onClick={() => setPanelTab(tab)}
                        className={cn(
                          "px-4 py-3.5 text-xs font-bold uppercase tracking-wider relative transition-all border-b-2 border-transparent",
                          panelTab === tab
                            ? "text-emerald-600 dark:text-emerald-400 border-emerald-500"
                            : "text-slate-400 hover:text-slate-700 dark:hover:text-slate-300"
                        )}
                      >
                        {tab === 'aimatch' ? 'AI Match Analysis' : tab}
                      </button>
                    ))}
                  </div>

                  {/* Tab Scroll Content */}
                  <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-8 custom-scrollbar">
                    
                    {/* TAB: OVERVIEW */}
                    {panelTab === 'overview' && (
                      <div className="space-y-8 animate-in fade-in duration-200">
                        {/* Profile Info Cards */}
                        <div className="grid grid-cols-2 gap-3 sm:gap-4">
                          <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800/40">
                            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mb-1">Total Experience</p>
                            <p className="font-bold text-slate-800 dark:text-white text-xs sm:text-sm">{yearsOfExpValue}</p>
                          </div>
                          <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800/40">
                            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mb-1">Notice Period</p>
                            <p className="font-bold text-slate-800 dark:text-white text-xs sm:text-sm">{noticePeriodValue}</p>
                          </div>
                          <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800/40">
                            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mb-1">Current CTC</p>
                            <p className="font-bold text-slate-800 dark:text-white text-xs sm:text-sm">{currentSalaryValue}</p>
                          </div>
                          <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800/40">
                            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mb-1">Expected CTC</p>
                            <p className="font-bold text-emerald-600 dark:text-emerald-400 text-xs sm:text-sm">{expectedSalaryValue}</p>
                          </div>
                          <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800/40">
                            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mb-1">Work Mode</p>
                            <p className="font-bold text-indigo-600 dark:text-indigo-400 text-xs sm:text-sm">{workModeValue}</p>
                          </div>
                          <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800/40">
                            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mb-1">Location</p>
                            <p className="font-bold text-slate-800 dark:text-white text-xs sm:text-sm">{locationValue}</p>
                          </div>
                        </div>

                        {/* Skills */}
                        <section>
                          <h4 className="text-sm font-bold text-slate-800 dark:text-white mb-2.5 flex items-center gap-1.5">
                            <Award size={16} className="text-emerald-500" /> Skills & Tech Stack
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {skillsValue.length > 0 ? (
                              skillsValue.map((skill: string, i: number) => (
                                <span key={i} className="px-2.5 py-1 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold rounded-lg">
                                  {skill}
                                </span>
                              ))
                            ) : (
                              <p className="text-xs text-slate-400 italic">No skills listed</p>
                            )}
                          </div>
                        </section>

                        {/* Experience Timeline */}
                        {experienceValue.length > 0 && typeof experienceValue !== 'string' && (
                          <section>
                            <h4 className="text-sm font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-1.5">
                              <TrendingUp size={16} className="text-emerald-500" /> Work Experience
                            </h4>
                            <div className="space-y-4">
                              {experienceValue.map((exp: any, i: number) => (
                                <div key={i} className="relative pl-5 pb-1 border-l-2 border-slate-100 dark:border-slate-800 last:border-0 last:pb-0">
                                  <div className="absolute left-[-6px] top-1.5 w-2.5 h-2.5 rounded-full bg-white dark:bg-slate-900 border-2 border-emerald-500" />
                                  <div className="flex justify-between items-start">
                                    <div>
                                      <h5 className="text-xs font-bold text-slate-800 dark:text-white">{exp.title || exp.role}</h5>
                                      <p className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">{exp.company}</p>
                                    </div>
                                    <span className="text-[9px] font-bold text-slate-400 uppercase bg-slate-50 dark:bg-slate-800/40 px-2 py-0.5 rounded-md">
                                      {exp.startDate && exp.endDate ? `${exp.startDate} - ${exp.endDate}` : (exp.duration || exp.period)}
                                    </span>
                                  </div>
                                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">{exp.description}</p>
                                </div>
                              ))}
                            </div>
                          </section>
                        )}

                        {/* Education */}
                        {educationValue.length > 0 && (
                          <section>
                            <h4 className="text-sm font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-1.5">
                              <GraduationCap size={16} className="text-emerald-500" /> Education
                            </h4>
                            <div className="space-y-3">
                              {educationValue.map((edu: any, i: number) => (
                                <div key={i} className="relative pl-5 pb-1 border-l-2 border-slate-100 dark:border-slate-800 last:border-0 last:pb-0">
                                  <div className="absolute left-[-6px] top-1.5 w-2.5 h-2.5 rounded-full bg-white dark:bg-slate-900 border-2 border-emerald-500" />
                                  <div className="flex justify-between items-start">
                                    <div>
                                      <h5 className="text-xs font-bold text-slate-800 dark:text-white">{edu.degree}</h5>
                                      <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mt-0.5">{edu.school}</p>
                                    </div>
                                    <span className="text-[9px] font-bold text-slate-400 uppercase bg-slate-50 dark:bg-slate-800/40 px-2 py-0.5 rounded-md">
                                      {edu.year ? `Class of ${edu.year}` : (edu.startDate && edu.completionDate ? `${edu.startDate} - ${edu.completionDate}` : '')}
                                    </span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </section>
                        )}
                      </div>
                    )}

                    {/* TAB: AI MATCH ANALYSIS */}
                    {panelTab === 'aimatch' && (
                      <div className="space-y-8 animate-in fade-in duration-200">
                        {/* Summary Score Card */}
                        <div className="p-5 bg-emerald-50/30 dark:bg-emerald-900/10 rounded-2xl border border-emerald-100/50 dark:border-emerald-800/20 flex flex-col sm:flex-row items-center gap-5">
                          <div className="relative w-16 h-16 flex items-center justify-center bg-white dark:bg-slate-900 rounded-full shadow-sm border-[4px] border-emerald-50 dark:border-emerald-900/20 shrink-0">
                            <svg className="absolute inset-0 w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                              <circle cx="50" cy="50" r="46" stroke="currentColor" strokeWidth="8" fill="none" className="text-emerald-50 dark:text-emerald-900/20" />
                              <circle cx="50" cy="50" r="46" stroke="currentColor" strokeWidth="8" fill="none" strokeDasharray="289.026" strokeDashoffset={289.026 * (1 - (selectedApplicant.matchScore || 0) / 100)} className="transition-all duration-1000 text-emerald-500" />
                            </svg>
                            <span className="text-base font-black text-emerald-600 dark:text-emerald-400">{selectedApplicant.matchScore || 0}%</span>
                          </div>
                          <div className="text-center sm:text-left">
                            <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center justify-center sm:justify-start gap-1.5">
                              <Brain size={14} className="text-emerald-600" /> Shortlist Match Rating
                            </h4>
                            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                              This score represents standard keyword alignment, core expertise years, and geographical check matching.
                            </p>
                          </div>
                        </div>

                        {/* Explainable AI Skill Match Breakdown */}
                        <div className="space-y-6">
                          {/* Matched Skills */}
                          <div className="p-4 border border-emerald-100 dark:border-emerald-900/20 rounded-2xl bg-emerald-50/10 dark:bg-slate-950/10">
                            <h5 className="text-xs font-black text-emerald-700 dark:text-emerald-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                              <CheckCheck size={14} /> Matched Requirements ({matchedSkills.length})
                            </h5>
                            <div className="flex flex-wrap gap-2">
                              {matchedSkills.length > 0 ? (
                                matchedSkills.map((skill, idx) => (
                                  <span key={idx} className="px-2.5 py-1 bg-emerald-100/40 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 text-xs font-bold rounded-lg border border-emerald-100 dark:border-emerald-800/40 flex items-center gap-1">
                                    <Check size={10} strokeWidth={3} /> {skill}
                                  </span>
                                ))
                              ) : (
                                <p className="text-xs text-slate-400 italic">No direct target matches found</p>
                              )}
                            </div>
                          </div>

                          {/* Missing Skills */}
                          <div className="p-4 border border-orange-100 dark:border-orange-900/20 rounded-2xl bg-orange-50/10 dark:bg-slate-950/10">
                            <h5 className="text-xs font-black text-orange-700 dark:text-orange-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                              <XCircle size={14} /> Missing / Unmentioned Skills ({missingSkills.length})
                            </h5>
                            <div className="flex flex-wrap gap-2">
                              {missingSkills.length > 0 ? (
                                missingSkills.map((skill, idx) => (
                                  <span key={idx} className="px-2.5 py-1 bg-orange-100/30 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400 text-xs font-bold rounded-lg border border-orange-100 dark:border-orange-850 flex items-center gap-1">
                                    <X size={10} strokeWidth={3} /> {skill}
                                  </span>
                                ))
                              ) : (
                                <span className="text-xs text-emerald-600 font-bold">✓ Matches 100% of required job skills!</span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Screening Q&As */}
                        {selectedApplicant.screeningAnswers && selectedApplicant.screeningAnswers.length > 0 && (
                          <section>
                            <h4 className="text-sm font-bold text-slate-800 dark:text-white mb-3">Screening Responses</h4>
                            <div className="space-y-3">
                              {selectedApplicant.screeningAnswers.map((ans: any, idx: number) => (
                                <div key={idx} className={cn("p-4 rounded-xl border", ans.isKnockout ? 'border-red-100 bg-red-50/20 dark:border-red-900/10' : 'border-slate-100 bg-slate-50/50 dark:border-slate-800/40')}>
                                  <p className="text-xs font-bold text-slate-900 dark:text-white mb-1">{ans.question}</p>
                                  <p className={cn("text-xs font-bold", ans.answer === 'No' && ans.isKnockout ? 'text-red-500' : 'text-emerald-600 dark:text-emerald-400')}>
                                    {ans.answer}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </section>
                        )}
                      </div>
                    )}

                    {/* TAB: TECHNICAL/ASSIGNMENT */}
                    {panelTab === 'technical' && (
                      <div className="space-y-8 animate-in fade-in duration-200">
                        {/* Technical Assignment section */}
                        <Card className="p-4 sm:p-6 border-orange-100 dark:border-orange-900/30 bg-orange-50/30 dark:bg-orange-900/10 rounded-2xl">
                          <div className="flex items-center justify-between mb-4">
                            <h3 className="text-xs font-black text-orange-700 dark:text-orange-400 uppercase tracking-widest flex items-center gap-2">
                              <ClipboardList size={16} /> Technical Assignment Task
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
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Title</p>
                                <p className="text-sm font-bold text-slate-800 dark:text-white">{selectedApplicant.assignment.title}</p>
                              </div>
                              <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-orange-100 dark:border-orange-900/20">
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Description</p>
                                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{selectedApplicant.assignment.description}</p>
                              </div>
                              <div className="flex flex-wrap items-center gap-4 text-[11px] font-bold text-slate-500">
                                {selectedApplicant.assignment.dueDate && (
                                  <div className="flex items-center gap-1">
                                    <Clock size={12} className="text-orange-500" />
                                    <span>Due: {selectedApplicant.assignment.dueDate}</span>
                                  </div>
                                )}
                                {selectedApplicant.assignment.estimatedTime && (
                                  <div className="flex items-center gap-1">
                                    <Briefcase size={12} className="text-emerald-500" />
                                    <span>Time: {selectedApplicant.assignment.estimatedTime}</span>
                                  </div>
                                )}
                              </div>
                              {selectedApplicant.assignment.resourceLink && (
                                <div className="pt-1">
                                  <a
                                    href={selectedApplicant.assignment.resourceLink.startsWith('http') ? selectedApplicant.assignment.resourceLink : `https://${selectedApplicant.assignment.resourceLink}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-xs font-bold text-emerald-600 hover:underline flex items-center gap-1.5"
                                  >
                                    <Link size={12} /> Starter Resource Link
                                  </a>
                                </div>
                              )}
                              {selectedApplicant.assignment.submissionUrl && (
                                <div className="p-4 bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-900/30 rounded-xl mt-4">
                                  <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider mb-2 flex items-center gap-1.5"><Send size={12} /> Candidate Submitted Work</p>
                                  <a href={selectedApplicant.assignment.submissionUrl.startsWith('http') ? selectedApplicant.assignment.submissionUrl : `https://${selectedApplicant.assignment.submissionUrl}`} target="_blank" rel="noreferrer" className="text-xs text-emerald-700 dark:text-emerald-400 hover:underline font-bold break-all flex items-center gap-2">
                                    <ExternalLink size={13} /> View Candidate Solution
                                  </a>
                                  {selectedApplicant.assignment.status === 'submitted' && (
                                    <button
                                      onClick={async () => {
                                        await updateDoc(doc(db, 'applicants', selectedApplicant.id), { 'assignment.status': 'reviewed' });
                                        showToast('Assignment marked as reviewed!');
                                      }}
                                      className="mt-2.5 flex items-center gap-1.5 text-[9px] font-black uppercase text-emerald-700 bg-emerald-100 px-3 py-1.5 rounded-lg hover:bg-emerald-200 transition-colors cursor-pointer"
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
                              className="w-full py-3 border-2 border-dashed border-orange-200 dark:border-orange-850 rounded-xl text-orange-500 hover:border-orange-400 hover:bg-orange-50 dark:hover:bg-orange-900/10 transition-all text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                            >
                              <ClipboardList size={16} /> Send Technical Assignment
                            </button>
                          )}
                        </Card>

                        {/* Interview Phase active details */}
                        {selectedApplicant.status === 'interview' && (
                          <div className="p-4 bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-900/30 rounded-2xl flex items-start gap-3">
                            <div className="w-8 h-8 rounded-full bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-sm mt-0.5">
                              <Calendar size={16} />
                            </div>
                            <div>
                              <h5 className="text-xs font-black text-slate-800 dark:text-white uppercase tracking-wider">Interview Scheduled</h5>
                              <p className="text-xs text-amber-700 dark:text-amber-400 font-bold mt-1 leading-relaxed">
                                Schedule dates, set meeting rooms, and write interviewer evaluation feedback notes in the dedicated "Interviews" dashboard accessed from the top navigation menu.
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* TAB: NOTES */}
                    {panelTab === 'notes' && (
                      <div className="space-y-6 animate-in fade-in duration-200">
                        {/* Display existing notes */}
                        {selectedApplicant.notes && Array.isArray(selectedApplicant.notes) && selectedApplicant.notes.length > 0 ? (
                          <div className="space-y-3">
                            {selectedApplicant.notes.map((note: any, index: number) => (
                              <div key={index} className="p-4 bg-emerald-50/30 dark:bg-emerald-900/10 border border-emerald-100/50 dark:border-emerald-800/20 rounded-2xl group relative">
                                {editingNoteIndex === index ? (
                                  <div className="space-y-3">
                                    <textarea
                                      className="w-full p-3 bg-white dark:bg-slate-800 border border-emerald-200 dark:border-emerald-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 min-h-[80px] text-xs dark:text-slate-200 resize-y"
                                      value={editingNoteText}
                                      onChange={(e) => setEditingNoteText(e.target.value)}
                                    />
                                    <div className="flex items-center justify-end gap-2">
                                      <button
                                        onClick={() => {
                                          setEditingNoteIndex(null);
                                          setEditingNoteText('');
                                        }}
                                        className="px-3 py-1.5 text-[10px] font-bold text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
                                      >
                                        Cancel
                                      </button>
                                      <button
                                        onClick={() => handleUpdateNote(index)}
                                        disabled={!editingNoteText.trim()}
                                        className="px-3 py-1.5 text-[10px] font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg disabled:opacity-50 transition-colors"
                                      >
                                        Save Changes
                                      </button>
                                    </div>
                                  </div>
                                ) : (
                                  <>
                                    <p className="text-xs text-slate-700 dark:text-slate-300 whitespace-pre-wrap">{note.text}</p>
                                    <div className="flex items-center justify-between mt-3">
                                      <span className="text-[9px] font-bold text-emerald-600 dark:text-emerald-500 uppercase tracking-wider flex items-center gap-1">
                                        {note.authorName} {note.editedAt && <span className="opacity-60 lowercase font-normal">(edited)</span>}
                                      </span>
                                      <span className="text-[9px] text-slate-400">
                                        {note.editedAt?.toDate
                                          ? new Date(note.editedAt.toDate()).toLocaleDateString()
                                          : note.createdAt?.toDate
                                            ? new Date(note.createdAt.toDate()).toLocaleDateString()
                                            : 'Just now'}
                                      </span>
                                    </div>
                                    <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-0.5">
                                      <button
                                        onClick={() => {
                                          setEditingNoteIndex(index);
                                          setEditingNoteText(note.text);
                                        }}
                                        className="p-1 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-md transition-colors"
                                        title="Edit Note"
                                      >
                                        <Pencil size={12} />
                                      </button>
                                      <button
                                        onClick={() => handleDeleteNote(index)}
                                        className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition-colors"
                                        title="Delete Note"
                                      >
                                        <Trash2 size={12} />
                                      </button>
                                    </div>
                                  </>
                                )}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-center py-6 text-slate-400 text-xs italic">
                            No evaluations notes saved yet
                          </div>
                        )}

                        <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                          <p className="text-xs text-slate-500 font-bold mb-2">Write evaluation note</p>
                          <textarea
                            className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 min-h-[100px] text-xs dark:text-slate-200 resize-y"
                            placeholder="Add core notes about background checks, behavioral matches..."
                            value={noteText}
                            onChange={(e) => setNoteText(e.target.value)}
                          />
                          <div className="flex justify-end mt-3">
                            <button
                              onClick={handleSaveNote}
                              disabled={!noteText.trim()}
                              className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
                            >
                              Save Note
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Panel Footer: Quick Promote / Reject CTAs */}
                  <div className="p-4 sm:p-6 border-t border-slate-200 dark:border-slate-800 shrink-0 bg-slate-50/50 dark:bg-slate-950/20 flex gap-3">
                    {selectedApplicant.status === 'applied' || selectedApplicant.status === 'viewed' ? (
                      <Button
                        variant="secondary"
                        className="flex-1 py-3.5 rounded-xl font-bold text-xs sm:text-sm bg-emerald-600 hover:bg-emerald-700 text-white"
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
                        className="flex-1 py-3.5 rounded-xl font-bold text-xs sm:text-sm bg-emerald-600 hover:bg-emerald-700 text-white"
                        onClick={() => setShowAssignmentModal(true)}
                      >
                        Send Assignment
                      </Button>
                    ) : selectedApplicant.status === 'assignment' ? (
                      <Button
                        variant="secondary"
                        className="flex-1 py-3.5 rounded-xl font-bold text-xs sm:text-sm bg-emerald-600 hover:bg-emerald-700 text-white"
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
                      <div className="flex-1 py-3 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 rounded-xl text-center font-bold text-xs sm:text-sm">
                        Interview in Progress
                      </div>
                    ) : selectedApplicant.status === 'offer' ? (
                      <div className="flex-1 py-3 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 rounded-xl text-center font-bold text-xs sm:text-sm">
                        Offer Sent
                      </div>
                    ) : null}

                    {selectedApplicant.status !== 'rejected' &&
                      selectedApplicant.status !== 'offer' &&
                      selectedApplicant.status !== 'interview' && (
                        <Button
                          variant="outline"
                          className="flex-1 py-3.5 rounded-xl font-bold text-xs sm:text-sm text-red-600 dark:text-red-400 border-red-100 dark:border-red-900/20 hover:bg-red-50 dark:hover:bg-red-900/30"
                          onClick={() => {
                            updateStatus(selectedApplicant.id, 'rejected', 0);
                            showToast('Candidate rejected.');
                            setSelectedApplicantId(null);
                          }}
                        >
                          Reject
                        </Button>
                      )}
                  </div>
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
              className="relative w-full max-w-2xl max-h-[90vh] bg-white dark:bg-slate-900 rounded-3xl shadow-2xl overflow-hidden flex flex-col"
            >
              {/* Header - Fixed at top */}
              <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-white dark:bg-slate-900 z-10 shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center">
                    <ClipboardList size={20} className="text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">Send Technical Assignment</h3>
                    <p className="text-xs text-slate-400">To: {selectedApplicant.name}</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowAssignmentModal(false)}
                  className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-slate-400 transition-colors"
                >
                  <XCircle size={20} />
                </button>
              </div>

              {/* Body - Scrollable */}
              <div className="p-6 space-y-5 overflow-y-auto custom-scrollbar flex-1">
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
                    rows={6}
                    placeholder="Describe the scope, objectives, and expected deliverables..."
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/30 text-sm dark:text-white transition-all resize-none"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
              <div className="p-6 border-t border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-800/20 shrink-0">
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
                  className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-500/20 cursor-pointer"
                >
                  <Send size={16} />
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
