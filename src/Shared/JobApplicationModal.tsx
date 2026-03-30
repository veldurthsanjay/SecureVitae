import React, { useState, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X, Upload, FileText, User, Phone, Mail, MapPin,
  ChevronRight, ChevronLeft, CheckCircle, Briefcase,
  Loader2, AlertCircle, Link as LinkIcon, ShieldCheck, ShieldX, HelpCircle, Clock, Zap, Sparkles, Award, Eye,
  Info, BookOpen, Linkedin, CheckCircle2
} from 'lucide-react';
import { Badge } from './Badge';
import { Button } from './Button';
import { LoadingSpinner } from './LoadingSpinner';
import { useAuth } from './context/AuthContext';

interface ScreeningQuestion {
  type: 'Yes/No' | 'Multiple Choice' | 'Short Answer';
  text: string;
  options?: string[];
  isKnockout: boolean;
}

interface Job {
  id: string;
  title: string;
  companyName: string;
  location?: string;
  city?: string;
  jobType?: string;
  salaryMin?: string;
  salaryMax?: string;
  currency?: string;
  experienceLevel?: string;
  companyId?: string;
  hrId?: string;
  skills?: string[];
  questions?: ScreeningQuestion[];
  isWalkIn?: boolean;
  walkInAddress?: string;
  walkInGoogleMapsLink?: string;
  walkInDateTime?: string;
  walkInContactPerson?: string;
  walkInContactPhone?: string;
}

interface JobApplicationModalProps {
  job: Job;
  onClose: () => void;
  onSuccess: () => void;
}

