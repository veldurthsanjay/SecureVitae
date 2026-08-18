import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X, FileText, UploadCloud, ArrowRight, Mail, Building2, HelpCircle, Brain
} from 'lucide-react';
import { CompanyLogo } from '../CompanyLogo';
import { useToast } from '../../context/ToastContext';

interface EntryScreenProps {
  job: any;
  engine: any;
  isAiParsing: boolean;
  showMatchTooltip: boolean;
  setShowMatchTooltip: (show: boolean) => void;
  setStep: (step: any) => void;
  onClose: () => void;
  handleFileDrop: (file: File) => Promise<void>;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
}

export function EntryScreen({
  job,
  engine,
  isAiParsing,
  showMatchTooltip,
  setShowMatchTooltip,
  setStep,
  onClose,
  handleFileDrop,
  fileInputRef
}: EntryScreenProps) {
  const { error: showToastError } = useToast();
  const hasProfileResume = !!engine.user?.resume?.resumeFileName;
  const hasResume = hasProfileResume || !!engine.customResumeFile;

  // Context-aware button actions & styling based on profile readiness
  const onApplyClick = () => {
    // 1. Validate mandatory screening questions FIRST — candidate must answer recruiter questions
    const screeningQuestions = job.questions || [];
    for (let i = 0; i < screeningQuestions.length; i++) {
      const q = screeningQuestions[i];
      if (q.isKnockout && q.type === 'Yes/No' && engine.answers[i] === 'No') {
        engine.handleApply(); // This will trigger the knockout screen
        return;
      }
      if (q.isKnockout && !(engine.answers[i] || '').trim()) {
        const errorMsg = `Please answer the mandatory screening question: "${q.text}"`;
        engine.setError(errorMsg);
        showToastError(errorMsg);
        setStep('screening-pop');
        return;
      }
    }

    // 2. Validate mandatory fields FIRST (Notice Period and CTCs)
    if (engine.isNoticeMissing || engine.isSalaryMissing) {
      const errorMsg = engine.isNoticeMissing
        ? "Please select your Notice Period."
        : "Please fill in your Current CTC and Expected CTC.";
      engine.setError(errorMsg);
      showToastError(errorMsg);
      setStep('screening-pop');
      return;
    }

    // 3. Identity Verification Gate SECOND — check verification status once form answers are provided
    if (engine.user?.role === 'jobseeker' && engine.user?.verificationStatus !== 'approved') {
      setStep('verify-gate');
      return;
    }

    // 4. Eligibility Check THIRD — check hard criteria mismatches (Education / Experience / Skills)
    if (engine.ineligibilityMismatches && engine.ineligibilityMismatches.length > 0) {
      setStep('eligibility-review');
      return;
    }

    engine.handleApply();
  };

  const buttonAction = engine.completionRate < 60 ? () => setStep('flow') : onApplyClick;
  const buttonColorClass = engine.completionRate >= 60
    ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 shadow-xl shadow-emerald-600/15 dark:shadow-none text-white border-none relative overflow-hidden group/btn'
    : 'bg-slate-900 text-white dark:bg-slate-950 border border-slate-800 shadow-sm';

  const handleSkipToManual = () => {
    if (hasProfileResume) {
      engine.setUseProfileResume(true);
    }
    setStep('flow');
  };

  return (
    <div className="min-h-full flex flex-col items-center justify-center py-4 w-full">
      {hasResume ? (
        <motion.div
          key="instant-apply-screen"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          transition={{ duration: 0.2 }}
          className="bg-gradient-to-br from-emerald-50/40 via-white to-teal-50/20 dark:from-emerald-950/10 dark:via-slate-900/60 dark:to-teal-950/10 border border-slate-200/60 dark:border-slate-800/80 rounded-[2rem] p-4 pb-10 sm:p-6 sm:pb-16 shadow-2xl w-full max-w-sm text-center relative overflow-hidden group my-auto z-10"
        >
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-500" />

          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 hover:bg-white hover:text-slate-950 dark:hover:bg-white dark:hover:text-slate-950 rounded-full transition-colors text-slate-400 hover:text-slate-600 cursor-pointer bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm border border-slate-200/60 dark:border-slate-855 shadow-sm z-20"
          >
            <X size={12} />
          </button>

          <div className="mb-5 border-b border-slate-100 dark:border-slate-800/80 pb-3 mt-1 flex items-center gap-3">
            <CompanyLogo
              companyId={job.companyId}
              className="w-10 h-10 bg-slate-50 dark:bg-slate-800/50 rounded-xl flex items-center justify-center border border-slate-100 dark:border-slate-750 shrink-0 overflow-hidden"
              imageClassName="w-full h-full object-contain p-1.5"
              fallbackIcon={<Building2 className="text-emerald-600" size={20} />}
            />
            <div className="min-w-0 text-left">
              <h2 className="text-sm font-black text-slate-900 dark:text-white leading-tight truncate">{job.title}</h2>
              <p className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mt-0.5 truncate">
                {job.companyName} • {job.location || job.city}
              </p>
            </div>
          </div>

          {isAiParsing ? (
            <ParsingScanner />
          ) : (
            <>
              <div className="relative w-20 h-20 mx-auto mb-4 flex items-center justify-center">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 15, ease: "linear" }}
                  className="absolute inset-0 rounded-full border border-dashed border-emerald-200/60 dark:border-emerald-800/30"
                />

                <svg className="w-18 h-18 transform -rotate-90">
                  <circle cx="36" cy="36" r="30" strokeWidth="4.5" className="stroke-slate-100 dark:stroke-slate-800/60" fill="transparent" />
                  <motion.circle
                    cx="36"
                    cy="36"
                    r="30"
                    strokeWidth="4.5"
                    className="stroke-emerald-500 dark:stroke-emerald-400"
                    initial={{ strokeDashoffset: 2 * Math.PI * 30 }}
                    animate={{ strokeDashoffset: 2 * Math.PI * 30 * (1 - engine.matchScore / 100) }}
                    transition={{ duration: 1.2, ease: "easeOut" }}
                    strokeDasharray={2 * Math.PI * 30}
                    fill="transparent"
                    strokeLinecap="round"
                  />
                </svg>

                <div className="absolute flex flex-col items-center justify-center">
                  <span className="text-base font-black text-slate-900 dark:text-white leading-none">{engine.matchScore}%</span>
                  <span className="text-[7.5px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest mt-0.5">Match</span>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowMatchTooltip(!showMatchTooltip);
                  }}
                  className="absolute -top-1.5 -right-1.5 p-1 rounded-full bg-white dark:bg-slate-900 shadow-md border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-emerald-500 transition-colors cursor-pointer z-10"
                  aria-label="Match score explanation"
                >
                  <HelpCircle size={10} />
                </button>

                <AnimatePresence>
                  {showMatchTooltip && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95, y: -5 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: -5 }}
                      transition={{ duration: 0.15 }}
                      className="absolute left-1/2 -translate-x-1/2 bottom-full mb-3 w-56 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl rounded-2xl p-3.5 z-30 text-left cursor-default pointer-events-auto"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex items-center justify-between mb-1.5 pb-1 border-b border-slate-100 dark:border-slate-800">
                        <h4 className="text-[9px] font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1">
                          <Brain size={11} className="text-emerald-500" /> Match Score Criteria
                        </h4>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowMatchTooltip(false);
                          }}
                          className="p-0.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors cursor-pointer"
                        >
                          <X size={9} />
                        </button>
                      </div>
                      <div className="space-y-1.5 text-[8.5px] font-semibold text-slate-500 dark:text-slate-400 leading-normal">
                        <div className="flex justify-between items-center">
                          <span>Skills Match (40%)</span>
                          <span className="font-extrabold text-emerald-600 dark:text-emerald-400">Keywords</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>Experience (30%)</span>
                          <span className="font-extrabold text-emerald-600 dark:text-emerald-400">Years Fit</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>Career Title (20%)</span>
                          <span className="font-extrabold text-emerald-600 dark:text-emerald-400">Headline</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>Screening (10%)</span>
                          <span className="font-extrabold text-emerald-600 dark:text-emerald-400">Answers</span>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="mb-4">
                <span className="text-[8px] font-black text-emerald-700 dark:text-emerald-400 uppercase tracking-widest bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-0.5 rounded-full border border-emerald-100/30 dark:border-emerald-900/10">
                  Verified Profile
                </span>
                <h3 className="text-base font-black text-slate-900 dark:text-white mt-2 mb-0.5">{engine.user?.name || engine.name}</h3>
                {engine.user?.email && (
                  <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 flex items-center gap-1 justify-center mt-0.5">
                    <Mail size={10} className="text-slate-400" /> {engine.user.email}
                  </p>
                )}
              </div>

              <div className="w-full p-2.5 bg-white/70 dark:bg-slate-950/70 rounded-xl border border-slate-200/50 dark:border-slate-800/70 flex items-center justify-between shadow-sm mb-4 transition-all hover:border-slate-350 dark:hover:border-slate-700">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="p-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 text-emerald-500 shrink-0">
                    <FileText size={14} />
                  </div>
                  <div className="text-left min-w-0">
                    <p className="text-[11px] font-bold text-slate-800 dark:text-slate-200 truncate max-w-[150px] sm:max-w-[170px]">
                      {engine.customResumeFile ? engine.customResumeName : (engine.user?.resume?.resumeFileName || 'Saved Resume.pdf')}
                    </p>
                  </div>
                </div>
                <span className="bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-405 border border-emerald-100/50 dark:border-emerald-900/20 font-black text-[8px] px-1.5 py-0.5 rounded-md shrink-0 uppercase tracking-wider">
                  Active
                </span>
              </div>

              <div className="w-full space-y-4">
                <input
                  type="file"
                  ref={fileInputRef}
                  accept=".pdf,.doc,.docx"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFileDrop(file);
                  }}
                  onClick={(e) => {
                    (e.target as HTMLInputElement).value = '';
                  }}
                />

                <motion.button
                  whileHover={{ scale: 1.01, y: -0.5 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={buttonAction}
                  disabled={engine.isApplying}
                  className={`w-full flex items-center justify-center px-6 py-3.5 rounded-2xl transition-all cursor-pointer font-black text-sm tracking-wide ${buttonColorClass}`}
                >
                  {engine.isApplying
                    ? 'Submitting...'
                    : (engine.completionRate >= 60 ? 'Instant Apply' : 'Complete Application')}
                </motion.button>

                <div className="flex items-center justify-center gap-3 text-[10px] font-bold text-slate-500 dark:text-slate-400 pt-0.5">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors flex items-center gap-1 bg-transparent border-none cursor-pointer"
                  >
                    <UploadCloud size={12} /> Upload new resume
                  </button>
                  <span className="text-slate-200 dark:text-slate-800 font-normal">|</span>
                  <button
                    type="button"
                    onClick={() => setStep('flow')}
                    className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors bg-transparent border-none cursor-pointer"
                  >
                    Review manually
                  </button>
                </div>
              </div>
            </>
          )}
        </motion.div>
      ) : (
        <motion.div
          key="entry-screen-no-resume"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          transition={{ duration: 0.2 }}
          className="min-h-full flex flex-col items-center justify-center py-4 w-full"
        >
          <div className="w-full max-w-sm my-auto bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 rounded-[2rem] p-6 shadow-2xl relative group z-10">
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-1.5 hover:bg-white hover:text-slate-950 dark:hover:bg-white dark:hover:text-slate-950 rounded-full transition-colors text-slate-400 hover:text-slate-600 cursor-pointer bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm border border-slate-200/60 dark:border-slate-855 shadow-sm z-20"
            >
              <X size={12} />
            </button>

            <div className="text-center mb-4 flex flex-col items-center">
              <CompanyLogo
                companyId={job.companyId}
                className="w-12 h-12 bg-slate-50 dark:bg-slate-800/50 rounded-xl flex items-center justify-center border border-slate-100 dark:border-slate-750 shrink-0 overflow-hidden mb-2"
                imageClassName="w-full h-full object-contain p-1.5"
                fallbackIcon={<Building2 className="text-emerald-600" size={24} />}
              />
              <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white leading-tight">{job.title}</h2>
              <p className="text-[10px] sm:text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mt-0.5">
                {job.companyName} • {job.location || job.city}
              </p>
            </div>

            <div
              onClick={() => fileInputRef.current?.click()}
              className="w-full p-4 sm:p-6 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-[2rem] bg-white dark:bg-slate-900/60 hover:border-emerald-500 dark:hover:border-emerald-500 hover:bg-slate-50/50 dark:hover:bg-slate-900/90 transition-all duration-300 text-center cursor-pointer group mb-4 flex flex-col items-center justify-center shadow-md"
            >
              <div className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-3 border border-emerald-100/50 dark:border-emerald-900/30 group-hover:scale-110 transition-transform duration-300">
                <UploadCloud size={18} className="group-hover:translate-y-[-2px] transition-transform duration-300" />
              </div>
              <span className="text-xs font-black text-slate-850 dark:text-white uppercase tracking-wider block">Secure AI</span>
              <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 mt-1 max-w-[200px] leading-relaxed">
                Drop your resume here to instantly pre-fill all application details with Secure AI.
              </span>
              <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mt-2 bg-slate-50 dark:bg-slate-950/40 px-2 py-0.5 rounded border border-slate-100 dark:border-slate-900">
                PDF, DOCX (Max 1MB)
              </span>
            </div>

            <input
              type="file"
              ref={fileInputRef}
              accept=".pdf,.doc,.docx"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileDrop(file);
              }}
              onClick={(e) => {
                (e.target as HTMLInputElement).value = '';
              }}
            />

            <div className="flex justify-center">
              <button
                type="button"
                onClick={handleSkipToManual}
                className="text-xs font-bold text-slate-500 hover:text-slate-850 dark:text-slate-400 dark:hover:text-white transition-colors flex items-center gap-1 cursor-pointer bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 px-5 py-2.5 rounded-full border border-slate-200 dark:border-slate-800 shadow-sm"
              >
                Fill details manually <ArrowRight size={12} />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}

