import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X, CheckCircle2, CheckCircle, ShieldX, Sparkles, FileText, MapPin, Zap, Briefcase, ChevronDown, Check, HelpCircle, TriangleAlert, Building2, ShieldCheck, Brain, Globe, GraduationCap, Plus, Clock, Calendar
} from 'lucide-react';
import { Badge } from './Badge';
import { Button } from './Button';
import { FeedbackModal } from './components/FeedbackModal';
import { COMMON_SKILLS } from '../HR/job-builder/constants';
import { useNavigate } from 'react-router-dom';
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
  companyId?: string;
  hrId?: string;
  skills?: string[];
  questions?: ScreeningQuestion[];
  education?: string | string[];
  noticePeriod?: string;
  experienceMin?: string;
  experienceMax?: string;
  experienceLevel?: string;
  experience?: string;
  targetGraduationYears?: string[];
}

interface JobApplicationModalProps {
  job: Job;
  onClose: () => void;
  onSuccess: () => void;
}

const DEGREE_ALIASES: Record<string, string[]> = {
  'btech': ['btech', 'be', 'bacheloroftechnology', 'bachelorofengineering', 'btechnology', 'bengineering'],
  'be': ['btech', 'be', 'bacheloroftechnology', 'bachelorofengineering', 'btechnology', 'bengineering'],
  'mtech': ['mtech', 'me', 'masteroftechnology', 'masterofengineering', 'mtechnology', 'mengineering'],
  'me': ['mtech', 'me', 'masteroftechnology', 'masterofengineering', 'mtechnology', 'mengineering'],
  'bca': ['bca', 'bachelorofcomputerapplications', 'bcomputerapplications'],
  'mca': ['mca', 'masterofcomputerapplications', 'mcomputerapplications'],
  'bsc': ['bsc', 'bachelorofscience', 'bscience', 'bs'],
  'msc': ['msc', 'masterofscience', 'mscience', 'ms'],
  'ms': ['msc', 'masterofscience', 'mscience', 'ms'],
  'bcom': ['bcom', 'bachelorofcommerce', 'bcommerce'],
  'mcom': ['mcom', 'masterofcommerce', 'mcommerce'],
  'ba': ['ba', 'bachelorofarts', 'barts'],
  'ma': ['ma', 'masterofarts', 'marts'],
  'bba': ['bba', 'bms', 'bachelorofbusinessadministration', 'bachelorofmanagementstudies', 'bbams'],
  'bms': ['bba', 'bms', 'bachelorofbusinessadministration', 'bachelorofmanagementstudies', 'bbams'],
  'mba': ['mba', 'pgdm', 'masterofbusinessadministration', 'postgraduatediplomainmanagement'],
  'pgdm': ['mba', 'pgdm', 'masterofbusinessadministration', 'postgraduatediplomainmanagement'],
  'phd': ['phd', 'doctorate', 'doctorofphilosophy'],
  'diploma': ['diploma']
};

function parseNoticePeriodToDays(np: string): number {
  if (!np) return 0;
  const lower = np.toLowerCase().trim();
  if (lower.includes('immediate')) return 0;
  if (lower.includes('15')) return 15;
  if (lower.includes('30')) return 30;
  if (lower.includes('45')) return 45;
  if (lower.includes('60')) return 60;
  if (lower.includes('90')) return 90;
  if (lower.includes('3 month')) return 90;
  if (lower.includes('more than')) return 120;
  return 0;
}

