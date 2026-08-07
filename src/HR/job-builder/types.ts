export interface JobFormData {
  companyType: string;
  companyName: string;
  companyWebsite: string;
  title: string;
  department: string;
  industry: string;
  experienceLevel: string;
  experienceMin: string;
  experienceMax: string;
  salaryCurrency: string;
  salaryMin: string;
  salaryMax: string;
  type: string;
  workMode: string;
  city: string;
  openings: string;
  shiftTiming: string;
  interviewType: string;
  companyLogo: string;
  jobReferenceId: string;
  externalApplyUrl: string;
  hideContactDetails: boolean;
  contactVisibility?: string;
  joiningTimeline: string;
  interviewSteps: string[];
  languages: { name: string; proficiency: string }[];

  requiredSkills: string[];
  education: string[];
  noticePeriod: string;
  genderPreference: string;
  ageRange: string;

  questions: { type: string, text: string, options?: string[], isKnockout: boolean }[];
  aiScreening: boolean;

  responsibilities: string;
  requirements: string;
  aboutCompany: string;

  contactMethod: string;
  contactEmail: string;
  contactPhone: string;
  deadline: string;
  isUrgent: boolean;
  isWalkIn: boolean;
  walkInAddress: string;
  walkInGoogleMapsLink: string;
  walkInDate: string;
  walkInStartTime: string;
  walkInEndTime: string;
  walkInContactPerson: string;
  walkInContactPhone: string;
  benefits: string[];
  targetGraduationYears: string[];
}

export interface StepProps {
  formData: JobFormData;
  handleInputChange: (field: keyof JobFormData, value: any) => void;
  isGenerating?: boolean;
  generateWithAI?: () => void;
  generateScreeningQuestions?: () => void;
}