function ParsingScanner() {
  const [phase, setPhase] = React.useState(0);
  const phases = [
    "Reading resume file bytes...",
    "Extracting plain-text context...",
    "Gemini AI mapping skills & education...",
    "Syncing compatibility credentials..."
  ];

  React.useEffect(() => {
    const timer = setInterval(() => {
      setPhase(p => (p + 1) % phases.length);
    }, 950);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center py-12 px-4">
      <div className="relative w-20 h-20 mb-6 flex items-center justify-center">
        <span className="absolute inset-0 rounded-full border border-emerald-500/25 animate-ping" />
        <span className="absolute w-16 h-16 rounded-full border-2 border-emerald-500/40 animate-pulse" />
        <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500 flex items-center justify-center text-emerald-500 relative shadow-lg shadow-emerald-500/20">
          <Brain className="animate-pulse" size={24} />
        </div>

        <motion.div
          animate={{ y: [-32, 32, -32] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent z-10 blur-[1px]"
        />
      </div>

      <h4 className="text-xs font-black text-slate-850 dark:text-white uppercase tracking-widest animate-pulse">
        AI RESUME PARSER
      </h4>
      <p className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 mt-2 text-center h-4 tracking-wide transition-all">
        {phases[phase]}
      </p>
      <p className="text-[9px] text-slate-400 dark:text-slate-500 mt-1.5 max-w-[220px] leading-relaxed text-center font-medium">
        Secure AI is extracting experiences, degrees, and technologies to complete your application.
      </p>
    </div>
  );
}
