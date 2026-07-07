import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X, CheckCircle, ShieldX, Building2, TriangleAlert, Briefcase,
  GraduationCap, Clock, Calendar, Zap, MapPin, Globe, User, Check, ChevronRight, Brain
} from 'lucide-react';
import { Badge } from './Badge';
import { Button } from './Button';
import { FeedbackModal } from './components/FeedbackModal';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { useToast } from './context/ToastContext';
import { extractTextFromFile, parseResumeText } from './lib/resumeParser';
import { useApplyEngine, Job, MismatchDetail } from './hooks/useApplyEngine';

import { EntryScreen } from './components/JobApplication/EntryScreen';
import { FormFlowStep } from './components/JobApplication/FormFlowStep';
import { EasyApplyScreen } from './components/JobApplication/EasyApplyScreen';

interface JobApplicationModalProps {
  job: Job;
  onClose: () => void;
  onSuccess: () => void;
}

export function JobApplicationModal({ job, onClose, onSuccess }: JobApplicationModalProps) {
  const navigate = useNavigate();
  const { user, updateProfile } = useAuth();
  const { error: showToastError } = useToast();

  const [gateCountdown, setGateCountdown] = useState<number | null>(null);

  // Global verification backstop gate
  useEffect(() => {
    let timer: NodeJS.Timeout;
    let interval: NodeJS.Timeout;
    if (user?.role === 'jobseeker' && user.verificationStatus !== 'approved') {
      setGateCountdown(20);
      interval = setInterval(() => {
        setGateCountdown(prev => (prev !== null && prev > 1) ? prev - 1 : 0);
      }, 1000);

      timer = setTimeout(() => {
        onClose();
        navigate(user.verificationStatus === 'none' ? '/jobseeker/verify' : '/jobseeker/waiting');
      }, 20000);
    }
    return () => {
      clearTimeout(timer);
      clearInterval(interval);
    };
  }, [user, navigate, onClose]);

  const engine = useApplyEngine(job);
  const hasProfileResume = !!user?.resume?.resumeFileName;

  // Ref for direct file upload on entry step
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Multi-step controller
  const [step, setStep] = useState<'easy-apply' | 'entry' | 'flow' | 'eligibility-review' | 'screening-pop'>('entry');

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

  const onApplyClick = () => {
    // 1. Check knockout screening questions first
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

    // 2. Check mandatory fields (Notice Period and CTCs)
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

    // 2.5 IF there are eligibility mismatches, route to 'eligibility-review' first!
    if (engine.ineligibilityMismatches.length > 0 && step !== 'eligibility-review') {
      setStep('eligibility-review');
      return;
    }

    // 3. Apply directly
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

      // 1. Try Direct Google Gemini API first (Free & High Quota)
      if (geminiKey && geminiKey !== 'undefined') {
        try {
          console.log("[Resume Parser] Attempting direct Google Gemini 2.5 Flash API...");
          const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`;
          const res = await fetch(endpoint, {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              contents: [{
                parts: [{
                  text: `You are an expert resume parsing AI. Analyze the following candidate's resume text and extract all details with extreme precision. Do not omit any technical skills, experiences, or degrees:

Resume Text:
${extractedText}

Return ONLY a raw JSON object matching the exact structure below (do not wrap in markdown block, do not include any other text):
{
  "name": "Full name of candidate",
  "phone": "Phone number",
  "email": "Email address",
  "linkedin": "LinkedIn profile link",
  "portfolio": "GitHub profile link or portfolio website",
  "location": "City and state of residence",
  "skills": ["List every single technical skill, language, framework, database, and tool mentioned in the text. Be extremely comprehensive."],
  "education": [{"degree": "Degree/Academic title (without GPA or CGPA)", "school": "College/University (without GPA or CGPA)", "year": "Single graduation year, e.g. 2024 (take ending year of range)"}],
  "experience": [{"title": "Job title/Role", "company": "Company name", "period": "Duration"}]
}`
                }]
              }],
              generationConfig: {
                responseMimeType: "application/json"
              }
            })
          });

          if (res.ok) {
            const data = await res.json();
            aiText = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
            console.log("[Resume Parser] Direct Google Gemini API success.");
          } else {
            const errData = await res.json().catch(() => ({}));
            console.warn(`[Resume Parser] Direct Google Gemini API failed with status ${res.status}:`, errData);
          }
        } catch (geminiErr) {
          console.warn("[Resume Parser] Direct Google Gemini API failed with network error:", geminiErr);
        }
      }

      // 2. Try OpenRouter Llama 3.3 70B Free Fallback if Gemini failed or was skipped
      if (!aiText && viteKey && viteKey !== 'undefined') {
        try {
          console.log("[Resume Parser] Attempting fallback via OpenRouter Llama 3.3 70B...");
          const OpenAI = (await import("openai")).default;
          const openai = new OpenAI({
            baseURL: "https://openrouter.ai/api/v1",
            apiKey: viteKey,
            dangerouslyAllowBrowser: true,
            defaultHeaders: {
              "HTTP-Referer": window.location.origin || "https://securevitae.in",
              "X-Title": "SecureVitae Resume Parser",
            }
          });

          const response = await openai.chat.completions.create({
            model: "meta-llama/llama-3.3-70b-instruct:free",
            messages: [{
              role: "user",
              content: `You are an expert resume parsing AI. Analyze the following candidate's resume text and extract all details with extreme precision. Do not omit any technical skills, experiences, or degrees:

Resume Text:
${extractedText}

Return ONLY a raw JSON object matching the exact structure below (do not wrap in markdown block, do not include any other text):
{
  "name": "Full name of candidate",
  "phone": "Phone number",
  "email": "Email address",
  "linkedin": "LinkedIn profile link",
  "portfolio": "GitHub profile link or portfolio website",
  "location": "City and state of residence",
  "skills": ["List every single technical skill, language, framework, database, and tool mentioned in the text. Be extremely comprehensive."],
  "education": [{"degree": "Degree/Academic title (without GPA or CGPA)", "school": "College/University (without GPA or CGPA)", "year": "Single graduation year, e.g. 2024 (take ending year of range)"}],
  "experience": [{"title": "Job title/Role", "company": "Company name", "period": "Duration"}]
}`
            }] as any,
            max_tokens: 2000
          });

          aiText = response.choices?.[0]?.message?.content || '';
          console.log("[Resume Parser] OpenRouter Llama 3.3 success.");
        } catch (orErr) {
          console.warn("[Resume Parser] OpenRouter fallback failed:", orErr);
        }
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

  // Global Verification Page redirect if not approved
  if (user?.role === 'jobseeker' && user.verificationStatus !== 'approved') {
    const isNone = user.verificationStatus === 'none';
    const isPending = user.verificationStatus === 'pending';

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 bg-slate-950/95 backdrop-blur-2xl" onClick={onClose} />
        <motion.div initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl p-8 sm:p-10 text-center border border-slate-200 dark:border-slate-800" onClick={e => e.stopPropagation()}>
          {isNone ? (
            <>
              <div className="relative w-20 h-20 mx-auto mb-6">
                <div className="w-20 h-20 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center shadow-lg border border-emerald-100 dark:border-emerald-800/30">
                  <User size={36} />
                </div>
                <div className="absolute bottom-0 right-0 w-7 h-7 bg-emerald-505 text-white rounded-full flex items-center justify-center border-2 border-white dark:border-slate-900 shadow-md">
                  <Check size={14} className="stroke-[3]" />
                </div>
              </div>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-3">Unlock High-Trust Applications</h3>
              <p className="text-sm text-slate-505 dark:text-slate-405 mb-6 leading-relaxed font-medium">
                Verify your credentials to unlock direct, one-click applications. Background-checked candidates get <span className="text-emerald-600 dark:text-emerald-400 font-bold">3x higher response rates</span> from verified recruiters.
              </p>
            </>
          ) : isPending ? (
            <>
              <div className="relative w-20 h-20 mx-auto mb-6">
                <div className="w-20 h-20 bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 rounded-full flex items-center justify-center shadow-lg border border-amber-100 dark:border-amber-800/30">
                  <Clock size={36} className="animate-pulse" />
                </div>
              </div>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-3">Verification In Progress ⏳</h3>
              <p className="text-sm text-slate-550 dark:text-slate-400 mb-6 leading-relaxed font-medium">
                We are currently auditing your profile. Verification is typically completed in under 2 hours. Once verified, this job application will unlock immediately!
              </p>
            </>
          ) : (
            <>
              <div className="relative w-20 h-20 mx-auto mb-6">
                <div className="w-20 h-20 bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 rounded-full flex items-center justify-center shadow-lg border border-red-105 dark:border-red-800/30">
                  <ShieldX size={36} />
                </div>
              </div>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-3">Verification Details Required</h3>
              <p className="text-sm text-slate-505 dark:text-slate-450 mb-6 leading-relaxed font-medium">
                Your verification details could not be approved by our team. Please update your details and resubmit to unlock job applications.
              </p>
            </>
          )}

          {gateCountdown !== null && (
            <div className="mb-6 p-2.5 bg-emerald-50/50 dark:bg-emerald-950/20 rounded-xl border border-emerald-100 dark:border-emerald-900/30 text-xs font-bold text-emerald-600 dark:text-emerald-405 animate-pulse inline-block">
              ⏳ Redirecting to verification page in {gateCountdown}s...
            </div>
          )}

          <div className="space-y-3">
            <Button
              onClick={() => {
                onClose();
                navigate(isPending ? '/jobseeker/waiting' : '/jobseeker/verify');
              }}
              className="w-full py-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-xl shadow-emerald-500/20 font-black uppercase tracking-widest text-xs flex items-center justify-center gap-2 transition-all"
            >
              {isNone ? 'Verify & Apply Now' : isPending ? 'Check Live Progress' : 'Update Credentials'}
              <ChevronRight size={16} />
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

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
  if (engine.success) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 bg-slate-950/95 backdrop-blur-2xl" />
        <motion.div initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl p-8 text-center overflow-hidden border border-slate-100 dark:border-slate-850" onClick={e => e.stopPropagation()}>
          <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-20 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-500 via-transparent to-transparent" />

          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200, delay: 0.1 }} className="w-20 h-20 rounded-full bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center mx-auto mb-6 relative z-10">
            <CheckCircle size={40} className="text-emerald-600 dark:text-emerald-400" />
          </motion.div>

          <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-2 relative z-10">Application Sent!</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 leading-relaxed relative z-10">
            Your smart application for <strong>{job.title}</strong> has been successfully submitted with an **{engine.matchScore}% Match**.
          </p>

          <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30 rounded-2xl mb-8 text-left z-10 relative">
            <div className="text-xs font-bold text-slate-400 dark:text-slate-505 uppercase tracking-widest mb-1">Match Strength</div>
            <div className="text-sm font-semibold text-slate-700 dark:text-slate-350">
              Your profile ranks high for required skills and experience level. Recruiter has been notified.
            </div>
          </div>

          <div className="space-y-3 relative z-10">
            <Button onClick={() => { onSuccess(); onClose(); window.dispatchEvent(new CustomEvent('navigate-to-jobs')); }} className="w-full rounded-xl py-3.5 font-bold shadow-xl bg-emerald-600 hover:bg-emerald-700 border-none">Explore More Jobs</Button>
            <Button variant="outline" onClick={() => { onSuccess(); onClose(); window.dispatchEvent(new CustomEvent('navigate-to-applications')); }} className="w-full rounded-xl py-3.5 font-bold border-2 dark:border-slate-800">Track Applications</Button>
          </div>

          <FeedbackModal
            isOpen={engine.showFeedback}
            onClose={() => { engine.setShowFeedback(false); onSuccess(); onClose(); }}
            type="application"
            userName={user?.name}
          />
        </motion.div>
      </div>
    );
  }

  const isMinimalStep = step === 'entry' || step === 'screening-pop';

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
              <motion.div
                key="screening-pop-screen"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="min-h-full flex flex-col items-center justify-center py-4 w-full"
              >
                <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/85 rounded-[2rem] p-4 pt-3 pb-4 sm:p-6 sm:pt-4 sm:pb-5 shadow-2xl w-full max-w-3xl text-left relative overflow-hidden group my-auto z-10">
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-505 via-teal-505 to-emerald-505" />
                  
                  <button
                    onClick={onClose}
                    className="absolute top-4 right-4 p-1.5 hover:bg-white hover:text-slate-950 dark:hover:bg-white dark:hover:text-slate-950 rounded-full transition-colors text-slate-400 hover:text-slate-655 cursor-pointer bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm border border-slate-200/60 dark:border-slate-855 shadow-sm z-20"
                  >
                    <X size={12} />
                  </button>
                  
                  <div className="mb-3 pb-1.5 border-b border-slate-100 dark:border-slate-800/80">
                    <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                      <Brain size={16} className="text-emerald-550" /> Screening Question
                    </h3>
                  </div>

                  {engine.error && !engine.error.includes("Please answer the mandatory screening question") && (
                    <div className="mb-3.5 p-2.5 bg-red-50 dark:bg-red-950/30 border border-red-105 dark:border-red-900/30 rounded-xl flex items-start gap-2 text-red-655 dark:text-red-405 text-[10px] font-semibold">
                      <TriangleAlert size={12} className="shrink-0 mt-0.5" />
                      <span>{engine.error}</span>
                    </div>
                  )}

                  <div className="space-y-3 max-h-[300px] sm:max-h-[380px] overflow-y-auto pr-1 custom-scrollbar mb-4">
                    {engine.isNoticeMissing && (
                      <div className="space-y-1 p-2.5 bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-xl">
                        <label className="block text-[8px] font-black uppercase text-slate-500 tracking-wider">Notice Period</label>
                        <select 
                          className="w-full px-2 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-lg text-xs outline-none cursor-pointer" 
                          value={engine.noticePeriod} 
                          onChange={e => engine.setNoticePeriod(e.target.value)}
                        >
                          <option value="">Select Notice Period</option>
                          <option>Immediate</option>
                          <option>15 Days</option>
                          <option>30 Days</option>
                          <option>60 Days</option>
                          <option>90 Days</option>
                        </select>
                      </div>
                    )}

                    {engine.isSalaryMissing && (
                      <div className="space-y-2 p-2.5 bg-slate-50 dark:bg-slate-955 border border-slate-202 dark:border-slate-800 rounded-xl">
                        <label className="block text-[8px] font-black uppercase text-slate-500 tracking-wider">Salary CTC (LPA)</label>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[7.5px] font-bold uppercase text-slate-400 mb-0.5">Current CTC</label>
                            <div className="relative flex items-center">
                              <span className="absolute left-2 text-xs text-slate-400 font-semibold">₹</span>
                              <input className="w-full pl-5 pr-7 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-md text-xs outline-none" type="number" value={engine.currentCTC} onChange={e => engine.setCurrentCTC(e.target.value)} onWheel={(e) => e.currentTarget.blur()} placeholder="e.g. 8" />
                              <span className="absolute right-2 text-[8px] text-slate-400 font-bold">LPA</span>
                            </div>
                          </div>
                          <div>
                            <label className="block text-[7.5px] font-bold uppercase text-slate-400 mb-0.5">Expected CTC</label>
                            <div className="relative flex items-center">
                              <span className="absolute left-2 text-xs text-slate-400 font-semibold">₹</span>
                              <input className="w-full pl-5 pr-7 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-md text-xs outline-none" type="number" value={engine.expectedSalary} onChange={e => engine.setExpectedSalary(e.target.value)} onWheel={(e) => e.currentTarget.blur()} placeholder="e.g. 12" />
                              <span className="absolute right-2 text-[8px] text-slate-400 font-bold">LPA</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {job.questions && job.questions.map((q: any, idx: number) => {
                      const isQuestionPending = !(engine.answers[idx] || '').trim();
                      if (!isQuestionPending) return null;

                      return (
                        <div key={idx} className="space-y-1.5 p-2.5 bg-slate-55 dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-xl">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-[11px] font-bold text-slate-800 dark:text-slate-300">{q.text}</span>
                            {q.isKnockout && <Badge className="bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-400 border-none text-[7.5px] uppercase tracking-wider font-extrabold px-1.5 py-0.5 rounded-md">Required</Badge>}
                          </div>

                          {q.type === 'Yes/No' && (
                            <div className="flex gap-2 pt-0.5">
                              {['Yes', 'No'].map(opt => (
                                <button
                                  type="button"
                                  key={opt} onClick={() => engine.setAnswers((prev: any) => ({ ...prev, [idx]: opt }))}
                                  className={`flex-1 py-1.5 rounded-lg font-bold text-[11px] transition-all border cursor-pointer ${engine.answers[idx] === opt
                                    ? 'border-emerald-500 bg-emerald-50/20 text-emerald-600 dark:text-emerald-400'
                                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-505 hover:border-slate-350'
                                    }`}
                                >
                                  {opt}
                                </button>
                              ))}
                            </div>
                          )}
                          {q.type === 'Multiple Choice' && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-0.5">
                              {q.options?.map((opt: string) => (
                                <button
                                  type="button"
                                  key={opt} onClick={() => engine.setAnswers((prev: any) => ({ ...prev, [idx]: opt }))}
                                  className={`p-2 text-left rounded-lg font-semibold text-[10px] transition-all border cursor-pointer ${engine.answers[idx] === opt
                                    ? 'border-emerald-500 bg-emerald-50/20 text-emerald-600 dark:text-emerald-400'
                                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-505 hover:border-slate-350'
                                    }`}
                                >
                                  {opt}
                                </button>
                              ))}
                            </div>
                          )}
                          {q.type === 'Short Answer' && (
                            <textarea
                              className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-202 dark:border-slate-800 text-slate-900 dark:text-white rounded-lg text-xs outline-none"
                              value={engine.answers[idx] || ''}
                              onChange={e => engine.setAnswers((prev: any) => ({ ...prev, [idx]: e.target.value }))}
                              placeholder="Type your response..."
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex gap-3">
                    <Button onClick={onApplyClick} disabled={engine.isApplying} className="flex-1 py-3 font-bold">
                      {engine.isApplying ? 'Applying...' : 'Apply Now'}
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* STEP 5: Eligibility Review Screen */}
            {step === 'eligibility-review' && (
              <motion.div
                key="eligibility-review-screen"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="min-h-full flex flex-col justify-start items-center text-center max-w-3xl mx-auto py-4 px-4"
              >
                <div className="w-12 h-12 rounded-xl bg-amber-500/10 dark:bg-amber-500/10 text-amber-500 flex items-center justify-center mb-4 border border-amber-500/20 shadow-lg shadow-amber-500/5">
                  <ShieldX size={24} />
                </div>

                <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2">Eligibility Mismatch Found</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-5 leading-relaxed font-medium max-w-2xl">
                  Your profile doesn't match some recruiter criteria. Review below and modify or apply anyway.
                </p>

                {/* Eligibility Insights Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 w-full mb-8 text-left">
                  {engine.ineligibilityMismatches.map((mismatch: MismatchDetail, idx: number) => {
                    let Icon = Briefcase;
                    let reqLabel = "REQUIRED:";
                    let actLabel = "YOUR PROFILE:";

                    if (mismatch.type === 'education') {
                      Icon = GraduationCap;
                    } else if (mismatch.type === 'experience') {
                      Icon = Briefcase;
                    } else if (mismatch.type === 'noticePeriod') {
                      Icon = Clock;
                      reqLabel = "MAX REQ:";
                    } else if (mismatch.type === 'workMode') {
                      Icon = Globe;
                    } else if (mismatch.type === 'graduationYear') {
                      Icon = Calendar;
                      reqLabel = "TARGET YEAR:";
                    } else if (mismatch.type === 'salary') {
                      Icon = Zap;
                      reqLabel = "MAX BUDGET:";
                    } else if (mismatch.type === 'location') {
                      Icon = MapPin;
                    }

                    return (
                      <div key={idx} className="bg-slate-100/80 dark:bg-[#111827] border border-slate-200 dark:border-slate-800/80 rounded-2xl p-5 flex flex-col justify-between shadow-sm min-h-[140px]">
                        <div>
                          <div className="flex items-center gap-2 mb-4 text-[#818cf8] dark:text-[#818cf8]">
                            <Icon size={14} className="shrink-0" />
                            <span className="text-[10px] font-bold uppercase tracking-wider">{mismatch.title}</span>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <span className="block text-[9px] font-bold text-slate-400 dark:text-slate-550 uppercase tracking-widest mb-1">{reqLabel}</span>
                              <span className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200">{mismatch.required}</span>
                            </div>
                            <div>
                              <span className="block text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">{actLabel}</span>
                              <span className="text-xs sm:text-sm font-bold text-red-505 dark:text-red-400">{mismatch.actual}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="w-full max-w-md flex flex-col sm:flex-row gap-3 mt-1">
                  <button
                    onClick={() => {
                      setStep('flow');
                      const firstMismatch = engine.ineligibilityMismatches[0];
                      if (firstMismatch) {
                        if (firstMismatch.type === 'education') openSection('edu');
                        else if (firstMismatch.type === 'experience') openSection('exp');
                        else if (firstMismatch.type === 'workMode') openSection('workmode');
                        else if (firstMismatch.type === 'noticePeriod' || firstMismatch.type === 'salary') openSection('salary');
                        else if (firstMismatch.type === 'location') openSection('contact');
                      }
                    }}
                    className="flex-1 py-3.5 bg-gradient-to-r from-amber-600 to-orange-500 hover:from-amber-700 hover:to-orange-600 text-white font-black text-sm tracking-wide rounded-2xl shadow-xl shadow-orange-500/10 transition-all border-none cursor-pointer"
                  >
                    Modify Details
                  </button>
                  <button
                    onClick={engine.handleApply}
                    disabled={engine.isApplying}
                    className="flex-1 py-3.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 shadow-xl shadow-emerald-600/15 text-white font-black text-sm tracking-wide rounded-2xl transition-all flex items-center justify-center gap-2 border-none cursor-pointer"
                  >
                    {engine.isApplying ? 'Applying...' : 'Apply Anyway'}
                  </button>
                </div>
              </motion.div>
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
    </div>
  );
}
