import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { uploadFile } from '../lib/cloudinaryService';
import { trackEvent } from './useAnalytics';
import { COMMON_SKILLS } from '../../HR/job-builder/constants';
import { checkAiGenerationLimit } from '../lib/aiLimiter';

export interface ScreeningQuestion {
  type: 'Yes/No' | 'Multiple Choice' | 'Short Answer';
  text: string;
  options?: string[];
  isKnockout: boolean;
}

export interface Job {
  id: string;
  title: string;
  companyName: string;
  location?: string;
  city?: string;
  workMode?: string;
  type?: string;
  salaryMin?: string;
  salaryMax?: string;
  salaryCurrency?: string;
  requiredSkills?: string[];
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
  genderPreference?: string;
}

export interface MismatchDetail {
  type: 'education' | 'experience' | 'noticePeriod' | 'workMode' | 'graduationYear' | 'salary' | 'location' | 'skills' | 'gender';
  title: string;
  required: string;
  actual: string;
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

function parseExperienceToYears(expStr: string): number {
  if (!expStr) return 0;
  const lower = expStr.toLowerCase().trim();
  if (lower.includes('fresher')) return 0;

  // 1. Check for date ranges (e.g., "Dec 2025 – Present" or "2023 - 2024")
  const years = lower.match(/\b(19\d{2}|20\d{2})\b/g);
  if (years && years.length > 0) {
    const startYear = parseInt(years[0], 10);
    let endYear = new Date().getFullYear();
    if (years.length > 1) {
      endYear = parseInt(years[1], 10);
    }
    return Math.max(0.5, endYear - startYear);
  }

  // 2. Specific checks for months
  if (lower.includes('less than 6 month') || lower.includes('< 6 mo')) {
    return 0.25;
  }
  if (lower.includes('6-12 month') || lower.includes('6 to 12 mo')) {
    return 0.75;
  }
  if (lower.includes('month') || lower.includes('mo')) {
    const moMatch = lower.match(/(\d+)\s*m/);
    if (moMatch) {
      return parseInt(moMatch[1], 10) / 12;
    }
    const digitMatch = lower.match(/\d+/);
    if (digitMatch) {
      return parseInt(digitMatch[0], 10) / 12;
    }
  }

  // 3. Range check (e.g., "6-8 years")
  const rangeMatch = lower.match(/(\d+)\s*[-–]\s*(\d+)/);
  if (rangeMatch) {
    return (parseInt(rangeMatch[1], 10) + parseInt(rangeMatch[2], 10)) / 2;
  }

  // 4. Default: parse first digit as years
  const digitMatch = lower.match(/\d+/);
  if (digitMatch) {
    return parseInt(digitMatch[0], 10);
  }

  return 0;
}

export function useApplyEngine(job: Job) {
  const { user, applyForJob, updateProfile } = useAuth();
  const { error: showToastError } = useToast();

  const screeningQuestions: ScreeningQuestion[] = job.questions || [];

  // Load initial cached state from sessionStorage if exists
  const cacheKey = `sv_apply_cache_${job.id}`;
  const cachedState = useMemo(() => {
    try {
      const raw = sessionStorage.getItem(cacheKey);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, [cacheKey]);

  // States
  const [isApplying, setIsApplying] = useState(false);
  const [error, setError] = useState('');
  const [knockedOut, setKnockedOut] = useState(false);
  const [knockoutQuestion, setKnockoutQuestion] = useState('');
  const [success, setSuccess] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);

  // Rate limit states
  const [isLimitModalOpen, setIsLimitModalOpen] = useState(false);
  const [limitTimeLeft, setLimitTimeLeft] = useState(0);
  const [limitMessage, setLimitMessage] = useState('');

  const [expectedSalary, setExpectedSalary] = useState(cachedState?.expectedSalary ?? (user?.expectedSalary || ''));
  const [noticePeriod, setNoticePeriod] = useState(cachedState?.noticePeriod ?? (user?.noticePeriod || ''));
  const [answers, setAnswers] = useState<Record<number, string>>(cachedState?.answers ?? {});
  const [coverLetterText, setCoverLetterText] = useState(cachedState?.coverLetterText ?? '');
  const [isGeneratingCoverLetter, setIsGeneratingCoverLetter] = useState(false);

  const [name, setName] = useState(cachedState?.name ?? (user?.name || ''));
  const [phone, setPhone] = useState(cachedState?.phone ?? (user?.phone || ''));
  const [customResumeName, setCustomResumeName] = useState(cachedState?.customResumeName ?? '');
  const [customResumeFile, setCustomResumeFile] = useState<File | null>(null);
  const [customResumeBase64String, setCustomResumeBase64String] = useState(cachedState?.customResumeBase64String ?? '');
  const [useProfileResume, setUseProfileResume] = useState(cachedState?.useProfileResume ?? (!!user?.resume?.resumeFileName || false));

  const [skills, setSkills] = useState<string[]>(cachedState?.skills ?? (user?.resume?.skills || []));
  const [skillInput, setSkillInput] = useState('');

  const userExp = user?.resume?.experience?.[0];
  const [currentJobTitle, setCurrentJobTitle] = useState(cachedState?.currentJobTitle ?? (userExp?.title || ''));
  const [currentCompany, setCurrentCompany] = useState(cachedState?.currentCompany ?? (userExp?.company || ''));
  const [educationList, setEducationList] = useState<any[]>(cachedState?.educationList ?? (user?.resume?.education || [{ degree: '', school: '', year: '' }]));
  const [yearsOfExp, setYearsOfExp] = useState(cachedState?.yearsOfExp ?? (user?.resume?.experience?.[0]?.period || ''));
  const [isFresher, setIsFresher] = useState(cachedState?.isFresher ?? (yearsOfExp.toLowerCase().includes('fresher') || !userExp?.company));

  const [currentCTC, setCurrentCTC] = useState(cachedState?.currentCTC ?? (user?.currentSalary || ''));
  const [linkedinUrl, setLinkedinUrl] = useState(cachedState?.linkedinUrl ?? (user?.linkedin || ''));
  const [portfolioUrl, setPortfolioUrl] = useState(cachedState?.portfolioUrl ?? (user?.portfolio || ''));
  const [workModePreference, setWorkModePreference] = useState(cachedState?.workModePreference ?? (user?.workModePreference || user?.preferredWorkMode || ''));
  const [languageProficiency, setLanguageProficiency] = useState(cachedState?.languageProficiency ?? (user?.languageProficiency || 'English'));
  const [location, setLocation] = useState(cachedState?.location ?? (user?.location || ''));
  const [willingToRelocate, setWillingToRelocate] = useState(cachedState?.willingToRelocate ?? (user?.willingToRelocate || false));

  // Sync state changes to sessionStorage
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(cacheKey);
      const current = raw ? JSON.parse(raw) : {};
      const updated = {
        ...current,
        expectedSalary,
        noticePeriod,
        answers,
        coverLetterText,
        name,
        phone,
        customResumeName,
        customResumeBase64String,
        useProfileResume,
        skills,
        currentJobTitle,
        currentCompany,
        educationList,
        yearsOfExp,
        isFresher,
        currentCTC,
        linkedinUrl,
        portfolioUrl,
        workModePreference,
        languageProficiency,
        location,
        willingToRelocate
      };
      sessionStorage.setItem(cacheKey, JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to sync apply state to sessionStorage:', e);
    }
  }, [
    cacheKey,
    expectedSalary,
    noticePeriod,
    answers,
    coverLetterText,
    name,
    phone,
    customResumeName,
    customResumeBase64String,
    useProfileResume,
    skills,
    currentJobTitle,
    currentCompany,
    educationList,
    yearsOfExp,
    isFresher,
    currentCTC,
    linkedinUrl,
    portfolioUrl,
    workModePreference,
    languageProficiency,
    location,
    willingToRelocate
  ]);

