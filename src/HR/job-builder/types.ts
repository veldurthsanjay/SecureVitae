export interface JobFormData {
  organizationType: string;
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
  benefits: string[];
}

export interface StepProps {
  formData: JobFormData;
  handleInputChange: (field: keyof JobFormData, value: any) => void;
  isGenerating?: boolean;
  generateWithAI?: () => void;
  generateScreeningQuestions?: () => void;
}