export function JobApplicationModal({ job, onClose, onSuccess }: JobApplicationModalProps) {
  const navigate = useNavigate();
  const { user, applyForJob, updateProfile } = useAuth();

  // GLOBAL VERIFICATION GATE: Definitive backstop for all application attempts
  if (user?.role === 'jobseeker' && user.verificationStatus !== 'approved') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" 
          onClick={onClose}
        />
        <motion.div 
          initial={{ scale: 0.95, opacity: 0, y: 20 }} 
          animate={{ scale: 1, opacity: 1, y: 0 }} 
          className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl p-8 text-center" 
          onClick={e => e.stopPropagation()}
        >
          <div className="w-16 h-16 rounded-2xl bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center mx-auto mb-5 text-amber-600">
             <ShieldCheck size={32} />
          </div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Professional Verification Pending</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 leading-relaxed font-medium">
            {user.verificationStatus === 'rejected'
                ? 'Your verification was not approved. Please update your details and resubmit to unlock job applications.'
                : 'High-trust applications are temporarily locked until professional verification is complete.'}
          </p>
          <div className="space-y-3">
             <Button 
               onClick={() => {
                 onClose();
                 navigate(user.verificationStatus === 'none' ? '/jobseeker/verify' : '/jobseeker/waiting');
               }} 
               className="w-full rounded-xl bg-amber-600 hover:bg-amber-700 py-4 font-bold uppercase tracking-widest text-xs"
             >
               Check Status
             </Button>
             <Button variant="outline" onClick={onClose} className="w-full rounded-xl py-3.5 font-bold">Close</Button>
          </div>
        </motion.div>
      </div>
    );
  }
  
  const screeningQuestions: ScreeningQuestion[] = (job as any).questions || [];
  
  // States
  const [isScanning, setIsScanning] = useState(true);
  const [isApplying, setIsApplying] = useState(false);
  const [error, setError] = useState('');
  const [knockedOut, setKnockedOut] = useState(false);
  const [knockoutQuestion, setKnockoutQuestion] = useState('');
  const [success, setSuccess] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  interface MismatchDetail {
    type: 'education' | 'experience' | 'noticePeriod' | 'workMode' | 'graduationYear';
    title: string;
    required: string;
    actual: string;
  }
  const [ineligibilityMismatches, setIneligibilityMismatches] = useState<MismatchDetail[] | null>(null);
  const [expectedSalary, setExpectedSalary] = useState(user?.expectedSalary || '');
  const [noticePeriod, setNoticePeriod] = useState(user?.noticePeriod || '');
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [coverLetterText, setCoverLetterText] = useState('');
  const [isGeneratingCoverLetter, setIsGeneratingCoverLetter] = useState(false);
  const [expandedReq, setExpandedReq] = useState<string | null>(null);

  const generateCoverLetter = async () => {
     setIsGeneratingCoverLetter(true);
     
     const viteKey = (import.meta as any).env?.VITE_OPENROUTER_API_KEY;
     if (viteKey && viteKey !== 'undefined') {
       try {
         const OpenAI = (await import("openai")).default;
         const openai = new OpenAI({ 
           baseURL: "https://openrouter.ai/api/v1", 
           apiKey: viteKey,
           dangerouslyAllowBrowser: true 
         });
         
         const prompt = `Draft a very short (100 words), enthusiastic cover letter for ${name || 'the candidate'} applying as ${job.title} at ${job.companyName}. Mention their skills: ${skills.join(', ')}. Return only the letter directly.`;
         
         const response = await openai.chat.completions.create({
           model: "google/gemini-2.0-flash-001",
           messages: [{ role: "user", content: prompt }]
         });
         
         setCoverLetterText(response.choices[0].message.content || '');
       } catch(e) {
         console.error('AI Cover Letter failed:', e);
         setCoverLetterText(`Dear Hiring Manager,\n\nI am thrilled to apply for the ${job.title} position at ${job.companyName}. With my robust background and proven track record of delivering high-quality results, I am confident in my ability to bring immediate value to your team. My skills align perfectly with your requirements for this role.\n\nThank you for considering my application.\n\nSincerely,\n${name || 'Candidate'}`);
       }
     } else {
        setTimeout(() => {
           setCoverLetterText(`Dear Hiring Manager,\n\nI am thrilled to apply for the ${job.title} position at ${job.companyName}. With my robust background and proven track record of delivering high-quality results, I am confident in my ability to bring immediate value to your team. My skills align perfectly with your requirements for this role.\n\nThank you for considering my application.\n\nSincerely,\n${name || 'Candidate'}`);
           setIsGeneratingCoverLetter(false);
        }, 1200);
     }
     setIsGeneratingCoverLetter(false);
  };
  
  const [isScrolling, setIsScrolling] = useState(false);
  const lastScrollYRef = useRef(0);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const element = e.currentTarget;
    const currentScrollY = element.scrollTop;
    const delta = currentScrollY - lastScrollYRef.current;
    
    // Ignore micro-scrolls and layout-shift jitters (critical for UX)
    if (Math.abs(delta) < 20) return;

    // Check if mathematically snapped to the bottom to prevent layout bounce/thrashing loops
    const isAtBottom = currentScrollY + element.clientHeight >= element.scrollHeight - 10;

    if (delta > 0 && currentScrollY > 50) {
      if (!isScrolling) setIsScrolling(true);
    } else if (delta < 0 && !isAtBottom) {
      if (isScrolling) setIsScrolling(false);
    }
    lastScrollYRef.current = currentScrollY;
  };
  
  // New States for Profile Fallbacks
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [customResumeName, setCustomResumeName] = useState('');
  const [customResumeFile, setCustomResumeFile] = useState<File | null>(null);
  const [useProfileResume, setUseProfileResume] = useState(false);

  // Core Baseline Tracking (To prevent HR Data Loopholes)
  const [skills, setSkills] = useState<string[]>(user?.resume?.skills || []);
  const [skillInput, setSkillInput] = useState('');
  
  const userExp = user?.resume?.experience?.[0];
  const userEdu = user?.resume?.education?.[0];
  const [currentJobTitle, setCurrentJobTitle] = useState(userExp?.title || '');
  const [currentCompany, setCurrentCompany] = useState(userExp?.company || '');
  const [educationList, setEducationList] = useState<any[]>(user?.resume?.education || [{ degree: '', school: '', year: '' }]);
  const [yearsOfExp, setYearsOfExp] = useState(user?.resume?.experience?.[0]?.period || '');
  const [isFresher, setIsFresher] = useState(yearsOfExp.toLowerCase().includes('fresher') || !userExp?.company);

  // Additional Critical HR Data
  const [currentCTC, setCurrentCTC] = useState(user?.currentSalary || '');
  const [linkedinUrl, setLinkedinUrl] = useState(user?.linkedin || '');
  const [portfolioUrl, setPortfolioUrl] = useState(user?.portfolio || '');
  const [workModePreference, setWorkModePreference] = useState(user?.workModePreference || user?.preferredWorkMode || '');
  const [languageProficiency, setLanguageProficiency] = useState(user?.languageProficiency || 'English');

  // Advanced Multi-Factor Match Engine
  const matchScore = useMemo(() => {
    // 1. SKILL DENSITY (40% Weight)
    let skillScore = 0;
    const jobSkills = job.skills || [];
    if (jobSkills.length > 0) {
      const matchCount = skills.filter(s => 
        jobSkills.some((js: string) => js.toLowerCase().includes(s.toLowerCase()))
      ).length;
      skillScore = (matchCount / jobSkills.length) * 100;
    } else {
      skillScore = 100; // If no skills required, automatic 100% for this category
    }

    // 2. EXPERIENCE ALIGNMENT (30% Weight)
    let expScore = 0;
    // Extract candidate years (basic parse, default to 0 for Fresher)
    const candidateYears = parseInt(yearsOfExp.match(/\d+/)?.[0] || '0', 10);
    // Attempt to infer job required years from title keywords
    const jobTitleLower = job.title.toLowerCase();
    let requiredYears = 2; // default intermediate
    if (jobTitleLower.includes('senior') || jobTitleLower.includes('lead') || jobTitleLower.includes('principal')) {
      requiredYears = 5;
    } else if (jobTitleLower.includes('junior') || jobTitleLower.includes('fresher') || jobTitleLower.includes('entry')) {
      requiredYears = 0;
    }

    if (candidateYears >= requiredYears) {
      expScore = 100;
    } else if (requiredYears > 0 && candidateYears > 0) {
      expScore = (candidateYears / requiredYears) * 100;
    } else {
      expScore = 0; // Fresher applying for experienced role
    }

    // 3. TITLE RELEVANCE (20% Weight)
    let titleScore = 20; // Default baseline
    if (currentJobTitle && job.title) {
      const currKeywords = currentJobTitle.toLowerCase().split(/[\s,-]+/);
      const jobKeywords = job.title.toLowerCase().split(/[\s,-]+/);
      const matchingKeywords = currKeywords.filter(k => k.length > 2 && jobKeywords.includes(k)).length;
      
      if (matchingKeywords > 0) {
        titleScore = Math.min(100, 50 + (matchingKeywords * 25));
      }
    }

    // 4. SCREENING ANSWERS (10% Weight)
    let answerScore = 100;
    if (screeningQuestions.length > 0) {
       let passed = 0;
       screeningQuestions.forEach((q, i) => {
          if (q.isKnockout && answers[i] === 'No') {
            passed -= 2; // Heavy penalty
          } else if (answers[i] && answers[i].length > 0) {
            passed += 1;
          }
       });
       answerScore = Math.max(0, Math.min(100, (passed / screeningQuestions.length) * 100));
    }

    // Calculate final weighted score
    const finalScore = Math.floor(
      (skillScore * 0.40) + 
      (expScore * 0.30) + 
      (titleScore * 0.20) + 
      (answerScore * 0.10)
    );

    return Math.min(99, Math.max(0, finalScore));
  }, [job.skills, job.title, skills, yearsOfExp, currentJobTitle, screeningQuestions, answers]);

  const skillSuggestions = useMemo(() => {
    const jobSkills = job.skills || [];
    const lowerInput = skillInput.trim().toLowerCase();
    
    // 1. Get Skills Required by Job not yet in user skills
    const jobSpecificSuggestions = jobSkills.filter(s => 
      !skills.some(us => us.toLowerCase() === s.toLowerCase())
    );

    // 2. Combine with COMMON_SKILLS
    const allSources = [...new Set([...jobSpecificSuggestions, ...COMMON_SKILLS])];

    // 3. Filter by current input if exists
    if (lowerInput) {
      return allSources.filter(s => 
        s.toLowerCase().includes(lowerInput) && 
        !skills.some(us => us.toLowerCase() === s.toLowerCase())
      ).slice(0, 8);
    }

    // 4. If no input, just show job specific ones that are missing
    return jobSpecificSuggestions.slice(0, 6);
  }, [job.skills, skills, skillInput]);

  // Pending requirements logic
  const isNameMissing = !name.trim() || !phone.trim();
  const isResumeMissing = !useProfileResume && !customResumeFile;
  const isSkillsMissing = skills.length === 0;
  // Experience is completely optional to efficiently support freshers
  const isEduMissing = educationList.length === 0 || educationList.some(edu => !edu.degree?.trim() || !edu.school?.trim());
  const isExperienceMissing = !isFresher && (!currentJobTitle.trim() || !currentCompany.trim());
  const isSalaryMissing = !expectedSalary.trim() || !currentCTC.trim();
  const isNoticeMissing = !noticePeriod.trim();
  const isWorkModeMissing = !workModePreference.trim();

  const missingScreens = screeningQuestions.map((q, i) => 
    (q.isKnockout && !(answers[i] || '').trim()) ? i : -1
  ).filter(v => v !== -1);

  const missingCount = (isSalaryMissing ? 1 : 0) + 
                       (isNoticeMissing ? 1 : 0) + 
                       missingScreens.length + 
                       (isNameMissing ? 1 : 0) + 
                       (isResumeMissing ? 1 : 0) + 
                       (isSkillsMissing ? 1 : 0) + 
                       (isEduMissing ? 1 : 0) +
                       (isExperienceMissing ? 1 : 0) +
                       (isWorkModeMissing ? 1 : 0);

  const isReadyToApply = missingCount === 0;

  const toggleReq = (id: string) => setExpandedReq(p => p === id ? null : id);

  useEffect(() => {
    // Initial scanning simulation
    const timer = setTimeout(() => {
      setIsScanning(false);
      
      // Auto-expand the first missing requirement
      if (isNameMissing) setExpandedReq('contact');
      else if (isResumeMissing) setExpandedReq('resume');
      else if (isSkillsMissing) setExpandedReq('skills');
      else if (isEduMissing) setExpandedReq('edu');
      else if (isExperienceMissing) setExpandedReq('exp');
      else if (isWorkModeMissing) setExpandedReq('workmode');
      else if (isSalaryMissing || isNoticeMissing) setExpandedReq('salary');
      else if (screeningQuestions.length > 0 && !answers[0]) setExpandedReq('q-0');
    }, 1800);
    return () => clearTimeout(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleApply = async () => {
    if (!isReadyToApply) {
      setError("Please complete all pending requirements before applying.");
      return;
    }
    
    // Knockout Check
    for (let i = 0; i < screeningQuestions.length; i++) {
      const q = screeningQuestions[i];
      if (q.isKnockout && q.type === 'Yes/No' && answers[i] === 'No') {
        setKnockoutQuestion(q.text);
        setKnockedOut(true);
        return;
      }
    }

    // Eligibility Matching Checks
    const mismatches: MismatchDetail[] = [];

    // 1. Education Eligibility Check
    const jobEdus = Array.isArray(job.education) ? job.education : (job.education ? [job.education] : []);
    const targetJobEdus = jobEdus.filter(edu => {
      const lower = edu.toLowerCase();
      return !lower.includes('any graduate') && 
             !lower.includes('graduation not required') && 
             !lower.includes('any postgraduate') && 
             !lower.includes('post graduation not required') &&
             !lower.includes('doctorate not required') &&
             lower.trim() !== '';
    });
    
    if (targetJobEdus.length > 0) {
      let eduMatch = false;
      for (const edu of educationList) {
        if (!edu.degree) continue;
        const cleanCand = edu.degree.toLowerCase().replace(/[^a-z0-9]/g, '');
        if (!cleanCand) continue;
        
        for (const req of targetJobEdus) {
          const reqParts = req.split(/[\/,]/);
          for (const part of reqParts) {
            const cleanReq = part.toLowerCase().replace(/[^a-z0-9]/g, '');
            if (!cleanReq) continue;
            
            if (cleanCand.includes(cleanReq) || cleanReq.includes(cleanCand)) {
              eduMatch = true;
              break;
            }
            
            let aliases: string[] = [];
            if (DEGREE_ALIASES[cleanReq]) {
              aliases = DEGREE_ALIASES[cleanReq];
            } else {
              const key = Object.keys(DEGREE_ALIASES).find(k => k === cleanReq || DEGREE_ALIASES[k].includes(cleanReq));
              if (key) aliases = DEGREE_ALIASES[key];
            }
            
            if (aliases.some(alias => cleanCand.includes(alias) || alias.includes(cleanCand))) {
              eduMatch = true;
              break;
            }
          }
          if (eduMatch) break;
        }
        if (eduMatch) break;
      }
      
      if (!eduMatch) {
        mismatches.push({
          type: 'education',
          title: 'Education Qualification Mismatch',
          required: targetJobEdus.join(', '),
          actual: educationList.map(e => e.degree).filter(Boolean).join(', ') || 'None specified'
        });
      }
    }

    // 2. Experience Eligibility Check
    let minExp = 0;
    if (job.experienceMin) {
      minExp = parseInt(String(job.experienceMin), 10) || 0;
    } else {
      const expStr = job.experience || job.experienceLevel || '';
      if (expStr) {
        const match = String(expStr).match(/\d+/);
        if (match) {
          minExp = parseInt(match[0], 10) || 0;
        }
      }
    }

    if (minExp > 0) {
      let candidateYears = 0;
      if (!isFresher && yearsOfExp) {
        const match = yearsOfExp.match(/\d+/);
        if (match) {
          candidateYears = parseInt(match[0], 10);
        }
      }
      if (candidateYears < minExp) {
        let displayedRequiredExp = '';
        if (job.experience) {
          displayedRequiredExp = job.experience;
        } else if (job.experienceLevel) {
          displayedRequiredExp = job.experienceLevel;
        } else if (job.experienceMin && job.experienceMax) {
          displayedRequiredExp = `${job.experienceMin}-${job.experienceMax} Years`;
        } else if (job.experienceMin) {
          displayedRequiredExp = `${job.experienceMin}+ Years`;
        } else {
          displayedRequiredExp = `${minExp} Years`;
        }

        mismatches.push({
          type: 'experience',
          title: 'Minimum Experience Mismatch',
          required: displayedRequiredExp,
          actual: isFresher ? 'Fresher (0 years)' : `${candidateYears} years`
        });
      }
    }

    // 3. Notice Period Eligibility Check
    if (job.noticePeriod) {
      const jobDays = parseNoticePeriodToDays(job.noticePeriod);
      const candidateDays = parseNoticePeriodToDays(noticePeriod);
      if (candidateDays > jobDays) {
        mismatches.push({
          type: 'noticePeriod',
          title: 'Notice Period Mismatch',
          required: job.noticePeriod,
          actual: noticePeriod || 'Immediate'
        });
      }
    }

    // 4. Work Mode Eligibility Check
    let jobWorkMode = '';
    if ((job as any).workMode) {
      jobWorkMode = (job as any).workMode;
    } else if (job.location) {
      const locLower = job.location.toLowerCase();
      if (locLower.includes('remote')) {
        jobWorkMode = 'Remote';
      } else if (locLower.includes('hybrid')) {
        jobWorkMode = 'Hybrid';
      } else if (locLower.includes('on-site') || locLower.includes('onsite')) {
        jobWorkMode = 'On-site';
      }
    }

    if (jobWorkMode) {
      const normalize = (mode: string) => {
        const m = (mode || '').toLowerCase().replace(/[^a-z0-9]/g, '').trim();
        if (m.includes('remote')) return 'remote';
        if (m.includes('hybrid')) return 'hybrid';
        if (m.includes('onsite') || m.includes('on-site') || m.includes('onsitepreference')) return 'onsite';
        return m;
      };
      
      const normJobMode = normalize(jobWorkMode);
      const normCandMode = normalize(workModePreference);
      
      if (normJobMode && normCandMode && normJobMode !== normCandMode) {
        mismatches.push({
          type: 'workMode',
          title: 'Work Mode Mismatch',
          required: jobWorkMode,
          actual: workModePreference || 'None specified'
        });
      }
    }

    // 5. Graduation Year Eligibility Check
    if (job.targetGraduationYears && job.targetGraduationYears.length > 0) {
      const years: number[] = [];
      const extractYear = (str: string | undefined | null): number | null => {
        if (!str) return null;
        const match = str.match(/\b(19\d{2}|20\d{2})\b/);
        if (match) {
          return parseInt(match[1]);
        }
        return null;
      };

      educationList.forEach(edu => {
        const y1 = extractYear(edu.year);
        if (y1 !== null) years.push(y1);
        const y2 = extractYear(edu.completionDate);
        if (y2 !== null) years.push(y2);
      });

      const latestYear = years.length > 0 ? Math.max(...years).toString() : null;

      if (!latestYear || !job.targetGraduationYears.includes(latestYear)) {
        mismatches.push({
          type: 'graduationYear',
          title: 'Graduation Batch Mismatch',
          required: job.targetGraduationYears.join(', '),
          actual: latestYear || 'Not Specified'
        });
      }
    }

    if (mismatches.length > 0) {
      setIneligibilityMismatches(mismatches);
      return;
    }

    setIsApplying(true);
    setError('');
    
    try {
      const finalCoverLetter = coverLetterText.trim();

      const hrId = (job as any).companyId || (job as any).hrId || (job as any).userId || '';
      
      // Convert custom resume file to base64 so HR can download the exact file
      let customResumeBase64 = '';
      if (!useProfileResume && customResumeFile) {
         try {
           customResumeBase64 = await new Promise((resolve, reject) => {
             const reader = new FileReader();
             reader.readAsDataURL(customResumeFile);
             reader.onload = () => resolve(reader.result as string);
             reader.onerror = error => reject(error);
           });
         } catch(e) {
           console.error("Failed to read resume file", e);
         }
      }

      // Compute the rich local dump to inject
      const augmentedExperience = isFresher
        ? [{ title: 'Fresher', company: 'Not Applicable', period: '0 yrs', description: 'Available to start immediately' }]
        : (currentJobTitle 
            ? [{ title: currentJobTitle, company: currentCompany, period: yearsOfExp, description: 'Core Profile Snapshot' }, ...(user?.resume?.experience?.slice(1) || [])]
            : user?.resume?.experience || []);
        
      const augmentedEducation = educationList.length > 0
        ? educationList.map(edu => ({ ...edu, school: edu.school || 'Private Institution' }))
        : user?.resume?.education || [];

      // Attempt silent profile update just in case they didn't click "Save Identity"
      try {
        const payload: any = {};
        if (name !== user?.name || phone !== user?.phone) {
           payload.name = name;
           payload.phone = phone;
        }
        if (skills !== user?.resume?.skills || currentJobTitle !== userExp?.title || educationList !== user?.resume?.education) {
           payload.resume = { 
             ...user?.resume, 
             skills, 
             experience: augmentedExperience, 
             education: augmentedEducation 
           };
        }
        
        // Final "Deep Dump" Sync
        if (noticePeriod !== user?.noticePeriod) payload.noticePeriod = noticePeriod;
        if (expectedSalary !== user?.expectedSalary) payload.expectedSalary = expectedSalary;
        if (currentCTC !== user?.currentSalary) payload.currentSalary = currentCTC;
        if (languageProficiency !== user?.languageProficiency) payload.languageProficiency = languageProficiency;
        if (workModePreference !== user?.workModePreference) {
          payload.workModePreference = workModePreference;
          payload.preferredWorkMode = workModePreference;
        }
        if (!useProfileResume && customResumeName) {
           payload.resume = { ...user?.resume, resumeFileName: customResumeName };
           payload.hasResume = true;
        }

        if (Object.keys(payload).length > 0) {
           updateProfile(payload);
        }
      } catch(e) {}

      await applyForJob(job.id, hrId, {
        fullName: name,
        email: user?.email,
        jobTitle: job.title,
        companyName: job.companyName,
        coverLetter: finalCoverLetter,
        resumeFileName: useProfileResume ? (user?.resume?.resumeFileName || 'profile-resume.pdf') : customResumeName,
        resumeUrl: useProfileResume ? (user?.resume?.resumeUrl || user?.resume?.resumeBase64 || '') : customResumeBase64, 
        phone: phone,
        location: user?.location || 'Remote',
        currentTitle: currentJobTitle || user?.headline || 'Professional',
        noticePeriod,
        expectedSalary,
        currentSalary: currentCTC,
        yearsOfExperience: yearsOfExp,
        linkedinUrl: linkedinUrl || user?.linkedin || '',
        portfolioUrl: portfolioUrl || user?.portfolio || '',
        workModePreference,
        languageProficiency,
        skills: skills,
        experience: augmentedExperience,
        education: augmentedEducation,
        screeningAnswers: screeningQuestions.map((q, i) => ({
          question: q.text,
          answer: answers[i] || '',
          isKnockout: q.isKnockout
        })),
      });
      setSuccess(true);
      // Automatically show feedback after 1.5s of success
      setTimeout(() => setShowFeedback(true), 1500);
    } catch (err: any) {
      setError(err.message || 'Failed to submit application.');
    } finally {
      setIsApplying(false);
    }
  };

  // ── Dedicated Profile Save Handlers ─────────────────────────
  const handleSaveContact = async () => {
    if (isNameMissing) return;
    try { await updateProfile({ name, phone, languageProficiency }); } catch(e) { console.error(e); }
    setExpandedReq(null);
  };

  const handleSaveSkills = async () => {
    if (isSkillsMissing) return;
    try { await updateProfile({ resume: { ...user?.resume, skills } }); } catch(e) { console.error(e); }
    setExpandedReq(null);
  };

  const handleSaveEducation = async () => {
    if (isEduMissing) return;
    try {
      await updateProfile({ 
        resume: { ...user?.resume, education: educationList } 
      });
    } catch(e) { console.error(e); }
    setExpandedReq(null);
  };

  const handleSaveExperience = async () => {
    if (isExperienceMissing) return;
    
    const updatedExp = isFresher 
      ? [{ title: 'Fresher', company: 'Not Applicable', period: 'Fresher (0 yrs)', description: '' }]
      : (currentJobTitle 
          ? [{ title: currentJobTitle, company: currentCompany, period: yearsOfExp, description: '' }, ...(user?.resume?.experience?.slice(1) || [])]
          : user?.resume?.experience || []);

    try {
      await updateProfile({ 
        resume: { ...user?.resume, experience: updatedExp } 
      });
    } catch(e) { console.error(e); }
    setExpandedReq(null);
  };

  const handleSaveLinks = async () => {
    try { await updateProfile({ linkedin: linkedinUrl, portfolio: portfolioUrl }); } catch(e) { console.error(e); }
    setExpandedReq(null);
  };

  const handleSaveWorkMode = async (mode: string) => {
    setWorkModePreference(mode);
    try { await updateProfile({ workModePreference: mode, preferredWorkMode: mode }); } catch(e) { console.error(e); }
    setExpandedReq(null);
  };

  const handleAddSkill = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && skillInput.trim() && !skills.includes(skillInput.trim())) {
      e.preventDefault();
      setSkills([...skills, skillInput.trim()]);
      setSkillInput('');
    }
  };
  const removeSkill = (sk: string) => setSkills(skills.filter(s => s !== sk));

  const inputClass = "w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all text-slate-900 dark:text-white text-sm";
  const labelClass = "block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5";

  if (ineligibilityMismatches) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIneligibilityMismatches(null)} />
        <motion.div initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} className="relative w-full max-w-4xl max-h-[90vh] flex flex-col bg-white dark:bg-slate-900 rounded-3xl shadow-2xl p-6 sm:p-8 text-center border border-slate-200 dark:border-slate-800 overflow-hidden" onClick={e => e.stopPropagation()}>
          <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center mx-auto mb-4 sm:mb-5 text-amber-500 shrink-0">
            <ShieldX size={32} />
          </div>
          
          <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mb-1.5 sm:mb-2 shrink-0">Application Eligibility Mismatch</h3>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mb-4 sm:mb-6 leading-relaxed shrink-0">
            To maintain our high-trust network, applications are screened against the recruiter's mandatory criteria. Your profile details do not match the minimum requirements for this role.
          </p>

          <div className="mb-4 sm:mb-6 overflow-y-auto pr-1 text-left custom-scrollbar flex-1 min-h-0 w-full">
            <div className={`grid grid-cols-1 ${
              ineligibilityMismatches.length === 2 
                ? 'sm:grid-cols-2 max-w-3xl mx-auto' 
                : ineligibilityMismatches.length >= 3 
                  ? 'sm:grid-cols-2 lg:grid-cols-3' 
                  : 'max-w-md mx-auto'
            } gap-4 w-full`}>
              {ineligibilityMismatches.map((mismatch, index) => (
                <div key={index} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/80 flex flex-col justify-between h-full">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5 mb-3 shrink-0">
                    {mismatch.type === 'education' && <GraduationCap size={12} className="text-indigo-500" />}
                    {mismatch.type === 'experience' && <Briefcase size={12} className="text-indigo-500" />}
                    {mismatch.type === 'noticePeriod' && <Clock size={12} className="text-indigo-500" />}
                    {mismatch.type === 'workMode' && <Globe size={12} className="text-indigo-500" />}
                    {mismatch.type === 'graduationYear' && <Calendar size={12} className="text-indigo-500" />}
                    {mismatch.title}
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-xs font-semibold border-t border-slate-100 dark:border-slate-800/40 pt-3 flex-1 mt-auto">
                    <div>
                      <span className="block text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-1">
                        {mismatch.type === 'noticePeriod' ? 'Max Req:' : 'Required:'}
                      </span>
                      <span className="text-slate-700 dark:text-slate-300 font-bold block break-words">{mismatch.required}</span>
                    </div>
                    <div>
                      <span className="block text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-1">Your Profile:</span>
                      <span className="text-red-500 dark:text-red-400 font-bold block break-words">{mismatch.actual}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-3 shrink-0 pt-3 border-t border-slate-100 dark:border-slate-800/60 w-full justify-center">
            <Button variant="outline" onClick={onClose} className="flex-1 max-w-xs rounded-xl py-3 font-bold border-2 dark:border-slate-800 text-xs sm:text-sm">Close</Button>
            <Button onClick={() => setIneligibilityMismatches(null)} className="flex-1 max-w-xs rounded-xl py-3 font-bold bg-amber-600 hover:bg-amber-700 text-white shadow-lg shadow-amber-500/20 text-xs sm:text-sm">Modify Details</Button>
          </div>
        </motion.div>
      </div>
    );
  }


  if (knockedOut) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" />
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="relative w-full max-w-sm bg-white dark:bg-slate-900 rounded-3xl shadow-2xl p-8 text-center" onClick={e => e.stopPropagation()}>
          <div className="w-16 h-16 rounded-2xl bg-red-50 dark:bg-red-900/20 flex items-center justify-center mx-auto mb-5">
            <ShieldX size={32} className="text-red-500" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Not Eligible</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-4 leading-relaxed">Your answer to a mandatory requirement did not meet the employer's minimum criteria.</p>
          <div className="p-4 bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/30 rounded-xl text-xs text-red-600 dark:text-red-400 font-medium italic mb-6">"{knockoutQuestion}"</div>
          <Button onClick={onClose} className="w-full rounded-xl">Close</Button>
        </motion.div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" />
        <motion.div initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl p-8 text-center overflow-hidden" onClick={e => e.stopPropagation()}>
          <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-20 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-500 via-transparent to-transparent" />
          
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200, delay: 0.1 }} className="w-20 h-20 rounded-full bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center mx-auto mb-6 relative z-10">
            <CheckCircle size={40} className="text-emerald-600 dark:text-emerald-400" />
          </motion.div>
          
          <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-2 relative z-10">Application Sent!</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-8 leading-relaxed relative z-10">
            Your smart application for <strong>{job.title}</strong> is now with the recruiter.
          </p>
          <div className="space-y-3 relative z-10">
            <Button onClick={() => { onSuccess(); onClose(); window.dispatchEvent(new CustomEvent('navigate-to-jobs')); }} className="w-full rounded-xl py-3.5 font-bold shadow-xl shadow-emerald-500/20 bg-emerald-600 hover:bg-emerald-700">Explore More Jobs</Button>
            <Button variant="outline" onClick={() => { onSuccess(); onClose(); window.dispatchEvent(new CustomEvent('navigate-to-applications')); }} className="w-full rounded-xl py-3.5 font-bold border-2 dark:border-slate-800">Track Applications</Button>
          </div>

          <FeedbackModal 
            isOpen={showFeedback} 
            onClose={() => { setShowFeedback(false); onSuccess(); onClose(); }}
            type="application"
            userName={user?.name}
          />
        </motion.div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" />

      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 30 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 20 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="relative w-full max-w-7xl bg-slate-50 dark:bg-slate-950 rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col h-[95vh] sm:h-[92vh] border border-slate-200/50 dark:border-slate-800/50"
        onClick={e => e.stopPropagation()}
      >
        {/* Header Ribbon */}
        <motion.div 
          initial={false}
          animate={{ height: isScrolling ? 0 : 'auto', opacity: isScrolling ? 0 : 1 }}
          transition={{ duration: 0.3, ease: 'easeInOut' }}
          className="relative shrink-0 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 z-10"
          style={{ overflow: 'hidden' }}
        >
          <div className="relative p-4 sm:p-6 w-full">
             <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-400 to-indigo-500" />
             <button onClick={onClose} className="absolute top-5 right-5 p-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-full transition-colors text-slate-500 dark:text-slate-400">
               <X size={16} />
             </button>
             
             <div className="flex items-center gap-2 mb-2">
               <Badge className="bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-indigo-200 dark:border-indigo-500/20 px-2 py-0.5 mt-2">
                 <Zap size={12} className="mr-1 inline" fill="currentColor"/> 1-Click Smart Apply
               </Badge>
             </div>
             
             <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 sm:gap-4 pr-8">
               <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white leading-tight tracking-tight shrink-0">{job.title}</h2>
               <div className="flex flex-wrap items-center justify-start md:justify-end gap-3 text-sm font-medium text-slate-500 dark:text-slate-400">
                 <span className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300"><Building2 size={16} /> {job.companyName}</span>
                 {(job.location || job.city) && <span className="flex items-center gap-1.5"><MapPin size={16} /> {job.location || job.city}</span>}
               </div>
             </div>
          </div>
        </motion.div>

        {/* Dynamic Body */}
        <div 
          className="flex-1 overflow-y-auto p-4 sm:p-10 custom-scrollbar relative"
          onScroll={handleScroll}
        >
          
          {/* Scanning Overlay */}
          <AnimatePresence>
            {isScanning && (
              <motion.div 
                initial={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}
                className="absolute inset-0 bg-slate-50 dark:bg-slate-950 z-20 flex flex-col items-center justify-center p-8 text-center"
              >
                 <div className="relative w-24 h-24 mb-6">
                    <div className="absolute inset-0 border-4 border-slate-200 dark:border-slate-800 rounded-full" />
                    <div className="absolute inset-0 border-4 border-emerald-500 rounded-full border-t-transparent animate-spin" />
                    <div className="absolute inset-0 flex items-center justify-center">
                       <Zap size={28} className="text-emerald-500 animate-pulse" />
                    </div>
                 </div>
                 <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Professional Profile Sync</h3>
                 <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Syncing your SecureVitae profile data to match the employer's requirements...</p>
              </motion.div>
            )}
          </AnimatePresence>

          {!isScanning && (
             <div className="space-y-6 sm:space-y-8">
               {error && (
                 <div className="flex items-start gap-3 p-4 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-xl text-sm text-red-600 dark:text-red-400 font-medium font-sans mb-4">
                   <TriangleAlert size={18} className="shrink-0 mt-0.5" />
                   <p>{error}</p>
                 </div>
               )}

               {!isReadyToApply && (
                 <div className="flex items-start gap-3 p-4 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 rounded-xl text-sm text-emerald-700 dark:text-emerald-400 font-medium font-sans mb-4">
                   <Sparkles size={20} className="shrink-0 mt-0.5 text-emerald-500" />
                   <div>
                     <p className="font-bold mb-1">Let's build your Smart Profile!</p>
                     <p className="text-xs text-emerald-600 dark:text-emerald-500">We noticed some details are missing from your profile. Fill them out once here, and your future applications will be an instant 1-Click Apply.</p>
                   </div>
                 </div>
               )}

               {/* Section 1: Professional Profile Sync (Pre-filled Data) */}
               <div>
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 pl-1 flex items-center justify-between">
                    Professional Profile Sync
                    {!isNameMissing && !isResumeMissing && <span className="text-[9px] text-emerald-500 tracking-normal capitalize flex items-center gap-1"><CheckCircle2 size={12}/> Synced</span>}
                  </h4>
                  <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-sm border border-slate-200 dark:border-slate-800 relative">
                    <div className="flex items-center gap-4 mb-5">
                      <div className="w-12 h-12 shrink-0 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-2xl flex items-center justify-center text-lg font-black uppercase shadow-inner">
                        {name?.[0] || 'U'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-base font-bold text-slate-900 dark:text-white truncate">{name || 'Your Name'}</h3>
                        <p className="text-sm font-medium text-slate-500 dark:text-slate-400 truncate mt-0.5">{user?.headline || 'Professional Job Seeker'}</p>
                      </div>
                      <div className="shrink-0 text-center px-3 py-1.5 bg-emerald-50 dark:bg-emerald-500/10 rounded-xl border border-emerald-100 dark:border-emerald-500/20">
                         <div className="text-emerald-700 dark:text-emerald-400 font-black text-sm">{matchScore}%</div>
                         <div className="text-[8px] uppercase tracking-widest font-bold text-emerald-600 dark:text-emerald-500">Match</div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pt-4 border-t border-slate-100 dark:border-slate-800/80">
                      <div className="flex items-center gap-2 group cursor-pointer" onClick={() => { setUseProfileResume(false); setExpandedReq('resume'); }}>
                        <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-900/10 flex items-center justify-center shrink-0">
                          <FileText size={16} className={useProfileResume ? 'text-emerald-500' : (customResumeName ? 'text-indigo-500' : 'text-amber-500')} />
                        </div>
                        <div className="truncate flex-1">
                           <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 group-hover:text-indigo-500 transition-colors">Resume Attached</p>
                           <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 truncate">
                             {useProfileResume ? (user?.resume?.resumeFileName || 'Profile Snapshot') : (customResumeName || <span className="italic text-amber-500 font-normal">Action Required</span>)}
                           </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-800 flex items-center justify-center shrink-0">
                          <GraduationCap size={16} className="text-slate-400" />
                        </div>
                        <div className="truncate flex-1">
                           <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Education</p>
                           <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 truncate">{educationList[0]?.degree || (user?.resume?.education?.[0]?.degree || 'Academic History')}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-800 flex items-center justify-center shrink-0">
                          <Briefcase size={16} className="text-slate-400" />
                        </div>
                        <div className="truncate flex-1">
                           <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Experience</p>
                           <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 truncate">{isFresher ? 'Fresher (0 yrs)' : (currentJobTitle ? `${currentJobTitle} @ ${currentCompany}` : (user?.resume?.experience?.[0]?.company || 'Professional History'))}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-800 flex items-center justify-center shrink-0">
                          <Zap size={16} className="text-amber-500" />
                        </div>
                        <div className="truncate flex-1">
                           <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Availability</p>
                           <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 truncate">{noticePeriod || 'Not specified'}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center shrink-0">
                          <Sparkles size={16} className="text-emerald-500" />
                        </div>
                        <div className="truncate flex-1">
                           <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Match Status</p>
                           <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 truncate">High Match</p>
                        </div>
                      </div>
                    </div>
                  </div>
               </div>

               {/* Section 2: Action Items / Pending Requirements */}
               <div>
                  <h4 className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest mb-3 pl-1 text-slate-900 dark:text-white">
                    Pending Requirements
                    <span className={`px-2 py-0.5 rounded-full text-[9px] ${isReadyToApply ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'}`}>
                      {isReadyToApply ? 'All Set' : `${missingCount} Tasks Left`}
                    </span>
                  </h4>
                  
                  <div className="space-y-3">
                     {/* Missing Contact Info */}
                     {(isNameMissing || name || phone) && (
                       <div className={`rounded-2xl border transition-all overflow-hidden ${isNameMissing ? 'border-amber-200 bg-amber-50/30 dark:border-amber-900/50 dark:bg-amber-900/10' : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 mb-0'}`}>
                         <button onClick={() => toggleReq('contact')} className="w-full flex items-center justify-between p-4 text-left group">
                           <div className="flex items-center gap-3">
                             <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border-2 ${!isNameMissing ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300 dark:border-slate-600 text-transparent'}`}>
                               <Check size={12} />
                             </div>
                             <div>
                               <p className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 transition-colors">Contact Details</p>
                               <p className="text-xs font-medium text-slate-500 truncate mt-0.5">{!isNameMissing ? 'Captured securely' : 'Required for application'}</p>
                             </div>
                           </div>
                           <ChevronDown size={18} className={`text-slate-400 transition-transform ${expandedReq === 'contact' ? 'rotate-180' : ''}`} />
                         </button>
                         {expandedReq === 'contact' && (
                           <div className="p-4 pt-0 border-t border-slate-100 dark:border-slate-800/80 mt-1">
                             <p className="text-xs text-slate-500 mb-4 font-medium">Please provide your contact details so the recruiter can reach you.</p>
                             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                               <div>
                                 <label className={labelClass}>Full Name <span className="text-red-500">*</span></label>
                                 <input className={inputClass} value={name} onChange={e => setName(e.target.value)} placeholder="Legal Name" />
                               </div>
                               <div>
                                 <label className={labelClass}>Phone Number <span className="text-red-500">*</span></label>
                                 <input className={inputClass} value={phone} onChange={e => setPhone(e.target.value)} placeholder="+91 9876543210" />
                               </div>
                               <div>
                                 <label className={labelClass}>Language Proficiency</label>
                                 <select className={inputClass} value={languageProficiency} onChange={e => setLanguageProficiency(e.target.value)}>
                                   <option>English</option>
                                   <option>English + Hindi</option>
                                   <option>English + Tamil</option>
                                   <option>English + Telugu</option>
                                   <option>English + Kannada</option>
                                   <option>English + Malayalam</option>
                                   <option>Hindi</option>
                                   <option>Other</option>
                                 </select>
                               </div>
                             </div>
                             <div className="mt-4 flex justify-end">
                                <Button size="sm" onClick={handleSaveContact} disabled={isNameMissing}>Save to Profile</Button>
                             </div>
                           </div>
                         )}
                       </div>
                     )}

                     {/* Resume Picker */}
                     <div className={`rounded-2xl border transition-all overflow-hidden ${isResumeMissing ? 'border-amber-200 bg-amber-50/30 dark:border-amber-900/50 dark:bg-amber-900/10' : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'}`}>
                         <button onClick={() => toggleReq('resume')} className="w-full flex items-center justify-between p-4 text-left group">
                           <div className="flex items-center gap-3">
                             <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border-2 ${!isResumeMissing ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300 dark:border-slate-600 text-transparent'}`}>
                               <Check size={12} />
                             </div>
                             <div>
                               <p className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 transition-colors">Career Resume</p>
                               <p className="text-xs font-medium text-slate-500 truncate mt-0.5">
                                  {useProfileResume ? 'Syncing Profile Resume' : (customResumeName ? `Attached: ${customResumeName}` : 'Required for application')}
                               </p>
                             </div>
                           </div>
                           <ChevronDown size={18} className={`text-slate-400 transition-transform ${expandedReq === 'resume' ? 'rotate-180' : ''}`} />
                         </button>
                         {expandedReq === 'resume' && (
                           <div className="p-4 pt-1 border-t border-slate-100 dark:border-slate-800/80 mt-1 space-y-3">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {(user?.resume?.resumeFileName || user?.resume?.summary) && (
                                  <button 
                                    onClick={() => { setUseProfileResume(true); setExpandedReq(null); }}
                                    className={`w-full flex items-center p-3 rounded-xl border-2 transition-all text-left ${useProfileResume ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20' : 'border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700'}`}
                                  >
                                    <div className={`w-4 h-4 rounded-full border-2 mr-3 flex items-center justify-center ${useProfileResume ? 'border-emerald-600' : 'border-slate-300'}`}>
                                      {useProfileResume && <div className="w-2 h-2 rounded-full bg-emerald-600" />}
                                    </div>
                                    <div className="min-w-0">
                                      <p className={`text-sm font-bold truncate ${useProfileResume ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-700 dark:text-slate-300'}`}>Proceed with Profile Resume</p>
                                      <p className="text-xs text-slate-500 mt-0.5 truncate">{user?.resume?.resumeFileName || 'Auto-generated from your profile data'}</p>
                                    </div>
                                  </button>
                                )}
                                
                                <div className={`relative flex items-center p-3 rounded-xl border-2 transition-all text-left ${!useProfileResume && customResumeName ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20' : 'border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700'}`}>
                                  <input 
                                    type="file" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" accept=".pdf,.doc,.docx"
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      if(file) {
                                        if (file.size > 1024 * 1024) {
                                           alert("Resume file exceeds 1MB max limit. Please compress your resume and try again.");
                                           e.target.value = '';
                                           return;
                                        }
                                        setUseProfileResume(false);
                                        setCustomResumeFile(file);
                                        setCustomResumeName(file.name);
                                        setTimeout(() => setExpandedReq(null), 500);
                                      }
                                    }}
                                  />
                                  <div className={`w-4 h-4 rounded-full border-2 mr-3 flex items-center justify-center shrink-0 ${!useProfileResume && customResumeName ? 'border-indigo-600' : 'border-slate-300'}`}>
                                    {!useProfileResume && customResumeName && <div className="w-2 h-2 rounded-full bg-indigo-600" />}
                                  </div>
                                  <div className="flex-1 min-w-0 pr-4">
                                    <p className={`text-sm font-bold truncate ${!useProfileResume && customResumeName ? 'text-indigo-700 dark:text-indigo-400' : 'text-slate-700 dark:text-slate-300'}`}>
                                      {customResumeName ? `Custom: ${customResumeName}` : 'Upload New Resume'}
                                    </p>
                                    <p className="text-xs text-slate-500 mt-0.5 truncate">{customResumeName ? 'Tap to change file' : 'PDF, DOCX up to 1MB (Ignores profile resume)'}</p>
                                  </div>
                                </div>
                              </div>
                           </div>
                         )}
                     </div>

                     {/* Core Skills Tracker */}
                     {(isSkillsMissing || skills.length > 0) && (
                       <div className={`rounded-2xl border transition-all overflow-hidden ${isSkillsMissing ? 'border-amber-200 bg-amber-50/30 dark:border-amber-900/50 dark:bg-amber-900/10' : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'}`}>
                         <button onClick={() => toggleReq('skills')} className="w-full flex items-center justify-between p-4 text-left group">
                           <div className="flex items-center gap-3">
                             <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border-2 ${!isSkillsMissing ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300 dark:border-slate-600 text-transparent'}`}>
                               <Check size={12} />
                             </div>
                             <div>
                               <p className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 transition-colors">Core Skills</p>
                               <p className="text-xs font-medium text-slate-500 truncate mt-0.5">{!isSkillsMissing ? `${skills.length} core skills extracted` : 'Required to calculate match score'}</p>
                             </div>
                           </div>
                           <ChevronDown size={18} className={`text-slate-400 transition-transform ${expandedReq === 'skills' ? 'rotate-180' : ''}`} />
                         </button>
                         {expandedReq === 'skills' && (
                           <div className="p-4 pt-1 border-t border-slate-100 dark:border-slate-800/80 mt-1">
                             <p className="text-xs text-slate-500 mb-4 font-medium">Add at least one core skill to power the recruiter match AI.</p>
                             <div className="flex flex-wrap gap-2 mb-3">
                               {skills.map(s => (
                                  <Badge key={s} className="bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/30 pl-3 pr-1 py-1 rounded-xl text-xs flex items-center gap-1.5 font-bold">
                                    {s} <button onClick={() => removeSkill(s)} className="p-0.5 hover:bg-indigo-200 dark:hover:bg-indigo-800 rounded-full transition-colors text-indigo-500"><X size={12} /></button>
                                  </Badge>
                               ))}
                             </div>
                             
                             <div className="relative">
                               <input className={inputClass} value={skillInput} onChange={e => setSkillInput(e.target.value)} onKeyDown={handleAddSkill} placeholder="Type a skill and press Enter (e.g. Sales, React)..." />
                               
                               {skillSuggestions.length > 0 && (
                                 <div className="mt-3 space-y-2">
                                   <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5 ml-1">
                                     <Sparkles size={10} className="text-emerald-500" /> Suggestions
                                   </p>
                                   <div className="flex flex-wrap gap-2">
                                     {skillSuggestions.map(suggestion => (
                                       <button
                                         key={suggestion}
                                         type="button"
                                         onClick={() => {
                                           if (!skills.includes(suggestion)) {
                                             setSkills([...skills, suggestion]);
                                             setSkillInput('');
                                           }
                                         }}
                                         className={`text-[11px] px-3 py-1.5 rounded-xl border transition-all flex items-center gap-1.5 font-bold ${
                                           job.skills?.includes(suggestion)
                                             ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100'
                                             : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-100'
                                         }`}
                                       >
                                         {suggestion}
                                         <Plus size={12} />
                                       </button>
                                     ))}
                                   </div>
                                 </div>
                               )}
                             </div>

                             <div className="mt-6 flex justify-end">
                                <Button size="sm" onClick={handleSaveSkills} disabled={isSkillsMissing}>Save Skills</Button>
                             </div>
                           </div>
                         )}
                       </div>
                     )}

                      {/* Education Snapshot */}
                      {(isEduMissing || educationList.length > 0) && (
                        <div className={`rounded-2xl border transition-all overflow-hidden ${isEduMissing ? 'border-amber-200 bg-amber-50/30 dark:border-amber-900/50 dark:bg-amber-900/10' : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'}`}>
                          <button onClick={() => toggleReq('edu')} className="w-full flex items-center justify-between p-4 text-left group">
                            <div className="flex items-center gap-3">
                              <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border-2 ${!isEduMissing ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300 dark:border-slate-600 text-transparent'}`}>
                                <Check size={12} />
                              </div>
                              <div>
                                <p className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 transition-colors">Education Background</p>
                                <p className="text-xs font-medium text-slate-500 truncate mt-0.5">{!isEduMissing ? `${educationList.length} qualifications found` : 'Required academic details'}</p>
                              </div>
                            </div>
                            <ChevronDown size={18} className={`text-slate-400 transition-transform ${expandedReq === 'edu' ? 'rotate-180' : ''}`} />
                          </button>
                          {expandedReq === 'edu' && (
                            <div className="p-4 pt-1 border-t border-slate-100 dark:border-slate-800/80 mt-1">
                              <p className="text-xs text-slate-500 mb-6 font-medium">Add all your academic degrees to help recruiters verify your domain expertise.</p>
                              
                              <div className="space-y-8">
                                {educationList.map((edu, idx) => (
                                  <div key={idx} className="relative p-6 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-200 dark:border-slate-800 grow-animation">
                                    {educationList.length > 1 && (
                                      <button 
                                        onClick={() => setEducationList(educationList.filter((_, i) => i !== idx))}
                                        className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-red-100 dark:bg-red-900/30 text-red-600 flex items-center justify-center hover:bg-red-200 transition-colors"
                                      >
                                        <X size={12} />
                                      </button>
                                    )}
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                      <div>
                                        <label className={labelClass}>Degree / Qualification <span className="text-red-500">*</span></label>
                                        <input 
                                          className={inputClass} 
                                          value={edu.degree} 
                                          onChange={e => {
                                            const newList = [...educationList];
                                            newList[idx].degree = e.target.value;
                                            setEducationList(newList);
                                          }} 
                                          placeholder="e.g. B.Tech Computer Science" 
                                        />
                                      </div>
                                      <div>
                                        <label className={labelClass}>Institution / University <span className="text-red-500">*</span></label>
                                        <input 
                                          className={inputClass} 
                                          value={edu.school} 
                                          onChange={e => {
                                            const newList = [...educationList];
                                            newList[idx].school = e.target.value;
                                            setEducationList(newList);
                                          }} 
                                          placeholder="e.g. Stanford University" 
                                        />
                                      </div>
                                      <div>
                                        <label className={labelClass}>Graduation Year</label>
                                        <input 
                                          className={inputClass} 
                                          type="number" 
                                          value={edu.year} 
                                          onChange={e => {
                                            const newList = [...educationList];
                                            newList[idx].year = e.target.value;
                                            setEducationList(newList);
                                          }} 
                                          onWheel={e => e.currentTarget.blur()}
                                          placeholder="e.g. 2023" 
                                          min="1990" 
                                          max="2030" 
                                        />
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>

                              <div className="mt-8 pt-4 border-t border-slate-100 dark:border-slate-800/50 flex flex-col sm:flex-row items-center justify-between gap-4">
                                <button 
                                  onClick={() => setEducationList([...educationList, { degree: '', school: '', year: '' }])}
                                  className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg transition-all"
                                >
                                  + Add Another Qualification
                                </button>
                                <Button size="sm" onClick={handleSaveEducation} disabled={isEduMissing}>Save All Education</Button>
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Experience Snapshot */}
                      {(isExperienceMissing || currentJobTitle || currentCompany || yearsOfExp || isFresher) && (
                        <div className={`rounded-2xl border transition-all overflow-hidden ${isExperienceMissing ? 'border-amber-200 bg-amber-50/30 dark:border-amber-900/50 dark:bg-amber-900/10' : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'}`}>
                          <button onClick={() => toggleReq('exp')} className="w-full flex items-center justify-between p-4 text-left group">
                            <div className="flex items-center gap-3">
                              <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border-2 ${!isExperienceMissing ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300 dark:border-slate-600 text-transparent'}`}>
                                <Check size={12} />
                              </div>
                              <div>
                                <p className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 transition-colors">Professional Experience</p>
                                <p className="text-xs font-medium text-slate-500 truncate mt-0.5">{isFresher ? 'Currently a Fresher' : (!isExperienceMissing ? `${currentJobTitle} @ ${currentCompany} • ${yearsOfExp}` : 'Required for profile audit')}</p>
                              </div>
                            </div>
                            <ChevronDown size={18} className={`text-slate-400 transition-transform ${expandedReq === 'exp' ? 'rotate-180' : ''}`} />
                          </button>
                          {expandedReq === 'exp' && (
                            <div className="p-4 pt-1 border-t border-slate-100 dark:border-slate-800/80 mt-1">
                              <div className="flex items-center justify-between mb-4">
                                <p className="text-xs text-slate-500 font-medium">Capture your professional trajectory for the hiring team.</p>
                                <label className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 dark:bg-slate-800 rounded-xl cursor-pointer hover:border-emerald-500/50 border border-transparent transition-all group">
                                  <input 
                                    type="checkbox"
                                    checked={isFresher}
                                    onChange={(e) => {
                                      setIsFresher(e.target.checked);
                                      if (e.target.checked) setYearsOfExp('Fresher (0 yrs)');
                                    }}
                                    className="w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                                  />
                                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 group-hover:text-emerald-600">I am a Fresher</span>
                                </label>
                              </div>

                              {!isFresher && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                  <div>
                                    <label className={labelClass}>Current Job Title <span className="text-red-500">*</span></label>
                                    <input className={inputClass} value={currentJobTitle} onChange={e => setCurrentJobTitle(e.target.value)} placeholder="e.g. Lead Designer" />
                                  </div>
                                  <div>
                                    <label className={labelClass}>Company Name <span className="text-red-500">*</span></label>
                                    <input className={inputClass} value={currentCompany} onChange={e => setCurrentCompany(e.target.value)} placeholder="e.g. Acme Corp" />
                                  </div>
                                </div>
                              )}

                              <div>
                                <label className={labelClass}>Total Experience <span className="text-red-500">*</span></label>
                                <select 
                                  className={inputClass} 
                                  value={yearsOfExp} 
                                  onChange={e => {
                                    setYearsOfExp(e.target.value);
                                    if (e.target.value.includes('Fresher')) setIsFresher(true);
                                    else setIsFresher(false);
                                  }}
                                >
                                  <option value="">Select Level</option>
                                  <option>Fresher (0 yrs)</option>
                                  <option>1 year</option>
                                  <option>2 years</option>
                                  <option>3 years</option>
                                  <option>4 years</option>
                                  <option>5 years</option>
                                  <option>6-8 years</option>
                                  <option>9-12 years</option>
                                  <option>12+ years</option>
                                </select>
                              </div>

                              <div className="mt-4 flex justify-end">
                                 <Button size="sm" onClick={handleSaveExperience} disabled={isExperienceMissing}>Save Experience</Button>
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                     {/* Combined Salary/Notice/CTC block */}
                     {(isSalaryMissing || isNoticeMissing || expectedSalary || noticePeriod || currentCTC) && (
                       <div className={`rounded-2xl border transition-all overflow-hidden ${isSalaryMissing || isNoticeMissing ? 'border-amber-200 bg-amber-50/30 dark:border-amber-900/50 dark:bg-amber-900/10' : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'}`}>
                         <button onClick={() => toggleReq('salary')} className="w-full flex items-center justify-between p-4 text-left">
                           <div className="flex items-center gap-3">
                             <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border-2 ${!isSalaryMissing && !isNoticeMissing ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300 dark:border-slate-600 text-transparent'}`}>
                               <Check size={12} />
                             </div>
                             <div>
                               <p className="text-sm font-bold text-slate-900 dark:text-white">Salary & Availability</p>
                               <p className="text-xs font-medium text-slate-500 truncate mt-0.5">Current CTC, Expected CTC & Notice Period</p>
                             </div>
                           </div>
                           <ChevronDown size={18} className={`text-slate-400 transition-transform ${expandedReq === 'salary' ? 'rotate-180' : ''}`} />
                         </button>
                         {expandedReq === 'salary' && (
                           <div className="p-4 pt-0 border-t border-slate-100 dark:border-slate-800/80 mt-1">
                             <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-4">
                               <div>
                                 <label className={labelClass}>Current CTC (₹/yr) <span className="text-red-500">*</span></label>
                                 <input type="number" className={inputClass} value={currentCTC} onChange={e => setCurrentCTC(e.target.value)} onWheel={e => e.currentTarget.blur()} placeholder="e.g. 600000" />
                               </div>
                               <div>
                                 <label className={labelClass}>Expected CTC (₹/yr) <span className="text-red-500">*</span></label>
                                 <input type="number" className={inputClass} value={expectedSalary} onChange={e => setExpectedSalary(e.target.value)} onWheel={e => e.currentTarget.blur()} placeholder="e.g. 1200000" />
                               </div>
                               <div>
                                 <label className={labelClass}>Notice Period <span className="text-red-500">*</span></label>
                                 <select className={inputClass} value={noticePeriod} onChange={e => setNoticePeriod(e.target.value)}>
                                  <option value="">Select</option>
                                  <option>Immediate</option>
                                  <option>15 Days</option>
                                  <option>30 Days</option>
                                  <option>60 Days</option>
                                  <option>90 Days</option>
                                 </select>
                               </div>
                             </div>
                             <div className="mt-4 flex justify-end">
                                <Button size="sm" onClick={async () => {
                                   try {
                                     await updateProfile({ 
                                       currentSalary: currentCTC, 
                                       expectedSalary, 
                                       noticePeriod 
                                     });
                                     setExpandedReq(null);
                                   } catch(e) { console.error(e); }
                                }} disabled={!expectedSalary || !noticePeriod || !currentCTC}>Save to Profile</Button>
                             </div>
                           </div>
                         )}
                       </div>
                     )}

                     {/* Work Mode Preference */}
                     <div className={`rounded-2xl border transition-all overflow-hidden ${isWorkModeMissing ? 'border-amber-200 bg-amber-50/30 dark:border-amber-900/50 dark:bg-amber-900/10' : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'}`}>
                       <button onClick={() => toggleReq('workmode')} className="w-full flex items-center justify-between p-4 text-left group">
                         <div className="flex items-center gap-3">
                           <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border-2 ${!isWorkModeMissing ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300 dark:border-slate-600 text-transparent'}`}>
                             <Check size={12} />
                           </div>
                           <div>
                             <p className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 transition-colors">Work Preference</p>
                             <p className="text-xs font-medium text-slate-500 truncate mt-0.5">{workModePreference || 'Remote / Hybrid / Onsite?'}</p>
                           </div>
                         </div>
                         <ChevronDown size={18} className={`text-slate-400 transition-transform ${expandedReq === 'workmode' ? 'rotate-180' : ''}`} />
                       </button>
                       {expandedReq === 'workmode' && (
                         <div className="p-4 pt-1 border-t border-slate-100 dark:border-slate-800/80 mt-1">
                           <p className="text-xs text-slate-500 mb-3 font-medium">Your preferred work arrangement for this role.</p>
                           <div className="grid grid-cols-3 gap-3 mb-4">
                             {['Remote', 'Hybrid', 'Onsite'].map(mode => (
                               <button key={mode} onClick={() => handleSaveWorkMode(mode)}
                                 className={`py-3 rounded-xl font-bold text-sm transition-all border-2 ${
                                   workModePreference === mode ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400'
                                   : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-900/50 hover:border-slate-300'
                                 }`}
                               >{mode}</button>
                             ))}
                           </div>
                         </div>
                       )}
                     </div>

                     {/* Optional: LinkedIn & Portfolio */}
                     <div className="rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 overflow-hidden">
                       <button onClick={() => toggleReq('presence')} className="w-full flex items-center justify-between p-4 text-left group">
                         <div className="flex items-center gap-3">
                           <div className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 border-2 border-emerald-500 bg-emerald-500 text-white">
                             <Check size={12} />
                           </div>
                           <div>
                             <p className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 transition-colors">Professional Presence <span className="text-[9px] font-bold text-slate-400 ml-1 uppercase tracking-wider">Optional</span></p>
                             <p className="text-xs font-medium text-slate-500 truncate mt-0.5">{linkedinUrl || portfolioUrl ? 'Links attached' : 'Add LinkedIn & Portfolio to stand out'}</p>
                           </div>
                         </div>
                         <ChevronDown size={18} className={`text-slate-400 transition-transform ${expandedReq === 'presence' ? 'rotate-180' : ''}`} />
                       </button>
                       {expandedReq === 'presence' && (
                         <div className="p-4 pt-1 border-t border-slate-100 dark:border-slate-800/80 mt-1 space-y-4">
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                             <div>
                               <label className={labelClass}>LinkedIn Profile URL</label>
                               <input className={inputClass} type="url" value={linkedinUrl} onChange={e => setLinkedinUrl(e.target.value)} placeholder="https://linkedin.com/in/yourname" />
                             </div>
                             <div>
                               <label className={labelClass}>Portfolio / GitHub URL</label>
                               <input className={inputClass} type="url" value={portfolioUrl} onChange={e => setPortfolioUrl(e.target.value)} placeholder="https://github.com/yourname" />
                             </div>
                           </div>
                           <div className="flex justify-end">
                             <Button size="sm" onClick={handleSaveLinks}>Save to Profile</Button>
                           </div>
                         </div>
                       )}
                     </div>

                     {/* Screening Questions Requirements */}
                     {screeningQuestions.map((q, i) => {
                       const answered = !!(answers[i] || '').trim();
                       const isExpanded = expandedReq === `q-${i}`;
                       const isPendingWarning = q.isKnockout && !answered;
                       
                       return (
                         <div key={i} className={`rounded-2xl border transition-all overflow-hidden ${isPendingWarning ? 'border-amber-200 bg-amber-50/30 dark:border-amber-900/50 dark:bg-amber-900/10' : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'}`}>
                           <button onClick={() => toggleReq(`q-${i}`)} className="w-full flex items-center justify-between p-4 text-left">
                             <div className="flex items-center gap-3 pr-4">
                               <div className={`w-5 h-5 mt-0.5 rounded-full flex items-center justify-center shrink-0 border-2 ${answered ? 'bg-emerald-500 border-emerald-500 text-white' : (q.isKnockout ? 'border-amber-400 dark:border-amber-600 text-transparent' : 'border-slate-300 dark:border-slate-600 text-transparent')}`}>
                                 <Check size={12} />
                               </div>
                               <div className="min-w-0">
                                 <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{q.text}</p>
                                 <div className="mt-1">
                                    {q.isKnockout ? (
                                      <Badge className="bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-none px-1.5 py-0 text-[8px] uppercase font-black">Mandatory</Badge>
                                    ) : (
                                      <Badge className="bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400 border-none px-1.5 py-0 text-[8px] uppercase font-black">Optional</Badge>
                                    )}
                                 </div>
                               </div>
                             </div>
                             <ChevronDown size={18} className={`shrink-0 text-slate-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                           </button>
                           {isExpanded && (
                             <div className="p-4 pt-0 border-t border-slate-100 dark:border-slate-800/80 mt-1">
                               <div className="mt-4">
                                {q.type === 'Yes/No' && (
                                  <div className="flex gap-3">
                                    {['Yes', 'No'].map(opt => (
                                      <button key={opt} onClick={() => { setAnswers(prev => ({ ...prev, [i]: opt })); setTimeout(() => setExpandedReq(null), 300); }}
                                        className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all border-2 ${answers[i] === opt ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400' : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-900/50 hover:border-slate-300'}`}
                                      >{opt}</button>
                                    ))}
                                  </div>
                                )}
                                {q.type === 'Multiple Choice' && (
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    {q.options?.map(opt => (
                                      <button key={opt} onClick={() => { setAnswers(prev => ({ ...prev, [i]: opt })); setTimeout(() => setExpandedReq(null), 300); }}
                                        className={`w-full text-left p-3 rounded-xl font-bold text-sm transition-all border-2 ${answers[i] === opt ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400' : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-900/50 hover:border-slate-300'}`}
                                      >{opt}</button>
                                    ))}
                                  </div>
                                )}
                                {q.type === 'Short Answer' && (
                                  <div className="space-y-3">
                                    <textarea className={`${inputClass} min-h-[80px]`} value={answers[i] || ''} onChange={e => setAnswers(prev => ({ ...prev, [i]: e.target.value }))} placeholder="Type your answer here..." />
                                    <div className="flex justify-end"><Button size="sm" onClick={() => setExpandedReq(null)} disabled={!answers[i]?.trim()}>Save Answer</Button></div>
                                  </div>
                                )}
                               </div>
                             </div>
                           )}
                         </div>
                       );
                     })}

                     {/* Nothing pending state */}
                     {isReadyToApply && (
                        <div className="p-5 rounded-2xl border border-emerald-200 bg-emerald-50 dark:border-emerald-900/30 dark:bg-emerald-900/10 flex items-center justify-center gap-3 text-emerald-700 dark:text-emerald-400 font-bold">
                           <Sparkles size={18} /> All requirements satisfied. Ready to submit!
                        </div>
                     )}

                     {/* Cover Letter Integration */}
                     <div className="rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 mt-4 overflow-hidden">
                        <div className="w-full flex flex-col p-4 text-left">
                           <div className="flex items-center justify-between mb-3">
                             <div className="flex items-center gap-3">
                               <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border-2 ${coverLetterText.trim() ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300 dark:border-slate-600 text-transparent'}`}>
                                 <Check size={12} />
                               </div>
                               <h4 className="text-sm font-bold text-slate-900 dark:text-white">Cover Letter</h4>
                             </div>
                             
                             <Button 
                                size="sm"
                                variant="outline"
                                onClick={generateCoverLetter}
                                loading={isGeneratingCoverLetter}
                                disabled={isGeneratingCoverLetter}
                                className="h-8 text-[11px] border-emerald-200 text-emerald-700 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800/50 gap-1.5 px-3 rounded-lg flex items-center font-bold"
                             >
                                {!isGeneratingCoverLetter && <Brain size={12} className="text-emerald-500 shrink-0" />}
                                {isGeneratingCoverLetter ? 'Generating...' : 'Auto-Generate AI'}
                             </Button>
                           </div>
                           
                           <div className="pl-8 pt-1">
                             <textarea 
                               className={`${inputClass} min-h-[120px] text-sm leading-relaxed`} 
                               value={coverLetterText} 
                               onChange={e => setCoverLetterText(e.target.value)} 
                               placeholder="Write your cover letter here, or use the AI generator above to instantly draft a highly optimized letter based on your profile." 
                             />
                           </div>
                        </div>
                     </div>
                  </div>
               </div>
               
               {/* Decorative spacing element to ensure bottom scroll padding */}
               <div className="h-4"></div>
             </div>
          )}
        </div>

        {/* Action Footer */}
        {!isScanning && (
          <motion.div 
            initial={false}
            animate={{ height: isScrolling ? 0 : 'auto', opacity: isScrolling ? 0 : 1 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="w-full shrink-0 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-[0_-10px_40px_-10px_rgba(0,0,0,0.05)] dark:shadow-none z-20 mt-auto"
            style={{ overflow: 'hidden' }}
          >
             <div className="relative p-4 sm:p-5 flex justify-end w-full">
                 <div className="shrink-0 w-full sm:w-auto">
                    <Button 
                       onClick={handleApply} 
                       disabled={!isReadyToApply || isApplying} 
                       loading={isApplying}
                       className={`w-full sm:w-auto rounded-xl px-12 py-4 text-base font-black tracking-wide shadow-xl transition-all ${isReadyToApply ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/25 hover:shadow-emerald-500/40 text-white hover:scale-[1.02]' : 'bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-600 shadow-none'}`}
                    >
                      {isApplying ? 'Submitting...' : isReadyToApply ? 'Send Application' : `Complete ${missingCount} Tasks`}
                    </Button>
                 </div>
             </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