  // Sync profile values if user changes (e.g. initial loads)
  useEffect(() => {
    if (user) {
      if (!name) setName(user.name || '');
      if (!phone) setPhone(user.phone || '');
      if (!expectedSalary) setExpectedSalary(user.expectedSalary || '');
      if (!noticePeriod) setNoticePeriod(user.noticePeriod || '');
      if (!currentCTC) setCurrentCTC(user.currentSalary || '');
      if (!linkedinUrl) setLinkedinUrl(user.linkedin || '');
      if (!portfolioUrl) setPortfolioUrl(user.portfolio || '');
      if (!workModePreference) setWorkModePreference(user.workModePreference || user.preferredWorkMode || '');
      if (!location) setLocation(user.location || '');
      if (user.resume?.skills) {
        setSkills((prev: string[]) => {
          const combined = [...prev, ...user.resume.skills];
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
      if (user.resume?.resumeFileName && !useProfileResume && !customResumeFile) {
        setUseProfileResume(true);
      }

      // Sync experience, education and fresher status for returning users
      const uExp = user.resume?.experience?.[0];
      if ((educationList.length === 0 || (educationList.length === 1 && !educationList[0].degree)) && user.resume?.education && user.resume.education.length > 0) {
        setEducationList(user.resume.education);
      }
      if (!currentJobTitle && uExp?.title) {
        setCurrentJobTitle(uExp.title);
      }
      if (!currentCompany && uExp?.company) {
        setCurrentCompany(uExp.company);
      }
      if (!yearsOfExp && uExp?.period) {
        setYearsOfExp(uExp.period);
        setIsFresher(uExp.period.toLowerCase().includes('fresher'));
      } else if (!yearsOfExp && uExp && !uExp.company) {
        setIsFresher(true);
      } else if (uExp?.company) {
        setIsFresher(false);
      }

      // Sync from seekerVerificationDetails if resume details are missing
      const vDetails = user.seekerVerificationDetails;
      if (vDetails) {
        if (!name && vDetails.fullName) setName(vDetails.fullName);
        if (!linkedinUrl && vDetails.linkedin) setLinkedinUrl(vDetails.linkedin);
        if (!portfolioUrl && vDetails.portfolio) setPortfolioUrl(vDetails.portfolio);
        
        if (vDetails.education && (educationList.length === 0 || (educationList.length === 1 && !educationList[0].degree))) {
          setEducationList([
            {
              degree: vDetails.education.degree,
              school: vDetails.education.school,
              year: vDetails.education.year
            }
          ]);
        }
        
        if (vDetails.latestExperience) {
          const vExp = vDetails.latestExperience;
          if (vExp.isFresher) {
            setIsFresher(true);
            if (!yearsOfExp) setYearsOfExp('0 yrs');
            if (!currentJobTitle && vExp.title) setCurrentJobTitle(vExp.title);
            if (!currentCompany && vExp.company) setCurrentCompany(vExp.company);
          } else {
            setIsFresher(false);
            if (!currentJobTitle && vExp.title) setCurrentJobTitle(vExp.title);
            if (!currentCompany && vExp.company) setCurrentCompany(vExp.company);
            if (!yearsOfExp && vExp.duration) setYearsOfExp(vExp.duration);
          }
        }
      }
    }
  }, [user]);

  // Multi-Factor Match Engine
  const matchScore = useMemo(() => {
    let skillScore = 0;
    const jobSkills = job.skills || [];
    if (jobSkills.length > 0) {
      const matchCount = skills.filter(s =>
        jobSkills.some((js: string) => js.toLowerCase().includes(s.toLowerCase()))
      ).length;
      skillScore = (matchCount / jobSkills.length) * 100;
    } else {
      skillScore = 100;
    }

    let expScore = 0;
    const candidateYears = parseExperienceToYears(yearsOfExp);
    const jobTitleLower = job.title.toLowerCase();
    let requiredYears = 2;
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
      expScore = 0;
    }

    let titleScore = 20;
    if (currentJobTitle && job.title) {
      const currKeywords = currentJobTitle.toLowerCase().split(/[\s,-]+/);
      const jobKeywords = job.title.toLowerCase().split(/[\s,-]+/);
      const matchingKeywords = currKeywords.filter(k => k.length > 2 && jobKeywords.includes(k)).length;

      if (matchingKeywords > 0) {
        titleScore = Math.min(100, 50 + (matchingKeywords * 25));
      }
    }

    let answerScore = 100;
    if (screeningQuestions.length > 0) {
      let passed = 0;
      screeningQuestions.forEach((q, i) => {
        if (q.isKnockout && answers[i] === 'No') {
          passed -= 2;
        } else if (answers[i] && answers[i].length > 0) {
          passed += 1;
        }
      });
      answerScore = Math.max(0, Math.min(100, (passed / screeningQuestions.length) * 100));
    }

    const finalScore = Math.floor(
      (skillScore * 0.40) +
      (expScore * 0.30) +
      (titleScore * 0.20) +
      (answerScore * 0.10)
    );

    return Math.min(99, Math.max(0, finalScore));
  }, [job.skills, job.title, skills, yearsOfExp, currentJobTitle, screeningQuestions, answers]);

  // Suggestions for matching skills
  const skillSuggestions = useMemo(() => {
    const jobSkills = job.skills || [];
    const lowerInput = skillInput.trim().toLowerCase();

    const jobSpecificSuggestions = jobSkills.filter(s =>
      !skills.some(us => us.toLowerCase() === s.toLowerCase())
    );

    const allSources = [...new Set([...jobSpecificSuggestions, ...COMMON_SKILLS])];

    if (lowerInput) {
      return allSources.filter(s =>
        s.toLowerCase().includes(lowerInput) &&
        !skills.some(us => us.toLowerCase() === s.toLowerCase())
      ).slice(0, 8);
    }

    return jobSpecificSuggestions.slice(0, 6);
  }, [job.skills, skills, skillInput]);

  // Requirement status trackers
  const isNameMissing = !String(name || '').trim() || !String(phone || '').trim();
  const isResumeMissing = !useProfileResume && !customResumeFile;
  const isSkillsMissing = skills.length === 0;
  const isEduMissing = educationList.length === 0 || educationList.some(edu => !String(edu.degree || '').trim() || !String(edu.school || '').trim());
  const isExperienceMissing = !isFresher && (!String(currentJobTitle || '').trim() || !String(currentCompany || '').trim());
  const isSalaryMissing = !String(expectedSalary || '').trim() || !String(currentCTC || '').trim();
  const isNoticeMissing = !String(noticePeriod || '').trim();
  const isWorkModeMissing = !String(workModePreference || '').trim();

  const missingScreens = screeningQuestions.map((q, i) =>
    (q.isKnockout && !String(answers[i] || '').trim()) ? i : -1
  ).filter(v => v !== -1);

  // Dynamic Profile Completion Rate (0-100%)
  const completionRate = useMemo(() => {
    let score = 0;
    if (!isNameMissing) score += 15;
    if (!isResumeMissing) score += 25;
    if (!isSkillsMissing) score += 15;
    if (!isEduMissing) score += 15;
    if (!isExperienceMissing) score += 15;
    if (!isSalaryMissing && !isNoticeMissing) score += 10;
    if (!isWorkModeMissing) score += 5;
    return score;
  }, [isNameMissing, isResumeMissing, isSkillsMissing, isEduMissing, isExperienceMissing, isSalaryMissing, isNoticeMissing, isWorkModeMissing]);

  // Validation Checkers returning list of MismatchDetails
  const ineligibilityMismatches = useMemo(() => {
    const mismatches: MismatchDetail[] = [];

    // 1. Education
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

    // 2. Experience
    let minExp = 0;
    if (job.experienceMin !== undefined && job.experienceMin !== null && job.experienceMin !== '') {
      minExp = parseInt(String(job.experienceMin), 10) || 0;
    }
    
    if (minExp === 0) {
      const expStr = `${job.experience || ''} ${job.experienceLevel || ''} ${job.title || ''}`;
      const match = expStr.match(/(\d+)\s*\+?\s*(?:-\s*\d+\s*)?(?:years?|yrs?|yr)/i) || expStr.match(/\b(\d+)\s*(?:-\s*\d+\s*)?(?:years?|yrs?)/i);
      if (match) {
        minExp = parseInt(match[1], 10) || 0;
      } else {
        const titleLower = (job.title || '').toLowerCase();
        if (titleLower.includes('senior') || titleLower.includes('lead') || titleLower.includes('architect') || titleLower.includes('manager')) {
          minExp = 4;
        } else if (titleLower.includes('mid') || titleLower.includes('sde-2') || titleLower.includes('sde-ii') || titleLower.includes('sde 2')) {
          minExp = 2;
        }
      }
    }

    if (minExp > 0) {
      const isUserFresher = isFresher || 
        user?.seekerVerificationDetails?.latestExperience?.isFresher === true ||
        yearsOfExp.toLowerCase().includes('fresher') ||
        yearsOfExp === '0' || yearsOfExp === '0 yrs' ||
        !user?.resume?.experience?.length;

      let candidateYears = 0;
      if (!isUserFresher && yearsOfExp) {
        candidateYears = parseExperienceToYears(yearsOfExp);
      }

      if (isUserFresher || candidateYears < minExp) {
        let displayedRequiredExp = '';
        if (job.experience) displayedRequiredExp = job.experience;
        else if (job.experienceLevel) displayedRequiredExp = job.experienceLevel;
        else if (job.experienceMin && job.experienceMax) displayedRequiredExp = `${job.experienceMin}-${job.experienceMax} Years`;
        else if (job.experienceMin) displayedRequiredExp = `${job.experienceMin}+ Years`;
        else displayedRequiredExp = `${minExp}+ Years`;

        mismatches.push({
          type: 'experience',
          title: 'Minimum Experience Mismatch',
          required: displayedRequiredExp,
          actual: isUserFresher ? 'Fresher (0 years)' : `${Math.floor(candidateYears)} years`
        });
      }
    }

    // 3. Notice Period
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

    // 4. Work Mode
    let jobWorkMode = '';
    if ((job as any).workMode) {
      jobWorkMode = (job as any).workMode;
    } else if (job.location) {
      const locLower = job.location.toLowerCase();
      if (locLower.includes('remote')) jobWorkMode = 'Remote';
      else if (locLower.includes('hybrid')) jobWorkMode = 'Hybrid';
      else if (locLower.includes('on-site') || locLower.includes('onsite')) jobWorkMode = 'On-site';
    }

    if (jobWorkMode) {
      const normalize = (mode: string) => {
        const m = (mode || '').toLowerCase().replace(/[^a-z0-9]/g, '').trim();
        if (m.includes('remote')) return 'remote';
        if (m.includes('hybrid')) return 'hybrid';
        if (m.includes('onsite') || m.includes('on-site')) return 'onsite';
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

    // 5. Graduation Year
    if (job.targetGraduationYears && job.targetGraduationYears.length > 0) {
      const years: number[] = [];
      const extractYear = (str: string | undefined | null): number | null => {
        if (!str) return null;
        const matches = str.match(/\b(19\d{2}|20\d{2})\b/g);
        if (matches && matches.length > 0) {
          return Math.max(...matches.map(m => parseInt(m)));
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

    // Helper to parse salary/CTC value to LPA (Lakhs Per Annum)
    const parseSalaryToLPA = (salaryVal: string | number | undefined | null): number => {
      if (!salaryVal) return 0;
      const clean = String(salaryVal).toLowerCase().replace(/[^0-9.]/g, '').trim();
      const num = parseFloat(clean);
      if (isNaN(num)) return 0;
      if (num >= 100000) {
        return num / 100000;
      }
      return num;
    };

    // 6. Expected Salary vs Job Budget Mismatch
    if (job.salaryMax) {
      const jobMax = parseSalaryToLPA(job.salaryMax);
      const candExpected = parseSalaryToLPA(expectedSalary);
      if (jobMax > 0 && candExpected > jobMax) {
        mismatches.push({
          type: 'salary',
          title: 'Salary Expectation Mismatch',
          required: `Budget up to ₹${jobMax} LPA`,
          actual: `Expected ₹${candExpected} LPA`
        });
      }
    }

    // 7. Location Mismatch Check (if not willing to relocate)
    if (job.location && location && !willingToRelocate) {
      const isJobRemote = job.location.toLowerCase().includes('remote');
      if (!isJobRemote) {
        const cleanJobLoc = job.location.toLowerCase();
        const cleanCandLoc = location.toLowerCase();

        const checkLocMatch = (locA: string, locB: string): boolean => {
          const cleanA = locA.replace(/[^a-z0-9]/g, '');
          const cleanB = locB.replace(/[^a-z0-9]/g, '');
          if (cleanA && cleanB && (cleanA.includes(cleanB) || cleanB.includes(cleanA))) {
            return true;
          }

          const CITY_SYNONYMS: Record<string, string[]> = {
            'bangalore': ['bangalore', 'bengaluru'],
            'bengaluru': ['bangalore', 'bengaluru'],
            'mumbai': ['mumbai', 'bombay'],
            'bombay': ['mumbai', 'bombay'],
            'gurgaon': ['gurgaon', 'gurugram'],
            'gurugram': ['gurgaon', 'gurugram'],
            'chennai': ['chennai', 'madras'],
            'madras': ['chennai', 'madras'],
            'kolkata': ['kolkata', 'calcutta'],
            'calcutta': ['kolkata', 'calcutta'],
            'delhi': ['delhi', 'ncr', 'noida', 'gurugram', 'gurgaon', 'ghaziabad', 'faridabad'],
            'ncr': ['delhi', 'ncr', 'noida', 'gurugram', 'gurgaon', 'ghaziabad', 'faridabad']
          };

          const tokensA = locA.split(/[^a-zA-Z0-9]/).map(t => t.trim()).filter(Boolean);
          const tokensB = locB.split(/[^a-zA-Z0-9]/).map(t => t.trim()).filter(Boolean);

          for (const tokenA of tokensA) {
            for (const tokenB of tokensB) {
              if (tokenA === tokenB) return true;
              const synonymsA = CITY_SYNONYMS[tokenA];
              const synonymsB = CITY_SYNONYMS[tokenB];
              if (synonymsA && synonymsA.includes(tokenB)) return true;
              if (synonymsB && synonymsB.includes(tokenA)) return true;
            }
          }
          return false;
        };

        if (cleanJobLoc && cleanCandLoc && !checkLocMatch(cleanJobLoc, cleanCandLoc)) {
          mismatches.push({
            type: 'location',
            title: 'Location Mismatch',
            required: job.location,
            actual: `${location} (Relocation required)`
          });
        }
      }
    }

    // 8. Mandatory Skills Gap Check
    const jobSkills = job.skills || [];
    if (jobSkills.length > 0) {
      const candidateSkills = (skills || []).map((s: string) => String(s).toLowerCase().trim());
      const hasAnySkillMatch = jobSkills.some((js: string) => {
        const jsLower = String(js).toLowerCase().trim();
        return candidateSkills.some(cs => cs.includes(jsLower) || jsLower.includes(cs));
      });

      if (!hasAnySkillMatch) {
        mismatches.push({
          type: 'skills',
          title: 'Mandatory Skills Gap',
          required: jobSkills.slice(0, 3).join(', ') + (jobSkills.length > 3 ? '...' : ''),
          actual: candidateSkills.length > 0 ? 'No matching core skills' : 'No skills in profile'
        });
      }
    }

    // 9. Gender Preference Mismatch Check
    if (job.genderPreference && job.genderPreference !== 'Any' && job.genderPreference !== 'No Preference') {
      const candGender = user?.gender || (user?.seekerVerificationDetails as any)?.gender;
      if (candGender && candGender.toLowerCase() !== 'prefer not to say' && candGender.toLowerCase() !== job.genderPreference.toLowerCase()) {
        mismatches.push({
          type: 'gender',
          title: 'Gender Preference Mismatch',
          required: job.genderPreference,
          actual: candGender
        });
      }
    }

    return mismatches;
  }, [job, educationList, isFresher, yearsOfExp, noticePeriod, workModePreference, expectedSalary, user, location, willingToRelocate, skills]);

  // AI Cover Letter Generator
  const generateCoverLetter = async () => {
    const limitCheck = checkAiGenerationLimit('cover_letter');
    if (!limitCheck.allowed) {
      setLimitTimeLeft(limitCheck.timeLeftSeconds);
      setLimitMessage(limitCheck.message);
      setIsLimitModalOpen(true);
      return;
    }

    setIsGeneratingCoverLetter(true);
    const viteKey = (import.meta as any).env?.VITE_OPENROUTER_API_KEY;
    if (viteKey && viteKey !== 'undefined') {
      try {
        const OpenAI = (await import("openai")).default;
        const openai = new OpenAI({
          baseURL: "https://securevitae-ai-proxy.veldurthsanjay.workers.dev",
          apiKey: "secure_proxy_activated",
          dangerouslyAllowBrowser: true
        });
        const prompt = `Draft a very short (100 words), enthusiastic cover letter for ${name || 'the candidate'} applying as ${job.title} at ${job.companyName}. Mention their skills: ${skills.join(', ')}. Return only the letter directly.`;
        const response = await openai.chat.completions.create({
          model: "google/gemini-2.5-flash",
          messages: [{ role: "user", content: prompt }],
          max_tokens: 1000
        });
        setCoverLetterText(response.choices[0].message.content || '');
      } catch (e: any) {
        console.error('AI Cover Letter failed:', e);
        if (e?.status === 402 || e?.message?.includes('402') || e?.message?.includes('credits') || e?.message?.includes('afford')) {
          setLimitTimeLeft(60); // 1 minute cooldown
          setLimitMessage("SecureVitae is currently balancing heavy AI traffic to ensure stable, fast access for all job seekers and recruiters. ☕ Grab a sip of coffee or feel free to craft your details manually to keep your momentum going");
          setIsLimitModalOpen(true);
          setIsGeneratingCoverLetter(false);
          return;
        }
        setCoverLetterText(`Dear Hiring Manager,\n\nI am thrilled to apply for the ${job.title} position at ${job.companyName}. With my robust background and proven track record of delivering high-quality results, I am confident in my ability to bring immediate value to your team. My skills align perfectly with your requirements for this role.\n\nThank you for considering my application.\n\nSincerely,\n${name || 'Candidate'}`);
      }
    } else {
      setTimeout(() => {
        setCoverLetterText(`Dear Hiring Manager,\n\nI am thrilled to apply for the ${job.title} position at ${job.companyName}. With my robust background and proven track record of delivering high-quality results, I am confident in my ability to bring immediate value to your team. My skills align perfectly with your requirements for this role.\n\nThank you for considering my application.\n\nSincerely,\n${name || 'Candidate'}`);
      }, 1200);
    }
    setIsGeneratingCoverLetter(false);
  };

  // Submit Application Handler
  const handleApply = async () => {
    // Enforcement: Screening Knockout Questions Check (Strictly blocked if failed)
    for (let i = 0; i < screeningQuestions.length; i++) {
      const q = screeningQuestions[i];
      if (q.isKnockout && q.type === 'Yes/No' && answers[i] === 'No') {
        setKnoutDetails(q.text);
        return;
      }
      if (q.isKnockout && !(answers[i] || '').trim()) {
        setError(`Please answer the mandatory screening question: "${q.text}"`);
        return;
      }
    }

    if (!String(noticePeriod || '').trim()) {
      setError("Please select your Notice Period.");
      return;
    }
    if (!String(expectedSalary || '').trim() || !String(currentCTC || '').trim()) {
      setError("Please fill in your Current CTC and Expected CTC.");
      return;
    }

    setIsApplying(true);
    setError('');

    try {
      const finalCoverLetter = coverLetterText.trim();
      const hrId = (job as any).companyId || (job as any).hrId || (job as any).userId || '';

      let customResumeBase64 = '';
      if (!useProfileResume && (customResumeFile || customResumeBase64String)) {
        try {
          if (customResumeFile) {
            customResumeBase64 = await uploadFile(customResumeFile);
          } else {
            customResumeBase64 = await uploadFile(customResumeBase64String);
          }
        } catch (e: any) {
          console.error("Failed to upload resume file", e);
          throw new Error("Failed to upload resume: " + e.message);
        }
      }

      const augmentedExperience = isFresher
        ? [{ title: 'Fresher', company: 'Not Applicable', period: '0 yrs', description: 'Available to start immediately' }]
        : (currentJobTitle
          ? [{ title: currentJobTitle, company: currentCompany, period: yearsOfExp, description: '' }, ...(user?.resume?.experience?.slice(1) || [])]
          : user?.resume?.experience || []);

      const augmentedEducation = educationList.length > 0
        ? educationList.map(edu => ({ ...edu, school: edu.school || 'Private Institution' }))
        : user?.resume?.education || [];

      // Auto-save changes to user profile
      try {
        const payload: any = {};
        if (name !== user?.name || phone !== user?.phone || location !== user?.location) {
          payload.name = name;
          payload.phone = phone;
          payload.location = location;
        }

        // Prepare updated resume payload merging all extracted/modified fields securely
        const updatedResume = {
          ...user?.resume,
          skills,
          experience: augmentedExperience,
          education: augmentedEducation
        };

        if (!useProfileResume && customResumeName) {
          updatedResume.resumeFileName = customResumeName;
          updatedResume.resumeBase64 = customResumeBase64;
          updatedResume.resumeUrl = customResumeBase64;
          payload.hasResume = true;
        }

        payload.resume = updatedResume;

        if (noticePeriod !== user?.noticePeriod) payload.noticePeriod = noticePeriod;
        if (expectedSalary !== user?.expectedSalary) payload.expectedSalary = expectedSalary;
        if (currentCTC !== user?.currentSalary) payload.currentSalary = currentCTC;
        if (languageProficiency !== user?.languageProficiency) payload.languageProficiency = languageProficiency;
        if (workModePreference !== user?.workModePreference) {
          payload.workModePreference = workModePreference;
          payload.preferredWorkMode = workModePreference;
        }

        if (Object.keys(payload).length > 0) {
          updateProfile(payload);
        }
      } catch (e) { }

      await applyForJob(job.id, hrId, {
        fullName: name,
        email: user?.email,
        jobTitle: job.title,
        companyName: job.companyName,
        coverLetter: finalCoverLetter,
        resumeFileName: useProfileResume ? (user?.resume?.resumeFileName || 'profile-resume.pdf') : customResumeName,
        resumeUrl: useProfileResume ? (user?.resume?.resumeUrl || user?.resume?.resumeBase64 || '') : customResumeBase64,
        phone: phone,
        location: location || user?.location || 'Remote',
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

      trackEvent('job_applied', {
        jobId: job.id,
        jobTitle: job.title,
        companyName: job.companyName,
        matchScore
      });

      setSuccess(true);
      setTimeout(() => setShowFeedback(true), 1500);
    } catch (err: any) {
      setError(err.message || 'Failed to submit application.');
    } finally {
      setIsApplying(false);
    }
  };

  const setKnoutDetails = (questionText: string) => {
    setKnockoutQuestion(questionText);
    setKnockedOut(true);
  };

  const handleSaveContact = async () => {
    try {
      await updateProfile({
        name,
        phone
      });
    } catch (e) {
      console.error(e);
    }
  };

  const removeSkill = (skillToRemove: string) => {
    setSkills(prev => prev.filter(s => s !== skillToRemove));
  };

  const handleAddSkill = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && skillInput.trim()) {
      e.preventDefault();
      const newSkill = skillInput.trim();
      if (!skills.includes(newSkill)) {
        setSkills(prev => [...prev, newSkill]);
      }
      setSkillInput('');
    }
  };

  const handleSaveSkills = async () => {
    try {
      await updateProfile({
        resume: {
          ...user?.resume,
          skills
        }
      });
    } catch (e) {
      console.error(e);
    }
  };

  const handleSaveEducation = async () => {
    try {
      const augmentedEducation = educationList.map(edu => ({
        ...edu,
        school: edu.school || 'Private Institution'
      }));
      await updateProfile({
        resume: {
          ...user?.resume,
          education: augmentedEducation
        }
      });
    } catch (e) {
      console.error(e);
    }
  };

  const handleSaveExperience = async () => {
    try {
      const augmentedExperience = isFresher
        ? [{ title: 'Fresher', company: 'Not Applicable', period: '0 yrs', description: 'Available to start immediately' }]
        : (currentJobTitle
          ? [{ title: currentJobTitle, company: currentCompany, period: yearsOfExp, description: '' }, ...(user?.resume?.experience?.slice(1) || [])]
          : user?.resume?.experience || []);
      await updateProfile({
        resume: {
          ...user?.resume,
          experience: augmentedExperience
        }
      });
    } catch (e) {
      console.error(e);
    }
  };

  const handleSaveWorkMode = async (mode: string) => {
    try {
      setWorkModePreference(mode);
      await updateProfile({
        workModePreference: mode,
        preferredWorkMode: mode
      });
    } catch (e) {
      console.error(e);
    }
  };

  return {
    user,
    name, setName,
    phone, setPhone,
    location, setLocation,
    willingToRelocate, setWillingToRelocate,

    customResumeName, setCustomResumeName,
    customResumeFile, setCustomResumeFile,
    customResumeBase64String, setCustomResumeBase64String,
    useProfileResume, setUseProfileResume,
    skills, setSkills,
    skillInput, setSkillInput,
    currentJobTitle, setCurrentJobTitle,
    currentCompany, setCurrentCompany,
    educationList, setEducationList,
    yearsOfExp, setYearsOfExp,
    isFresher, setIsFresher,
    expectedSalary, setExpectedSalary,
    currentCTC, setCurrentCTC,
    noticePeriod, setNoticePeriod,
    workModePreference, setWorkModePreference,
    languageProficiency, setLanguageProficiency,
    linkedinUrl, setLinkedinUrl,
    portfolioUrl, setPortfolioUrl,
    answers, setAnswers,
    coverLetterText, setCoverLetterText,
    isGeneratingCoverLetter,
    generateCoverLetter,
    matchScore,
    skillSuggestions,
    completionRate,
    ineligibilityMismatches,

    // Save/Helper Actions
    handleSaveContact,
    removeSkill,
    handleAddSkill,
    handleSaveSkills,
    handleSaveEducation,
    handleSaveExperience,
    handleSaveWorkMode,

    // Validations
    isNameMissing,
    isResumeMissing,
    isSkillsMissing,
    isEduMissing,
    isExperienceMissing,
    isSalaryMissing,
    isNoticeMissing,
    isWorkModeMissing,

    // Submission states
    isApplying,
    error, setError,
    success, setSuccess,
    showFeedback, setShowFeedback,
    knockedOut,
    knockoutQuestion,
    isLimitModalOpen, setIsLimitModalOpen,
    limitTimeLeft,
    limitMessage,
    handleApply
  };
}
