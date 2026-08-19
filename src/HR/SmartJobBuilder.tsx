import React, { useState } from 'react';
import {
  ChevronRight,
  ChevronLeft,
  Check,
  Briefcase,
  Users,
  HelpCircle,
  FileText,
  Eye,
  Globe,
  Lock,
  Clock,
  ShieldAlert,
  Sparkles,
  BookOpen,
  X,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../Shared/context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { FeedbackModal } from '../Shared/components/FeedbackModal';
import { detectFraudPattern } from '../Shared/lib/mlEngine';
import { AlertTriangle } from 'lucide-react';
import { useToast } from '../Shared/context/ToastContext';
import { trackEvent } from '../Shared/hooks/useAnalytics';
import { Card } from '../Shared/Card';
import { Button } from '../Shared/Button';
import { cn } from '../Shared/lib/utils';
import OpenAI from "openai";
import { checkAiGenerationLimit } from '../Shared/lib/aiLimiter';
import { PoliteLimitModal } from '../Shared/components/PoliteLimitModal';

import { JobFormData } from './job-builder/types';
import { Step1Overview } from './job-builder/Step1Overview';
import { Step2Requirements } from './job-builder/Step2Requirements';
import { Step3Screening } from './job-builder/Step3Screening';
import { Step4Description } from './job-builder/Step4Description';
import { Step5Benefits } from './job-builder/Step5Benefits';
import { Step6Preview } from './job-builder/Step6Preview';
import { AICopilotSidebar } from './job-builder/AICopilotSidebar';

interface SmartJobBuilderProps {
  onClose: () => void;
  onPublish: (jobData: any) => void;
}

const steps = [
  { id: 1, title: 'Job Overview', icon: Briefcase },
  { id: 2, title: 'Requirements', icon: Users },
  { id: 3, title: 'Screening', icon: HelpCircle },
  { id: 4, title: 'Description', icon: FileText },
  { id: 5, title: 'Benefits & Visibility', icon: Globe },
  { id: 6, title: 'Preview', icon: Eye },
];

export function SmartJobBuilder({ onClose, onPublish: onPublishProp }: SmartJobBuilderProps) {
  const { addJob, user } = useAuth();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState<number>(() => {
    const savedStep = localStorage.getItem('sv_job_builder_step');
    const parsed = savedStep ? parseInt(savedStep, 10) : 1;
    return (parsed >= 1 && parsed <= 6) ? parsed : 1;
  });
  const [maxStepReached, setMaxStepReached] = useState<number>(() => {
    const savedStep = localStorage.getItem('sv_job_builder_step');
    const parsed = savedStep ? parseInt(savedStep, 10) : 1;
    return (parsed >= 1 && parsed <= 6) ? parsed : 1;
  });

  React.useEffect(() => {
    setMaxStepReached(prev => Math.max(prev, currentStep));
  }, [currentStep]);
  const [showCopilot, setShowCopilot] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [unverifiedModal, setUnverifiedModal] = useState<'none' | 'pending' | 'rejected' | null>(null);
  const [isLimitModalOpen, setIsLimitModalOpen] = useState(false);
  const [limitTimeLeft, setLimitTimeLeft] = useState(0);
  const [limitMessage, setLimitMessage] = useState('');
  const [formData, setFormData] = useState<JobFormData>(() => {
    const defaultData: JobFormData = {
      companyType: '',
      companyName: user?.companyDetails?.companyName || '',
      companyWebsite: user?.companyDetails?.website || '',
      companyLogo: user?.companyDetails?.logoImage || '',
      title: '',
      department: '',
      industry: '',
      experienceLevel: 'Mid Level',
      experienceMin: '',
      experienceMax: '',
      salaryCurrency: 'INR (₹)',
      salaryMin: '',
      salaryMax: '',
      type: '',
      workMode: '',
      city: '',
      openings: '',
      shiftTiming: '',
      requiredSkills: [],
      education: [],
      interviewType: '',
      noticePeriod: '',
      genderPreference: 'Any',
      ageRange: '',
      questions: [],
      aiScreening: false,
      responsibilities: '',
      requirements: '',
      aboutCompany: '',
      contactMethod: 'Platform',
      contactEmail: '',
      contactPhone: '',
      contactVisibility: '',
      deadline: '',
      isUrgent: false,
      isWalkIn: false,
      walkInAddress: '',
      walkInGoogleMapsLink: '',
      walkInDate: '',
      walkInStartTime: '',
      walkInEndTime: '',
      walkInContactPerson: '',
      walkInContactPhone: '',
      benefits: [],
      targetGraduationYears: [],
      joiningTimeline: '',
      languages: [],
      jobReferenceId: '',
      externalApplyUrl: '',
      hideContactDetails: false,
      interviewSteps: []
    };

    const savedData = localStorage.getItem('sv_job_builder_data');
    if (savedData) {
      try {
        const parsed = JSON.parse(savedData);
        if (parsed && typeof parsed === 'object') {
          return {
            ...defaultData,
            ...parsed,
            companyName: parsed.companyName || defaultData.companyName,
            companyWebsite: parsed.companyWebsite || defaultData.companyWebsite,
            companyLogo: parsed.companyLogo || defaultData.companyLogo,
            contactVisibility: parsed.contactVisibility || '',
          };
        }
      } catch (e) {
        console.error("Error parsing saved job builder draft:", e);
      }
    }
    return defaultData;
  });

  // Persist step changes
  React.useEffect(() => {
    localStorage.setItem('sv_job_builder_step', currentStep.toString());
  }, [currentStep]);

  // Persist form data changes
  React.useEffect(() => {
    localStorage.setItem('sv_job_builder_data', JSON.stringify(formData));
  }, [formData]);
  const { toast: globalToast } = useToast();
  const [fraudWarning, setFraudWarning] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);

  React.useEffect(() => {
    let timer: NodeJS.Timeout;
    let interval: NodeJS.Timeout;
    if (unverifiedModal === 'none') {
      setCountdown(20);
      interval = setInterval(() => {
        setCountdown(prev => {
          if (prev !== null && prev > 1) {
            return prev - 1;
          }
          return 0;
        });
      }, 1000);

      timer = setTimeout(() => {
        setUnverifiedModal(null);
        onClose();
        navigate('/hr/verify');
      }, 20000);
    } else {
      setCountdown(null);
    }
    return () => {
      clearTimeout(timer);
      clearInterval(interval);
    };
  }, [unverifiedModal, navigate, onClose]);

  const showToast = (text: string, type: 'error' | 'success' = 'error') => {
    globalToast(text, type);
  };

  const nextStep = () => setCurrentStep(prev => Math.min(prev + 1, steps.length));
  const prevStep = () => setCurrentStep(prev => Math.max(prev - 1, 1));

  const handleNextStep = () => {
    if (currentStep === 1) {
      if (!String(formData.title || '').trim()) return showToast('Please enter the Job Title.');
      if (!String(formData.workMode || '').trim()) return showToast('Please select the Job Mode.');
      if ((formData.workMode === 'On-site' || formData.workMode === 'Hybrid') && !String(formData.city || '').trim()) return showToast('Please enter the Job Location.');
      if (!String(formData.type || '').trim()) return showToast('Please select the Job Type.');
      if (!String(formData.noticePeriod || '').trim()) return showToast('Please select the Notice Period.');
      if (!String(formData.openings || '').trim()) return showToast('Please enter the number of Openings.');
      if (!String(formData.experienceMin || '').trim() || !String(formData.experienceMax || '').trim()) return showToast('Please enter the Experience Range (Min & Max).');
      if (!String(formData.salaryMin || '').trim() || !String(formData.salaryMax || '').trim()) return showToast('Please enter the Salary Budget Range (Min & Max).');

      if (formData.isWalkIn) {
        if (!String(formData.walkInAddress || '').trim()) return showToast('Please enter the Walk-in Address.');
        if (!String(formData.walkInGoogleMapsLink || '').trim()) return showToast('Please provide a Google Maps Link for the Walk-in.');
        if (!String(formData.walkInDate || '').trim()) return showToast('Please select the Walk-in Date.');
        if (!String(formData.walkInStartTime || '').trim()) return showToast('Please select the Walk-in Start Time.');
        if (!String(formData.walkInEndTime || '').trim()) return showToast('Please select the Walk-in End Time.');
        if (!String(formData.walkInContactPerson || '').trim()) return showToast('Please enter the Walk-in Contact Person.');
        if (!String(formData.walkInContactPhone || '').trim()) return showToast('Please enter the Walk-in Contact Phone.');
      }
    } else if (currentStep === 2) {
      if (!formData.requiredSkills || formData.requiredSkills.length === 0) return showToast('Please add at least one Required Skill.');
      if (!formData.education || formData.education.length === 0) return showToast('Please add at least one Target Education Level.');
      if (!String(formData.shiftTiming || '').trim()) return showToast('Please select a Shift Timing.');
      if (!String(formData.interviewType || '').trim()) return showToast('Please select an Interview Type.');
    } else if (currentStep === 4) {
      if (!String(formData.companyType || '').trim()) return showToast('Please select the Company Type.');
      if (!String(formData.responsibilities || '').trim()) return showToast('Please enter Job Responsibilities.');
      if (!String(formData.requirements || '').trim()) return showToast('Please enter Job Requirements.');
      if (!String(formData.aboutCompany || '').trim()) return showToast('Please enter the About Company details.');
    } else if (currentStep === 5) {
      if (!formData.benefits || formData.benefits.length === 0) return showToast('Please add at least one Job Benefit.');
      if (!String(formData.contactMethod || '').trim()) return showToast('Please select a Contact Method.');
      if (formData.contactMethod === 'Email' && !String(formData.contactEmail || '').trim()) return showToast('Please enter an Email ID for contact.');
      if (formData.contactMethod === 'Phone' && !String(formData.contactPhone || '').trim()) return showToast('Please enter a Phone Number for contact.');
      if ((formData.contactMethod === 'Email' || formData.contactMethod === 'Phone') && !String(formData.contactVisibility || '').trim()) {
        return showToast('Please select a Contact Details Visibility option.');
      }
      if (!String(formData.deadline || '').trim()) return showToast('Please enter an Application Deadline.');
    }
    nextStep();
  };

  const handleInputChange = (field: keyof JobFormData, value: any) => {
    const numericFields = ['salaryMin', 'salaryMax', 'openings', 'experienceMin', 'experienceMax'];
    if (numericFields.includes(field)) {
      const sanitized = typeof value === 'string' ? value.replace(/[^0-9]/g, '') : value;
      setFormData(prev => ({ ...prev, [field]: sanitized }));
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
    }
  };

  const onPublish = async (jobData: any) => {
    // 1. Final Fraud Check
    const combinedContent = `${jobData.title} ${jobData.description}`;
    const fraudResult = detectFraudPattern(combinedContent);
    if (fraudResult.isSuspicious && !confirm(`WARNING: Our AI detected potential issues with this posting: "${fraudResult.reason}". Are you sure you want to proceed?`)) {
      return;
    }

    // 2. High-Trust Profile Validation (Bypassed per request)

    try {
      setIsPublishing(true);
      await addJob(jobData);
      trackEvent('job_published', {
        title: jobData.title,
        companyName: jobData.companyName,
        experienceLevel: jobData.experienceLevel,
        openings: jobData.openings
      });
      localStorage.removeItem('sv_job_builder_step');
      localStorage.removeItem('sv_job_builder_data');
      const vStatus = user?.verificationStatus || 'none';
      if (vStatus === 'approved') {
        setShowSuccessModal(true);
      } else {
        setUnverifiedModal(vStatus);
      }
    } catch (err: any) {
      showToast('Failed to publish job: ' + err.message, 'error');
    } finally {
      setIsPublishing(false);
    }
  };

  const generateWithAI = async () => {
    if (!formData.title) {
      showToast("Please enter a job title first.", 'error');
      return;
    }

    const limitCheck = checkAiGenerationLimit('job_description');
    if (!limitCheck.allowed) {
      setLimitTimeLeft(limitCheck.timeLeftSeconds);
      setLimitMessage(limitCheck.message);
      setIsLimitModalOpen(true);
      return;
    }

    try {
      setIsGenerating(true);
      const viteKey = (import.meta as any).env?.VITE_OPENROUTER_API_KEY;
      const apiKey = viteKey || process.env.OPENROUTER_API_KEY;

      if (!apiKey || apiKey === "undefined" || apiKey === "MY_OPENROUTER_API_KEY") {
        throw new Error("The AI Assistant is currently unavailable due to missing API configuration. Please contact the system administrator to update the deployment environment variables.");
      }

      const prompt = `Generate professional job details for a "${formData.title}" role. 
      Organization type: ${formData.companyType}.
      Keep all generated content brief (max 3 bullet points for responsibilities/requirements, 6-8 words each; company description max 20 words) to minimize tokens.
      Please provide:
      1. Required skills (as an array of strings, 5-8 skills)
      2. Key responsibilities (short bullet points)
      3. Job requirements/qualifications (short bullet points)
      4. Suggested experience range (min and max years as numbers only)
      5. Experience level (must be one of: Fresher, 0-1 Year, 1-2 Years, 1-3 Years, 2-4 Years, 3-5 Years, 5-8 Years, 8-12 Years, 12-15 Years, 15+ Years)
      6. Suggested education level(s) (e.g. Bachelor's Degree, MCA). Provide multiple if relevant.
      7. Suitable "department" mapping (MUST exactly match one of: Engineering, Design, Product, Marketing, Sales, Customer Success, HR, Finance, Operations, Legal, Quality Assurance, Research & Development, Support, Other)
      8. Suitable "industry" mapping (MUST exactly match one of: IT & Software, SaaS, E-commerce, BFSI, Healthcare, EdTech, FinTech, Manufacturing, Automobile, Real Estate, Logistics, Entertainment, Other)
      9. Suitable "targetGraduationYears" as an array of strings. Suggest graduation batches from the last three years from the present year 2026 (i.e. ["2023", "2024", "2025"]).
      10. Required "languages" as an array of objects with 'name' and 'proficiency' properties (e.g. [{"name": "English", "proficiency": "Fluent"}, {"name": "Hindi", "proficiency": "Conversational"}]).
      11. An example "aboutCompany" description (brief, max 20 words).
      12. Suggested "openings" (string representing number, e.g. "3").
      13. Suggested "shiftTiming" (MUST match one of: Day Shift, Night Shift, Rotational, Flexible, Split Shift).
      14. Suggested "interviewType" (MUST match one of: Virtual / Online, Face-to-Face, Telephonic, Hybrid / Multiple Rounds).
      15. Suggested "noticePeriod" (e.g. "Immediately", "15 Days", "30 Days").
      16. Suggested "joiningTimeline" (MUST match one of: Immediately, 15 Days, 30 Days, 45 Days, 60 Days, 90 Days).
      17. "genderPreference" (must be: Any, Male, Female). Default to "Any".
      18. Suggested "benefits" (array of strings selected from: Health Insurance, Paid Time Off, Work from Home / Remote, Flexible Hours, Performance Bonus, Free Meals / Vouchers, Night Shift Allowance).
      19. Suggested salary range "salaryMin" and "salaryMax" in LPA (numbers as strings, e.g. salaryMin: "6", salaryMax: "12").
      20. Suggested "workMode" (MUST match one of: On-site, Remote, Hybrid).
      21. Suggested job "type" (MUST match one of: Full-time, Part-time, Contract, Internship, Freelance).
      22. Suggested "city" (MUST match one of: Mumbai, Delhi, Bangalore, Hyderabad, Ahmedabad, Chennai, Kolkata, Surat, Pune, Jaipur, Remote).
      Return ONLY a raw JSON object with keys: requiredSkills (array of strings), responsibilities (string), requirements (string), experienceMin (string), experienceMax (string), experienceLevel (string), education (array of strings), department (string), industry (string), targetGraduationYears (array of strings), languages (array of objects), aboutCompany (string), openings (string), shiftTiming (string), interviewType (string), noticePeriod (string), joiningTimeline (string), genderPreference (string), benefits (array of strings), salaryMin (string), salaryMax (string), workMode (string), type (string), city (string). Do not include markdown formatting like \`\`\`json.`;

      const openai = new OpenAI({
        baseURL: "https://securevitae-ai-proxy.veldurthsanjay.workers.dev",
        apiKey: "secure_proxy_activated",
        dangerouslyAllowBrowser: true,
      });

      const response = await openai.chat.completions.create({
        model: "google/gemini-2.5-flash",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 1200
      });

      const content = response.choices[0].message.content || "";
      const startIdx = content.indexOf('{');
      const endIdx = content.lastIndexOf('}');
      if (startIdx === -1 || endIdx === -1) {
        throw new Error("Could not find valid JSON object in AI response");
      }
      const cleanContent = content.substring(startIdx, endIdx + 1);
      const data = JSON.parse(cleanContent);

      setFormData(prev => ({
        ...prev,
        department: data.department || prev.department,
        industry: data.industry || prev.industry,
        requiredSkills: data.requiredSkills || [],
        responsibilities: data.responsibilities || '',
        requirements: data.requirements || '',
        experienceMin: data.experienceMin || '',
        experienceMax: data.experienceMax || '',
        experienceLevel: data.experienceLevel || prev.experienceLevel,
        education: Array.isArray(data.education)
          ? data.education
          : (typeof data.education === 'string' ? data.education.split(',').map((s: string) => s.trim()) : []),
        targetGraduationYears: Array.isArray(data.targetGraduationYears) && data.targetGraduationYears.length > 0
          ? data.targetGraduationYears
          : ["2023", "2024", "2025"],
        languages: Array.isArray(data.languages) && data.languages.length > 0
          ? data.languages
          : [{ name: 'English', proficiency: 'Fluent' }, { name: 'Hindi', proficiency: 'Conversational' }],
        aboutCompany: data.aboutCompany || prev.aboutCompany,
        openings: data.openings || '2',
        shiftTiming: data.shiftTiming || 'Flexible',
        interviewType: data.interviewType || 'Virtual / Online',
        noticePeriod: data.noticePeriod || 'Immediately',
        joiningTimeline: data.joiningTimeline || 'Immediately',
        genderPreference: data.genderPreference || 'Any',
        benefits: Array.isArray(data.benefits) ? data.benefits : [],
        salaryMin: data.salaryMin || '',
        salaryMax: data.salaryMax || '',
        workMode: data.workMode || 'Remote',
        type: data.type || 'Full-time',
        city: data.city || 'Remote',
      }));

      showToast(' Job details generated by Secure AI! Review and edit as per your requirements.', 'success');
    } catch (error: any) {
      console.error("AI Generation failed:", error);
      if (error?.status === 402 || error?.message?.includes('402') || error?.message?.includes('credits') || error?.message?.includes('afford')) {
        setLimitTimeLeft(60); // 1 minute cooldown
        setLimitMessage("SecureVitae is currently balancing heavy AI traffic to ensure stable, fast access for all job seekers and recruiters. ☕ Grab a sip of coffee or feel free to craft your details manually to keep your momentum going");
        setIsLimitModalOpen(true);
        return;
      }
      const errorMsg = error.message || "Unknown error";
      showToast(`AI Generation failed: ${errorMsg}. Please check your console and API key.`, 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const generateScreeningQuestions = async () => {
    if (!formData.title) {
      showToast("Please enter a job title first.", 'error');
      return;
    }

    const limitCheck = checkAiGenerationLimit('screening_questions');
    if (!limitCheck.allowed) {
      setLimitTimeLeft(limitCheck.timeLeftSeconds);
      setLimitMessage(limitCheck.message);
      setIsLimitModalOpen(true);
      return;
    }

    setIsGenerating(true);
    try {
      const viteKey = (import.meta as any).env?.VITE_OPENROUTER_API_KEY;
      const apiKey = viteKey || process.env.OPENROUTER_API_KEY;

      if (!apiKey || apiKey === "undefined" || apiKey === "MY_OPENROUTER_API_KEY") {
        throw new Error("OpenRouter API Key is missing or invalid.");
      }

      const openai = new OpenAI({
        baseURL: "https://securevitae-ai-proxy.veldurthsanjay.workers.dev",
        apiKey: "secure_proxy_activated",
        dangerouslyAllowBrowser: true,
      });

      const questionsPrompt = `Generate 3-5 professional screening questions for a "${formData.title}" role. 
      Department: ${formData.department}.
      Please provide questions that help filter candidates effectively.
      Each question should have a type (Yes/No, Multiple Choice, or Short Answer).
      If Multiple Choice, provide 3-4 options.
      Return ONLY a raw JSON array of objects, where each object has keys: type (string: "Yes/No", "Multiple Choice", "Short Answer"), text (string), options (array of strings, optional), isKnockout (boolean). Do not include markdown formatting like \`\`\`json.`;

      const response = await openai.chat.completions.create({
        model: "google/gemini-2.5-flash",
        messages: [{ role: "user", content: questionsPrompt }],
        max_tokens: 1000
      });

      const content = response.choices[0].message.content || "";
      const startIdx = content.indexOf('[');
      const endIdx = content.lastIndexOf(']');
      if (startIdx === -1 || endIdx === -1) {
        throw new Error("Could not find valid JSON array in AI response");
      }
      const cleanContent = content.substring(startIdx, endIdx + 1);
      const questions = JSON.parse(cleanContent);

      setFormData(prev => ({
        ...prev,
        questions: [...prev.questions, ...questions],
        aiScreening: true,
      }));

      showToast(' Screening questions generated by Secure AI! Review and edit as per your requirements.', 'success');
    } catch (error: any) {
      console.error("AI Screening Generation failed:", error);
      trackEvent('ai_screening_generation_failed', { error: error?.message || 'unknown' });
      if (error?.status === 402 || error?.message?.includes('402') || error?.message?.includes('credits') || error?.message?.includes('afford')) {
        setLimitTimeLeft(60); // 1 minute cooldown
        setLimitMessage("SecureVitae is currently balancing heavy AI traffic to ensure stable, fast access for all job seekers and recruiters. ☕ Grab a sip of coffee or feel free to craft your details manually to keep your momentum going");
        setIsLimitModalOpen(true);
        return;
      }
      showToast("Unable to generate screening questions due to a network connection issue. Please verify your connection and try again.", 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return <Step1Overview formData={formData} handleInputChange={handleInputChange} isGenerating={isGenerating} generateWithAI={generateWithAI} />;
      case 2:
        return <Step2Requirements formData={formData} handleInputChange={handleInputChange} />;
      case 3:
        return <Step3Screening formData={formData} handleInputChange={handleInputChange} isGenerating={isGenerating} generateScreeningQuestions={generateScreeningQuestions} />;
      case 4:
        return <Step4Description formData={formData} handleInputChange={handleInputChange} isGenerating={isGenerating} generateWithAI={generateWithAI} />;
      case 5:
        return <Step5Benefits formData={formData} handleInputChange={handleInputChange} />;
      case 6:
        return <Step6Preview formData={formData} handleInputChange={handleInputChange} />;
      default:
        return null;
    }
  };

  return (
    <div className="w-full flex flex-col">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-4">
          <button
            onClick={onClose}
            className="p-1.5 md:p-2 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all"
          >
            <ChevronLeft size={20} className="md:w-6 md:h-6" />
          </button>
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white">Smart Job Builder</h2>
            </div>
            <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400">Create a high-impact job posting in seconds</p>
            <p className="text-[10px] md:hidden font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mt-1">
              Step {currentStep} of 6: {steps[currentStep - 1].title}
            </p>
          </div>
        </div>
        <div className="hidden md:flex items-center gap-2">
          {steps.map((step) => {
            const isClickable = step.id <= maxStepReached;
            return (
              <button
                key={step.id}
                type="button"
                disabled={!isClickable}
                onClick={() => {
                  if (isClickable) {
                    setCurrentStep(step.id);
                  }
                }}
                className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center transition-all cursor-pointer",
                  isClickable ? "opacity-100" : "opacity-40 cursor-not-allowed",
                  currentStep === step.id
                    ? "bg-emerald-600 text-white shadow-lg shadow-emerald-600/20"
                    : currentStep > step.id
                      ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 hover:bg-emerald-250 dark:hover:bg-emerald-800/40"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-400"
                )}
                title={step.title}
              >
                <step.icon size={18} />
              </button>
            );
          })}
        </div>
      </div>

      <div className="w-full relative">
        <div className="flex flex-col w-full">
          <Card className="flex-1 flex flex-col overflow-hidden shadow-xl border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 transition-colors duration-200">
            {/* Fraud Warning Banner */}
            <AnimatePresence>
              {(() => {
                const result = detectFraudPattern(`${formData.title} ${formData.responsibilities} ${formData.requirements}`);
                if (result.isSuspicious) {
                  return (
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: 'auto' }}
                      exit={{ height: 0 }}
                      className="bg-amber-50 dark:bg-amber-900/20 border-b border-amber-100 dark:border-amber-900/30 px-6 py-3 flex items-center gap-3"
                    >
                      <AlertTriangle className="text-amber-600 shrink-0" size={18} />
                      <p className="text-xs font-medium text-amber-800 dark:text-amber-400">
                        <span className="font-bold">AI Insight:</span> This posting might be flagged as suspicious: {result.reason}. Consider revising for better trust.
                      </p>
                    </motion.div>
                  );
                }
                return null;
              })()}
            </AnimatePresence>

            <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-10 no-scrollbar min-h-[500px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentStep}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  {renderStepContent()}
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="p-4 md:p-6 lg:p-8 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between gap-4 transition-colors duration-200">
              <Button
                variant="outline"
                onClick={prevStep}
                disabled={currentStep === 1}
                className={cn(
                  "gap-1.5 md:gap-2 rounded-xl px-4 md:px-8 py-2 md:py-3 text-sm md:text-base dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 h-11 md:h-auto",
                  currentStep === 1 && "opacity-0 pointer-events-none" // Hide instead of disable for better balance
                )}
              >
                <ChevronLeft size={18} className="md:w-5 md:h-5" />
                <span className="hidden sm:inline">Back</span>
              </Button>

              <div className="flex flex-col items-center flex-1">
                <span className="text-[10px] md:text-sm font-bold text-slate-400 md:text-slate-500 uppercase tracking-widest whitespace-nowrap">
                  Step {currentStep} <span className="text-slate-300 dark:text-slate-700 mx-1">/</span> {steps.length}
                </span>
                <div className="hidden md:flex gap-1 mt-1.5">
                  {steps.map(s => (
                    <div key={s.id} className={cn("w-6 h-1 rounded-full", s.id <= currentStep ? "bg-emerald-500" : "bg-slate-200 dark:bg-slate-700")} />
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3">
                {currentStep === steps.length ? (
                  <Button
                    variant="secondary"
                    className="gap-2 md:gap-3 rounded-xl px-5 md:px-10 py-2 md:py-3.5 shadow-lg shadow-emerald-600/20 text-sm md:text-base h-11 md:h-auto"
                    loading={isPublishing}
                    onClick={() => onPublish({
                      title: formData.title,
                      companyName: formData.companyName,
                      companyWebsite: formData.companyWebsite,
                      companyType: formData.companyType,
                      department: formData.department,
                      industry: formData.industry,
                      experience: formData.experienceLevel,
                      experienceMin: formData.experienceMin,
                      experienceMax: formData.experienceMax,
                      experienceLevel: formData.experienceLevel,
                      location: formData.city ? `${formData.workMode} • ${formData.city}` : formData.workMode,
                      type: formData.type,
                      salary: formData.salaryMax ? `₹${formData.salaryMin} LPA – ₹${formData.salaryMax} LPA` : 'Negotiable',
                      openings: parseInt(formData.openings) || 1,
                      skills: formData.requiredSkills,
                      description: formData.responsibilities + "\n\n" + formData.requirements,
                      responsibilities: formData.responsibilities,
                      requirements: formData.requirements,
                      aboutCompany: formData.aboutCompany,
                      deadline: formData.deadline,
                      isUrgent: formData.isUrgent,
                      benefits: formData.benefits,
                      education: formData.education,
                      noticePeriod: formData.noticePeriod,
                      contactMethod: formData.contactMethod,
                      contactEmail: formData.contactEmail,
                      contactPhone: formData.contactPhone,
                      contactVisibility: formData.contactVisibility || 'public',
                      questions: formData.questions,
                      applicantsCount: 0,
                      status: 'open',
                      companyLogo: formData.companyLogo,
                      isWalkIn: formData.isWalkIn,
                      walkInAddress: formData.walkInAddress,
                      walkInDateTime: formData.isWalkIn ? `${formData.walkInDate}, ${formData.walkInStartTime} - ${formData.walkInEndTime}` : '',
                      walkInContactPerson: formData.walkInContactPerson,
                      walkInContactPhone: formData.walkInContactPhone,
                      walkInGoogleMapsLink: formData.walkInGoogleMapsLink,
                      targetGraduationYears: formData.targetGraduationYears,
                      genderPreference: formData.genderPreference,
                      ageMin: formData.ageMin,
                      ageMax: formData.ageMax,
                      shiftTiming: formData.shiftTiming,
                      interviewType: formData.interviewType,
                      interviewSteps: formData.interviewSteps,
                      languages: formData.languages,
                      postedAt: new Date().toISOString()
                    })}
                  >
                    Publish Job
                    <Check size={18} className="md:w-5 md:h-5" />
                  </Button>
                ) : (
                  <Button
                    variant="secondary"
                    className="gap-2 md:gap-3 rounded-xl px-5 md:px-10 py-2 md:py-3.5 shadow-lg shadow-emerald-600/20 text-sm md:text-base h-11 md:h-auto"
                    onClick={handleNextStep}
                  >
                    <span>Continue</span>
                    <ChevronRight size={18} className="md:w-5 md:h-5" />
                  </Button>
                )}
              </div>
            </div>
          </Card>
        </div>

        <AnimatePresence>
          {showCopilot && (
            <>
              {/* Backdrop covering layout */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowCopilot(false)}
                className="fixed top-16 md:top-[84px] lg:top-[88px] xl:top-[94px] inset-x-0 bottom-0 bg-slate-950/40 backdrop-blur-sm z-40"
              />

              {/* Sliding Drawer Container */}
              <motion.div
                initial={{ opacity: 0, x: '100%' }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: '100%' }}
                transition={{ type: 'spring', damping: 30, stiffness: 250 }}
                className="fixed top-16 md:top-[84px] lg:top-[88px] xl:top-[94px] right-0 h-[calc(100vh-64px)] md:h-[calc(100vh-84px)] lg:h-[calc(100vh-88px)] xl:h-[calc(100vh-94px)] w-full sm:w-[80vw] md:w-[50vw] xl:w-[45vw] z-50 bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl p-6 flex flex-col"
              >
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4 mb-4 shrink-0">
                  <span className="font-extrabold text-sm text-slate-800 dark:text-white uppercase tracking-wider flex items-center gap-2">
                    <Sparkles className="text-emerald-500 animate-pulse animate-bounce" size={16} />
                    SECUREAI ASSISTANT
                  </span>
                  <button
                    onClick={() => setShowCopilot(false)}
                    className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors"
                  >
                    <X size={18} />
                  </button>
                </div>
                <div className="flex-1 min-h-0 flex flex-col">
                  <AICopilotSidebar
                    currentStep={currentStep}
                    formData={formData}
                    onApplyTemplate={(tpl) => {
                      setFormData(prev => ({
                        ...prev,
                        ...tpl
                      }));
                      showToast('Template applied successfully!', 'success');
                    }}
                    onQuickCommand={(field, val) => {
                      setFormData(prev => ({
                        ...prev,
                        [field]: val
                      }));
                    }}
                    isGenerating={isGenerating}
                    onStartAIGenerate={generateWithAI}
                  />
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>

      {/* Floating Bottom Right SecureAI Toggle Button */}
      <div className="fixed bottom-6 right-6 z-40">
        <motion.button
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowCopilot(prev => !prev)}
          className="relative p-[2px] overflow-hidden rounded-full flex items-center justify-center shadow-2xl transition-all duration-300 group"
        >
          {/* Rotating Conic Gradient Background */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
            className="absolute inset-[-150%] bg-[conic-gradient(from_0deg,#10b981,#34d399,#2dd4bf,#84cc16,#10b981)] rounded-full filter blur-[1px]"
          />

          {/* Button Content */}
          <div className="relative z-10 flex items-center gap-2.5 px-5 py-3 rounded-full font-black text-xs uppercase tracking-wider bg-slate-900 text-white dark:bg-slate-950 border border-slate-800/80">
            <Sparkles className="w-4 h-4 text-emerald-400 animate-pulse" />
            <span>Secure AI</span>
          </div>
        </motion.button>
      </div>


      {/* Verification Lock Modal for Unverified Recruiters */}
      <AnimatePresence>
        {unverifiedModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setUnverifiedModal(null);
                onClose();
              }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
            />

            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 p-8 sm:p-10 text-center"
              onClick={e => e.stopPropagation()}
            >
              {unverifiedModal === 'none' ? (
                <>
                  <div className="w-20 h-20 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm border border-emerald-100 dark:border-emerald-900/30">
                    <Lock size={36} className="animate-bounce" />
                  </div>
                  <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-3">
                    Job Post Draft Saved Successfully!
                  </h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">
                    Once company verification is done, it goes live.
                  </p>
                  {countdown !== null && (
                    <div className="mb-6 p-2 bg-emerald-50 dark:bg-emerald-950/20 rounded-xl border border-emerald-100 dark:border-emerald-900/30 text-xs font-bold text-emerald-600 dark:text-emerald-400 animate-pulse inline-block">
                      ⏳ Redirecting to verification page in {countdown}s...
                    </div>
                  )}
                  <Button
                    onClick={() => {
                      setUnverifiedModal(null);
                      onClose();
                      navigate('/hr/verify');
                    }}
                    className="w-full py-3.5 rounded-xl font-black uppercase tracking-widest bg-emerald-600 hover:bg-emerald-700 text-white shadow-xl shadow-emerald-500/20 transition-all flex items-center justify-center gap-2"
                  >
                    Verify Company Now
                    <ChevronRight size={18} />
                  </Button>
                </>
              ) : unverifiedModal === 'pending' ? (
                <>
                  <div className="w-20 h-20 bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm border border-amber-100 dark:border-amber-900/30">
                    <Clock size={36} className="animate-pulse" />
                  </div>
                  <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-3">
                    Draft Saved! Pending Verification ⏳
                  </h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mb-8 leading-relaxed">
                    Your job draft is saved. Our verification team is currently reviewing your credentials. Once approved, this job will automatically go live!
                  </p>
                  <Button
                    onClick={() => {
                      setUnverifiedModal(null);
                      onClose();
                      navigate('/hr/waiting');
                    }}
                    className="w-full py-3.5 rounded-xl font-black uppercase tracking-widest bg-amber-600 hover:bg-amber-700 text-white shadow-xl shadow-amber-500/20 transition-all flex items-center justify-center gap-2"
                  >
                    Check Status
                    <ChevronRight size={18} />
                  </Button>
                </>
              ) : (
                <>
                  <div className="w-20 h-20 bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm border border-rose-100 dark:border-rose-900/30">
                    <ShieldAlert size={36} />
                  </div>
                  <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-3">
                    Draft Saved! Verification Needed 🔒
                  </h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mb-8 leading-relaxed">
                    Your job is saved as a draft. Your verification request was previously rejected or needs update. Please review your credentials to activate this listing.
                  </p>
                  <Button
                    onClick={() => {
                      setUnverifiedModal(null);
                      onClose();
                      navigate('/hr/waiting');
                    }}
                    className="w-full py-3.5 rounded-xl font-black uppercase tracking-widest bg-rose-600 hover:bg-rose-700 text-white shadow-xl shadow-rose-500/20 transition-all flex items-center justify-center gap-2"
                  >
                    Update Verification
                    <ChevronRight size={18} />
                  </Button>
                </>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Success Modal for Verified Recruiters */}
      <AnimatePresence>
        {showSuccessModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setShowSuccessModal(false);
                setShowFeedback(true);
              }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
            />

            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl border border-slate-200 dark:border-slate-800 p-8 sm:p-10 text-center"
              onClick={e => e.stopPropagation()}
            >
              <div className="w-20 h-20 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm border border-emerald-100 dark:border-emerald-900/30">
                <Sparkles size={36} className="animate-pulse" />
              </div>

              <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-3">
                Job Post is Live!
              </h3>

              <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400 mb-6 uppercase tracking-wider">
                ✓ Official Verified Recruiter Profile Active
              </p>

              <div className="space-y-4 text-left bg-slate-50 dark:bg-slate-800/30 p-5 rounded-2xl border border-slate-100 dark:border-slate-800/50 mb-8">
                <div className="flex gap-3">
                  <span className="text-emerald-500 shrink-0 font-bold">●</span>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    <strong>Job Live:</strong> Your job posting has been successfully published to India's Trusted Hiring Ecosystem and is now accepting applications from verified talent.
                  </p>
                </div>
                <div className="flex gap-3">
                  <span className="text-emerald-500 shrink-0 font-bold">●</span>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    <strong>Verified Profile:</strong> As a verified recruiter, your jobs get top placement and an official high-trust verification badge to attract background-checked candidates.
                  </p>
                </div>
              </div>

              <Button
                onClick={() => {
                  setShowSuccessModal(false);
                  localStorage.setItem('sv_trigger_feedback_posting', 'true');
                  onClose();
                }}
                className="w-full py-3.5 rounded-xl font-black uppercase tracking-widest bg-emerald-600 hover:bg-emerald-700 text-white shadow-xl shadow-emerald-600/20 transition-all flex items-center justify-center gap-2"
              >
                Got it, thanks!
              </Button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      <PoliteLimitModal
        isOpen={isLimitModalOpen}
        onClose={() => setIsLimitModalOpen(false)}
        timeLeftSeconds={limitTimeLeft}
        message={limitMessage}
      />
    </div>
  );
}