export function JobApplicationModal({ job, onClose, onSuccess }: JobApplicationModalProps) {
  const { user, applyForJob } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Screening questions from the job posting
  const screeningQuestions: ScreeningQuestion[] = (job as any).questions || [];
  const hasScreening = screeningQuestions.length > 0;

  // Build dynamic steps based on whether job has screening questions
  const STEPS = useMemo(() => {
    const base = ['Identity', 'Academia', 'Career', 'Skills', 'Documents'];
    if (hasScreening) base.push('Screening');
    base.push('Review');
    return base;
  }, [hasScreening]);

  const SCREENING_STEP = hasScreening ? (STEPS.length - 2) : -1;
  const REVIEW_STEP = STEPS.length - 1;

  // Helper to check if user has a valid profile resume
  const hasProfileResumeData = !!(user?.resume?.summary || user?.resume?.resumeFileName);

  const [step, setStep] = useState(0);
  const [isApplying, setIsApplying] = useState(false);
  const [isMagicWriting, setIsMagicWriting] = useState(false);
  const [error, setError] = useState('');
  const [knockoutQuestion, setKnockoutQuestion] = useState('');
  const [knockedOut, setKnockedOut] = useState(false);
  const [success, setSuccess] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [matchScore, setMatchScore] = useState<number | null>(null);
  const [candidateScore, setCandidateScore] = useState<number | null>(null);
  const [isQuickApply, setIsQuickApply] = useState(false);

  // Profile Completeness Check
  const isProfileComplete = useMemo(() => {
    return !!(
      user?.name && 
      user?.email && 
      user?.phone && 
      (user?.resume?.summary || user?.resume?.resumeFileName) &&
      user?.resume?.education?.[0]?.degree &&
      user?.resume?.experience?.[0]?.company
    );
  }, [user]);

  // Initial setup for Quick Apply
  React.useEffect(() => {
    if (isProfileComplete) {
      setIsQuickApply(true);
    }
  }, [isProfileComplete]);

  const [form, setForm] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    location: user?.location || '',
    currentTitle: user?.headline || '',
    currentCompany: user?.resume?.experience?.[0]?.company || '',
    totalExperience: '',
    highestEducation: user?.resume?.education?.[0]?.degree || '',
    institution: user?.resume?.education?.[0]?.school || '',
    major: user?.resume?.education?.[0]?.field || '',
    graduationYear: '',
    gpa: '',
    noticePeriod: '',
    relocationPreference: '',
    currentSalary: '',
    expectedSalary: '',
    skills: user?.resume?.skills || [] as string[],
    fitSummary: '',
    linkedinUrl: (user as any)?.linkedin || '',
    portfolioUrl: (user as any)?.portfolio || '',
    preferredLocation: (user as any)?.preferredLocation || '',
    workMode: (user as any)?.preferredWorkMode || '' as 'Remote' | 'Onsite' | 'Hybrid' | '',
    coverLetter: '',
    coverLetterFile: null as File | null,
    coverLetterFileName: '',
    resumeFile: null as File | null,
    resumeFileName: '',
    useProfileResume: hasProfileResumeData,
  });

  // Load draft on mount
  React.useEffect(() => {
    const savedDraft = localStorage.getItem(`job_application_draft_${job.id}`);
    if (savedDraft) {
      try {
        const draft = JSON.parse(savedDraft);
        setForm(f => ({ ...f, ...draft }));
      } catch (e) {}
    }
  }, [job.id]);

  // Save draft on form change
  React.useEffect(() => {
    localStorage.setItem(`job_application_draft_${job.id}`, JSON.stringify(form));
  }, [form, job.id]);

  const prefillAllFromProfile = () => {
    if (!user) return;
    setForm(f => ({
      ...f,
      fullName: user.name || f.fullName,
      email: user.email || f.email,
      phone: user.phone || f.phone,
      location: user.location || f.location,
      preferredLocation: (user as any).preferredLocation || f.preferredLocation,
      workMode: (user as any).preferredWorkMode || f.workMode,
      currentTitle: user.headline || f.currentTitle,
      currentCompany: user.resume?.experience?.[0]?.company || f.currentCompany,
      highestEducation: user.resume?.education?.[0]?.degree || f.highestEducation,
      institution: user.resume?.education?.[0]?.school || f.institution,
      major: user.resume?.education?.[0]?.field || f.major,
      skills: user.resume?.skills || f.skills,
      useProfileResume: true
    }));
  };

  // Screening answers: { [questionIndex]: answer }
  const [answers, setAnswers] = useState<Record<number, string>>({});

  const updateForm = (field: string, value: any) => {
    const numericFields = ['phone', 'currentSalary', 'expectedSalary'];
    if (numericFields.includes(field)) {
      const sanitized = value.replace(/[^0-9+ ]/g, ''); // Allow plus and space for phone
      setForm(prev => ({ ...prev, [field]: sanitized }));
    } else {
      setForm(prev => ({ ...prev, [field]: value }));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 500 * 1024) { setError('Resume file must be under 500KB.'); return; }
      if (!['application/pdf', 'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      ].includes(file.type)) { setError('Only PDF or Word (.doc/.docx) files are accepted.'); return; }
      setError('');
      updateForm('resumeFile', file);
      updateForm('resumeFileName', file.name);
      updateForm('useProfileResume', false);
      extractResumeIntelligence(file);
    }
  };

  const handleCoverLetterFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 500 * 1024) { setError('File must be under 500KB.'); return; }
      updateForm('coverLetterFile', file);
      updateForm('coverLetterFileName', file.name);
    }
  };

  const extractResumeIntelligence = async (file: File) => {
    setIsExtracting(true);
    try {
      const viteKey = (import.meta as any).env?.VITE_OPENROUTER_API_KEY;
      if (!viteKey || viteKey === 'undefined') return;

      const OpenAI = (await import("openai")).default;
      const openai = new OpenAI({ baseURL: "https://openrouter.ai/api/v1", apiKey: viteKey, dangerouslyAllowBrowser: true });
      
      const prompt = `Act as an expert parser. Extract the following from this resume text (simulated for file: ${file.name}):
      1. Skills: string[]
      2. Total Experience: string (e.g. "5 Years")
      3. Suggested Fit Summary: string (20 words)
      4. Current Title: string
      
      Return ONLY raw JSON.`;

      const response = await openai.chat.completions.create({
        model: "google/gemini-2.0-flash-001",
        messages: [{ role: "user", content: prompt }]
      });

      const data = JSON.parse(response.choices[0].message.content || '{}');
      if (data.skills) setForm(f => ({ ...f, skills: [...new Set([...f.skills, ...data.skills])] }));
      if (data.totalExperience) updateForm('totalExperience', data.totalExperience);
      if (data.currentTitle) updateForm('currentTitle', data.currentTitle);
      if (data.suggestedFitSummary) updateForm('fitSummary', data.suggestedFitSummary);
      
      calculateScores(data.skills || []);
    } catch (e) {
      console.error("AI Extraction failed", e);
    } finally {
      setIsExtracting(false);
    }
  };

  const calculateScores = async (candidateSkills: string[]) => {
    try {
      const jobSkills = job.skills || [];
      const matchCount = candidateSkills.filter(s => jobSkills.some((js: string) => js.toLowerCase().includes(s.toLowerCase()))).length;
      const baseScore = Math.min(95, 40 + (matchCount * 15));
      setMatchScore(baseScore);
      setCandidateScore(Math.min(98, baseScore + (form.totalExperience ? 10 : 0)));
    } catch (e) {}
  };

  const validateStep = (): boolean => {
    setError('');

    if (step === 0) { // Identity
      if (!form.fullName.trim()) { setError('Full name is required.'); return false; }
      if (!form.email.trim()) { setError('Email is required.'); return false; }
      if (!form.phone.trim()) { setError('Phone number is required.'); return false; }
      if (!form.location.trim()) { setError('Location is required.'); return false; }
      if (!form.preferredLocation.trim()) { setError('Preferred Location is required.'); return false; }
      if (!form.workMode) { setError('Preferred Work Mode is required.'); return false; }
    }

    if (step === 1) { // Academia
      if (!form.highestEducation) { setError('Highest education level is required.'); return false; }
      if (!form.institution.trim()) { setError('Institution name is required.'); return false; }
      if (!form.major.trim()) { setError('Major / Field of study is required.'); return false; }
      if (!form.graduationYear) { setError('Graduation year is required.'); return false; }
      if (!form.gpa.trim()) { setError('GPA / Score is required.'); return false; }
    }

    if (step === 2) { // Career
      if (!form.currentTitle.trim()) { setError('Current Title is required.'); return false; }
      if (!form.currentCompany.trim()) { setError('Current Company / Employer is required.'); return false; }
      if (!form.totalExperience) { setError('Total Experience is required.'); return false; }
      if (!form.noticePeriod) { setError('Notice Period is required.'); return false; }
      if (!form.relocationPreference) { setError('Relocation Preference is required.'); return false; }
      if (!form.currentSalary.trim()) { setError('Current CTC is required.'); return false; }
      if (!form.expectedSalary.trim()) { setError('Expected CTC is required.'); return false; }
    }

    if (step === 3) { // Skills & Pitch
      if (form.skills.length < 3) { setError('Please add at least 3 relevant skills.'); return false; }
      if (!form.fitSummary.trim()) { setError('A brief professional pitch / bio is required.'); return false; }
      if (form.fitSummary.trim().split(' ').length < 10) { setError('Bio must be at least 10 words long.'); return false; }
      if (!form.linkedinUrl.trim()) { setError('LinkedIn URL is required.'); return false; }
      if (!form.portfolioUrl.trim()) { setError('Portfolio / GitHub URL is required.'); return false; }
    }

    if (step === 4) { // Documents
      if (form.useProfileResume) {
        if (!hasProfileResumeData) {
          setError("Your profile doesn't have a resume yet. Please upload one below.");
          setForm(prev => ({ ...prev, useProfileResume: false }));
          return false;
        }
      } else if (!form.resumeFile) {
        setError('Please upload your resume.');
        return false;
      }
    }

    if (step === SCREENING_STEP) {
      // Validate all questions are answered
      for (let i = 0; i < screeningQuestions.length; i++) {
        const q = screeningQuestions[i];
        const ans = (answers[i] || '').trim();

        if (!ans) {
          setError(`Please answer question ${i + 1}: "${q.text.slice(0, 60)}..."`);
          return false;
        }

        // Knockout check: Yes/No knockout questions expect "Yes"
        if (q.isKnockout && q.type === 'Yes/No' && ans === 'No') {
          setKnockoutQuestion(q.text);
          setKnockedOut(true);
          return false;
        }
      }
    }

    return true;
  };

  const validateAll = (): boolean => {
    // Basic fields
    if (!form.fullName.trim() || !form.email.trim() || !form.phone.trim() || !form.location.trim()) {
      setError('Please ensure your Identity details are complete.');
      setIsQuickApply(false); setStep(0); return false;
    }
    // Academia
    if (!form.highestEducation || !form.institution || !form.major) {
      setError('Please ensure your Academic details are complete.');
      setIsQuickApply(false); setStep(1); return false;
    }
    // Career
    if (!form.currentTitle || !form.currentCompany || !form.totalExperience || !form.expectedSalary || !form.noticePeriod) {
      setError('HR requires Salary and Notice Period details.');
      setIsQuickApply(false); setStep(2); return false;
    }
    // Resume
    if (!form.useProfileResume && !form.resumeFile) {
        setError('Please upload your resume.');
        setIsQuickApply(false); setStep(4); return false;
    }
    
    // Screening
    for (let i = 0; i < screeningQuestions.length; i++) {
        const q = screeningQuestions[i];
        const ans = (answers[i] || '').trim();
        if (!ans) {
          setError(`Please answer the screening question: "${q.text.slice(0, 40)}..."`);
          return false;
        }
        if (q.isKnockout && q.type === 'Yes/No' && ans === 'No') {
          setKnockoutQuestion(q.text);
          setKnockedOut(true);
          return false;
        }
    }

    return true;
  };

  const next = () => { if (validateStep()) setStep(s => s + 1); };
  const back = () => { setError(''); setStep(s => s - 1); };

  const generateAICoverLetter = async () => {
    setIsMagicWriting(true);
    setError('');
    try {
      const viteKey = (import.meta as any).env?.VITE_OPENROUTER_API_KEY;
      const apiKey = viteKey || (process.env as any).OPENROUTER_API_KEY;

      if (!apiKey || apiKey === "undefined" || apiKey === "MY_OPENROUTER_API_KEY") {
        throw new Error("AI features are not configured. Please contact the administrator.");
      }

      const OpenAI = (await import("openai")).default;
      const prompt = `
        Draft a short, professional, and personalized cover letter for:
        Candidate: ${user?.name}. 
        Candidate Skills: ${form.skills.join(', ')}.
        Job Title: ${job.title} at ${job.companyName}.
        Location: ${job.location || job.city || 'Remote'}.

        requirements:
        1. Keep it under 250 words.
        2. Make it sound human and enthusiastic.
        3. Reference specific candidate skills.
        4. Focus on how the candidate can add value.
        Return ONLY the cover letter text.
      `;

      const openai = new OpenAI({
        baseURL: "https://openrouter.ai/api/v1",
        apiKey,
        dangerouslyAllowBrowser: true,
      });

      const response = await openai.chat.completions.create({
        model: "google/gemini-2.0-flash-001",
        messages: [{ role: "user", content: prompt }]
      });

      const content = response.choices[0].message.content || "";
      updateForm('coverLetter', content.trim());
    } catch (err: any) {
      console.error("AI Generation failed:", err);
      setError("Failed to generate AI cover letter. " + (err.message || ''));
    } finally {
      setIsMagicWriting(false);
    }
  };

  const handleApply = async () => {
    const isValid = isQuickApply ? validateAll() : validateStep();
    if (!isValid) return;
    setIsApplying(true);
    setError('');
    try {
      const hrId = (job as any).companyId || (job as any).hrId || '';
      await applyForJob(job.id, hrId, {
        fullName: form.fullName,
        email: form.email,
        jobTitle: job.title,
        companyName: job.companyName,
        coverLetter: form.coverLetter,
        resumeFileName: form.resumeFileName || (form.useProfileResume ? 'profile-resume' : ''),
        phone: form.phone,
        location: form.location,
        currentTitle: form.currentTitle,
        linkedinUrl: form.linkedinUrl,
        portfolioUrl: form.portfolioUrl,
        noticePeriod: form.noticePeriod,
        currentSalary: form.currentSalary,
        expectedSalary: form.expectedSalary,
          screeningAnswers: hasScreening
          ? screeningQuestions.map((q, i) => ({ question: q.text, answer: answers[i] || '', isKnockout: q.isKnockout }))
          : [],
        skills: form.skills,
      });
      setSuccess(true);
    } catch (error: any) {
      alert(error.message || 'Failed to submit application.');
    } finally {
      setIsApplying(false);
    }
  };

  const inputClass = "w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all text-slate-900 dark:text-white text-sm placeholder:text-slate-400";
  const labelClass = "block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5";

  // ── Success screen ──────────────────────────────────────────────
  if (success) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" />
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl p-8 text-center"
        >
          <div className="w-20 h-20 rounded-full bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center mx-auto mb-6">
            <CheckCircle size={48} className="text-emerald-500" />
          </div>
          <div className="flex items-center justify-center gap-2 mb-2">
            <Sparkles size={18} className="text-emerald-500" />
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white">Applied Successfully!</h3>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-8 leading-relaxed">
            Your {isQuickApply ? 'Instant ' : ''}Application for <strong>{job.title}</strong> at <strong>{job.companyName}</strong> has been submitted.
            The Recruiter has been notified of your interest. 
          </p>
          <div className="flex flex-col gap-3">
            <Button onClick={() => { onSuccess(); onClose(); }} className="w-full rounded-xl py-4 font-bold shadow-lg shadow-emerald-500/10">
              Return to Find More Jobs
            </Button>
            <Button variant="outline" onClick={() => { 
              onSuccess();
              onClose();
              if (typeof (window as any).setActiveTab === 'function') {
                (window as any).setActiveTab('applications');
              }
            }} className="w-full rounded-xl py-4 font-bold border-2 dark:border-slate-800">
              Track Application Progress
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  // ── Knockout screen ──────────────────────────────────────────────
  if (knockedOut) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl p-8 text-center"
          onClick={e => e.stopPropagation()}
        >
          <div className="w-16 h-16 rounded-2xl bg-red-50 dark:bg-red-900/20 flex items-center justify-center mx-auto mb-5">
            <ShieldX size={32} className="text-red-500" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Application Not Eligible</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-4 leading-relaxed">
            Your answer to the following required question does not meet the minimum criteria set by the employer:
          </p>
          <div className="p-4 bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/30 rounded-2xl text-sm text-red-600 dark:text-red-400 font-medium italic mb-6">
            "{knockoutQuestion}"
          </div>
          <p className="text-xs text-slate-400 mb-6">This is a required qualification for the role. We encourage you to explore other opportunities that match your profile.</p>
          <Button onClick={onClose} className="w-full rounded-xl">Close</Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
      />

      {/* Modal */}
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 20 }}
        transition={{ type: 'spring', damping: 25 }}
        className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 pb-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <p className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Applying for</p>
                {isQuickApply && (
                  <Badge icon={<Zap size={10} />} className="bg-emerald-500/10 text-emerald-600 border-none lowercase font-black text-[9px] px-1.5 py-0">Instant</Badge>
                )}
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white leading-tight">{job.title}</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-2">
                <Briefcase size={13} />
                {job.companyName}
                {(job.location || job.city) && <> · <MapPin size={13} /> {job.location || job.city}</>}
              </p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors shrink-0">
              <X size={20} className="text-slate-400" />
            </button>
          </div>

          {/* Step Indicators (Only for Wizard mode) */}
          {!isQuickApply && (
            <div className="flex items-center gap-2 mt-5">
              {STEPS.map((label, i) => (
                <React.Fragment key={i}>
                  <div className="flex items-center gap-2">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                      i < step ? 'bg-emerald-600 text-white' :
                      i === step ? 'bg-emerald-600 text-white ring-4 ring-emerald-100 dark:ring-emerald-900/40' :
                      'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500'
                    }`}>
                      {i < step ? <CheckCircle size={14} /> : i + 1}
                    </div>
                    <span className={`text-xs font-semibold hidden sm:block ${i <= step ? 'text-slate-700 dark:text-slate-300' : 'text-slate-400'}`}>
                      {label}
                    </span>
                  </div>
                  {i < STEPS.length - 1 && (
                    <div className={`flex-1 h-0.5 rounded-full ${i < step ? 'bg-emerald-600' : 'bg-slate-100 dark:bg-slate-800'}`} />
                  )}
                </React.Fragment>
              ))}
            </div>
          )}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Quick Apply Toggle Alert */}
          {isQuickApply && (
            <div className="bg-blue-50/50 dark:bg-blue-900/10 p-3 rounded-lg border border-blue-100 dark:border-blue-800/50 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Sparkles size={14} className="text-blue-500" />
                <p className="text-[10px] sm:text-xs text-blue-700 dark:text-blue-400 font-bold uppercase tracking-wider">Instant Application Mode Enabled</p>
              </div>
              <button 
                onClick={() => { setIsQuickApply(false); prefillAllFromProfile(); }}
                className="text-[10px] font-black uppercase text-blue-600 hover:underline transition-all"
              >
                Switch to full form
              </button>
            </div>
          )}

          {/* Error */}
          {error && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-sm text-red-600 dark:text-red-400 sticky top-0 z-10 shadow-sm backdrop-blur-sm">
              <AlertCircle size={16} className="shrink-0" />
              {error}
            </motion.div>
          )}

          <AnimatePresence mode="wait">
            
            {/* ── QUICK APPLY VIEW ── */}
            {isQuickApply && (
              <motion.div key="quick-apply" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="space-y-6">
                
                {/* Profile Summary Card */}
                <div className="p-5 bg-white dark:bg-slate-800 border-2 border-emerald-500/20 rounded-2xl shadow-sm relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-3">
                    <CheckCircle2 size={16} className="text-emerald-500" />
                  </div>
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Profile Snapshot</h4>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-900 flex items-center justify-center text-slate-400 font-bold text-lg">
                      {user?.name?.[0]}
                    </div>
                    <div>
                      <p className="text-base font-bold text-slate-900 dark:text-white">{user?.name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{user?.headline || 'Member of SecureVitae'}</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 mt-6 pt-6 border-t border-slate-100 dark:border-slate-700">
                    <div>
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">Resume</p>
                      <div className="flex items-center gap-1.5">
                        <FileText size={12} className="text-blue-500" />
                        <p className="text-xs font-bold text-slate-700 dark:text-slate-200 truncate max-w-[120px]">
                          {user?.resume?.resumeFileName || 'Profile Resume'}
                        </p>
                      </div>
                    </div>
                    <div>
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">Location</p>
                        <div className="flex items-center gap-1.5">
                            <MapPin size={12} className="text-emerald-500" />
                            <p className="text-xs font-bold text-slate-700 dark:text-slate-200">{user?.location || 'Not Set'}</p>
                        </div>
                    </div>
                  </div>
                </div>

                {/* Always Show HR Requirements (Screening Questions) */}
                {hasScreening && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 mb-2">
                       <HelpCircle size={16} className="text-emerald-600" />
                       <h4 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">HR Screening Requirements</h4>
                    </div>
                    <div className="space-y-4">
                        {screeningQuestions.map((q, i) => (
                           <div key={i} className="p-4 bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-700 rounded-xl">
                              <p className="text-sm font-bold text-slate-800 dark:text-white mb-3">
                                {q.text} {q.isKnockout && <span className="text-[9px] bg-red-500 text-white px-1.5 py-0.5 rounded ml-2 uppercase font-black">Strict</span>}
                              </p>
                              
                              {q.type === 'Yes/No' && (
                                <div className="flex gap-3">
                                  {['Yes', 'No'].map(opt => (
                                    <button
                                      key={opt}
                                      onClick={() => setAnswers(prev => ({ ...prev, [i]: opt }))}
                                      className={`flex-1 py-2 rounded-lg font-bold text-xs transition-all ${
                                        answers[i] === opt ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20' : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700'
                                      }`}
                                    >
                                      {opt}
                                    </button>
                                  ))}
                                </div>
                              )}

                              {q.type === 'Multiple Choice' && (
                                <div className="grid grid-cols-1 gap-2">
                                  {q.options?.map(opt => (
                                    <button
                                      key={opt}
                                      onClick={() => setAnswers(prev => ({ ...prev, [i]: opt }))}
                                      className={`w-full text-left p-2.5 rounded-lg text-xs font-bold transition-all border ${
                                        answers[i] === opt ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-500 text-emerald-700 dark:text-emerald-400' : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                                      }`}
                                    >
                                      {opt}
                                    </button>
                                  ))}
                                </div>
                              )}

                              {q.type === 'Short Answer' && (
                                <textarea
                                  className={`${inputClass} min-h-[80px] text-xs`}
                                  value={answers[i] || ''}
                                  onChange={e => setAnswers(prev => ({ ...prev, [i]: e.target.value }))}
                                  placeholder="Type your answer here..."
                                />
                              )}
                           </div>
                        ))}
                    </div>
                  </div>
                )}

                {/* Additional missing fields (Selective capture) */}
                {(!form.currentSalary || !form.expectedSalary) && (
                   <div className="p-4 bg-amber-500/5 border border-amber-500/20 rounded-xl space-y-4">
                      <div className="flex items-center gap-2">
                          <Info size={14} className="text-amber-500" />
                          <h4 className="text-[10px] font-black text-amber-600 dark:text-amber-500 uppercase tracking-widest">Missing HR Requirements</h4>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                         <div>
                            <label className={labelClass}>Expected CTC</label>
                            <input type="number" className={inputClass} value={form.expectedSalary} onChange={e => updateForm('expectedSalary', e.target.value)} placeholder="0.00" />
                         </div>
                         <div>
                            <label className={labelClass}>Notice Period</label>
                            <select className={inputClass} value={form.noticePeriod} onChange={e => updateForm('noticePeriod', e.target.value)}>
                              <option value="">Select</option>
                              <option>Immediate</option>
                              <option>15 Days</option>
                              <option>30 Days</option>
                              <option>90 Days</option>
                            </select>
                         </div>
                      </div>
                   </div>
                )}

              </motion.div>
            )}

            {/* ── STEP-BY-STEP WIZARD VIEW ── */}
            {!isQuickApply && step === 0 && (
              <motion.div key="step0" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                <div className="bg-emerald-50/50 dark:bg-emerald-900/10 p-4 rounded-xl border border-emerald-100 dark:border-emerald-800/50 flex items-start gap-3">
                  <Info size={18} className="text-emerald-600 mt-0.5" />
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Recruiters use these details for basic screening and diversity tracking. Please ensure your contact info is up to date.
                  </p>
                  <button 
                    onClick={prefillAllFromProfile}
                    className="ml-auto text-[10px] font-black uppercase text-emerald-600 bg-white px-2 py-1 rounded border border-emerald-100 shadow-sm"
                  >
                    Sync Profile
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="sm:col-span-2">
                    <label className={labelClass}>Full Name <span className="text-red-500">*</span></label>
                    <input className={inputClass} value={form.fullName} onChange={e => updateForm('fullName', e.target.value)} placeholder="Full legal name" />
                  </div>
                  <div>
                    <label className={labelClass}>Email Address <span className="text-red-500">*</span></label>
                    <input className={inputClass} type="email" value={form.email} onChange={e => updateForm('email', e.target.value)} placeholder="email@example.com" />
                  </div>
                  <div>
                    <label className={labelClass}>Phone Number <span className="text-red-500">*</span></label>
                    <input className={inputClass} type="tel" value={form.phone} onChange={e => updateForm('phone', e.target.value)} placeholder="+91 98765 43210" />
                  </div>
                  <div>
                    <label className={labelClass}>Preferred Location <span className="text-red-500">*</span></label>
                    <div className="relative">
                      <MapPin size={14} className="absolute left-3 top-3.5 text-emerald-500" />
                      <input className={`${inputClass} pl-10 border-emerald-100 dark:border-emerald-900/30`} value={form.preferredLocation} onChange={e => updateForm('preferredLocation', e.target.value)} placeholder="Where do you want to work?" />
                    </div>
                  </div>
                  <div>
                    <label className={labelClass}>Work Mode <span className="text-red-500">*</span></label>
                    <select className={inputClass} value={form.workMode} onChange={e => updateForm('workMode', e.target.value)}>
                      <option value="">Select Mode</option>
                      <option value="Remote">Remote</option>
                      <option value="Onsite">Onsite</option>
                      <option value="Hybrid">Hybrid</option>
                    </select>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ── STEP 1: Academic Profile ── */}
            {step === 1 && (
              <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="sm:col-span-2">
                    <label className={labelClass}>Highest Education Qualification <span className="text-red-500">*</span></label>
                    <select className={inputClass} value={form.highestEducation} onChange={e => updateForm('highestEducation', e.target.value)}>
                      <option value="">Select Level</option>
                      <option>Ph.D. / Doctorate</option>
                      <option>Masters Degree</option>
                      <option>Bachelors Degree</option>
                      <option>Post Graduate Diploma</option>
                      <option>Diploma</option>
                      <option>XII (Higher Secondary)</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelClass}>University / Institution <span className="text-red-500">*</span></label>
                    <div className="relative">
                      <BookOpen size={14} className="absolute left-3 top-3.5 text-slate-400" />
                      <input className={`${inputClass} pl-10`} value={form.institution} onChange={e => updateForm('institution', e.target.value)} placeholder="e.g. Stanford University" />
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelClass}>Major / Field of Study <span className="text-red-500">*</span></label>
                    <input className={inputClass} value={form.major} onChange={e => updateForm('major', e.target.value)} placeholder="e.g. Computer Science & Engineering" />
                  </div>
                  <div>
                    <label className={labelClass}>Graduation Year <span className="text-red-500">*</span></label>
                    <select className={inputClass} value={form.graduationYear} onChange={e => updateForm('graduationYear', e.target.value)}>
                      <option value="">Select Year</option>
                      {Array.from({ length: 41 }, (_, i) => 2026 - i).map(year => (
                        <option key={year} value={year}>{year}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>GPA / Percentage / Score <span className="text-red-500">*</span></label>
                    <input className={inputClass} value={form.gpa} onChange={e => updateForm('gpa', e.target.value)} placeholder="e.g. 3.8/4.0 or 85%" />
                  </div>
                </div>
              </motion.div>
            )}

            {/* ── STEP 2: Career Dossier ── */}
            {step === 2 && (
              <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className={labelClass}>Current Role / Title <span className="text-red-500">*</span></label>
                    <input className={inputClass} value={form.currentTitle} onChange={e => updateForm('currentTitle', e.target.value)} placeholder="e.g. Senior Software Engineer" />
                  </div>
                  <div>
                    <label className={labelClass}>Current Employer / Company <span className="text-red-500">*</span></label>
                    <input className={inputClass} value={form.currentCompany} onChange={e => updateForm('currentCompany', e.target.value)} placeholder="e.g. Google" />
                  </div>
                  <div>
                    <label className={labelClass}>Total Professional Experience <span className="text-red-500">*</span></label>
                    <select className={inputClass} value={form.totalExperience} onChange={e => updateForm('totalExperience', e.target.value)}>
                      <option value="">Select Experience</option>
                      <option>Fresher</option>
                      <option>1-2 Years</option>
                      <option>3-5 Years</option>
                      <option>5-8 Years</option>
                      <option>8-12 Years</option>
                      <option>12+ Years</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Notice Period <span className="text-red-500">*</span></label>
                    <select className={inputClass} value={form.noticePeriod} onChange={e => updateForm('noticePeriod', e.target.value)}>
                      <option value="">Select Notice Period</option>
                      <option>Immediately Available</option>
                      <option>15 Days</option>
                      <option>30 Days</option>
                      <option>60 Days</option>
                      <option>90 Days</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelClass}>Relocation Preference <span className="text-red-500">*</span></label>
                    <select className={inputClass} value={form.relocationPreference} onChange={e => updateForm('relocationPreference', e.target.value)}>
                      <option value="">Select Option</option>
                      <option>Open to relocate</option>
                      <option>Only Remote</option>
                      <option>Nearby Cities only</option>
                      <option>No Relocation</option>
                    </select>
                  </div>
                  <div className="flex-1">
                    <label className={labelClass}>Current CTC <span className="text-red-500">*</span></label>
                    <input type="number" className={inputClass} value={form.currentSalary} onChange={e => updateForm('currentSalary', e.target.value)} placeholder="Annual CTC" />
                  </div>
                  <div className="flex-1">
                    <label className={labelClass}>Expected CTC <span className="text-red-500">*</span></label>
                    <input type="number" className={inputClass} value={form.expectedSalary} onChange={e => updateForm('expectedSalary', e.target.value)} placeholder="Annual CTC" />
                  </div>
                </div>
              </motion.div>
            )}

            {/* ── STEP 3: Skills & Professional Pitch ── */}
            {step === 3 && (
              <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                <div>
                  <label className={labelClass}>Top Professional Skills <span className="text-red-500">*</span></label>
                  <div className="flex flex-wrap gap-2 mt-2 p-4 bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-xl min-h-[100px]">
                    {form.skills.map((skill, idx) => (
                      <span key={idx} className="px-3 py-1.5 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 text-xs font-bold rounded-lg border border-emerald-100 dark:border-emerald-800 flex items-center gap-1.5">
                        {skill}
                        <X size={12} className="cursor-pointer hover:text-emerald-900" onClick={() => setForm(f => ({ ...f, skills: f.skills.filter((_, i) => i !== idx) }))} />
                      </span>
                    ))}
                    <input 
                      className="bg-transparent border-none outline-none text-xs font-medium text-slate-700 dark:text-slate-300 w-32 placeholder:italic"
                      placeholder="Add skill..."
                      onKeyDown={(e: any) => {
                        if (e.key === 'Enter' && e.target.value.trim()) {
                          const val = e.target.value.trim();
                          if (!form.skills.includes(val)) {
                            setForm(f => ({ ...f, skills: [...f.skills, val] }));
                          }
                          e.target.value = '';
                        }
                      }}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Professional Pitch / Fit Summary <span className="text-red-500">*</span></label>
                  <textarea 
                    className={`${inputClass} min-h-[120px] resize-none text-sm leading-relaxed`} 
                    value={form.fitSummary} 
                    onChange={e => updateForm('fitSummary', e.target.value)}
                    placeholder="Briefly describe why you're a good fit for this role. Highlights your keys achievements or unique qualifications."
                  />
                  <p className="text-[10px] text-slate-400 mt-2 flex justify-between">
                    <span>Focus on outcomes and value addition.</span>
                    <span>{form.fitSummary.trim().split(' ').filter(x => x).length} words</span>
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
                  <div>
                    <label className={labelClass}>LinkedIn Profile <span className="text-red-500">*</span></label>
                    <div className="relative">
                      <Linkedin size={14} className="absolute left-3 top-3.5 text-slate-400" />
                      <input className={`${inputClass} pl-10`} value={form.linkedinUrl} onChange={e => updateForm('linkedinUrl', e.target.value)} placeholder="linkedin.com/in/..." />
                    </div>
                  </div>
                  <div>
                    <label className={labelClass}>Portfolio / GitHub <span className="text-red-500">*</span></label>
                    <div className="relative">
                      <LinkIcon size={14} className="absolute left-3 top-3.5 text-slate-400" />
                      <input className={`${inputClass} pl-10`} value={form.portfolioUrl} onChange={e => updateForm('portfolioUrl', e.target.value)} placeholder="github.com/..." />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ── STEP 4: Documents ── */}
            {step === 4 && (
              <motion.div key="step4" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                <div>
                  <label className={labelClass}>Resume / CV <span className="text-red-500">*</span></label>
                  {hasProfileResumeData && (
                    <div
                      onClick={() => { updateForm('useProfileResume', true); updateForm('resumeFile', null); updateForm('resumeFileName', ''); }}
                      className={`flex items-center gap-4 p-4 border-2 rounded-xl cursor-pointer transition-all mb-4 ${
                        form.useProfileResume ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20' : 'border-slate-100 dark:border-slate-800 hover:border-slate-200'
                      }`}
                    >
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${form.useProfileResume ? 'border-emerald-600 bg-emerald-600' : 'border-slate-300 dark:border-slate-700'}`}>
                        {form.useProfileResume && <div className="w-2 h-2 rounded-full bg-white" />}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-bold text-slate-900 dark:text-white">Use Profile Resume</p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {user?.resume?.summary ? "Using your generated professional summary." : "Using your saved PDF/Word resume."}
                        </p>
                      </div>
                      <FileText size={20} className={form.useProfileResume ? 'text-emerald-600' : 'text-slate-300'} />
                    </div>
                  )}

                  <div
                    onClick={() => { updateForm('useProfileResume', false); fileInputRef.current?.click(); }}
                    className={`border-2 border-dashed rounded-xl p-8 cursor-pointer transition-all text-center ${
                      !form.useProfileResume && form.resumeFile ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20' :
                      'border-slate-200 dark:border-slate-700 hover:border-emerald-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <input ref={fileInputRef} type="file" className="hidden" accept=".pdf,.doc,.docx" onChange={handleFileChange} />
                    
                    {!form.useProfileResume && form.resumeFile ? (
                      <div className="flex flex-col items-center gap-3">
                        <div className="w-16 h-20 bg-emerald-50 dark:bg-emerald-900/30 rounded-lg border-2 border-emerald-100 dark:border-emerald-800 flex flex-col items-center justify-center relative shadow-sm group">
                          <FileText size={32} className="text-emerald-600" />
                          <div className="absolute -top-2 -right-2 bg-emerald-500 text-white rounded-full p-1 border-2 border-white dark:border-slate-900 shadow-md">
                            <CheckCircle2 size={12} />
                          </div>
                        </div>
                        <div className="text-center">
                          <p className="text-sm font-bold text-slate-900 dark:text-white truncate max-w-[200px]">
                            {form.resumeFileName}
                          </p>
                          <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">
                            {(form.resumeFile.size / 1024).toFixed(1)} KB • Uploaded successfully
                          </p>
                        </div>
                        <button 
                          onClick={(e) => { e.stopPropagation(); updateForm('resumeFile', null); updateForm('resumeFileName', ''); }}
                          className="text-xs font-bold text-slate-400 hover:text-red-500 transition-colors uppercase tracking-wider"
                        >
                          Change File
                        </button>
                      </div>
                    ) : (
                      <div className="py-2">
                        <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto">
                          {job.walkInContactPerson && (
                            <div>
                              <p className="text-xs text-slate-400 font-semibold mb-1">Contact Person</p>
                              <div className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                                <User size={14} className="text-amber-500" />
                                <span>{job.walkInContactPerson}</span>
                              </div>
                            </div>
                          )}
                          {job.walkInContactPhone && (
                            <div>
                              <p className="text-xs text-slate-400 font-semibold mb-1">Contact Phone</p>
                              <a href={`tel:${job.walkInContactPhone}`} className="flex items-center gap-2 text-sm text-amber-600 hover:underline font-bold">
                                <Phone size={14} />
                                <span>{job.walkInContactPhone}</span>
                              </a>
                            </div>
                          )}
                        </div>
                        <p className="text-sm font-bold text-slate-700 dark:text-slate-300">Click to upload new resume</p>
                        <p className="text-xs text-slate-400 mt-1">PDF, DOC, DOCX • Max 500KB</p>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className={labelClass + " mb-0"}>Cover Letter <span className="text-slate-400 font-normal">(Optional)</span></label>
                    <button 
                      type="button"
                      onClick={generateAICoverLetter}
                      disabled={isMagicWriting || form.skills.length === 0}
                      className="flex items-center gap-1.5 px-2 py-1 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold rounded-lg border border-emerald-100 dark:border-emerald-800 hover:bg-emerald-100 transition-colors disabled:opacity-50"
                    >
                      {isMagicWriting ? <Loader2 size={10} className="animate-spin" /> : <Sparkles size={10} />}
                      AI Assist
                    </button>
                  </div>
                  <textarea 
                    className={`${inputClass} min-h-[120px] resize-none text-sm`} 
                    value={form.coverLetter} 
                    onChange={e => updateForm('coverLetter', e.target.value)}
                    placeholder="Tell the hiring manager why you're a great fit for this specific position..."
                  />
                  <div className="mt-3">
                    <input 
                      type="file" 
                      id="cl-upload" 
                      className="hidden" 
                      accept=".pdf,.doc,.docx" 
                      onChange={handleCoverLetterFileChange} 
                    />
                    <label 
                      htmlFor="cl-upload"
                      className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-lg text-xs font-bold border border-slate-200 dark:border-slate-700 cursor-pointer hover:bg-slate-200 transition-all"
                    >
                      <Upload size={14} />
                      {form.coverLetterFileName ? form.coverLetterFileName : "Upload Professional Cover Letter (Optional)"}
                    </label>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ── STEP 5: Screening Questions ── */}
            {step === SCREENING_STEP && hasScreening && (
              <motion.div key="stepScreening" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-5">
                <div className="flex items-start gap-3 p-4 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800 rounded-lg">
                  <HelpCircle size={18} className="text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-bold text-amber-700 dark:text-amber-400">Employer Screening Questions</p>
                    <p className="text-xs text-amber-600 dark:text-amber-500 mt-0.5">
                      Please answer all questions honestly. These questions help the employer identify the best fit for the role.
                      Questions marked <strong>Mandatory</strong> are essential for this application.
                    </p>
                  </div>
                </div>

                {screeningQuestions.map((q, i) => (
                  <div key={i} className="p-5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 space-y-3">
                    {/* Question header */}
                    <div className="flex items-start gap-2">
                      <span className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-xs font-bold text-slate-500 shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white leading-snug">{q.text}</p>
                        {q.isKnockout && (
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 rounded-md mt-1 inline-block">Mandatory Qualification</span>
                        )}
                      </div>
                    </div>

                    {/* Answer input based on type */}
                    {q.type === 'Yes/No' && (
                      <div className="flex gap-3 ml-8">
                        {['Yes', 'No'].map(opt => (
                          <button
                            key={opt}
                            onClick={() => setAnswers(prev => ({ ...prev, [i]: opt }))}
                            className={`flex-1 py-2.5 rounded-lg text-sm font-semibold border-2 transition-all ${
                              answers[i] === opt
                                ? opt === 'Yes'
                                  ? 'border-emerald-500 bg-emerald-600 text-white'
                                  : 'border-red-400 bg-red-500 text-white'
                                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    )}

                    {q.type === 'Multiple Choice' && (
                      <div className="space-y-2 ml-8">
                        {(q.options || []).map(opt => (
                          <button
                            key={opt}
                            onClick={() => setAnswers(prev => ({ ...prev, [i]: opt }))}
                            className={`w-full text-left py-2.5 px-4 rounded-lg text-sm border-2 transition-all ${
                              answers[i] === opt
                                ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300 font-semibold'
                                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300'
                            }`}
                          >
                            {answers[i] === opt && <CheckCircle size={13} className="inline mr-2 text-emerald-600" />}
                            {opt}
                          </button>
                        ))}
                      </div>
                    )}

                    {q.type === 'Short Answer' && (
                      <textarea
                        className={`${inputClass} min-h-[80px] resize-none ml-0`}
                        value={answers[i] || ''}
                        onChange={e => setAnswers(prev => ({ ...prev, [i]: e.target.value }))}
                        placeholder="Type your answer here..."
                      />
                    )}
                  </div>
                ))}
              </motion.div>
            )}

            {/* ── LAST STEP: Review & Submit ── */}
            {step === REVIEW_STEP && (
              <motion.div key="stepReview" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-5">
                <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Applying To</p>
                    <div className="flex items-center gap-1.5 px-2 py-0.5 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 rounded-md border border-indigo-100 dark:border-indigo-800">
                      <Zap size={10} fill="currentColor" />
                      <span className="text-[9px] font-black uppercase tracking-tighter">AI Smart Data</span>
                    </div>
                  </div>
                  <p className="font-bold text-slate-900 dark:text-white leading-tight">{job.title}</p>
                  <p className="text-xs text-slate-500 mb-1">{job.companyName} · {job.location || job.city}</p>
                  
                  {job.isWalkIn && (
                    <div className="mt-4 p-4 rounded-xl bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800 space-y-3">
                      <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
                        <MapPin size={16} />
                        <span className="text-xs font-bold uppercase tracking-wider">Walk-in Interview Drive</span>
                      </div>
                      <div className="space-y-1.5">
                        <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{job.walkInAddress}</p>
                        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                          <span className="flex items-center gap-1.5"><Clock size={12} /> {job.walkInDateTime}</span>
                          {job.walkInContactPerson && <span className="flex items-center gap-1.5"><User size={12} /> POC: {job.walkInContactPerson}</span>}
                          {job.walkInContactPhone && (
                            <a href={`tel:${job.walkInContactPhone}`} className="flex items-center gap-1.5 text-emerald-600 hover:underline">
                              <Phone size={12} /> {job.walkInContactPhone}
                            </a>
                          )}
                        </div>
                        {job.walkInGoogleMapsLink && (
                          <a 
                            href={job.walkInGoogleMapsLink} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 hover:text-emerald-700 mt-2"
                          >
                             Open in Google Maps
                          </a>
                        )}
                      </div>
                    </div>
                  )}
                  
                  <div className="flex items-center gap-3 mt-4">
                    <div className="flex-1 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl p-3 border border-indigo-100 dark:border-indigo-800">
                      <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mb-1">Job Match Score</p>
                      <div className="flex items-end gap-1">
                        <span className="text-xl font-black text-indigo-600 dark:text-indigo-400">{matchScore || 'Analyze...'}</span>
                        <span className="text-[10px] font-bold text-indigo-400 mb-1">%</span>
                      </div>
                    </div>
                    <div className="flex-1 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl p-3 border border-emerald-100 dark:border-emerald-800">
                      <p className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest mb-1">Candidate Score</p>
                      <div className="flex items-end gap-1">
                        <span className="text-xl font-black text-emerald-600 dark:text-emerald-400">{candidateScore || 'Extract...'}</span>
                        <span className="text-[10px] font-bold text-emerald-400 mb-1">pts</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 space-y-3 sm:col-span-2">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Profile Dossier</p>
                    <div className="grid grid-cols-2 gap-x-8 gap-y-4">
                      {[
                        { label: 'Name', value: form.fullName },
                        { label: 'Education', value: form.highestEducation },
                        { label: 'Institution', value: form.institution },
                        { label: 'GPA', value: form.gpa },
                        { label: 'Experience', value: form.totalExperience },
                        { label: 'Notice Period', value: form.noticePeriod },
                        { label: 'Current CTC', value: form.currentSalary },
                        { label: 'Expected CTC', value: form.expectedSalary },
                      ].map(row => (
                        <div key={row.label}>
                          <p className="text-[10px] text-slate-400 mb-0.5">{row.label}</p>
                          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 truncate">{row.value || '—'}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 sm:col-span-2">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Skills Alignment</p>
                    <div className="flex flex-wrap gap-1.5">
                      {form.skills.map(s => (
                        <span key={s} className="px-2 py-1 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 text-[10px] font-bold rounded-md border border-emerald-100 dark:border-emerald-800">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 sm:col-span-2">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Documents</p>
                    <div className="flex items-center gap-3">
                      <FileText size={18} className="text-emerald-600" />
                      <div>
                        <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
                          {form.useProfileResume ? "Using Profile Resume" : form.resumeFileName}
                        </p>
                        <p className="text-[10px] text-slate-400">Primary Verification Document</p>
                      </div>
                    </div>
                  </div>
                </div>

                <p className="text-[10px] text-slate-400 text-center leading-relaxed">
                  By clicking "Submit Application", you confirm that all provided details are accurate and you agree to share this dossier with <strong>{job.companyName}</strong>.
                </p>
              </motion.div>
            )}
          </AnimatePresence>

        </div>

        {/* Footer */}
        <div className="p-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex gap-3 shrink-0 items-center">
          {!isQuickApply && step > 0 && (
            <Button variant="outline" onClick={back} disabled={isApplying} className="rounded-xl px-5 dark:border-slate-700">
              <ChevronLeft size={18} className="mr-1" /> Back
            </Button>
          )}
          
          <div className="flex-1">
             {!isQuickApply && (
               <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Step {step + 1} of {STEPS.length}</p>
             )}
          </div>

          <Button variant="outline" onClick={onClose} disabled={isApplying} className="rounded-xl px-5 dark:border-slate-700">
            Cancel
          </Button>

          {isQuickApply ? (
            <Button 
              onClick={handleApply} 
              loading={isApplying} 
              className="rounded-xl px-8 shadow-lg shadow-emerald-600/20 font-bold bg-emerald-600 hover:bg-emerald-700"
            >
              Submit Instant Application <ChevronRight size={18} className="ml-1" />
            </Button>
          ) : step < REVIEW_STEP ? (
            <Button onClick={next} className="rounded-xl px-8 shadow-lg shadow-emerald-600/20 font-bold">
              Continue <ChevronRight size={18} className="ml-1" />
            </Button>
          ) : (
            <Button 
               onClick={handleApply} 
               loading={isApplying} 
               className="rounded-xl px-8 shadow-lg shadow-emerald-600/20 font-bold"
            >
               Submit Application
            </Button>
          )}
        </div>
      </motion.div>
    </div>
  );
}
