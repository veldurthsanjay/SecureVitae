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
  List,
  FileDown,
  BarChart3,
  Github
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
  const [searchQuery, setSearchQuery] = useState('');
  const [minMatchScore, setMinMatchScore] = useState(0);
  const [filterNoticePeriod, setFilterNoticePeriod] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'matchScore' | 'experience' | 'appliedDate'>('matchScore');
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

  // Helper to parse years of experience to numeric for sorting
  const getNumericExperience = (val: string | null | undefined): number => {
    if (!val) return 0;
    const clean = val.toLowerCase();
    const match = clean.match(/(\d+)/);
    if (match) return parseInt(match[1]);
    if (clean.includes('one') || clean.includes('a year')) return 1;
    if (clean.includes('two')) return 2;
    if (clean.includes('three')) return 3;
    if (clean.includes('four')) return 4;
    if (clean.includes('five')) return 5;
    return 0;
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

  // CSV Export — downloads all currently-visible (filtered) candidates
  const handleExportCSV = () => {
    if (filteredAll.length === 0) {
      showToast('No candidates to export.', 'error');
      return;
    }
    const headers = ['Name', 'Email', 'Stage', 'Match Score (%)', 'Notice Period', 'Experience', 'Applied Date', 'Location'];
    const rows = filteredAll.map(a => [
      `"${(a.name || '').replace(/"/g, '""')}"`,
      `"${(a.email || '').replace(/"/g, '""')}"`,
      `"${(a.status || '').replace(/"/g, '""')}"`,
      a.matchScore ?? '',
      `"${(a.noticePeriod || 'N/A').replace(/"/g, '""')}"`,
      `"${(a.yearsOfExperience || 'N/A').replace(/"/g, '""')}"`,
      `"${(() => { try { const raw = a.appliedAt; if (!raw) return 'N/A'; const d = (raw as any)?.seconds ? new Date((raw as any).seconds * 1000) : new Date(raw as any); return isNaN(d.getTime()) ? 'N/A' : d.toLocaleDateString('en-IN'); } catch { return 'N/A'; } })()}"`,
      `"${(a.location || 'N/A').replace(/"/g, '""')}"`
    ]);
    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const jobLabel = selectedJobId ? (jobs.find(j => j.id === selectedJobId)?.title || 'Pipeline') : 'All_Jobs';
    link.download = `SecureVitae_${jobLabel.replace(/\s+/g, '_')}_Candidates_${new Date().toISOString().slice(0,10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Exported ${filteredAll.length} candidate${filteredAll.length !== 1 ? 's' : ''} to CSV!`);
  };

  const hasActiveFilters = searchQuery || minMatchScore > 0 || filterNoticePeriod !== 'all' || sortBy !== 'matchScore';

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
  const linkedinValue = selectedApplicant?.linkedinUrl || selectedUser?.linkedin || selectedUser?.linkedinUrl || '';
  const portfolioValue = selectedUser?.portfolio || selectedUser?.portfolioUrl || selectedApplicant?.portfolioUrl || '';
  const githubValue = (selectedUser as any)?.github || (selectedUser as any)?.githubUrl || '';
  // Detect if portfolioUrl is actually a GitHub link
  const isPortfolioGithub = portfolioValue.toLowerCase().includes('github.com');
  // Separate GitHub and Portfolio URLs
  const resolvedGithub = githubValue || (isPortfolioGithub ? portfolioValue : '');
  const resolvedPortfolio = !isPortfolioGithub ? portfolioValue : '';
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
  const rawEducation = selectedUser?.resume?.education || selectedApplicant?.education || [];
  const rawCertifications = selectedUser?.resume?.certifications || selectedApplicant?.certifications || [];

  // Helper to determine if an education item is actually a certification/course
  const isCertItem = (edu: any): boolean => {
    if (!edu) return false;
    const degree = (edu.degree || '').toLowerCase();
    const school = (edu.school || '').toLowerCase();
    
    const trainingSchools = [
      'nptel', 'udemy', 'coursera', 'simplilearn', 'great learning', 'edureka', 
      'pluralsight', 'accenture', 'achievers', 'naresh', 'jspiders', 'qspiders',
      'guvi', 'udacity', 'nareshit', 'linkedin learning', 'aptech', 'niit',
      'freecodecamp', 'codecademy'
    ];
    
    const trainingDegrees = [
      'certification', 'certificate', 'course', 'training', 'bootcamp',
      'development', 'developer', 'designer', 'testing', 'specialization',
      'nanodegree', 'diploma'
    ];
    
    const isTrainingSchool = trainingSchools.some(s => school.includes(s));
    
    const isAcademicDegree = degree.includes('bachelor') || 
                             degree.includes('master') || 
                             degree.includes('b.tech') || 
                             degree.includes('m.tech') || 
                             degree.includes('btech') || 
                             degree.includes('mtech') || 
                             degree.includes('b.e.') || 
                             degree.includes('m.e.') || 
                             degree.includes('bsc') || 
                             degree.includes('msc') || 
                             degree.includes('phd') ||
                             degree.includes('degree') ||
                             degree.includes('b.c.a') ||
                             degree.includes('m.c.a') ||
                             degree.includes('bca') ||
                             degree.includes('mca');

    const hasTrainingDegreeKeyword = trainingDegrees.some(td => degree.includes(td));
    
    return isTrainingSchool || (hasTrainingDegreeKeyword && !isAcademicDegree);
  };

  // Filter education to exclude certifications/courses
  const educationValue = rawEducation.filter((edu: any) => !isCertItem(edu));

  // Combine original certifications with the items extracted from education
  const extractedCerts = rawEducation.filter((edu: any) => isCertItem(edu)).map((edu: any) => ({
    name: edu.degree,
    issuer: edu.school,
    year: edu.year || (edu.startDate && edu.completionDate ? `${edu.startDate} - ${edu.completionDate}` : '')
  }));

  const certificationsValue = [
    ...rawCertifications,
    ...extractedCerts
  ];
  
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
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-650 flex items-center justify-center text-white shadow-lg shadow-emerald-500/25 overflow-hidden border border-emerald-400/30 shrink-0">
              {selectedJobId !== '' && activeJob?.companyLogo ? (
                <img src={activeJob.companyLogo} alt="Logo" className="w-full h-full object-contain p-1.5 bg-white" />
              ) : (
                <Briefcase size={20} className="text-white" />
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

          {/* Search Input Filter */}
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:w-64 md:flex-none">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                type="text"
                placeholder="Search name, skills, title..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white"
              />
            </div>
          </div>
        </div>

        {/* Filter Sliders, Dropdowns & Sorting */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 pt-4 border-t border-slate-100 dark:border-slate-800/80">
          
          {/* Match Score Slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-xs font-bold text-slate-500 uppercase tracking-wider">
              <span>Min Match Score</span>
              <span className="text-emerald-500 dark:text-emerald-400 bg-emerald-500/10 dark:bg-emerald-500/20 px-2 py-0.5 rounded-full text-[10px] font-black border border-emerald-500/20">
                {minMatchScore}%
              </span>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={minMatchScore}
                onChange={(e) => setMinMatchScore(Number(e.target.value))}
                className="premium-range-slider cursor-pointer"
                style={{
                  background: `linear-gradient(to right, #10b981 ${minMatchScore}%, var(--slider-track-bg) ${minMatchScore}%)`
                }}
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

          {/* Sorting Dropdown */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Sort Columns By</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 text-xs font-bold text-slate-600 dark:text-slate-300 cursor-pointer"
            >
              <option value="matchScore">Match Score (High to Low)</option>
              <option value="experience">Experience (Highest First)</option>
              <option value="appliedDate">Applied Date (Newest First)</option>
            </select>
          </div>

          {/* Pipeline Actions Panel */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Pipeline Actions</label>
            <div className="flex flex-col gap-2">
              {/* Live count badge row */}
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <BarChart3 size={12} className="text-emerald-500" />
                  <span className="text-xs font-black text-slate-700 dark:text-slate-200">
                    {filteredAll.length}
                  </span>
                  <span className="text-xs text-slate-400 font-semibold">
                    {filteredAll.length === 1 ? 'candidate' : 'candidates'}
                  </span>
                </div>
                {hasActiveFilters && (
                  <span className="text-[10px] font-bold text-amber-500 bg-amber-500/10 border border-amber-500/20 px-2 py-1 rounded-full">
                    Filtered
                  </span>
                )}
              </div>

              {/* Export CSV button */}
              <button
                onClick={handleExportCSV}
                className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white text-xs font-extrabold transition-all duration-150 shadow-sm shadow-emerald-500/30 w-full"
              >
                <FileDown size={13} />
                Export CSV
              </button>

              {/* Conditional Reset Filters */}
              {hasActiveFilters && (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setMinMatchScore(0);
                    setFilterNoticePeriod('all');
                    setSortBy('matchScore');
                  }}
                  className="text-[11px] font-extrabold text-red-500 hover:text-red-600 flex items-center justify-center gap-1 bg-transparent border-none cursor-pointer p-0 transition-colors w-full"
                >
                  ✕ Reset All Filters
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* RENDER KANBAN PIPELINE BOARD */}
      <div className="flex items-start gap-4 overflow-x-auto pb-6 pt-2 scroll-smooth select-none min-h-[500px]">
        {columns.map((col) => {
          let colApplicants = filteredAll.filter(a => a.status === col.id);
          
          // Apply sorting rules
          colApplicants = [...colApplicants].sort((a, b) => {
            if (sortBy === 'matchScore') {
              return b.matchScore - a.matchScore;
            }
            if (sortBy === 'experience') {
              const expA = getNumericExperience(a.yearsOfExperience);
              const expB = getNumericExperience(b.yearsOfExperience);
              return expB - expA;
            }
            if (sortBy === 'appliedDate') {
              const timeA = a.appliedAt?.seconds || new Date(a.appliedAt).getTime() || 0;
              const timeB = b.appliedAt?.seconds || new Date(b.appliedAt).getTime() || 0;
              return timeB - timeA;
            }
            return 0;
          });

          const hasApplicants = colApplicants.length > 0;
          const avgMatch = hasApplicants
            ? Math.round(colApplicants.reduce((sum, a) => sum + (a.matchScore || 0), 0) / colApplicants.length)
            : 0;

          return (
            <div
              key={col.id}
              onDragOver={onDragOver}
              onDrop={(e) => onDrop(e, col.id)}
              className="flex-1 min-w-[280px] max-w-[320px] bg-slate-50/50 dark:bg-slate-950/40 rounded-2xl p-4 flex flex-col border border-slate-200/50 dark:border-slate-900 max-h-[75vh] overflow-hidden shrink-0"
            >
              {/* Column Header */}
              <div className="flex items-center justify-between mb-4 shrink-0 px-1">
                <div>
                  <div className="flex items-center gap-2">
                    <div className={cn("w-2 h-2 rounded-full", col.color)} />
                    <span className="font-extrabold text-sm text-slate-800 dark:text-white uppercase tracking-wider">{col.label}</span>
                  </div>
                  {colApplicants.length > 1 && (
                    <p className="text-[10px] text-slate-400 font-bold mt-1">Avg Match: {avgMatch}%</p>
                  )}
                </div>
                <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-slate-200/60 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                  {colApplicants.length}
                </span>
              </div>

              {/* Candidate Cards Stream */}
              <div className="flex-1 overflow-y-auto space-y-3 pr-1 custom-scrollbar min-h-[250px]">
                {colApplicants.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-10 px-4 border border-dashed border-slate-200 dark:border-slate-800/80 rounded-xl text-slate-400 text-center text-xs font-bold bg-white/40 dark:bg-slate-900/10">
                    Drag candidates here
                  </div>
                ) : (
                  colApplicants.map((applicant) => {
                    const cardUser = allUsers.find(u => u.id === applicant.userId);
                    const notice = cardUser?.noticePeriod || applicant.noticePeriod || '';
                    const skills = cardUser?.resume?.skills || applicant.skills || [];
                    const isVerified = cardUser?.verificationStatus === 'approved';

                    return (
                      <motion.div
                        key={applicant.id}
                        draggable
                        onDragStart={(e) => onDragStart(e, applicant.id)}
                        onClick={() => handleSelectApplicant(applicant.id)}
                        className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-xl p-4 shadow-sm hover:shadow-md cursor-grab active:cursor-grabbing transition-all hover:border-emerald-500/50 dark:hover:border-emerald-500/50 group relative"
                      >
                        <div className="flex justify-between items-start gap-2 mb-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <h5 className="font-bold text-slate-800 dark:text-white group-hover:text-emerald-600 transition-colors truncate text-sm">
                                {applicant.name}
                              </h5>
                              {isVerified && (
                                <BadgeCheck size={14} className="text-blue-500 fill-blue-500/10 shrink-0" title="Verified Professional" />
                              )}
                            </div>
                            <p className="text-[10px] text-slate-500 truncate mt-0.5">
                              {cardUser?.headline || applicant.jobTitle || 'Professional'}
                            </p>
                          </div>
                          <div className="flex items-center gap-1 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 text-[9px] font-bold px-1.5 py-0.5 rounded-md border border-emerald-100 dark:border-emerald-800/40 shrink-0">
                            <Sparkles size={9} className="text-emerald-500 fill-emerald-500/20 shrink-0" />
                            {applicant.matchScore}%
                          </div>
                        </div>

                        {/* Fast Joiner Notice Badge */}
                        {notice && (notice.toLowerCase().includes('immediate') || notice.toLowerCase().includes('15') || notice.toLowerCase().includes('0') || notice.toLowerCase().includes('10')) && (
                          <div className="mt-2">
                            <span className="px-1.5 py-0.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[8px] font-black rounded border border-emerald-500/20 uppercase tracking-wider">
                              Fast Joiner
                            </span>
                          </div>
                        )}

                        {/* Top 3 Skills Chips */}
                        {skills && skills.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-3">
                            {skills.slice(0, 3).map((skill: string, idx: number) => (
                              <span key={idx} className="px-1.5 py-0.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700/60 text-[9px] font-bold text-slate-500 dark:text-slate-400 rounded">
                                {skill}
                              </span>
                            ))}
                            {skills.length > 3 && (
                              <span className="text-[9px] font-bold text-slate-450 self-center pl-0.5">+{skills.length - 3}</span>
                            )}
                          </div>
                        )}

                        <div className="flex justify-between items-center text-[10px] font-bold text-slate-400 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
                          <span className="truncate max-w-[120px]">{applicant.location || 'Remote'}</span>
                          
                          <div className="relative h-5 flex items-center justify-end min-w-[50px] overflow-hidden">
                            {/* Applied Date - hidden on hover */}
                            <span className="transition-opacity duration-200 group-hover:opacity-0 whitespace-nowrap">
                              {(() => {
                                const raw = applicant.appliedAt;
                                if (!raw) return 'Recently';
                                const d = raw?.seconds ? new Date(raw.seconds * 1000) : new Date(raw);
                                return isNaN(d.getTime()) ? 'Recently' : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
                              })()}
                            </span>

                            {/* Quick Actions - visible on hover */}
                            <div className="absolute right-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center gap-1 z-10">
                              {applicant.status !== 'rejected' && applicant.status !== 'offer' && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    const nextStatusMap: Record<RealtimeApplication['status'], RealtimeApplication['status']> = {
                                      'applied': 'shortlisted',
                                      'viewed': 'shortlisted',
                                      'shortlisted': 'assignment',
                                      'assignment': 'interview',
                                      'interview': 'offer',
                                      'offer': 'offer',
                                      'rejected': 'applied'
                                    };
                                    const nextStatus = nextStatusMap[applicant.status];
                                    const progressMap = {
                                      'applied': 0,
                                      'viewed': 20,
                                      'shortlisted': 40,
                                      'assignment': 60,
                                      'interview': 80,
                                      'offer': 100,
                                      'rejected': 0
                                    };
                                    if (applicant.status === 'shortlisted') {
                                      setSelectedApplicantId(applicant.id);
                                      setShowAssignmentModal(true);
                                    } else {
                                      updateStatus(applicant.id, nextStatus, progressMap[nextStatus]);
                                      showToast(`Promoted ${applicant.name} to ${nextStatus}!`);
                                    }
                                  }}
                                  className="w-5 h-5 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center border border-emerald-200 dark:border-emerald-800/40 hover:bg-emerald-600 hover:text-white dark:hover:bg-emerald-500 dark:hover:text-slate-950 transition-colors shadow-sm cursor-pointer"
                                  title={applicant.status === 'shortlisted' ? "Send Technical Assignment" : "Promote Candidate"}
                                >
                                  <CheckCheck size={10} />
                                </button>
                              )}
                              
                              {applicant.status !== 'rejected' && applicant.status !== 'offer' && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    updateStatus(applicant.id, 'rejected', 0);
                                    showToast(`Rejected ${applicant.name}.`);
                                  }}
                                  className="w-5 h-5 rounded-full bg-red-50 dark:bg-red-955 text-red-600 dark:text-red-400 flex items-center justify-center border border-red-200 dark:border-red-900/40 hover:bg-red-600 hover:text-white dark:hover:bg-red-500 dark:hover:text-slate-950 transition-colors shadow-sm cursor-pointer"
                                  title="Reject Candidate"
                                >
                                  <XCircle size={10} />
                                </button>
                              )}
                            </div>
                          </div>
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

                <div className="flex items-center gap-2 shrink-0 flex-wrap">
                  {linkedinValue && (
                    <a href={linkedinValue.startsWith('http') ? linkedinValue : `https://${linkedinValue}`}
                      target="_blank" rel="noreferrer"
                      className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/40 text-blue-600 dark:text-blue-400 text-[11px] font-bold transition-colors border border-blue-200/60 dark:border-blue-800/60"
                      title="LinkedIn Profile">
                      <ExternalLink size={12} />
                      LinkedIn
                    </a>
                  )}
                  {resolvedGithub && (
                    <a href={resolvedGithub.startsWith('http') ? resolvedGithub : `https://${resolvedGithub}`}
                      target="_blank" rel="noreferrer"
                      className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-[11px] font-bold transition-colors border border-slate-200/60 dark:border-slate-700/60"
                      title="GitHub Profile">
                      <Github size={12} />
                      GitHub
                    </a>
                  )}
                  {resolvedPortfolio && (
                    <a href={resolvedPortfolio.startsWith('http') ? resolvedPortfolio : `https://${resolvedPortfolio}`}
                      target="_blank" rel="noreferrer"
                      className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 text-[11px] font-bold transition-colors border border-emerald-200/60 dark:border-emerald-800/60"
                      title="Portfolio">
                      <Link size={12} />
                      Portfolio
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
                                  {exp.description && exp.description !== 'Core Profile Snapshot' && (
                                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">{exp.description}</p>
                                  )}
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
                                      {edu.year ? `${edu.year}` : (edu.startDate && edu.completionDate ? `${edu.startDate} - ${edu.completionDate}` : '')}
                                    </span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </section>
                        )}

                        {/* Certifications & Courses */}
                        {certificationsValue.length > 0 && (
                          <section className="space-y-3">
                            <h4 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
                              <BadgeCheck size={16} className="text-emerald-500" /> Certifications & Courses
                            </h4>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              {certificationsValue.map((cert: any, i: number) => {
                                // Strip out 'Class of' prefix from any historical data if present
                                let rawYear = '';
                                if (cert && typeof cert === 'object') {
                                  const yr = cert.year || '';
                                  rawYear = String(yr).replace(/class\s+of\s+/i, '').trim();
                                }

                                return (
                                  <div key={i} className="flex gap-3 p-3.5 bg-emerald-50/30 dark:bg-emerald-950/10 border border-emerald-100/50 dark:border-emerald-800/20 rounded-2xl transition-all hover:border-emerald-500/30">
                                    <div className="w-8 h-8 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
                                      <BadgeCheck size={16} />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                      <h5 className="text-xs font-bold text-slate-800 dark:text-white leading-tight">
                                        {typeof cert === 'string' ? cert : (cert.name || cert.title)}
                                      </h5>
                                      {typeof cert !== 'string' && (
                                        <div className="mt-1 space-y-0.5">
                                          {cert.issuer && (
                                            <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                                              at {cert.issuer}
                                            </p>
                                          )}
                                          {rawYear && (
                                            <p className="text-[9px] text-emerald-600 dark:text-emerald-400/80 font-black">
                                              {rawYear}
                                            </p>
                                          )}
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </section>
                        )}
                      </div>
                    )}

                    {/* TAB: AI MATCH ANALYSIS */}
                    {panelTab === 'aimatch' && (
                      <div className="space-y-6 animate-in fade-in duration-200">
                        {/* Minimal Match Header */}
                        <div className="flex justify-between items-center pb-4 border-b border-slate-100 dark:border-slate-800/80">
                          <div>
                            <h4 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
                              <Brain size={16} className="text-emerald-500" /> AI Recommendation Analysis
                            </h4>
                            <p className="text-[11px] text-slate-400 mt-0.5">Automated screening alignment score</p>
                          </div>
                          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 text-xs font-black rounded-xl border border-emerald-100 dark:border-emerald-800/40">
                            <Sparkles size={12} className="text-emerald-500 shrink-0" />
                            {selectedApplicant.matchScore}% Match
                          </div>
                        </div>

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
                          <section className="space-y-3">
                            <h4 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
                              <ClipboardList size={16} className="text-emerald-500" /> Screening Responses
                            </h4>
                            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                              {selectedApplicant.screeningAnswers.map((ans: any, idx: number) => {
                                const isKnockoutMatch = ans.isKnockout && (String(ans.answer).toLowerCase() === 'no' || String(ans.answer).toLowerCase() === 'false');
                                
                                return (
                                  <div 
                                    key={idx} 
                                    className="py-3.5 first:pt-0 last:pb-0"
                                  >
                                    <div className="space-y-1.5">
                                      <p className="text-xs font-bold text-slate-500 dark:text-slate-400 leading-relaxed">
                                        Q: {ans.question}
                                      </p>
                                      <p className={cn(
                                        "text-xs font-semibold leading-relaxed pl-3 border-l-2",
                                        isKnockoutMatch
                                          ? "text-red-500 border-red-500/50"
                                          : String(ans.answer).toLowerCase() === 'yes'
                                            ? "text-emerald-500 border-emerald-500/50"
                                            : "text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-700"
                                      )}>
                                        {ans.answer || <span className="text-slate-400 italic">Not answered</span>}
                                      </p>
                                    </div>
                                  </div>
                                );
                              })}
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
                                  <a href={selectedApplicant.assignment.submissionUrl.startsWith('http') ? selectedApplicant.assignment.submissionUrl : `https://${selectedApplicant.submissionUrl}`} target="_blank" rel="noreferrer" className="text-xs text-emerald-700 dark:text-emerald-400 hover:underline font-bold break-all flex items-center gap-2">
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
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200/70 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/30 text-sm dark:text-white transition-all resize-none"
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
