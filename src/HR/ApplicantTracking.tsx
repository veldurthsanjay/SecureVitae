import React, { useState, useEffect } from 'react';
import {
  ClipboardList,
  CheckCheck,
  XCircle,
  Send,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../Shared/context/AuthContext';
import { RealtimeApplication } from '../Shared/context/RealtimeContext';
import { useRealtimeStore } from '../Shared/store/useRealtimeStore';
import { db } from '../Shared/lib/firebase';
import { doc, updateDoc, onSnapshot } from 'firebase/firestore';
import { logSecurityEvent } from '../Shared/lib/auditLogger';
import type { User } from '../Shared/context/AuthContext';
import { jsPDF } from 'jspdf';

// Import Modular Refactored Subcomponents
import { FilterHeader } from './components/ApplicantTracking/FilterHeader';
import { KanbanBoard } from './components/ApplicantTracking/Kanban/KanbanBoard';
import { ApplicantDetailPanel } from './components/ApplicantTracking/DetailPanel/ApplicantDetailPanel';

export function ApplicantTracking() {
  const getTodayString = () => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  const { 
    user,
    addApplicantNote, 
    editApplicantNote, 
    deleteApplicantNote, 
    jobs, 
    allUsers, 
    sendAssignment 
  } = useAuth();
  
  const applications = useRealtimeStore(state => state.applications);
  const storeUpdateStatus = useRealtimeStore(state => state.updateStatus);
  const updateStatus = (id: string, status: RealtimeApplication['status'], progress?: number) => {
    storeUpdateStatus(id, status, progress || 0, user, jobs);
  };
  
  const [selectedApplicantId, setSelectedApplicantId] = useState<string | null>(null);
  const [selectedJobId, setSelectedJobId] = useState<string>('');
  const selectedApplicant = applications.find(a => a.id === selectedApplicantId) || null;
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  useEffect(() => {
    if (selectedApplicant) {
      logSecurityEvent(user, 'CANDIDATE_PROFILE_VIEW', {
        applicantId: selectedApplicant.id,
        applicantName: selectedApplicant.name,
        jobId: selectedApplicant.jobId
      });
    }
  }, [selectedApplicantId]);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [minMatchScore, setMinMatchScore] = useState(0);
  const [filterNoticePeriod, setFilterNoticePeriod] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'matchScore' | 'experience' | 'appliedDate'>('matchScore');
  const [panelTab, setPanelTab] = useState<'overview' | 'aimatch' | 'technical' | 'notes'>('overview');

  // Listen to hash changes for deep linking
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.slice(1);
      const parts = hash.split('/');
      
      // If we are looking at applicants tab
      if (parts[0] === 'applicants') {
        if (parts[1] === 'view' && parts[2]) {
          setSelectedApplicantId(parts[2]);
          if (parts[3]) {
            const validTabs = ['overview', 'aimatch', 'technical', 'notes'] as const;
            if (validTabs.includes(parts[3] as any)) {
              setPanelTab(parts[3] as any);
            }
          }
        } else {
          setSelectedApplicantId(null);
        }
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    handleHashChange(); // Align on mount

    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [applications]);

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
    const applicant = applications.find(a => a.id === id);
    if (applicant && applicant.status === 'applied') {
      updateStatus(applicant.id, 'viewed', 25);
    }
    // Update hash to open profile drawer
    window.location.hash = `applicants/view/${id}/overview`;
  };

  const handleClosePanel = () => {
    window.location.hash = 'applicants';
  };

  const handleTabChange = (tab: 'overview' | 'aimatch' | 'technical' | 'notes') => {
    if (selectedApplicantId) {
      window.location.hash = `applicants/view/${selectedApplicantId}/${tab}`;
    }
  };

  const [noteText, setNoteText] = useState('');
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

  const handleUpdateNote = async (index: number, text: string) => {
    if (!selectedApplicantId || !text.trim()) return;
    try {
      await editApplicantNote(selectedApplicantId, index, text);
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

  // CSV Export — downloads all currently-visible (filtered) candidates
  const handleExportCSV = () => {
    if (filteredAll.length === 0) {
      showToast('No candidates to export.', 'error');
      return;
    }
    
    logSecurityEvent(user, 'CSV_EXPORT', {
      jobId: selectedJobId || 'All Jobs',
      candidateCount: filteredAll.length
    });

    const headers = ['Name', 'Email', 'Stage', 'Match Score (%)', 'Notice Period', 'Experience', 'Applied Date', 'Location'];
    const rows = filteredAll.map(a => [
      `"${(a.name || '').replace(/"/g, '""')}"`,
      `"${(a.email || '').replace(/"/g, '""')}"`,
      `"${(a.status || '').replace(/"/g, '""')}"`,
      a.matchScore ?? '',
      `"${(a.noticePeriod || 'N/A').replace(/"/g, '""')}"`,
      `"${String(a.yearsOfExperience || 'N/A').replace(/"/g, '""')}"`,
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

  const activeJob = jobs.find(j => j.id === selectedJobId) || jobs[0];

  // Safe Profile Values with Fallbacks
  const nameValue = selectedUser?.name || selectedApplicant?.name || '';
  const emailValue = selectedUser?.email || selectedApplicant?.email || '';
  const locationValue = selectedUser?.location || selectedApplicant?.location || 'Not Specified';
  const titleValue = selectedUser?.headline || selectedApplicant?.currentTitle || 'Professional';
  const linkedinValue = selectedApplicant?.linkedinUrl || selectedUser?.linkedin || selectedUser?.linkedinUrl || '';
  const portfolioValue = selectedUser?.portfolio || selectedUser?.portfolioUrl || selectedApplicant?.portfolioUrl || '';
  const githubValue = (selectedUser as any)?.github || (selectedUser as any)?.githubUrl || '';
  const isPortfolioGithub = portfolioValue.toLowerCase().includes('github.com');
  const resolvedGithub = githubValue || (isPortfolioGithub ? portfolioValue : '');
  const resolvedPortfolio = !isPortfolioGithub ? portfolioValue : '';
  const noticePeriodValue = selectedUser?.noticePeriod || selectedApplicant?.noticePeriod || 'Immediate';
  
  const rawCurrentSalary = selectedUser?.currentSalary !== undefined ? selectedUser.currentSalary : selectedApplicant?.currentSalary;
  const currentSalaryValue = formatCTC(rawCurrentSalary);

  const rawExpectedSalary = selectedUser?.expectedSalary !== undefined ? selectedUser.expectedSalary : selectedApplicant?.expectedSalary;
  const expectedSalaryValue = formatCTC(rawExpectedSalary);

  const workModeValue = selectedUser?.workModePreference || selectedUser?.preferredWorkMode || selectedApplicant?.workModePreference || 'Remote';

  const resumeFileNameValue = selectedUser?.resume?.resumeFileName || selectedApplicant?.resumeFileName || '';
  const resumeUrlValue = selectedUser?.resume?.resumeUrl || selectedUser?.resume?.resumeBase64 || selectedApplicant?.resumeUrl || selectedApplicant?.resume?.resumeBase64 || '';
  const skillsValue = selectedUser?.resume?.skills || selectedApplicant?.skills || [];
  const experienceValue = selectedUser?.resume?.experience || selectedApplicant?.experience || [];
  const rawEducation = selectedUser?.resume?.education || selectedApplicant?.education || [];
  const rawCertifications = selectedUser?.resume?.certifications || selectedApplicant?.certifications || [];

  // Helper to classify certs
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

  const educationValue = rawEducation.filter((edu: any) => !isCertItem(edu));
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

  // AI skills match computation
  const jobSkills = activeJob?.skills || [];
  const matchedSkills = skillsValue.filter((s: string) => jobSkills.some((js: string) => js.toLowerCase().includes(s.toLowerCase()) || s.toLowerCase().includes(js.toLowerCase())));
  const missingSkills = jobSkills.filter((js: string) => !skillsValue.some((s: string) => s.toLowerCase().includes(js.toLowerCase()) || js.toLowerCase().includes(s.toLowerCase())));

  const handleMarkReviewed = async () => {
    if (!selectedApplicantId) return;
    try {
      await updateDoc(doc(db, 'applicants', selectedApplicantId), { 'assignment.status': 'reviewed' });
      showToast('Assignment marked as reviewed!');
    } catch (e: any) {
      showToast('Failed to review assignment: ' + e.message, 'error');
    }
  };

  const handlePromoteCandidate = (app: RealtimeApplication) => {
    const nextStatusMap: Record<RealtimeApplication['status'], RealtimeApplication['status']> = {
      'applied': 'shortlisted',
      'viewed': 'shortlisted',
      'shortlisted': 'assignment',
      'assignment': 'interview',
      'interview': 'offer',
      'offer': 'offer',
      'rejected': 'applied'
    };
    const nextStatus = nextStatusMap[app.status];
    const progressMap = {
      'applied': 0,
      'viewed': 20,
      'shortlisted': 40,
      'assignment': 60,
      'interview': 80,
      'offer': 100,
      'rejected': 0
    };
    if (app.status === 'shortlisted') {
      handleSelectApplicant(app.id);
      setShowAssignmentModal(true);
    } else {
      updateStatus(app.id, nextStatus, progressMap[nextStatus]);
      showToast(`Promoted ${app.name} to ${nextStatus}!`);
    }
  };

  const handleRejectCandidate = (app: RealtimeApplication) => {
    updateStatus(app.id, 'rejected', 0);
    showToast(`Rejected ${app.name}.`);
  };

  return (
    <div className="space-y-6">
      {/* 1. Header Filters */}
      <FilterHeader
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedJobId={selectedJobId}
        setSelectedJobId={setSelectedJobId}
        jobs={jobs}
        minMatchScore={minMatchScore}
        setMinMatchScore={setMinMatchScore}
        filterNoticePeriod={filterNoticePeriod}
        setFilterNoticePeriod={setFilterNoticePeriod}
        sortBy={sortBy}
        setSortBy={setSortBy}
        filteredCount={filteredAll.length}
        hasActiveFilters={hasActiveFilters}
        handleExportCSV={handleExportCSV}
      />

      {/* 2. Kanban Board */}
      <KanbanBoard
        filteredApplicants={filteredAll}
        allUsers={allUsers}
        sortBy={sortBy}
        draggedOverColumn={null}
        onDragOver={onDragOver}
        onDrop={onDrop}
        onDragLeave={() => {}}
        onDragStart={onDragStart}
        onSelect={handleSelectApplicant}
        onPromote={handlePromoteCandidate}
        onReject={handleRejectCandidate}
      />

      {/* 3. Applicant Details Splitscreen Panel */}
      <AnimatePresence>
        {selectedApplicant && (
          <ApplicantDetailPanel
            selectedApplicant={selectedApplicant}
            selectedUser={selectedUser}
            panelTab={panelTab}
            onTabChange={handleTabChange}
            onClose={handleClosePanel}
            nameValue={nameValue}
            emailValue={emailValue}
            titleValue={titleValue}
            linkedinValue={linkedinValue}
            resolvedGithub={resolvedGithub}
            resolvedPortfolio={resolvedPortfolio}
            resumeUrlValue={resumeUrlValue}
            resumeFileNameValue={resumeFileNameValue}
            yearsOfExpValue={yearsOfExpValue}
            noticePeriodValue={noticePeriodValue}
            currentSalaryValue={currentSalaryValue}
            expectedSalaryValue={expectedSalaryValue}
            workModeValue={workModeValue}
            locationValue={locationValue}
            skillsValue={skillsValue}
            experienceValue={experienceValue}
            educationValue={educationValue}
            certificationsValue={certificationsValue}
            matchedSkills={matchedSkills}
            missingSkills={missingSkills}
            handleDownloadResume={handleDownloadResume}
            updateStatus={updateStatus}
            showToast={showToast}
            setShowAssignmentModal={setShowAssignmentModal}
            noteText={noteText}
            setNoteText={setNoteText}
            onSaveNote={handleSaveNote}
            onUpdateNote={handleUpdateNote}
            onDeleteNote={handleDeleteNote}
            onMarkReviewed={handleMarkReviewed}
          />
        )}
      </AnimatePresence>

      {/* 4. Send Assignment Compose Modal */}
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
                  className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-slate-400 transition-colors cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>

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
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200/70 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/30 text-sm dark:text-white transition-all resize-none animate-none"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Due Date *</label>
                    <input
                      type="date"
                      min={getTodayString()}
                      value={assignmentForm.dueDate}
                      onChange={(e) => setAssignmentForm(f => ({ ...f, dueDate: e.target.value }))}
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/30 text-sm dark:text-white transition-all cursor-pointer"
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
              ? 'bg-red-55 text-red-600 border-red-200 dark:bg-red-900/90 dark:text-red-100 dark:border-red-800'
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
