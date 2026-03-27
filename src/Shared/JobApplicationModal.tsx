import React, { useState, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X, Upload, FileText, User, Phone, Mail, MapPin,
  ChevronRight, ChevronLeft, CheckCircle, Briefcase,
  Loader2, AlertCircle, Link, ShieldX, HelpCircle, Zap, Sparkles, Award, Eye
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
  questions?: ScreeningQuestion[];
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
    const base = ['Contact Info', 'Resume & Cover Letter'];
    if (hasScreening) base.push('Screening Questions');
    base.push('Review & Submit');
    return base;
  }, [hasScreening]);

  const SCREENING_STEP = hasScreening ? 2 : -1;
  const REVIEW_STEP = STEPS.length - 1;

  const [step, setStep] = useState(0);
  const [isApplying, setIsApplying] = useState(false);
  const [isMagicWriting, setIsMagicWriting] = useState(false);
  const [error, setError] = useState('');
  const [knockoutQuestion, setKnockoutQuestion] = useState('');
  const [knockedOut, setKnockedOut] = useState(false);
  const [showResumePreview, setShowResumePreview] = useState(false);
  const [success, setSuccess] = useState(false);

  const [form, setForm] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    location: user?.location || '',
    currentTitle: user?.headline || '',
    linkedinUrl: (user as any)?.linkedin || '',
    portfolioUrl: (user as any)?.portfolio || '',
    coverLetter: '',
    resumeFile: null as File | null,
    resumeFileName: '',
    useProfileResume: !!(user?.resume?.summary || user?.resume?.resumeFileName),
    noticePeriod: '',
    currentSalary: '',
    expectedSalary: '',
    skills: user?.resume?.skills || [] as string[],
  });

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
      if (file.size > 5 * 1024 * 1024) { setError('Resume file must be under 5MB.'); return; }
      if (!['application/pdf', 'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      ].includes(file.type)) { setError('Only PDF or Word (.doc/.docx) files are accepted.'); return; }
      setError('');
      updateForm('resumeFile', file);
      updateForm('resumeFileName', file.name);
      updateForm('useProfileResume', false);
      setShowResumePreview(true);
    }
  };

  const validateStep = (): boolean => {
    setError('');

    if (step === 0) {
      if (!form.fullName.trim()) { setError('Full name is required.'); return false; }
      if (!form.email.trim()) { setError('Email is required.'); return false; }
      if (!form.phone.trim()) { setError('Phone number is required.'); return false; }
      if (!form.location.trim()) { setError('Location is required.'); return false; }
      if (!form.currentTitle.trim()) { setError('Current Title is required.'); return false; }
      if (!form.noticePeriod.trim()) { setError('Notice Period is required.'); return false; }
      if (!form.currentSalary.trim()) { setError('Current CTC is required.'); return false; }
      if (!form.expectedSalary.trim()) { setError('Expected CTC is required.'); return false; }
      if (!form.linkedinUrl.trim()) { setError('LinkedIn URL is required.'); return false; }
      if (!form.portfolioUrl.trim()) { setError('Portfolio/GitHub URL is required.'); return false; }
    }

    if (step === 1) {
      if (!form.useProfileResume && !form.resumeFile) {
        setError('Please upload your resume or use your profile resume.');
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
    if (!validateStep()) return;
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
          className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl p-8 text-center"
        >
          <div className="w-20 h-20 rounded-full bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center mx-auto mb-6">
            <CheckCircle size={48} className="text-emerald-500" />
          </div>
          <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Application Submitted!</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-8 leading-relaxed">
            Your application for <strong>{job.title}</strong> has been successfully sent to <strong>{job.companyName}</strong>. 
            We'll notify you as soon as there's an update.
          </p>
          <div className="flex flex-col gap-3">
            <Button onClick={() => { onSuccess(); onClose(); }} className="w-full rounded-xl">
              Back to Jobs
            </Button>
            <Button variant="outline" onClick={() => { 
              // This is a placeholder since we don't have a direct link yet
              // But we can navigate or just close and let them go to applications
              onSuccess();
              onClose();
              if (typeof (window as any).setActiveTab === 'function') {
                (window as any).setActiveTab('applications');
              }
            }} className="w-full rounded-xl dark:border-slate-800">
              Check Application Progress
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
              <p className="text-xs font-bold text-emerald-600 uppercase tracking-wider mb-1">Applying for</p>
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

          {/* Step Indicators */}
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
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Error (Moved to top for better visibility) */}
          {error && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-sm text-red-600 dark:text-red-400 sticky top-0 z-10 shadow-sm backdrop-blur-sm">
              <AlertCircle size={16} className="shrink-0" />
              {error}
            </motion.div>
          )}

          <AnimatePresence mode="wait">

            {/* ── STEP 0: Contact Info ── */}
            {step === 0 && (
              <motion.div key="step0" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                <p className="text-sm text-slate-500 dark:text-slate-400">Confirm your contact details. These are pre-filled from your profile.</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}><User size={11} className="inline mr-1" />Full Name <span className="text-red-500">*</span></label>
                    <input className={inputClass} value={form.fullName} onChange={e => updateForm('fullName', e.target.value)} placeholder="Your full name" />
                  </div>
                  <div>
                    <label className={labelClass}><Mail size={11} className="inline mr-1" />Email <span className="text-red-500">*</span></label>
                    <input className={inputClass} type="email" value={form.email} onChange={e => updateForm('email', e.target.value)} />
                  </div>
                  <div>
                    <label className={labelClass}><Phone size={11} className="inline mr-1" />Phone <span className="text-red-500">*</span></label>
                    <input className={inputClass} type="tel" value={form.phone} onChange={e => updateForm('phone', e.target.value)} placeholder="+91 98765 43210" />
                  </div>
                  <div>
                    <label className={labelClass}><MapPin size={11} className="inline mr-1" />Location <span className="text-red-500">*</span></label>
                    <input required className={inputClass} value={form.location} onChange={e => updateForm('location', e.target.value)} placeholder="City, State" />
                  </div>
                  <div>
                    <label className={labelClass}><Briefcase size={11} className="inline mr-1" />Current Title <span className="text-red-500">*</span></label>
                    <input required className={inputClass} value={form.currentTitle} onChange={e => updateForm('currentTitle', e.target.value)} placeholder="e.g. Senior Developer" />
                  </div>
                  <div>
                    <label className={labelClass}>Notice Period <span className="text-red-500">*</span></label>
                    <select required className={inputClass} value={form.noticePeriod} onChange={e => updateForm('noticePeriod', e.target.value)}>
                      <option value="">Select notice period</option>
                      <option>Immediately Available</option>
                      <option>15 Days</option>
                      <option>1 Month</option>
                      <option>2 Months</option>
                      <option>3 Months</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Current CTC <span className="text-red-500">*</span></label>
                    <input required type="number" className={inputClass} value={form.currentSalary} onChange={e => updateForm('currentSalary', e.target.value)} placeholder="e.g. 800000" />
                  </div>
                  <div>
                    <label className={labelClass}>Expected CTC <span className="text-red-500">*</span></label>
                    <input required type="number" className={inputClass} value={form.expectedSalary} onChange={e => updateForm('expectedSalary', e.target.value)} placeholder="e.g. 1200000" />
                  </div>
                </div>

                {/* Skills Section */}
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                  <label className={labelClass}><Award size={11} className="inline mr-1" />Skills Mapping <span className="text-slate-300 font-normal normal-case">(pre-filled)</span></label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {form.skills.map((skill, idx) => (
                      <span key={idx} className="px-3 py-1.5 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 text-xs font-bold rounded-lg border border-emerald-100 dark:border-emerald-800 flex items-center gap-1.5">
                        {skill}
                        <X size={12} className="cursor-pointer hover:text-emerald-900" onClick={() => setForm(f => ({ ...f, skills: f.skills.filter((_, i) => i !== idx) }))} />
                      </span>
                    ))}
                    <input 
                      className="px-3 py-1 bg-slate-50 dark:bg-slate-800 border-none outline-none text-xs font-medium text-slate-700 dark:text-slate-300 w-24 placeholder:italic"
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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div>
                    <label className={labelClass}><Link size={11} className="inline mr-1" />LinkedIn <span className="text-red-500">*</span></label>
                    <input required className={inputClass} value={form.linkedinUrl} onChange={e => updateForm('linkedinUrl', e.target.value)} placeholder="linkedin.com/in/yourname" />
                  </div>
                  <div>
                    <label className={labelClass}><Link size={11} className="inline mr-1" />Portfolio / GitHub <span className="text-red-500">*</span></label>
                    <input required className={inputClass} value={form.portfolioUrl} onChange={e => updateForm('portfolioUrl', e.target.value)} placeholder="github.com/yourname" />
                  </div>
                </div>
              </motion.div>
            )}

            {/* ── STEP 1: Resume & Cover Letter ── */}
            {step === 1 && (
              <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-5">
                <div>
                  <label className={labelClass}>Resume / CV <span className="text-red-500">*</span></label>
                  {user?.resume?.summary && (
                    <div
                      onClick={() => { updateForm('useProfileResume', true); updateForm('resumeFile', null); updateForm('resumeFileName', ''); }}
                      className={`flex items-center gap-4 p-4 border-2 rounded-lg cursor-pointer transition-all mb-3 ${
                        form.useProfileResume ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20' : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${form.useProfileResume ? 'border-emerald-600 bg-emerald-600' : 'border-slate-300'}`}>
                        {form.useProfileResume && <div className="w-2 h-2 rounded-full bg-white" />}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">Use my profile resume</p>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Skills: {(user.resume.skills || []).slice(0, 4).join(', ')}
                          {(user.resume.skills || []).length > 4 && ` +${(user.resume.skills || []).length - 4} more`}
                        </p>
                      </div>
                      <FileText size={20} className={form.useProfileResume ? 'text-emerald-600' : 'text-slate-300'} />
                    </div>
                  )}
                  <div
                    onClick={() => { updateForm('useProfileResume', false); fileInputRef.current?.click(); }}
                    className={`border-2 border-dashed rounded-lg p-6 cursor-pointer transition-all text-center ${
                      !form.useProfileResume && form.resumeFile ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20' :
                      'border-slate-200 dark:border-slate-700 hover:border-emerald-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <input ref={fileInputRef} type="file" className="hidden" accept=".pdf,.doc,.docx" onChange={handleFileChange} />
                    {form.resumeFile ? (
                      <div className="flex items-center justify-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                          <FileText size={20} className="text-emerald-600" />
                        </div>
                        <div className="text-left">
                          <p className="text-sm font-semibold text-slate-900 dark:text-white">{form.resumeFile.name}</p>
                          <p className="text-xs text-slate-400">{(form.resumeFile.size / 1024).toFixed(0)} KB · Click to replace</p>
                        </div>
                      </div>
                    ) : (
                      <>
                        <Upload size={28} className="mx-auto mb-3 text-slate-300" />
                        <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">Upload Resume / CV</p>
                        <p className="text-xs text-slate-400 mt-1">PDF or Word · Max 5MB</p>
                      </>
                    )}
                  </div>
                </div>

                <div>
                  <label className={labelClass}>
                    Cover Letter <span className="normal-case font-normal text-slate-400">(optional)</span>
                  </label>
                  <Button
                    variant="secondary"
                    size="sm"
                    loading={isMagicWriting}
                    onClick={generateAICoverLetter}
                    className="h-8 text-[10px] font-bold bg-emerald-600 hover:bg-emerald-700 text-white gap-1.5 rounded-lg shadow-md shadow-emerald-600/20"
                  >
                    <Sparkles size={12} strokeWidth={3} />
                    Magic Write
                  </Button>
                  <div className="relative group/cl">
                    <textarea
                      className={`${inputClass} min-h-[140px] resize-none`}
                      value={form.coverLetter}
                      onChange={e => updateForm('coverLetter', e.target.value)}
                      placeholder={`Dear Hiring Manager,\n\nI am excited to apply for the ${job.title} position at ${job.companyName}. With my background in...`}
                    />
                  </div>
                  <p className="text-xs text-slate-400 mt-1 text-right">{form.coverLetter.length} / 2000 characters</p>
                </div>
              </motion.div>
            )}

            {/* ── STEP 2 (conditional): Screening Questions ── */}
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
              <motion.div key="stepReview" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                <p className="text-sm text-slate-500 dark:text-slate-400">Review your application before submitting.</p>

                <div className="p-4 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Applying To</p>
                  <p className="font-bold text-slate-900 dark:text-white">{job.title}</p>
                  <p className="text-sm text-slate-500">{job.companyName} · {job.location || job.city || 'Location not specified'}</p>
                </div>

                <div className="p-4 rounded-lg border border-slate-100 dark:border-slate-800 space-y-3">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Your Details</p>
                  {[
                    { label: 'Name', value: form.fullName },
                    { label: 'Email', value: form.email },
                    { label: 'Phone', value: form.phone },
                    { label: 'Location', value: form.location },
                    { label: 'Current Role', value: form.currentTitle },
                    { label: 'Notice Period', value: form.noticePeriod },
                    { label: 'Current CTC', value: form.currentSalary },
                    { label: 'Expected CTC', value: form.expectedSalary },
                  ].filter(r => r.value).map(row => (
                    <div key={row.label} className="flex justify-between text-sm">
                      <span className="text-slate-400">{row.label}</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-300 text-right max-w-[60%]">{row.value}</span>
                    </div>
                  ))}
                </div>

                <div className="p-4 rounded-lg border border-slate-100 dark:border-slate-800">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Resume</p>
                  <div className="flex items-center gap-3">
                    <FileText size={18} className="text-emerald-600" />
                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                      {form.resumeFile ? form.resumeFile.name : 'Profile resume'}
                    </span>
                  </div>
                </div>

                {form.coverLetter && (
                  <div className="p-4 rounded-lg border border-slate-100 dark:border-slate-800">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Cover Letter</p>
                    <p className="text-sm text-slate-600 dark:text-slate-400 whitespace-pre-line line-clamp-4">{form.coverLetter}</p>
                  </div>
                )}

                {hasScreening && Object.keys(answers).length > 0 && (
                  <div className="p-4 rounded-lg border border-slate-100 dark:border-slate-800 space-y-2">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Screening Answers</p>
                    {screeningQuestions.map((q, i) => (
                      <div key={i} className="text-sm">
                        <span className="text-slate-400">{q.text.slice(0, 60)}{q.text.length > 60 ? '…' : ''}</span>
                        <span className="float-right font-semibold text-slate-700 dark:text-slate-300">{answers[i] || '—'}</span>
                      </div>
                    ))}
                  </div>
                )}

                <p className="text-xs text-slate-400 text-center pt-2">
                  By submitting, your information will be shared with {job.companyName} for this application.
                </p>
              </motion.div>
            )}
          </AnimatePresence>

        </div>

        {/* Footer */}
        <div className="p-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex gap-3 shrink-0">
          {step > 0 && (
            <Button variant="outline" onClick={back} disabled={isApplying} className="rounded-xl px-5 dark:border-slate-700">
              <ChevronLeft size={18} className="mr-1" /> Back
            </Button>
          )}
          <div className="flex-1" />
          <Button variant="outline" onClick={onClose} disabled={isApplying} className="rounded-xl px-5 dark:border-slate-700">
            Cancel
          </Button>
          {step < STEPS.length - 1 ? (
            <Button onClick={next} className="rounded-xl px-6 shadow-lg shadow-emerald-600/20">
              Continue <ChevronRight size={18} className="ml-1" />
            </Button>
          ) : (
            <Button onClick={handleApply} disabled={isApplying} className="rounded-xl px-6 shadow-lg shadow-emerald-600/20 min-w-[140px]">
              {isApplying ? (
                <><Loader2 size={16} className="animate-spin mr-2" /> Submitting...</>
              ) : (
                <><CheckCircle size={16} className="mr-2" /> Submit Application</>
              )}
            </Button>
          )}
        </div>
      </motion.div>

      {/* Resume Preview Overlay */}
      <AnimatePresence>
        {showResumePreview && (form.resumeFile || (form.useProfileResume && user?.resume)) && (
          <div className="absolute inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowResumePreview(false)} className="absolute inset-0 bg-slate-900/80 backdrop-blur-md" />
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-3xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl flex flex-col max-h-[85vh] overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center text-emerald-600">
                    <FileText size={20} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">Resume Preview</h3>
                    <p className="text-xs text-slate-500">{form.useProfileResume ? 'System Generated Profile Resume' : form.resumeFileName}</p>
                  </div>
                </div>
                <button onClick={() => setShowResumePreview(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors">
                  <X size={20} className="text-slate-400" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-8 bg-slate-50 dark:bg-slate-950/40 no-scrollbar">
                {form.resumeFile ? (
                  <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
                    <div className="w-20 h-20 rounded-2xl bg-white dark:bg-slate-800 shadow-xl flex items-center justify-center border border-slate-100 dark:border-slate-700">
                      <FileText size={40} className="text-emerald-500" />
                    </div>
                    <div>
                      <h4 className="text-lg font-bold text-slate-900 dark:text-white">{form.resumeFile.name}</h4>
                      <p className="text-sm text-slate-500 mt-1">{(form.resumeFile.size / (1024 * 1024)).toFixed(2)} MB · {form.resumeFile.type.split('/')[1].toUpperCase()}</p>
                    </div>
                    {form.resumeFile.type === 'application/pdf' ? (
                      <p className="px-6 py-2 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 text-xs font-bold rounded-full">PDF document confirmed for upload</p>
                    ) : (
                      <p className="px-6 py-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 text-xs font-bold rounded-full">Word document confirmed for upload</p>
                    )}
                    <p className="text-xs text-slate-400 max-w-xs leading-relaxed mt-4">For security reasons, full in-browser rendering of documents is only available after HR downloads the official copy.</p>
                  </div>
                ) : (
                   <div className="max-w-2xl mx-auto space-y-8 bg-white dark:bg-slate-900 p-10 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800">
                      <div className="flex justify-between items-start pb-6 border-b border-slate-100 dark:border-slate-800">
                        <div>
                          <h2 className="text-3xl font-bold text-slate-900 dark:text-white">{user?.name}</h2>
                          <p className="text-emerald-600 dark:text-emerald-400 font-bold mt-1">{user?.headline}</p>
                        </div>
                        <div className="text-right text-xs text-slate-400 font-medium">
                          {user?.email}<br/>{user?.phone}<br/>{user?.location}
                        </div>
                      </div>
                      <section className="space-y-3">
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                          <Eye size={14} className="text-emerald-500" /> Professional Summary
                        </h4>
                        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed italic">{user?.resume?.summary}</p>
                      </section>
                      <section className="space-y-4">
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">Experience</h4>
                        {user?.resume?.experience?.map((exp: any, i: number) => (
                           <div key={i} className="pl-4 border-l-2 border-slate-100 dark:border-slate-800">
                              <h5 className="font-bold text-slate-900 dark:text-white text-sm">{exp.role || exp.title}</h5>
                              <p className="text-xs font-bold text-emerald-600">{exp.company}</p>
                              <p className="text-xs text-slate-500 mt-1">{exp.description}</p>
                           </div>
                        ))}
                      </section>
                   </div>
                )}
              </div>
              
              <div className="p-6 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                <Button onClick={() => setShowResumePreview(false)} className="rounded-xl px-8">Close Preview</Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
