import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X, CheckCircle2, CheckCircle, ShieldX, Sparkles, FileText, MapPin, Zap, Briefcase,
  ChevronDown, Check, HelpCircle, TriangleAlert, Building2, ShieldCheck, Brain,
  Globe, GraduationCap, Plus, Clock, Calendar, User, ChevronRight, UploadCloud, ArrowRight
} from 'lucide-react';
import { Badge } from './Badge';
import { Button } from './Button';
import { FeedbackModal } from './components/FeedbackModal';
import { COMMON_SKILLS } from '../HR/job-builder/constants';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { useToast } from './context/ToastContext';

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
  salaryMin?: string;
  salaryMax?: string;
}

interface JobApplicationModalProps {
  job: Job;
  onClose: () => void;
  onSuccess: () => void;
}

interface MismatchDetail {
  type: 'education' | 'experience' | 'noticePeriod' | 'workMode' | 'graduationYear' | 'salary' | 'location';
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

async function extractTextFromFile(file: File): Promise<string> {
  // If it's a plain text file, read as text
  if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.readAsText(file);
    });
  }

  // If it's a docx file, use mammoth
  if (file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || file.name.endsWith('.docx')) {
    try {
      const mammothModule: any = await import('mammoth');
      const mammoth = mammothModule.default || mammothModule;
      const arrayBuffer = await file.arrayBuffer();
      const result = await mammoth.extractRawText({ arrayBuffer });
      return result.value || '';
    } catch (e) {
      console.error("Mammoth docx parsing failed, falling back to ASCII:", e);
    }
  }

  // For PDFs or other files, read as binary string and extract text
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const content = reader.result as string;
      let text = '';

      // 1. Try extracting text from PDF parenthesis syntax: (Text)
      const pdfStringMatches = content.match(/\(([^)]+)\)/g);
      if (pdfStringMatches && pdfStringMatches.length > 5) {
        text = pdfStringMatches
          .map(m => {
            // Remove outer parentheses and escape sequences
            let str = m.substring(1, m.length - 1);
            str = str.replace(/\\([0-7]{3})/g, (match, octal) => {
              return String.fromCharCode(parseInt(octal, 8));
            });
            str = str.replace(/\\(.)/g, '$1');
            return str;
          })
          .join(' ');
      }

      // 2. If PDF extraction yielded very little or it's not a PDF, fall back to extracting all clean ASCII words
      if (text.length < 100) {
        // Extract printable ascii character runs of length >= 3
        const asciiMatches = content.match(/[\x20-\x7E]{3,}/g);
        if (asciiMatches) {
          text = asciiMatches.join(' ');
        }
      }

      resolve(text);
    };

    reader.readAsBinaryString(file);
  });
}

