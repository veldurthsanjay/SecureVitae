import React from 'react';
import { motion } from 'motion/react';
import { ExternalLink, Github, Link, X, FileText, Download } from 'lucide-react';
import { Badge } from '../../../../Shared/Badge';
import { Button } from '../../../../Shared/Button';
import { cn } from '../../../../Shared/lib/utils';

// Import Tabs
import { OverviewTab } from './tabs/OverviewTab';
import { AiMatchTab } from './tabs/AiMatchTab';
import { TechnicalTab } from './tabs/TechnicalTab';
import { NotesTab } from './tabs/NotesTab';

interface ApplicantDetailPanelProps {
  selectedApplicant: any;
  selectedUser: any;
  panelTab: 'overview' | 'aimatch' | 'technical' | 'notes';
  onTabChange: (tab: 'overview' | 'aimatch' | 'technical' | 'notes') => void;
  onClose: () => void;
  
  // Value calculations from parent
  nameValue: string;
  emailValue: string;
  titleValue: string;
  linkedinValue: string | null;
  resolvedGithub: string | null;
  resolvedPortfolio: string | null;
  resumeUrlValue: string | null;
  resumeFileNameValue: string | null;
  yearsOfExpValue: string;
  noticePeriodValue: string;
  currentSalaryValue: string;
  expectedSalaryValue: string;
  workModeValue: string;
  locationValue: string;
  skillsValue: string[];
  experienceValue: any[];
  educationValue: any[];
  certificationsValue: any[];
  matchedSkills: string[];
  missingSkills: string[];

  // Callback handlers
  handleDownloadResume: (e: React.MouseEvent, app: any) => void;
  updateStatus: (id: string, status: string, score: number) => void;
  showToast: (msg: string) => void;
  setShowAssignmentModal: (show: boolean) => void;

  // Notes callbacks
  noteText: string;
  setNoteText: (text: string) => void;
  onSaveNote: () => Promise<void>;
  onUpdateNote: (index: number, text: string) => Promise<void>;
  onDeleteNote: (index: number) => Promise<void>;
  onMarkReviewed: () => Promise<void>;
}

export function ApplicantDetailPanel({
  selectedApplicant,
  selectedUser,
  panelTab,
  onTabChange,
  onClose,

  // values
  nameValue,
  emailValue,
  titleValue,
  linkedinValue,
  resolvedGithub,
  resolvedPortfolio,
  resumeUrlValue,
  resumeFileNameValue,
  yearsOfExpValue,
  noticePeriodValue,
  currentSalaryValue,
  expectedSalaryValue,
  workModeValue,
  locationValue,
  skillsValue,
  experienceValue,
  educationValue,
  certificationsValue,
  matchedSkills,
  missingSkills,

  // handlers
  handleDownloadResume,
  updateStatus,
  showToast,
  setShowAssignmentModal,

  // notes callbacks
  noteText,
  setNoteText,
  onSaveNote,
  onUpdateNote,
  onDeleteNote,
  onMarkReviewed
}: ApplicantDetailPanelProps) {
  return (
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
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/40 text-blue-600 dark:text-blue-400 text-[11px] font-bold transition-colors border border-blue-200/60 dark:border-blue-800/60 cursor-pointer"
                title="LinkedIn Profile">
                <ExternalLink size={12} />
                LinkedIn
              </a>
            )}
            {resolvedGithub && (
              <a href={resolvedGithub.startsWith('http') ? resolvedGithub : `https://${resolvedGithub}`}
                target="_blank" rel="noreferrer"
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-[11px] font-bold transition-colors border border-slate-200/60 dark:border-slate-700/60 cursor-pointer"
                title="GitHub Profile">
                <Github size={12} />
                GitHub
              </a>
            )}
            {resolvedPortfolio && (
              <a href={resolvedPortfolio.startsWith('http') ? resolvedPortfolio : `https://${resolvedPortfolio}`}
                target="_blank" rel="noreferrer"
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 text-[11px] font-bold transition-colors border border-emerald-200/60 dark:border-emerald-800/60 cursor-pointer"
                title="Portfolio">
                <Link size={12} />
                Portfolio
              </a>
            )}
            <button
              onClick={onClose}
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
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
                  className="text-[10px] font-extrabold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2 py-1 rounded-lg transition-all cursor-pointer"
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
            <div className="flex border-b border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/20 shrink-0 px-2 sm:px-4 overflow-x-auto no-scrollbar flex-nowrap">
              {(['overview', 'aimatch', 'technical', 'notes'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => onTabChange(tab)}
                  className={cn(
                    "px-4 py-3.5 text-xs font-bold uppercase tracking-wider relative transition-all border-b-2 border-transparent cursor-pointer shrink-0",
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
              {panelTab === 'overview' && (
                <OverviewTab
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
                  summaryValue={selectedApplicant?.summary || selectedUser?.resume?.summary || ''}
                />
              )}
              {panelTab === 'aimatch' && (
                <AiMatchTab
                  matchScore={selectedApplicant.matchScore}
                  matchedSkills={matchedSkills}
                  missingSkills={missingSkills}
                  screeningAnswers={selectedApplicant.screeningAnswers}
                />
              )}
              {panelTab === 'technical' && (
                <TechnicalTab
                  selectedApplicant={selectedApplicant}
                  onSendAssignmentClick={() => setShowAssignmentModal(true)}
                  onMarkReviewed={onMarkReviewed}
                />
              )}
              {panelTab === 'notes' && (
                <NotesTab
                  selectedApplicant={selectedApplicant}
                  noteText={noteText}
                  setNoteText={setNoteText}
                  onSaveNote={onSaveNote}
                  onUpdateNote={onUpdateNote}
                  onDeleteNote={onDeleteNote}
                />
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
                    onClose();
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
                    onClose();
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
                      onClose();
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
  );
}
