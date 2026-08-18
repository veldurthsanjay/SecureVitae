import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X, CheckCircle, ShieldX, Building2, TriangleAlert, Briefcase,
  GraduationCap, Clock, Calendar, Zap, MapPin, Globe, User, Check, ChevronRight, Brain, Lightbulb, ArrowRight
} from 'lucide-react';
import { Badge } from './Badge';
import { Button } from './Button';
import { FeedbackModal } from './components/FeedbackModal';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { useToast } from './context/ToastContext';
import { extractTextFromFile, parseResumeText } from './lib/resumeParser';
import { useApplyEngine, Job, MismatchDetail } from './hooks/useApplyEngine';
import { useRealtimeStore } from './store/useRealtimeStore';
import { PoliteLimitModal } from './components/PoliteLimitModal';

import { EntryScreen } from './components/JobApplication/EntryScreen';
import { FormFlowStep } from './components/JobApplication/FormFlowStep';
import { EasyApplyScreen } from './components/JobApplication/EasyApplyScreen';
import { EligibilityReviewScreen } from './components/JobApplication/EligibilityReviewScreen';
import { ScreeningPopScreen } from './components/JobApplication/ScreeningPopScreen';
import { VerifyGateScreen } from './components/JobApplication/VerifyGateScreen';
import { AppliedSuccessScreen } from './components/JobApplication/AppliedSuccessScreen';

interface JobApplicationModalProps {
  job: Job;
  onClose: () => void;
  onSuccess: () => void;
}