function parseResumeText(text: string, filename: string) {
  const lines = text.split(/[\n\r]+/);

  // 1. Extract Email
  const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/;
  const emailMatch = text.match(emailRegex);
  const email = emailMatch ? emailMatch[0] : '';

  // 2. Extract Phone
  const phoneRegex = /(?:\+?\d{1,3}[- ]?)?\(?\d{3}\)?[- ]?\d{3}[- ]?\d{4}\b/;
  const phoneMatch = text.match(phoneRegex);
  const phone = phoneMatch ? phoneMatch[0] : '';

  // Extract LinkedIn
  const linkedinRegex = /(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[a-zA-Z0-9_-]+/i;
  const linkedinMatch = text.match(linkedinRegex);
  const simpleLinkedinRegex = /linkedin\.com\/[a-zA-Z0-9_-]+/i;
  const linkedin = linkedinMatch ? linkedinMatch[0] : (text.match(simpleLinkedinRegex) ? text.match(simpleLinkedinRegex)![0] : '');

  // Extract GitHub / Portfolio
  const githubRegex = /(?:https?:\/\/)?(?:www\.)?github\.com\/[a-zA-Z0-9_-]+/i;
  const githubMatch = text.match(githubRegex);
  const portfolioRegex = /veldurthisanjay\.netlify\.app|[a-zA-Z0-9.-]+\.(?:netlify\.app|vercel\.app|github\.io)\b/i;
  const portfolioMatch = text.match(portfolioRegex);
  const portfolio = githubMatch ? githubMatch[0] : (portfolioMatch ? portfolioMatch[0] : '');

  // 3. Extract Name
  let name = '';
  // Clean up the first chunk and search for capitalized words
  const firstChunk = text.substring(0, 150).trim();
  const nameLines = firstChunk.split(/[\n\r]+/);
  for (const line of nameLines) {
    const cleanLine = line.replace(/[^a-zA-Z\s]/g, '').trim();
    const words = cleanLine.split(/\s+/);
    if (words.length >= 2 && words.length <= 4 && words.every(w => w[0] === w[0]?.toUpperCase())) {
      name = cleanLine;
      break;
    }
  }
  if (!name) {
    name = filename.replace(/\.[^/.]+$/, "").replace(/[-_]/g, ' ');
  }

  // 4. Extract Skills
  const ALL_KNOWN_SKILLS = [
    'Java', 'JavaScript', 'TypeScript', 'Python', 'C++', 'C#', 'PHP', 'Ruby', 'Go', 'Rust', 'Swift', 'Kotlin',
    'HTML', 'CSS', 'Tailwind', 'Bootstrap', 'React', 'React Native', 'Angular', 'Vue', 'Next.js', 'Spring Boot',
    'Hibernate', '.NET', 'ASP.NET', 'Node.js', 'Express', 'Django', 'Flask', 'FastAPI', 'MySQL', 'PostgreSQL',
    'MongoDB', 'Oracle', 'SQL Server', 'SQLite', 'Firebase', 'Firestore', 'DynamoDB', 'Git', 'GitHub', 'Figma',
    'Visual Studio', 'VS Code', 'Android Studio', 'Xcode', 'Docker', 'Kubernetes', 'AWS', 'Azure', 'GCP',
    'Vercel', 'Netlify', 'REST APIs', 'GraphQL', 'MVC', 'Unit Testing', 'Software Testing', 'Google AI Studio',
    'Gemini AI', 'Claude AI', 'Bolt AI', 'Antigravity'
  ];

  const extractedSkills: string[] = [];
  const lowerText = text.toLowerCase();
  for (const skill of ALL_KNOWN_SKILLS) {
    const escaped = skill.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, 'i');
    if (regex.test(lowerText)) {
      extractedSkills.push(skill);
    }
  }

  // 5. Extract Education
  const educationList: any[] = [];
  const eduKeywords = [
    { key: 'Master of Computer Applications', name: 'Master of Computer Applications (MCA)' },
    { key: 'MCA', name: 'Master of Computer Applications (MCA)' },
    { key: 'Bachelor of Science', name: 'Bachelor of Science (B.Sc)' },
    { key: 'B.Sc', name: 'Bachelor of Science (B.Sc)' },
    { key: 'BSc', name: 'Bachelor of Science (B.Sc)' },
    { key: 'Bachelor of Technology', name: 'Bachelor of Technology (B.Tech)' },
    { key: 'B.Tech', name: 'Bachelor of Technology (B.Tech)' },
    { key: 'BTech', name: 'Bachelor of Technology (B.Tech)' },
    { key: 'Bachelor of Computer Applications', name: 'Bachelor of Computer Applications (BCA)' },
    { key: 'BCA', name: 'Bachelor of Computer Applications (BCA)' },
    { key: 'Bachelor of Engineering', name: 'Bachelor of Engineering (B.E.)' },
    { key: 'BE', name: 'Bachelor of Engineering (B.E.)' },
    { key: 'MBA', name: 'Master of Business Administration (MBA)' },
    { key: 'MTech', name: 'Master of Technology (M.Tech)' },
    { key: 'M.Tech', name: 'Master of Technology (M.Tech)' }
  ];

  for (const line of lines) {
    for (const eduKey of eduKeywords) {
      if (line.toUpperCase().includes(eduKey.key.toUpperCase())) {
        const yearMatch = line.match(/\b(20\d{2}|19\d{2})(?:\s*[-–]\s*(20\d{2}|19\d{2}|present))?\b/i);
        const year = yearMatch ? yearMatch[0] : '';

        let school = '';
        const parts = line.split(/[-–|@]/);
        for (const part of parts) {
          const cleanPart = part.trim();
          if (cleanPart &&
            !cleanPart.includes(eduKey.key) &&
            !cleanPart.toLowerCase().includes('master') &&
            !cleanPart.toLowerCase().includes('bachelor') &&
            !cleanPart.match(/\b(20\d{2}|19\d{2})\b/)) {
            school = cleanPart;
            break;
          }
        }
        // Sanitize: strip non-ASCII chars, then check if what remains looks like real words
        if (school) {
          const cleaned = school.replace(/[^\x20-\x7E]/g, '').replace(/\s+/g, ' ').trim();
          const alphaSpace = (cleaned.match(/[a-zA-Z ]/g) || []).length;
          // Accept only if ≥50% of cleaned chars are letters/spaces (real words)
          school = (cleaned.length >= 3 && alphaSpace / cleaned.length >= 0.5) ? cleaned : '';
        }
        if (!school) school = 'Private Institution';

        if (!educationList.some(e => e.degree === eduKey.name)) {
          educationList.push({
            degree: eduKey.name,
            school: school,
            year: year || '2024'
          });
        }
      }
    }
  }

  // 6. Extract Experience
  const experienceList: any[] = [];
  const expKeywords = ['Intern', 'Developer', 'Engineer', 'Manager', 'Analyst', 'Consultant', 'Architect'];
  for (const line of lines) {
    const lineUpper = line.toUpperCase();
    if (expKeywords.some(kw => lineUpper.includes(kw.toUpperCase())) &&
      !lineUpper.includes('PROJECT:') &&
      !lineUpper.includes('TECH STACK:')) {
      const parts = line.split(/[-–@]/);
      if (parts.length >= 2) {
        const title = parts[0].trim();
        let company = parts[1].replace(/\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b.*/gi, '').trim();
        // Sanitize company: strip non-ASCII, keep if ≥50% letters/spaces
        if (company) {
          const cleanedCo = company.replace(/[^\x20-\x7E]/g, '').replace(/\s+/g, ' ').trim();
          const alphaSpaceCo = (cleanedCo.match(/[a-zA-Z ]/g) || []).length;
          company = (cleanedCo.length >= 2 && alphaSpaceCo / cleanedCo.length >= 0.5) ? cleanedCo : '';
        }
        const dateMatch = line.match(/\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s*\d{4}\s*[-–]\s*(?:Present|\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s*\d{4})\b/i);
        const period = dateMatch ? dateMatch[0] : '1 year';

        experienceList.push({
          title,
          company,
          period
        });
      }
    }
  }

  return {
    name,
    email,
    phone,
    linkedin,
    portfolio,
    skills: extractedSkills,
    education: educationList,
    experience: experienceList
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// 1. Logic Engine Hook: useApplyEngine
// ─────────────────────────────────────────────────────────────────────────────
function useApplyEngine(job: Job, user: any, applyForJob: any, updateProfile: any, showToastError: any) {
  const screeningQuestions: ScreeningQuestion[] = job.questions || [];

  // States
  const [isApplying, setIsApplying] = useState(false);
  const [error, setError] = useState('');
  const [knockedOut, setKnockedOut] = useState(false);
  const [knockoutQuestion, setKnockoutQuestion] = useState('');
  const [success, setSuccess] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);

  const [expectedSalary, setExpectedSalary] = useState(user?.expectedSalary || '');
  const [noticePeriod, setNoticePeriod] = useState(user?.noticePeriod || '');
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [coverLetterText, setCoverLetterText] = useState('');
  const [isGeneratingCoverLetter, setIsGeneratingCoverLetter] = useState(false);

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [customResumeName, setCustomResumeName] = useState('');
  const [customResumeFile, setCustomResumeFile] = useState<File | null>(null);
  const [useProfileResume, setUseProfileResume] = useState(!!user?.resume?.resumeFileName || false);

  const [skills, setSkills] = useState<string[]>(user?.resume?.skills || []);
  const [skillInput, setSkillInput] = useState('');

  const userExp = user?.resume?.experience?.[0];
  const [currentJobTitle, setCurrentJobTitle] = useState(userExp?.title || '');
  const [currentCompany, setCurrentCompany] = useState(userExp?.company || '');
  const [educationList, setEducationList] = useState<any[]>(user?.resume?.education || [{ degree: '', school: '', year: '' }]);
  const [yearsOfExp, setYearsOfExp] = useState(user?.resume?.experience?.[0]?.period || '');
  const [isFresher, setIsFresher] = useState(yearsOfExp.toLowerCase().includes('fresher') || !userExp?.company);

  const [currentCTC, setCurrentCTC] = useState(user?.currentSalary || '');
  const [linkedinUrl, setLinkedinUrl] = useState(user?.linkedin || '');
  const [portfolioUrl, setPortfolioUrl] = useState(user?.portfolio || '');
  const [workModePreference, setWorkModePreference] = useState(user?.workModePreference || user?.preferredWorkMode || '');
  const [languageProficiency, setLanguageProficiency] = useState(user?.languageProficiency || 'English');
  const [location, setLocation] = useState(user?.location || '');
  const [willingToRelocate, setWillingToRelocate] = useState(user?.willingToRelocate || false);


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
    const candidateYears = parseInt(yearsOfExp.match(/\d+/)?.[0] || '0', 10);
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
  const isNameMissing = !name.trim() || !phone.trim();
  const isResumeMissing = !useProfileResume && !customResumeFile;
  const isSkillsMissing = skills.length === 0;
  const isEduMissing = educationList.length === 0 || educationList.some(edu => !edu.degree?.trim() || !edu.school?.trim());
  const isExperienceMissing = !isFresher && (!currentJobTitle.trim() || !currentCompany.trim());
  const isSalaryMissing = !expectedSalary.trim() || !currentCTC.trim();
  const isNoticeMissing = !noticePeriod.trim();
  const isWorkModeMissing = !workModePreference.trim();

  const missingScreens = screeningQuestions.map((q, i) =>
    (q.isKnockout && !(answers[i] || '').trim()) ? i : -1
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
        if (job.experience) displayedRequiredExp = job.experience;
        else if (job.experienceLevel) displayedRequiredExp = job.experienceLevel;
        else if (job.experienceMin && job.experienceMax) displayedRequiredExp = `${job.experienceMin}-${job.experienceMax} Years`;
        else if (job.experienceMin) displayedRequiredExp = `${job.experienceMin}+ Years`;
        else displayedRequiredExp = `${minExp} Years`;

        mismatches.push({
          type: 'experience',
          title: 'Minimum Experience Mismatch',
          required: displayedRequiredExp,
          actual: isFresher ? 'Fresher (0 years)' : `${candidateYears} years`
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
        const match = str.match(/\b(19\d{2}|20\d{2})\b/);
        if (match) return parseInt(match[1]);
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
        const cleanJobLoc = job.location.toLowerCase().replace(/[^a-z0-9]/g, '');
        const cleanCandLoc = location.toLowerCase().replace(/[^a-z0-9]/g, '');
        if (cleanJobLoc && cleanCandLoc && !cleanJobLoc.includes(cleanCandLoc) && !cleanCandLoc.includes(cleanJobLoc)) {
          mismatches.push({
            type: 'location',
            title: 'Location Mismatch',
            required: job.location,
            actual: `${location} (Relocation required)`
          });
        }
      }
    }
    return mismatches;
  }, [job, educationList, isFresher, yearsOfExp, noticePeriod, workModePreference, expectedSalary, user, location, willingToRelocate]);


  // AI Cover Letter Generator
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
      } catch (e) {
        console.error('AI Cover Letter failed:', e);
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

    if (!noticePeriod.trim()) {
      setError("Please select your Notice Period.");
      return;
    }
    if (!expectedSalary.trim() || !currentCTC.trim()) {
      setError("Please fill in your Current CTC and Expected CTC.");
      return;
    }

    setIsApplying(true);
    setError('');

    try {
      const finalCoverLetter = coverLetterText.trim();
      const hrId = (job as any).companyId || (job as any).hrId || (job as any).userId || '';

      let customResumeBase64 = '';
      if (!useProfileResume && customResumeFile) {
        try {
          customResumeBase64 = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(customResumeFile);
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = error => reject(error);
          });
        } catch (e) {
          console.error("Failed to read resume file", e);
        }
      }

      const augmentedExperience = isFresher
        ? [{ title: 'Fresher', company: 'Not Applicable', period: '0 yrs', description: 'Available to start immediately' }]
        : (currentJobTitle
          ? [{ title: currentJobTitle, company: currentCompany, period: yearsOfExp, description: 'Core Profile Snapshot' }, ...(user?.resume?.experience?.slice(1) || [])]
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
        if (skills !== user?.resume?.skills || currentJobTitle !== userExp?.title || educationList !== user?.resume?.education) {
          payload.resume = {
            ...user?.resume,
            skills,
            experience: augmentedExperience,
            education: augmentedEducation
          };
        }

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
          ? [{ title: currentJobTitle, company: currentCompany, period: yearsOfExp, description: 'Core Profile Snapshot' }, ...(user?.resume?.experience?.slice(1) || [])]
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
    name, setName,
    phone, setPhone,
    location, setLocation,
    willingToRelocate, setWillingToRelocate,

    customResumeName, setCustomResumeName,
    customResumeFile, setCustomResumeFile,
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
    handleApply
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. Main Dialog Component
// ─────────────────────────────────────────────────────────────────────────────
export function JobApplicationModal({ job, onClose, onSuccess }: JobApplicationModalProps) {
  const navigate = useNavigate();
  const { user, applyForJob, updateProfile } = useAuth();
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

  const engine = useApplyEngine(job, user, applyForJob, updateProfile, showToastError);

  // Ref for direct file upload on entry step
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Multi-step controller
  const [step, setStep] = useState<'entry' | 'resume-upload' | 'flow' | 'eligibility-review'>('entry');
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    screening: true, // Default to first section (screening) open
  });
  const [isAiParsing, setIsAiParsing] = useState(false);
  const [showMatchBreakdown, setShowMatchBreakdown] = useState(false);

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
        engine.setError(`Please answer the mandatory screening question: "${q.text}"`);
        openSection('screening');
        setTimeout(() => {
          document.getElementById('accordion-screening')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100);
        return;
      }
    }

    // 2. Check mandatory fields (Notice Period and CTCs)
    if (engine.isNoticeMissing) {
      engine.setError("Please select your Notice Period.");
      openSection('salary');
      setTimeout(() => {
        document.getElementById('accordion-salary')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100);
      return;
    }
    if (engine.isSalaryMissing) {
      engine.setError("Please fill in your Current CTC and Expected CTC.");
      openSection('salary');
      setTimeout(() => {
        document.getElementById('accordion-salary')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100);
      return;
    }

    // 3. If there are mismatches, show eligibility review screen
    if (engine.ineligibilityMismatches && engine.ineligibilityMismatches.length > 0) {
      setStep('eligibility-review');
    } else {
      // 4. Otherwise, submit immediately
      engine.handleApply();
    }
  };

  // Resume Upload Processing states
  const [parsingStep, setParsingStep] = useState<number>(0); // 0: Idle, 1: Parsing, 2: Extracting, 3: Syncing, 4: Done

  // Scroll visibility for Header and Footer
  const lastScrollY = useRef(0);
  const [showHeaderFooter, setShowHeaderFooter] = useState(true);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const currentScrollY = e.currentTarget.scrollTop;
    const scrollHeight = e.currentTarget.scrollHeight;
    const clientHeight = e.currentTarget.clientHeight;

    const isAtBottom = currentScrollY + clientHeight >= scrollHeight - 10;
    const isAtTop = currentScrollY <= 10;

    if (isAtTop || isAtBottom) {
      setShowHeaderFooter(true);
    } else if (Math.abs(currentScrollY - lastScrollY.current) > 10) {
      if (currentScrollY > lastScrollY.current) {
        setShowHeaderFooter(false);
      } else {
        setShowHeaderFooter(true);
      }
    }
    lastScrollY.current = currentScrollY;
  };

  useEffect(() => {
    setShowHeaderFooter(true);
  }, [step]);

  // Global Verification Page redirect if not approved
  if (user?.role === 'jobseeker' && user.verificationStatus !== 'approved') {
    const isNone = user.verificationStatus === 'none';
    const isPending = user.verificationStatus === 'pending';

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />
        <motion.div initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl p-8 sm:p-10 text-center border border-slate-200 dark:border-slate-800" onClick={e => e.stopPropagation()}>
          {isNone ? (
            <>
              <div className="relative w-20 h-20 mx-auto mb-6">
                <div className="w-20 h-20 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center shadow-lg border border-emerald-100 dark:border-emerald-800/30">
                  <User size={36} />
                </div>
                <div className="absolute bottom-0 right-0 w-7 h-7 bg-emerald-500 text-white rounded-full flex items-center justify-center border-2 border-white dark:border-slate-900 shadow-md">
                  <Check size={14} className="stroke-[3]" />
                </div>
              </div>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-3">Unlock High-Trust Applications</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 leading-relaxed font-medium">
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
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 leading-relaxed font-medium">
                We are currently auditing your profile. Verification is typically completed in under 2 hours. Once verified, this job application will unlock immediately!
              </p>
            </>
          ) : (
            <>
              <div className="relative w-20 h-20 mx-auto mb-6">
                <div className="w-20 h-20 bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 rounded-full flex items-center justify-center shadow-lg border border-red-100 dark:border-red-800/30">
                  <ShieldX size={36} />
                </div>
              </div>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-3">Verification Details Required</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 leading-relaxed font-medium">
                Your verification details could not be approved by our team. Please update your details and resubmit to unlock job applications.
              </p>
            </>
          )}

          {gateCountdown !== null && (
            <div className="mb-6 p-2.5 bg-emerald-50/50 dark:bg-emerald-950/20 rounded-xl border border-emerald-100 dark:border-emerald-900/30 text-xs font-bold text-emerald-600 dark:text-emerald-400 animate-pulse inline-block">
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
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" />
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="relative w-full max-w-sm bg-white dark:bg-slate-900 rounded-3xl shadow-2xl p-8 text-center border border-slate-100 dark:border-slate-800" onClick={e => e.stopPropagation()}>
          <div className="w-16 h-16 rounded-2xl bg-red-50 dark:bg-red-900/20 flex items-center justify-center mx-auto mb-5">
            <ShieldX size={32} className="text-red-500" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Application Closed</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-4 leading-relaxed">Your profile details or answers to knockout screening questions do not meet the minimum mandatory requirements for this role.</p>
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
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" />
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
            <div className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">Match Strength</div>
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

  // File drop handler logic
  const handleFileDrop = async (file: File) => {
    if (file.size > 1024 * 1024) {
      showToastError("File exceeds 1MB. Please compress your resume and try again.");
      return;
    }

    // Instantly transition to the flow screen
    setStep('flow');
    setIsAiParsing(true);
    engine.setUseProfileResume(false);
    engine.setCustomResumeFile(file);
    engine.setCustomResumeName(file.name);

    try {
      // 1. Read file to Base64 Data URL
      const base64Data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = error => reject(error);
      });

      // 2. Extract text client-side (primarily for local keyword scanning / offline fallback)
      const extractedText = await extractTextFromFile(file);
      const localParsed = parseResumeText(extractedText, file.name);

      // Apply local parsed values instantly to feel responsive
      if (localParsed.name) engine.setName(localParsed.name);
      if (localParsed.phone) engine.setPhone(localParsed.phone);
      if (localParsed.linkedin) engine.setLinkedinUrl(localParsed.linkedin);
      if (localParsed.portfolio) engine.setPortfolioUrl(localParsed.portfolio);
      if (localParsed.skills.length > 0) engine.setSkills(localParsed.skills);
      if (localParsed.education.length > 0) engine.setEducationList(localParsed.education);
      if (localParsed.experience.length > 0) {
        const primaryExp = localParsed.experience[0];
        engine.setCurrentJobTitle(primaryExp.title || '');
        engine.setCurrentCompany(primaryExp.company || '');
        engine.setYearsOfExp(primaryExp.period || '1 year');
        engine.setIsFresher(false);
      }

      // 3. Trigger AI refinement using OpenRouter multimodal / document capabilities
      const viteKey = (import.meta as any).env?.VITE_OPENROUTER_API_KEY;
      if (viteKey && viteKey !== 'undefined') {
        const parseWithAI = async () => {
          try {
            const OpenAI = (await import("openai")).default;
            const openai = new OpenAI({
              baseURL: "https://openrouter.ai/api/v1",
              apiKey: viteKey,
              dangerouslyAllowBrowser: true
            });

            const isPDF = file.type === 'application/pdf' || file.name.endsWith('.pdf');
            let contentPayload: any[];

            if (isPDF) {
              // For PDFs, send the base64 URL directly as a document block so Gemini can read it natively
              contentPayload = [
                {
                  type: "text",
                  text: `You are an expert resume parsing AI. Analyze the uploaded resume PDF and extract the profile details:
- Full Name
- Phone number
- Email
- LinkedIn profile URL
- GitHub profile URL or Portfolio URL
- Location (city and state/country if available)
- List of technical skills (e.g. Java, JavaScript, TypeScript, React, Spring Boot, MySQL, etc.)
- Education history (list of objects with: degree, school, year)
- Professional experience history (list of objects with: title, company, period)

Return ONLY a raw JSON object matching the exact structure below (do not wrap in markdown block, do not include any other text):
{
  "name": "...",
  "phone": "...",
  "email": "...",
  "linkedin": "...",
  "portfolio": "...",
  "location": "...",
  "skills": ["...", "..."],
  "education": [{"degree": "...", "school": "...", "year": "..."}],
  "experience": [{"title": "...", "company": "...", "period": "..."}]
}`
                },
                {
                  type: "image_url",
                  image_url: {
                    url: base64Data
                  }
                }
              ];
            } else {
              // For other files, send the extracted raw text
              contentPayload = [
                {
                  type: "text",
                  text: `You are an expert resume parsing AI. Analyze the following resume text and extract the profile details:
- Full Name
- Phone number
- Email
- LinkedIn profile URL
- GitHub profile URL or Portfolio URL
- Location (city and state/country if available)
- List of technical skills
- Education history (list of objects with: degree, school, year)
- Professional experience history (list of objects with: title, company, period)

Resume Text:
${extractedText}

Return ONLY a raw JSON object matching the exact structure below (do not wrap in markdown block, do not include any other text):
{
  "name": "...",
  "phone": "...",
  "email": "...",
  "linkedin": "...",
  "portfolio": "...",
  "location": "...",
  "skills": ["...", "..."],
  "education": [{"degree": "...", "school": "...", "year": "..."}],
  "experience": [{"title": "...", "company": "...", "period": "..."}]
}`
                }
              ];
            }

            const response = await openai.chat.completions.create({
              model: "google/gemini-2.0-flash-001",
              messages: [{ role: "user", content: contentPayload }] as any
            });

            const aiText = response.choices[0].message.content || '';
            const cleanJsonText = aiText.trim().replace(/^```json/, '').replace(/```$/, '').trim();
            const parsed = JSON.parse(cleanJsonText);

            if (parsed.name) engine.setName(parsed.name);
            if (parsed.phone) engine.setPhone(parsed.phone);
            if (parsed.linkedin) engine.setLinkedinUrl(parsed.linkedin);
            if (parsed.portfolio) engine.setPortfolioUrl(parsed.portfolio);
            if (parsed.location) engine.setLocation(parsed.location);
            if (parsed.skills && parsed.skills.length > 0) engine.setSkills(parsed.skills);
            if (parsed.education && parsed.education.length > 0) engine.setEducationList(parsed.education);
            if (parsed.experience && parsed.experience.length > 0) {
              const primaryExp = parsed.experience[0];
              engine.setCurrentJobTitle(primaryExp.title || '');
              engine.setCurrentCompany(primaryExp.company || '');
              engine.setYearsOfExp(primaryExp.period || '1 year');
              engine.setIsFresher(false);
            }
          } catch (e) {
            console.error("AI parsing failed, relying on local extract:", e);
          } finally {
            setIsAiParsing(false);
          }
        };
        parseWithAI();
      } else {
        setIsAiParsing(false);
      }

    } catch (e) {
      console.error("Text extraction failed:", e);
      setIsAiParsing(false);
    }
  };


  const handleSkipToManual = () => {
    if (user?.resume?.resumeFileName) {
      engine.setUseProfileResume(true);
    }
    setStep('flow');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      {/* Backdrop */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" />

      {/* Main modal container */}
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 30 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 20 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="relative w-full max-w-5xl bg-slate-50 dark:bg-slate-950 rounded-3xl shadow-2xl overflow-hidden flex flex-col h-[90vh] border border-slate-200/50 dark:border-slate-800/50"
        onClick={e => e.stopPropagation()}
      >
        {/* Dynamic header ribbon */}
        <AnimatePresence initial={false}>
          {showHeaderFooter && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2, ease: 'easeInOut' }}
              className="relative bg-white dark:bg-slate-900 border-b border-slate-250 dark:border-slate-800 shrink-0 overflow-hidden"
            >
              <div className="p-6">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-indigo-500" />
                <button onClick={onClose} className="absolute top-5 right-5 p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors text-slate-500 dark:text-slate-400">
                  <X size={16} />
                </button>
                <div className="flex items-center gap-1.5 mb-1.5">
                  <Badge className="bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-indigo-200 dark:border-indigo-500/20 px-2 py-0.5 mt-2">
                    <Zap size={11} className="mr-1 inline" fill="currentColor" /> Smart Apply Flow
                  </Badge>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pr-6">
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white leading-tight tracking-tight">{job.title}</h2>
                  <div className="flex items-center gap-3 text-xs sm:text-sm font-semibold text-slate-500 dark:text-slate-400">
                    <span className="flex items-center gap-1 text-slate-700 dark:text-slate-300"><Building2 size={14} /> {job.companyName}</span>
                    {(job.location || job.city) && <span className="flex items-center gap-1"><MapPin size={14} /> {job.location || job.city}</span>}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Dynamic Body content based on step */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 custom-scrollbar" onScroll={handleScroll}>
          <AnimatePresence mode="wait">

            {/* STEP 1: Entry Experience */}
            {step === 'entry' && (
              <motion.div
                key="entry-screen"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="min-h-full flex flex-col justify-center items-center text-center max-w-lg mx-auto py-6"
              >
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-4 shadow-lg shadow-emerald-500/10 border border-emerald-100 dark:border-emerald-900/30">
                  <Brain size={24} className="animate-pulse" />
                </div>

                <h3 className="text-xl font-black text-slate-900 dark:text-white mb-1.5">Smart Apply with AI Auto-Fill</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 leading-relaxed font-medium">
                  Auto-fill your details with your resume using our AI parser to match the recruiter's requirements instantly.
                </p>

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
                    whileHover={{ scale: 1.03, y: -1 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => fileInputRef.current?.click()}
                    className="relative w-full p-[2px] overflow-hidden rounded-full flex items-center justify-center shadow-2xl transition-all duration-300 group cursor-pointer"
                  >
                    {/* Rotating Conic Gradient Border */}
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
                      className="absolute inset-[-150%] bg-[conic-gradient(from_0deg,#10b981,#34d399,#2dd4bf,#84cc16,#10b981)] rounded-full filter blur-[1px]"
                    />
                    {/* Inner Button Content */}
                    <div className="relative z-10 w-full flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-full bg-slate-900 text-white dark:bg-slate-950 border border-slate-800/80">
                      <Sparkles size={15} className="text-emerald-400 animate-pulse" />
                      <div className="flex flex-col items-start text-left">
                        <span className="font-black text-xs uppercase tracking-wider leading-none">AI Auto-Fill</span>
                        <span className="text-[9px] font-medium text-slate-400 tracking-wide mt-0.5">Upload Resume & Fill All Fields</span>
                      </div>
                    </div>
                  </motion.button>

                  <div className="flex justify-center pt-2">
                    <button
                      type="button"
                      onClick={handleSkipToManual}
                      className="text-xs font-bold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white transition-colors flex items-center gap-1 cursor-pointer bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 px-4 py-2 rounded-full border border-slate-250 dark:border-slate-800 shadow-sm"
                    >
                      Or fill details manually <ArrowRight size={12} />
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {step === 'flow' && (

              <motion.div
                key="flow-screen"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-4"
              >
                {/* 3a. Compact Header Bar – Readiness + Match + Action Row */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between shadow-sm relative overflow-hidden gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    {/* Compact SVG progress ring */}
                    <div className="relative w-10 h-10 shrink-0 flex items-center justify-center">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle cx="20" cy="20" r="16" strokeWidth="4" className="stroke-slate-100 dark:stroke-slate-800" fill="transparent" />
                        <circle cx="20" cy="20" r="16" strokeWidth="4" className="stroke-emerald-500 transition-all duration-500" strokeDasharray={2 * Math.PI * 16} strokeDashoffset={2 * Math.PI * 16 * (1 - engine.completionRate / 100)} fill="transparent" strokeLinecap="round" />
                      </svg>
                      <span className="absolute text-[9px] font-black text-slate-850 dark:text-white">{engine.completionRate}%</span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        {engine.completionRate >= 60 ? '✅ Profile Ready' : '⚠️ Profile Incomplete'}
                        <span className="text-slate-400 dark:text-slate-500 font-semibold">({engine.completionRate}%)</span>
                      </p>
                      <p className="text-[10px] text-slate-500 font-medium">
                        {engine.completionRate >= 60 ? 'Eligible to submit' : 'Minimum 60% required to apply'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 flex-wrap">
                    {/* Real-time background parser progress indicator */}
                    {isAiParsing && (
                      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50/50 dark:bg-indigo-950/20 text-xs font-bold text-indigo-650 dark:text-indigo-400 animate-pulse border border-indigo-100/50 dark:border-indigo-900/30">
                        <Sparkles size={13} className="animate-spin text-indigo-500" />
                        <span>AI Refining details...</span>
                      </div>
                    )}

                    {/* Match Insights Trigger */}
                    <button
                      type="button"
                      onClick={() => setShowMatchBreakdown(!showMatchBreakdown)}
                      className={`text-xs font-extrabold flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all border ${showMatchBreakdown
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-500/20'
                        : 'bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-400 border-indigo-100 dark:border-indigo-850'
                        }`}
                    >
                      <Brain size={13} />
                      {showMatchBreakdown ? 'Hide Match Insights' : 'View Match Insights'}
                    </button>
                  </div>
                </div>

                {/* 3a-2. Real-time detailed Match Insights Popover */}
                <AnimatePresence>
                  {showMatchBreakdown && (
                    <motion.div
                      initial={{ height: 0, opacity: 0, y: -10 }}
                      animate={{ height: 'auto', opacity: 1, y: 0 }}
                      exit={{ height: 0, opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="bg-slate-100/55 dark:bg-slate-900/65 border border-slate-250 dark:border-slate-800 rounded-2xl p-5 shadow-inner">
                        <h4 className="text-xs font-black text-slate-850 dark:text-white uppercase tracking-widest mb-3 flex items-center gap-1.5">
                          <Brain size={14} className="text-indigo-500" /> AI Compatibility Breakdown
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {/* Skills Matching */}
                          <div className="bg-white dark:bg-slate-950 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800/80 shadow-sm">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-xs font-bold text-slate-800 dark:text-slate-300">Technical Skills Match</span>
                              <span className="text-[10px] bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 font-extrabold px-1.5 py-0.5 rounded">40% Weight</span>
                            </div>
                            <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                              Matches your skills against core job keywords. Make sure to list all relevant technologies!
                            </p>
                          </div>

                          {/* Experience Scoring */}
                          <div className="bg-white dark:bg-slate-950 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800/80 shadow-sm">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-xs font-bold text-slate-800 dark:text-slate-300">Experience Alignment</span>
                              <span className="text-[10px] bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 font-extrabold px-1.5 py-0.5 rounded">30% Weight</span>
                            </div>
                            <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                              Measures how your total professional years matches the min/max requirements of this job.
                            </p>
                          </div>

                          {/* Title Relevance */}
                          <div className="bg-white dark:bg-slate-950 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800/80 shadow-sm">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-xs font-bold text-slate-800 dark:text-slate-300">Title & Career Relevance</span>
                              <span className="text-[10px] bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 font-extrabold px-1.5 py-0.5 rounded">20% Weight</span>
                            </div>
                            <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                              Compares your current/past role headlines with this title. Indicates structural fit.
                            </p>
                          </div>

                          {/* Screening Questions */}
                          <div className="bg-white dark:bg-slate-950 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800/80 shadow-sm">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-xs font-bold text-slate-800 dark:text-slate-300">Screening Quality</span>
                              <span className="text-[10px] bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 font-extrabold px-1.5 py-0.5 rounded">10% Weight</span>
                            </div>
                            <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                              Assesses completeness and correctness of all answers to recruiter's custom questions.
                            </p>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* 3b. AI Suggestions – compact inline bar */}
                {engine.skillSuggestions.length > 0 && (
                  <div className="p-3 bg-indigo-500/[0.02] dark:bg-indigo-900/[0.05] border border-indigo-150 dark:border-indigo-800/40 rounded-xl flex items-center gap-3 flex-wrap">
                    <div className="flex items-center gap-1.5 shrink-0">
                      <Brain size={12} className="text-indigo-500" />
                      <span className="text-[10px] font-bold text-indigo-950 dark:text-indigo-300">Add missing:</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {engine.skillSuggestions.slice(0, 3).map(skill => (
                        <button
                          type="button"
                          key={skill}
                          onClick={() => engine.setSkills([...engine.skills, skill])}
                          className="px-2 py-1 rounded-lg border border-indigo-100 hover:border-emerald-300 bg-white hover:bg-emerald-50 dark:bg-slate-900 dark:border-slate-800 text-[10px] font-bold text-indigo-700 dark:text-indigo-400 hover:text-emerald-600 transition-all flex items-center gap-0.5 shadow-sm cursor-pointer"
                        >
                          + <strong className="font-extrabold">{skill}</strong>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* 3c. Guided Progress / Requirements List */}
                <div className="space-y-2.5">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">Guided Requirements</h4>

                  {/* 1. Screening Questions Accordion (Moved to top!) */}
                  {job.questions && job.questions.length > 0 && (
                    <div id="accordion-screening" className={`border border-slate-200/60 dark:border-slate-800/80 bg-white dark:bg-slate-900 rounded-2xl overflow-hidden shadow-sm transition-all duration-300 ${openSections.screening && !(engine.answers && Object.keys(engine.answers).length >= job.questions.length) ? 'ring-2 ring-amber-500/20' : ''}`}>
                      <button
                        type="button"
                        onClick={() => toggleSection('screening')}
                        className="w-full flex items-center justify-between p-4 text-left"
                      >
                        <div className="flex items-center gap-3">
                          {/* Circle indicator */}
                          <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border-2 ${engine.answers && Object.keys(engine.answers).length >= job.questions.length
                            ? 'bg-emerald-500 border-emerald-500 text-white'
                            : 'border-amber-500 bg-amber-500/10 text-amber-500 animate-pulse'
                            }`}>
                            {engine.answers && Object.keys(engine.answers).length >= job.questions.length ? <Check size={10} className="stroke-[3]" /> : <TriangleAlert size={10} />}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                              Screening Questions
                              {!(engine.answers && Object.keys(engine.answers).length >= job.questions.length) && (
                                <span className="text-[9px] bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold px-1.5 py-0.5 rounded border border-amber-500/20 animate-pulse">Required</span>
                              )}
                            </p>
                            <p className="text-xs text-slate-500 font-medium mt-0.5">Answer mandatory recruiter requirements</p>
                          </div>
                        </div>
                        <ChevronDown size={16} className={`text-slate-400 transition-transform ${openSections.screening ? 'rotate-180' : ''}`} />
                      </button>

                      {openSections.screening && (
                        <div className="p-4 pt-1 border-t border-slate-100 dark:border-slate-800/80 mt-1 space-y-4">
                          {job.questions.map((q, idx) => (
                            <div key={idx} className="space-y-2 p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-xs font-bold text-slate-800 dark:text-slate-300">{q.text}</span>
                                {q.isKnockout && <Badge className="bg-red-150 text-red-700 border-none text-[8px] uppercase tracking-wider font-extrabold">Mandatory</Badge>}
                              </div>

                              {q.type === 'Yes/No' && (
                                <div className="flex gap-2.5 pt-1">
                                  {['Yes', 'No'].map(opt => (
                                    <button
                                      type="button"
                                      key={opt} onClick={() => engine.setAnswers(prev => ({ ...prev, [idx]: opt }))}
                                      className={`flex-1 py-2 rounded-xl font-bold text-xs transition-all border-2 cursor-pointer ${engine.answers[idx] === opt
                                        ? 'border-emerald-500 bg-emerald-50/20 text-emerald-600 dark:text-emerald-400'
                                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 hover:border-slate-300'
                                        }`}
                                    >
                                      {opt}
                                    </button>
                                  ))}
                                </div>
                              )}
                              {q.type === 'Multiple Choice' && (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                                  {q.options?.map(opt => (
                                    <button
                                      type="button"
                                      key={opt} onClick={() => engine.setAnswers(prev => ({ ...prev, [idx]: opt }))}
                                      className={`p-2.5 text-left rounded-xl font-semibold text-xs transition-all border-2 cursor-pointer ${engine.answers[idx] === opt
                                        ? 'border-emerald-500 bg-emerald-50/20 text-emerald-600 dark:text-emerald-400'
                                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 hover:border-slate-300'
                                        }`}
                                    >
                                      {opt}
                                    </button>
                                  ))}
                                </div>
                              )}
                              {q.type === 'Short Answer' && (
                                <textarea
                                  className="w-full p-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-xl text-xs outline-none"
                                  value={engine.answers[idx] || ''}
                                  onChange={e => engine.setAnswers(prev => ({ ...prev, [idx]: e.target.value }))}
                                  placeholder="Type your response here..."
                                />
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* 2. Career Resume Accordion */}
                  <div id="accordion-resume" className="border border-slate-200/60 dark:border-slate-800/80 bg-white dark:bg-slate-900 rounded-2xl overflow-hidden shadow-sm">
                    <button
                      type="button"
                      onClick={() => toggleSection('resume')}
                      className="w-full flex items-center justify-between p-4 text-left"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border-2 ${!engine.isResumeMissing ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-amber-500 bg-amber-500/10 text-amber-500 animate-pulse'}`}>
                          {!engine.isResumeMissing ? <Check size={10} className="stroke-[3]" /> : <TriangleAlert size={10} />}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            Career Resume
                            {engine.isResumeMissing && (
                              <span className="text-[9px] bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold px-1.5 py-0.5 rounded border border-amber-500/20 animate-pulse">Required</span>
                            )}
                          </p>
                          <p className="text-xs text-slate-500 font-medium mt-0.5">
                            {engine.useProfileResume ? (user?.resume?.resumeFileName || 'Profile resume attached') : engine.customResumeName ? `Custom: ${engine.customResumeName}` : 'Attach a resume (+25%)'}
                          </p>
                        </div>
                      </div>
                      <ChevronDown size={16} className={`text-slate-400 transition-transform ${openSections.resume ? 'rotate-180' : ''}`} />
                    </button>

                    {openSections.resume && (
                      <div className="p-4 pt-1 border-t border-slate-100 dark:border-slate-800/80 mt-1 space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {user?.resume?.resumeFileName && (
                            <button
                              type="button"
                              onClick={() => { engine.setUseProfileResume(true); }}
                              className={`p-3 rounded-xl border-2 text-left transition-all cursor-pointer ${engine.useProfileResume ? 'border-emerald-500 bg-emerald-50/20' : 'border-slate-100 dark:border-slate-800'}`}
                            >
                              <div className="text-xs font-bold text-slate-800 dark:text-slate-300">Use Profile Resume</div>
                              <div className="text-[10px] text-slate-400 mt-1 truncate">{user.resume.resumeFileName}</div>
                            </button>
                          )}
                          <div className={`relative p-3 rounded-xl border-2 text-left transition-all ${!engine.useProfileResume && engine.customResumeName ? 'border-indigo-500 bg-indigo-50/20' : 'border-slate-100 dark:border-slate-800'}`}>
                            <input
                              type="file" accept=".pdf,.doc,.docx" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  if (file.size > 1024 * 1024) {
                                    showToastError("File size exceeds 1MB limit.");
                                    return;
                                  }
                                  engine.setUseProfileResume(false);
                                  engine.setCustomResumeFile(file);
                                  engine.setCustomResumeName(file.name);
                                }
                              }}
                            />
                            <div className="text-xs font-bold text-slate-800 dark:text-slate-300">Upload custom file</div>
                            <div className="text-[10px] text-slate-400 mt-1 truncate">{engine.customResumeName || 'PDF or Word under 1MB'}</div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 3. Core Skills chips Accordion */}
                  <div id="accordion-skills" className="border border-slate-200/60 dark:border-slate-800/80 bg-white dark:bg-slate-900 rounded-2xl overflow-hidden shadow-sm">
                    <button
                      type="button"
                      onClick={() => toggleSection('skills')}
                      className="w-full flex items-center justify-between p-4 text-left"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border-2 ${!engine.isSkillsMissing ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300 text-transparent'}`}>
                          <Check size={10} className="stroke-[3]" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900 dark:text-white">Core Skills</p>
                          <p className="text-xs text-slate-500 font-medium mt-0.5">{!engine.isSkillsMissing ? `${engine.skills.length} skills listed` : 'Add matching skills (+15%)'}</p>
                        </div>
                      </div>
                      <ChevronDown size={16} className={`text-slate-400 transition-transform ${openSections.skills ? 'rotate-180' : ''}`} />
                    </button>

                    {openSections.skills && (
                      <div className="p-4 pt-1 border-t border-slate-100 dark:border-slate-800/80 mt-1 space-y-3">
                        <div className="flex flex-wrap gap-1.5">
                          {engine.skills.map(skill => (
                            <Badge key={skill} className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center gap-1 px-2.5 py-1 text-xs">
                              {skill}
                              <button type="button" onClick={() => engine.removeSkill(skill)} className="p-0.5 text-slate-400 hover:text-red-500 transition-colors cursor-pointer">
                                <X size={10} />
                              </button>
                            </Badge>
                          ))}
                        </div>
                        <div className="relative">
                          <input
                            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-xl text-xs outline-none"
                            value={engine.skillInput}
                            onChange={e => engine.setSkillInput(e.target.value)}
                            onKeyDown={engine.handleAddSkill}
                            placeholder="Type a skill & press Enter..."
                          />
                          {engine.skillInput.trim().length > 0 && engine.skillSuggestions.length > 0 && (
                            <div className="mt-2.5 space-y-1.5">
                              <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block pl-0.5">Suggestions:</span>
                              <div className="flex flex-wrap gap-1.5">
                                {engine.skillSuggestions.map(skill => (
                                  <button
                                    key={skill}
                                    type="button"
                                    onClick={() => {
                                      if (!engine.skills.includes(skill)) {
                                        engine.setSkills([...engine.skills, skill]);
                                      }
                                      engine.setSkillInput('');
                                    }}
                                    className="px-2 py-1 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:hover:bg-indigo-900/60 border border-indigo-100 dark:border-indigo-800/30 text-[10px] font-black text-indigo-700 dark:text-indigo-400 rounded-lg transition-colors cursor-pointer"
                                  >
                                    + {skill}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 4. Experience Level Accordion */}
                  <div id="accordion-exp" className="border border-slate-200/60 dark:border-slate-800/80 bg-white dark:bg-slate-900 rounded-2xl overflow-hidden shadow-sm">
                    <button
                      type="button"
                      onClick={() => toggleSection('exp')}
                      className="w-full flex items-center justify-between p-4 text-left"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border-2 ${!engine.isExperienceMissing ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300 text-transparent'}`}>
                          <Check size={10} className="stroke-[3]" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900 dark:text-white">Experience Level</p>
                          <p className="text-xs text-slate-500 font-medium mt-0.5">{engine.isFresher ? 'Fresher (0 years)' : !engine.isExperienceMissing ? `${engine.currentJobTitle} @ ${engine.currentCompany}` : 'Required professional history (+15%)'}</p>
                        </div>
                      </div>
                      <ChevronDown size={16} className={`text-slate-400 transition-transform ${openSections.exp ? 'rotate-180' : ''}`} />
                    </button>

                    {openSections.exp && (
                      <div className="p-4 pt-1 border-t border-slate-100 dark:border-slate-800/80 mt-1 space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-850 pb-2">
                          <span className="text-xs text-slate-500 font-medium">Work History details</span>
                          <label className="flex items-center gap-1.5 cursor-pointer">
                            <input
                              type="checkbox" checked={engine.isFresher}
                              onChange={(e) => {
                                engine.setIsFresher(e.target.checked);
                                if (e.target.checked) engine.setYearsOfExp('Fresher (0 yrs)');
                              }}
                              className="w-3.5 h-3.5 text-emerald-600 focus:ring-emerald-500 cursor-pointer rounded"
                            />
                            <span className="text-[10px] font-black uppercase text-slate-500 tracking-wider">I am a Fresher</span>
                          </label>
                        </div>

                        {!engine.isFresher && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-[9px] font-bold uppercase text-slate-500 mb-1">Job Title</label>
                              <input className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-lg text-xs outline-none" value={engine.currentJobTitle} onChange={e => engine.setCurrentJobTitle(e.target.value)} placeholder="e.g. Developer" />
                            </div>
                            <div>
                              <label className="block text-[9px] font-bold uppercase text-slate-500 mb-1">Company</label>
                              <input className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-lg text-xs outline-none" value={engine.currentCompany} onChange={e => engine.setCurrentCompany(e.target.value)} placeholder="e.g. Company" />
                            </div>
                          </div>
                        )}

                        <div>
                          <label className="block text-[9px] font-bold uppercase text-slate-500 mb-1">Duration / Experience Level</label>
                          <select
                            className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-lg text-xs outline-none"
                            value={engine.yearsOfExp}
                            onChange={e => {
                              engine.setYearsOfExp(e.target.value);
                              if (e.target.value.includes('Fresher')) engine.setIsFresher(true);
                              else engine.setIsFresher(false);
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
                      </div>
                    )}
                  </div>

                  {/* 5. Education History Accordion */}
                  <div id="accordion-edu" className="border border-slate-200/60 dark:border-slate-800/80 bg-white dark:bg-slate-900 rounded-2xl overflow-hidden shadow-sm">
                    <button
                      type="button"
                      onClick={() => toggleSection('edu')}
                      className="w-full flex items-center justify-between p-4 text-left"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border-2 ${!engine.isEduMissing ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300 text-transparent'}`}>
                          <Check size={10} className="stroke-[3]" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900 dark:text-white">Education History</p>
                          <p className="text-xs text-slate-500 font-medium mt-0.5">{!engine.isEduMissing ? `${engine.educationList[0].degree} @ ${engine.educationList[0].school}` : 'Add academic degrees (+15%)'}</p>
                        </div>
                      </div>
                      <ChevronDown size={16} className={`text-slate-400 transition-transform ${openSections.edu ? 'rotate-180' : ''}`} />
                    </button>

                    {openSections.edu && (
                      <div className="p-4 pt-1 border-t border-slate-100 dark:border-slate-800/80 mt-1 space-y-4">
                        {engine.educationList.map((edu, idx) => (
                          <div key={idx} className="relative p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
                            {engine.educationList.length > 1 && (
                              <button
                                type="button"
                                onClick={() => engine.setEducationList(engine.educationList.filter((_, i) => i !== idx))}
                                className="absolute top-2 right-2 p-1 hover:text-red-500 text-slate-400 transition-colors cursor-pointer"
                              >
                                <X size={14} />
                              </button>
                            )}
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                              <div>
                                <label className="block text-[9px] font-bold uppercase text-slate-500 mb-1">Degree</label>
                                <input className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-lg text-xs outline-none" value={edu.degree || ''} onChange={e => {
                                  const list = [...engine.educationList];
                                  list[idx].degree = e.target.value;
                                  engine.setEducationList(list);
                                }} placeholder="Degree" />
                              </div>
                              <div>
                                <label className="block text-[9px] font-bold uppercase text-slate-500 mb-1">School</label>
                                <input className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-lg text-xs outline-none" value={edu.school || ''} onChange={e => {
                                  const list = [...engine.educationList];
                                  list[idx].school = e.target.value;
                                  engine.setEducationList(list);
                                }} placeholder="Institution" />
                              </div>
                              <div>
                                <label className="block text-[9px] font-bold uppercase text-slate-500 mb-1">Graduation Year</label>
                                <input className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-lg text-xs outline-none" value={edu.year || ''} onChange={e => {
                                  const list = [...engine.educationList];
                                  list[idx].year = e.target.value;
                                  engine.setEducationList(list);
                                }} placeholder="Year" />
                              </div>
                            </div>
                          </div>
                        ))}
                        <div className="flex items-center gap-3 pt-2">
                          <button type="button" onClick={() => engine.setEducationList([...engine.educationList, { degree: '', school: '', year: '' }])} className="text-xs font-bold text-emerald-600 hover:text-emerald-700 cursor-pointer bg-transparent border-none">
                            + Add another degree
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 6. CTC & Notice Period Accordion */}
                  <div id="accordion-salary" className={`border border-slate-200/60 dark:border-slate-800/80 bg-white dark:bg-slate-900 rounded-2xl overflow-hidden shadow-sm transition-all duration-300 ${openSections.salary && (engine.isSalaryMissing || engine.isNoticeMissing) ? 'ring-2 ring-amber-500/20' : ''}`}>
                    <button
                      type="button"
                      onClick={() => toggleSection('salary')}
                      className="w-full flex items-center justify-between p-4 text-left"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border-2 ${!(engine.isSalaryMissing || engine.isNoticeMissing) ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-amber-500 bg-amber-500/10 text-amber-500 animate-pulse'}`}>
                          {!(engine.isSalaryMissing || engine.isNoticeMissing) ? <Check size={10} className="stroke-[3]" /> : <TriangleAlert size={10} />}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            CTC & Notice Period
                            {(engine.isSalaryMissing || engine.isNoticeMissing) && (
                              <span className="text-[9px] bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold px-1.5 py-0.5 rounded border border-amber-500/20 animate-pulse">Required</span>
                            )}
                          </p>
                          <p className="text-xs text-slate-500 font-medium mt-0.5">
                            {!(engine.isSalaryMissing || engine.isNoticeMissing) ? `Notice: ${engine.noticePeriod} • Expected: ₹${engine.expectedSalary} LPA` : 'Notice period and salary range (+10%)'}
                          </p>
                        </div>
                      </div>
                      <ChevronDown size={16} className={`text-slate-400 transition-transform ${openSections.salary ? 'rotate-180' : ''}`} />
                    </button>

                    {openSections.salary && (
                      <div className="p-4 pt-1 border-t border-slate-100 dark:border-slate-800/80 mt-1 space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div>
                            <label className="block text-[9px] font-bold uppercase text-slate-500 mb-1">Current CTC (in Lakhs/Year)</label>
                            <div className="relative flex items-center">
                              <span className="absolute left-2.5 text-xs text-slate-400 font-semibold">₹</span>
                              <input className="w-full pl-6 pr-10 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-lg text-xs outline-none" type="number" value={engine.currentCTC} onChange={e => engine.setCurrentCTC(e.target.value)} placeholder="e.g. 8" />
                              <span className="absolute right-2.5 text-xs text-slate-400 font-bold">LPA</span>
                            </div>
                          </div>
                          <div>
                            <label className="block text-[9px] font-bold uppercase text-slate-500 mb-1">Expected CTC (in Lakhs/Year)</label>
                            <div className="relative flex items-center">
                              <span className="absolute left-2.5 text-xs text-slate-400 font-semibold">₹</span>
                              <input className="w-full pl-6 pr-10 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-lg text-xs outline-none" type="number" value={engine.expectedSalary} onChange={e => engine.setExpectedSalary(e.target.value)} placeholder="e.g. 12" />
                              <span className="absolute right-2.5 text-xs text-slate-400 font-bold">LPA</span>
                            </div>
                          </div>
                          <div>
                            <label className="block text-[9px] font-bold uppercase text-slate-500 mb-1">Notice Period</label>
                            <select className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-lg text-xs outline-none cursor-pointer" value={engine.noticePeriod} onChange={e => engine.setNoticePeriod(e.target.value)}>
                              <option value="">Select</option>
                              <option>Immediate</option>
                              <option>15 Days</option>
                              <option>30 Days</option>
                              <option>60 Days</option>
                              <option>90 Days</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 7. Work Mode preference Accordion */}
                  <div id="accordion-workmode" className="border border-slate-200/60 dark:border-slate-800/80 bg-white dark:bg-slate-900 rounded-2xl overflow-hidden shadow-sm">
                    <button
                      type="button"
                      onClick={() => toggleSection('workmode')}
                      className="w-full flex items-center justify-between p-4 text-left"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border-2 ${!engine.isWorkModeMissing ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300 text-transparent'}`}>
                          <Check size={10} className="stroke-[3]" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900 dark:text-white">Work Preference</p>
                          <p className="text-xs text-slate-500 font-medium mt-0.5">{engine.workModePreference || 'Remote / Hybrid / On-site (+5%)'}</p>
                        </div>
                      </div>
                      <ChevronDown size={16} className={`text-slate-400 transition-transform ${openSections.workmode ? 'rotate-180' : ''}`} />
                    </button>

                    {openSections.workmode && (
                      <div className="p-4 pt-1 border-t border-slate-100 dark:border-slate-800/80 mt-1 space-y-3">
                        <div className="grid grid-cols-3 gap-3">
                          {['Remote', 'Hybrid', 'Onsite'].map(mode => (
                            <button
                              type="button"
                              key={mode} onClick={() => engine.handleSaveWorkMode(mode)}
                              className={`py-2 rounded-xl font-bold text-xs transition-all border-2 cursor-pointer ${engine.workModePreference === mode
                                ? 'border-emerald-500 bg-emerald-50/20 text-emerald-600 dark:text-emerald-400'
                                : 'border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-500 hover:border-slate-200'
                                }`}
                            >
                              {mode}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 8. Cover Letter Accordion (Visually Differentiated Optional Section!) */}
                  <div id="accordion-cover" className="border border-dashed border-slate-200/85 dark:border-slate-800 bg-white/45 dark:bg-slate-900/45 rounded-2xl overflow-hidden shadow-sm transition-all">
                    <button
                      type="button"
                      onClick={() => toggleSection('cover')}
                      className="w-full flex items-center justify-between p-4 text-left"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border-2 ${engine.coverLetterText.trim() ? 'bg-indigo-500 border-indigo-500 text-white' : 'border-dashed border-slate-350 text-transparent'}`}>
                          <Check size={10} className="stroke-[3]" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            Cover Letter
                            <span className="text-[9px] bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-bold px-1.5 py-0.5 rounded border border-slate-200/50 dark:border-slate-700/50">Optional</span>
                          </p>
                          <p className="text-xs text-slate-500 font-medium mt-0.5">{engine.coverLetterText.trim() ? 'Cover letter generated successfully' : 'Provide cover letter details'}</p>
                        </div>
                      </div>
                      <ChevronDown size={16} className={`text-slate-400 transition-transform ${openSections.cover ? 'rotate-180' : ''}`} />
                    </button>

                    {openSections.cover && (
                      <div className="p-4 pt-1 border-t border-slate-100 dark:border-slate-800/80 mt-1 space-y-3">
                        <div className="flex justify-between items-center pb-1">
                          <span className="text-xs text-slate-500 font-medium">Cover letter details</span>
                          <Button
                            size="sm" variant="outline" onClick={engine.generateCoverLetter} loading={engine.isGeneratingCoverLetter}
                            className="h-8 text-[10px] border-indigo-150 bg-indigo-50/10 text-indigo-700 dark:bg-indigo-900/10 dark:text-indigo-400 flex items-center gap-1 font-bold border-none cursor-pointer"
                          >
                            <Brain size={12} className="text-indigo-500" />
                            Auto-Generate AI
                          </Button>
                        </div>
                        <textarea
                          className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-xl text-xs outline-none leading-relaxed min-h-[100px]"
                          value={engine.coverLetterText} onChange={e => engine.setCoverLetterText(e.target.value)}
                          placeholder="Your cover letter..."
                        />
                      </div>
                    )}
                  </div>

                  {/* 9. Contact Identity Accordion (Moved to bottom!) */}
                  <div id="accordion-contact" className="border border-slate-200/60 dark:border-slate-800/80 bg-white dark:bg-slate-900 rounded-2xl overflow-hidden shadow-sm">
                    <button
                      type="button"
                      onClick={() => toggleSection('contact')}
                      className="w-full flex items-center justify-between p-4 text-left"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border-2 ${!engine.isNameMissing ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300 text-transparent'}`}>
                          <Check size={10} className="stroke-[3]" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900 dark:text-white">Contact Identity</p>
                          <p className="text-xs text-slate-500 font-medium mt-0.5">
                            {!engine.isNameMissing ? (
                              <span>
                                {engine.name} • {engine.phone}
                                {engine.location && ` • ${engine.location}`}
                                {engine.linkedinUrl && ' • LinkedIn'}
                                {engine.portfolioUrl && ' • Portfolio'}
                              </span>
                            ) : (
                              'Missing Name or Phone (+15%)'
                            )}
                          </p>
                        </div>
                      </div>
                      <ChevronDown size={16} className={`text-slate-400 transition-transform ${openSections.contact ? 'rotate-180' : ''}`} />
                    </button>

                    {openSections.contact && (
                      <div className="p-4 pt-1 border-t border-slate-100 dark:border-slate-800/80 mt-1">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Full Name</label>
                            <input className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-xl text-xs outline-none" value={engine.name} onChange={e => engine.setName(e.target.value)} />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Phone</label>
                            <input className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-xl text-xs outline-none" value={engine.phone} onChange={e => engine.setPhone(e.target.value)} />
                          </div>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-3">
                          <div>
                            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">LinkedIn Profile</label>
                            <input className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-xl text-xs outline-none" value={engine.linkedinUrl} onChange={e => engine.setLinkedinUrl(e.target.value)} placeholder="linkedin.com/in/username" />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">GitHub / Portfolio URL</label>
                            <input className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-xl text-xs outline-none" value={engine.portfolioUrl} onChange={e => engine.setPortfolioUrl(e.target.value)} placeholder="github.com/username or portfolio.com" />
                          </div>
                        </div>
                        <div className="grid grid-cols-1 gap-4 mt-3">
                          <div>
                            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Current Location</label>
                            <input className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-xl text-xs outline-none" value={engine.location} onChange={e => engine.setLocation(e.target.value)} placeholder="e.g. Bangalore, Karnataka" />
                          </div>
                        </div>

                        {/* Willing to relocate checkbox */}
                        <div className="flex items-center gap-2 mt-4 p-3 bg-slate-50 dark:bg-slate-950/60 rounded-xl border border-slate-200/50 dark:border-slate-800/50">
                          <input
                            type="checkbox"
                            id="willing-relocate"
                            checked={engine.willingToRelocate}
                            onChange={(e) => {
                              engine.setWillingToRelocate(e.target.checked);
                              updateProfile({ willingToRelocate: e.target.checked });
                            }}
                            className="w-4 h-4 text-emerald-600 focus:ring-emerald-500 cursor-pointer rounded"
                          />
                          <label htmlFor="willing-relocate" className="text-xs text-slate-700 dark:text-slate-350 font-bold cursor-pointer select-none">
                            Willing to relocate for this role (suppresses location mismatches)
                          </label>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Spacing element */}
                <div className="h-2"></div>
              </motion.div>
            )}



            {/* STEP 4: Eligibility Review Screen */}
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
                  {engine.ineligibilityMismatches.map((mismatch, idx) => {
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
                              <span className="block text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">{reqLabel}</span>
                              <span className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200">{mismatch.required}</span>
                            </div>
                            <div>
                              <span className="block text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">{actLabel}</span>
                              <span className="text-xs sm:text-sm font-bold text-red-500 dark:text-red-400">{mismatch.actual}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="w-full max-w-md flex flex-col sm:flex-row gap-3 mt-1">
                  <button
                    onClick={engine.handleApply}
                    disabled={engine.isApplying}
                    className="flex-1 py-3.5 border-2 border-slate-250 dark:border-slate-800 text-slate-700 dark:text-slate-350 hover:bg-slate-100 dark:hover:bg-slate-900 font-bold uppercase tracking-widest text-xs rounded-2xl transition-all flex items-center justify-center gap-2"
                  >
                    {engine.isApplying ? 'Applying...' : 'Apply Anyway'}
                  </button>
                  <button
                    onClick={() => {
                      setStep('flow');
                      // Automatically expand the first mismatch card for a low-friction fix
                      const firstMismatch = engine.ineligibilityMismatches[0];
                      if (firstMismatch) {
                        if (firstMismatch.type === 'education') openSection('edu');
                        else if (firstMismatch.type === 'experience') openSection('exp');
                        else if (firstMismatch.type === 'workMode') openSection('workmode');
                        else if (firstMismatch.type === 'noticePeriod' || firstMismatch.type === 'salary') openSection('salary');
                        else if (firstMismatch.type === 'location') openSection('contact');
                      }

                    }}
                    className="flex-1 py-3.5 bg-gradient-to-r from-amber-600 to-orange-500 hover:from-amber-700 hover:to-orange-600 text-white font-bold uppercase tracking-widest text-xs rounded-2xl shadow-xl shadow-orange-500/10 transition-all border-none"
                  >
                    Modify Details
                  </button>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>

        {/* Footer Ribbon with Apply actions */}
        <AnimatePresence initial={false}>
          {step === 'flow' && showHeaderFooter && (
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
                    : <span className="text-amber-500 font-black">⚠ PROFILE COMPLETENESS {engine.completionRate}% / 60%</span>}
                </div>

                <div className="w-full sm:w-auto flex items-center gap-3">
                  {engine.error && (
                    <span className="text-xs text-red-500 font-bold max-w-xs truncate">{engine.error}</span>
                  )}
                  <Button
                    onClick={onApplyClick}
                    disabled={engine.completionRate < 60 || engine.isApplying}
                    loading={engine.isApplying}
                    className={`w-full sm:w-auto rounded-2xl px-14 py-4 text-sm font-black uppercase tracking-wider shadow-lg transition-all ${engine.completionRate >= 60
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/10'
                      : 'bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-600 shadow-none'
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