export function JobApplicationModal({ job, onClose, onSuccess }: JobApplicationModalProps) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, updateProfile } = useAuth();
  const { error: showToastError } = useToast();

  const engine = useApplyEngine(job);
  const hasProfileResume = !!user?.resume?.resumeFileName;

  const applications = useRealtimeStore(state => state.applications);
  const isAlreadyApplied = React.useMemo(() => {
    return applications.some(app => app.jobId === job.id && app.userId === user?.id);
  }, [applications, job.id, user?.id]);

  const handleSuccessClose = (action?: () => void) => {
    try {
      sessionStorage.removeItem(`sv_apply_cache_${job.id}`);
    } catch (e) {
      console.error(e);
    }
    if (action) {
      action();
    } else {
      onSuccess();
      onClose();
    }
  };

  // Ref for direct file upload on entry step
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Multi-step controller
  const [step, setStep] = useState<'easy-apply' | 'entry' | 'flow' | 'eligibility-review' | 'screening-pop' | 'verify-gate'>(() => {
    // Verified users always go to 'entry' — this shows the "Instant Apply" card designed for them
    if (user?.verificationStatus === 'approved') {
      return 'entry';
    }
    try {
      const cacheKey = `sv_apply_cache_${job.id}`;
      const cached = sessionStorage.getItem(cacheKey);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed && parsed.step) {
          return parsed.step;
        }
      }
    } catch (e) {
      console.error('Failed to parse cached step:', e);
    }
    return 'entry';
  });

  // Sync step parameter to sessionStorage
  useEffect(() => {
    try {
      const cacheKey = `sv_apply_cache_${job.id}`;
      const cached = sessionStorage.getItem(cacheKey);
      const parsed = cached ? JSON.parse(cached) : {};
      parsed.step = step;
      sessionStorage.setItem(cacheKey, JSON.stringify(parsed));
    } catch (e) {
      console.error('Failed to sync step to sessionStorage:', e);
    }
  }, [step, job.id]);

  // If the user becomes verified, automatically bypass the verify-gate step
  useEffect(() => {
    if (step === 'verify-gate' && user?.role === 'jobseeker' && user.verificationStatus === 'approved') {
      setStep('entry');
    }
  }, [step, user?.verificationStatus, user?.role]);

  // Prevent background body from scrolling while modal is open
  useEffect(() => {
    const originalStyle = window.getComputedStyle(document.body).overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = originalStyle;
    };
  }, []);

  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    screening: true, // Default to first section (screening) open
  });
  const [isAiParsing, setIsAiParsing] = useState(false);
  const [showMatchBreakdown, setShowMatchBreakdown] = useState(false);
  const [showMatchTooltip, setShowMatchTooltip] = useState(false);

  // Rotating motivational tip — one random pick per modal open, stable across re-renders
  const MISMATCH_TIPS = [
    "Your time matters. We found a few gaps, but don't let that discourage you. There are other opportunities that may be a better fit, so keep exploring. Your next opportunity could be closer than you think.",
    "Your time matters. This role may not be the perfect fit, but the right opportunity could be just around the corner. Keep exploring.",
    "Your time matters. We found a few gaps, but don't let that discourage you. There are plenty of other opportunities that may be a better fit for you.",
    "Your time matters. We found a few gaps, but don't let that discourage you. Explore other opportunities that better match your skills and experience.",
  ];
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const mismatchTip = React.useMemo(() => MISMATCH_TIPS[Math.floor(Math.random() * MISMATCH_TIPS.length)], []);

  const toggleSection = (section: string) => {
    setOpenSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const openSection = (section: string) => {
    setOpenSections(prev => ({
      ...prev,
      [section]: true
    }));
  };

  const checkVerificationAndProceed = (action: () => void) => {
    if (user?.role === 'jobseeker' && user.verificationStatus !== 'approved') {
      setStep('verify-gate');
      return;
    }
    action();
  };

  const onApplyClick = () => {
    // 1. Check knockout screening questions FIRST — candidate must answer recruiter questions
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
        if (step === 'flow') {
          openSection('screening');
          setTimeout(() => {
            document.getElementById('accordion-screening')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }, 100);
        } else {
          setStep('screening-pop');
        }
        return;
      }
    }

    // 2. Check mandatory fields FIRST (Notice Period and CTCs)
    if (engine.isNoticeMissing) {
      const errorMsg = "Please select your Notice Period.";
      engine.setError(errorMsg);
      showToastError(errorMsg);
      if (step === 'flow') {
        openSection('salary');
        setTimeout(() => {
          document.getElementById('accordion-salary')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100);
      } else {
        setStep('screening-pop');
      }
      return;
    }
    if (engine.isSalaryMissing) {
      const errorMsg = "Please fill in your Current CTC and Expected CTC.";
      engine.setError(errorMsg);
      showToastError(errorMsg);
      if (step === 'flow') {
        openSection('salary');
        setTimeout(() => {
          document.getElementById('accordion-salary')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100);
      } else {
        setStep('screening-pop');
      }
      return;
    }

    // 3. Identity Verification Gate SECOND — redirect unverified candidates once screening form is filled
    if (user?.role === 'jobseeker' && user.verificationStatus !== 'approved') {
      setStep('verify-gate');
      return;
    }

    // 4. Eligibility Check THIRD — check hard criteria mismatches (Education / Experience / Skills)
    if (engine.ineligibilityMismatches.length > 0 && step !== 'eligibility-review') {
      setStep('eligibility-review');
      return;
    }

    // 5. Apply directly
    engine.handleApply();
  };

  // Scroll visibility for Footer
  const lastScrollY = useRef(0);
  const [showFooter, setShowFooter] = useState(true);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const currentScrollY = e.currentTarget.scrollTop;
    const scrollHeight = e.currentTarget.scrollHeight;
    const clientHeight = e.currentTarget.clientHeight;

    const isAtTop = currentScrollY <= 10;
    const isAtBottom = currentScrollY + clientHeight >= scrollHeight - 10;

    // Footer visibility: show when at top, bottom, or scrolling up
    if (isAtTop || isAtBottom) {
      setShowFooter(true);
    } else if (Math.abs(currentScrollY - lastScrollY.current) > 10) {
      if (currentScrollY > lastScrollY.current) {
        setShowFooter(false);
      } else {
        setShowFooter(true);
      }
    }
    lastScrollY.current = currentScrollY;
  };

  useEffect(() => {
    setShowFooter(true);
  }, [step]);

  // File drop handler logic
  const handleFileDrop = async (file: File) => {
    if (file.size > 1024 * 1024) {
      showToastError("File exceeds 1MB. Please compress your resume and try again.");
      return;
    }

    setIsAiParsing(true);
    engine.setUseProfileResume(false);
    engine.setCustomResumeFile(file);
    engine.setCustomResumeName(file.name);

    // Convert file to base64 immediately for persistence cache
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        engine.setCustomResumeBase64String(reader.result);
      }
    };

    try {
      const extractedText = await extractTextFromFile(file);
      const viteKey = (import.meta as any).env?.VITE_OPENROUTER_API_KEY;
      const geminiKey = (import.meta as any).env?.VITE_GEMINI_API_KEY;

      const runLocalFallback = () => {
        console.log("[Resume Parser] Running local heuristics fallback.");
        const localParsed = parseResumeText(extractedText, file.name);

        if (localParsed.name) engine.setName(localParsed.name);
        if (localParsed.phone) engine.setPhone(localParsed.phone);
        if (localParsed.linkedin) engine.setLinkedinUrl(localParsed.linkedin);
        if (localParsed.portfolio) engine.setPortfolioUrl(localParsed.portfolio);
        if (localParsed.skills.length > 0) {
          engine.setSkills((prev: string[]) => {
            const combined = [...prev, ...localParsed.skills];
            const unique: string[] = [];
            const seen = new Set<string>();
            combined.forEach(s => {
              const lower = s.toLowerCase().trim();
              if (lower && !seen.has(lower)) {
                seen.add(lower);
                unique.push(s);
              }
            });
            return unique;
          });
        }
        if (localParsed.education.length > 0) engine.setEducationList(localParsed.education);
        if (localParsed.experience.length > 0) {
          const primaryExp = localParsed.experience[0];
          engine.setCurrentJobTitle(primaryExp.title || '');
          engine.setCurrentCompany(primaryExp.company || '');
          engine.setYearsOfExp(primaryExp.period || '1 year');
          engine.setIsFresher(false);
        }
      };

      let aiText = "";

      try {
        console.log("[Resume Parser] Sending text to backend parsing proxy...");
        const apiBase = (import.meta as any).env?.DEV
          ? "http://localhost:3000"
          : "https://securevitae.onrender.com";

        const res = await fetch(`${apiBase}/api/parse-resume`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ text: extractedText })
        });

        if (res.ok) {
          const data = await res.json();
          aiText = data.result || "";
          console.log("[Resume Parser] Backend parsing success.");
        } else {
          const errData = await res.json().catch(() => ({}));
          console.warn(`[Resume Parser] Backend parsing returned error ${res.status}:`, errData);
        }
      } catch (backendErr) {
        console.warn("[Resume Parser] Backend parsing connection failed:", backendErr);
      }

      // 3. Process AI Output or fallback to Local Heuristics
      if (aiText) {
        try {
          const jsonStart = aiText.indexOf('{');
          const jsonEnd = aiText.lastIndexOf('}');

          if (jsonStart === -1 || jsonEnd === -1) {
            console.error("RAW AI TEXT THAT FAILED PARSING:", aiText);
            throw new Error(`Could not find JSON object markers '{' and '}' in AI response. Raw output starts with: ${aiText.slice(0, 100)}`);
          }

          const rawJson = aiText.substring(jsonStart, jsonEnd + 1);
          const cleanJsonText = rawJson.replace(/,\s*([\]}])/g, '$1').trim();
          const parsed = JSON.parse(cleanJsonText);

          if (parsed.name) {
            const toTitleCase = (str: string) => str.toLowerCase().split(/\s+/).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
            engine.setName(toTitleCase(parsed.name));
          }
          if (parsed.phone) engine.setPhone(parsed.phone);
          if (parsed.linkedin) engine.setLinkedinUrl(parsed.linkedin);
          if (parsed.portfolio) engine.setPortfolioUrl(parsed.portfolio);
          if (parsed.location) engine.setLocation(parsed.location);
          if (parsed.skills && parsed.skills.length > 0) {
            engine.setSkills((prev: string[]) => {
              const combined = [...prev, ...parsed.skills];
              const unique: string[] = [];
              const seen = new Set<string>();
              combined.forEach(s => {
                const lower = s.toLowerCase().trim();
                if (lower && !seen.has(lower)) {
                  seen.add(lower);
                  unique.push(s);
                }
              });
              return unique;
            });
          }
          if (parsed.education && parsed.education.length > 0) engine.setEducationList(parsed.education);
          if (parsed.experience && parsed.experience.length > 0) {
            const primaryExp = parsed.experience[0];
            engine.setCurrentJobTitle(primaryExp.title || '');
            engine.setCurrentCompany(primaryExp.company || '');
            engine.setYearsOfExp(primaryExp.period || '1 year');
            engine.setIsFresher(false);
          }
        } catch (parseErr) {
          console.error("Failed to parse extracted JSON text:", parseErr);
          runLocalFallback();
        }
      } else {
        runLocalFallback();
      }

      setIsAiParsing(false);
      setStep('flow'); // Auto-transition to flow screen to verify prefilled details
    } catch (e) {
      console.error("Text extraction failed:", e);
      setIsAiParsing(false);
    }
  };

  // Knockout condition screen
  if (engine.knockedOut) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 bg-slate-950/95 backdrop-blur-2xl" />
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="relative w-full max-w-sm bg-white dark:bg-slate-900 rounded-3xl shadow-2xl p-8 text-center border border-slate-100 dark:border-slate-800" onClick={e => e.stopPropagation()}>
          <div className="w-16 h-16 rounded-2xl bg-red-50 dark:bg-red-900/20 flex items-center justify-center mx-auto mb-5">
            <ShieldX size={32} className="text-red-500" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Application Closed</h3>
          <p className="text-sm text-slate-505 dark:text-slate-400 mb-4 leading-relaxed">Your profile details or answers to knockout screening questions do not meet the minimum mandatory requirements for this role.</p>
          <div className="p-4 bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/30 rounded-xl text-xs text-red-600 dark:text-red-400 font-medium italic mb-6">"{engine.knockoutQuestion}"</div>
          <Button onClick={onClose} className="w-full rounded-xl">Close</Button>
        </motion.div>
      </div>
    );
  }

  // Success celebration screen
  if (engine.success || isAlreadyApplied) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 bg-slate-950/95 backdrop-blur-2xl" />
        <motion.div initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl p-8 text-center overflow-hidden border border-slate-100 dark:border-slate-850" onClick={e => e.stopPropagation()}>
          <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-20 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-500 via-transparent to-transparent" />

          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200, delay: 0.1 }} className="w-20 h-20 rounded-full bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center mx-auto mb-6 relative z-10">
            <CheckCircle size={40} className="text-emerald-600 dark:text-emerald-400" />
          </motion.div>

          <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-2 relative z-10">
            {isAlreadyApplied ? 'Already Applied!' : 'Application Sent!'}
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 leading-relaxed relative z-10">
            {isAlreadyApplied
              ? <>You have already submitted an application for <strong>{job.title}</strong>.</>
              : <>Your smart application for <strong>{job.title}</strong> has been successfully submitted with an **{engine.matchScore}% Match**.</>
            }
          </p>

          <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30 rounded-2xl mb-8 text-left z-10 relative">
            <div className="text-xs font-bold text-slate-400 dark:text-slate-505 uppercase tracking-widest mb-1">Match Strength</div>
            <div className="text-sm font-semibold text-slate-700 dark:text-slate-350">
              Your profile ranks high for required skills and experience level. Recruiter has been notified.
            </div>
          </div>

          <div className="space-y-3 relative z-10">
            <Button
              onClick={() => {
                sessionStorage.removeItem(`sv_apply_cache_${job.id}`);
                window.location.href = '/job-seeker/dashboard/jobs';
              }}
              className="w-full rounded-xl py-3.5 font-bold shadow-xl bg-emerald-600 hover:bg-emerald-700 border-none"
            >
              Explore More Jobs
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                sessionStorage.removeItem(`sv_apply_cache_${job.id}`);
                window.location.href = '/job-seeker/dashboard/applications';
              }}
              className="w-full rounded-xl py-3.5 font-bold border-2 dark:border-slate-800"
            >
              Track Applications
            </Button>
          </div>

          <FeedbackModal
            isOpen={engine.showFeedback}
            onClose={() => { engine.setShowFeedback(false); handleSuccessClose(); }}
            type="application"
            userName={user?.name}
          />
        </motion.div>
      </div>
    );
  }



  const isMinimalStep = step === 'entry' || step === 'screening-pop' || step === 'verify-gate';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6">
      {/* Backdrop */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 bg-slate-950/95 backdrop-blur-2xl" />

      {/* Main modal container */}
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 30 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 20 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className={isMinimalStep
          ? "relative w-full max-w-5xl bg-transparent rounded-3xl shadow-none overflow-visible flex flex-col h-auto border-none"
          : "relative w-full max-w-5xl bg-slate-50 dark:bg-slate-950 rounded-3xl shadow-2xl overflow-hidden flex flex-col h-[95vh] sm:h-[90vh] border border-slate-200/50 dark:border-slate-800/50"
        }
        onClick={e => e.stopPropagation()}
      >
        {/* Floating close button */}
        {!isMinimalStep && (
          <button
            onClick={onClose}
            className="absolute top-5 right-5 z-30 p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors text-slate-500 dark:text-slate-400 cursor-pointer bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm border border-slate-200/60 dark:border-slate-850 shadow-sm"
          >
            <X size={16} />
          </button>
        )}

        {/* Dynamic Body content based on step */}
        <div className={`flex-1 overflow-y-auto ${step === 'flow' ? 'custom-scrollbar' : 'no-scrollbar'} p-3 sm:px-6 sm:py-4 pt-1 sm:pt-2`} onScroll={handleScroll}>
          <AnimatePresence mode="wait">

            {/* STEP 1: Entry Experience */}
            {step === 'entry' && (
              <EntryScreen
                job={job}
                engine={engine}
                isAiParsing={isAiParsing}
                showMatchTooltip={showMatchTooltip}
                setShowMatchTooltip={setShowMatchTooltip}
                setStep={setStep}
                onClose={onClose}
                handleFileDrop={handleFileDrop}
                fileInputRef={fileInputRef}
              />
            )}

            {/* STEP 2: Easy Apply Screen */}
            {step === 'easy-apply' && (
              <EasyApplyScreen
                job={job}
                engine={engine}
                setStep={setStep}
                onClose={onClose}
              />
            )}

            {/* STEP 3: Manual wizard details screen */}
            {step === 'flow' && (
              <FormFlowStep
                job={job}
                engine={engine}
                isAiParsing={isAiParsing}
                openSections={openSections}
                toggleSection={toggleSection}
                openSection={openSection}
                showMatchBreakdown={showMatchBreakdown}
                setShowMatchBreakdown={setShowMatchBreakdown}
                showToastError={showToastError}
                updateProfile={updateProfile}
              />
            )}

            {/* STEP 4: Screening-pop prompt */}
            {step === 'screening-pop' && (
              <ScreeningPopScreen
                job={job}
                engine={engine}
                onApplyClick={onApplyClick}
                onClose={onClose}
              />
            )}

            {/* STEP 5: Verification Gate — shown when user is not verified */}
            {step === 'verify-gate' && (
              <VerifyGateScreen
                user={user}
                searchParams={searchParams}
                navigate={navigate}
                onBackToJob={() => setStep('entry')}
                onClose={onClose}
              />
            )}

            {/* STEP 6: Eligibility Review Screen — Zero Scroll Compact Redesign */}
            {step === 'eligibility-review' && (
              <EligibilityReviewScreen
                mismatchTip={mismatchTip}
                ineligibilityMismatches={engine.ineligibilityMismatches}
                onContinueApply={() => {
                  if (engine.isNoticeMissing || engine.isSalaryMissing) {
                    setStep('screening-pop');
                    return;
                  }
                  const screeningQuestions = job.questions || [];
                  for (let i = 0; i < screeningQuestions.length; i++) {
                    const q = screeningQuestions[i];
                    if (q.isKnockout && !(engine.answers[i] || '').trim()) {
                      setStep('screening-pop');
                      return;
                    }
                  }
                  if (user?.role === 'jobseeker' && user.verificationStatus !== 'approved') {
                    setStep('verify-gate');
                    return;
                  }
                  engine.handleApply();
                }}
                onClose={onClose}
              />
            )}

            {/* STEP 7: Applied Success Screen */}
            {step === 'applied' && (
              <AppliedSuccessScreen
                jobTitle={job.title}
                companyName={job.companyName}
                onTrackApplications={() => {
                  onClose();
                  navigate('/job-seeker/dashboard/applications');
                }}
                onClose={onClose}
              />
            )}

          </AnimatePresence>
        </div>

        {/* Footer Ribbon with Apply actions */}
        <AnimatePresence initial={false}>
          {step === 'flow' && showFooter && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2, ease: 'easeInOut' }}
              className="overflow-hidden shrink-0 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-[0_-8px_30px_rgb(0,0,0,0.02)]"
            >
              <div className="p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
                  {engine.completionRate >= 60
                    ? <span className="text-emerald-600 dark:text-emerald-400 font-black">✓ READY TO APPLY</span>
                    : <span className="text-amber-505 font-black">⚠ PROFILE COMPLETENESS {engine.completionRate}% / 60%</span>}
                </div>

                <div className="w-full sm:w-auto flex items-center gap-3">
                  {engine.error && (
                    <span className="text-xs text-red-500 font-bold max-w-xs truncate">{engine.error}</span>
                  )}
                  <Button
                    onClick={onApplyClick}
                    disabled={engine.completionRate < 60 || engine.isApplying}
                    loading={engine.isApplying}
                    className={`w-full sm:w-auto rounded-2xl px-14 py-3.5 text-sm font-black tracking-wide shadow-lg transition-all border-none ${engine.completionRate >= 60
                      ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 shadow-xl shadow-emerald-600/15 text-white'
                      : 'bg-slate-100 text-slate-405 dark:bg-slate-800 dark:text-slate-600 shadow-none'
                      }`}
                  >
                    {engine.isApplying ? 'Submitting...' : 'Apply Now'}
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
      <PoliteLimitModal
        isOpen={engine.isLimitModalOpen}
        onClose={() => engine.setIsLimitModalOpen(false)}
        timeLeftSeconds={engine.limitTimeLeft}
        message={engine.limitMessage}
      />
    </div>
  );
}
