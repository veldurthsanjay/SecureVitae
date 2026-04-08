export interface UserResume {
  summary?: string;
  skills: string[];
  experience: { 
    title: string; 
    company: string; 
    employmentType?: string; 
    location?: string; 
    locationType?: string; 
    skills?: string[]; 
    startDate?: string; 
    endDate?: string; 
    period?: string; 
    description: string 
  }[];
  education: { degree: string; school: string; startDate?: string; completionDate?: string; year?: string }[];
  projects?: { title: string; description: string; link?: string; period?: string; skills?: string[] }[];
  certifications?: { title: string; issuer: string; year?: string; link?: string; fileName?: string; fileBase64?: string }[];
  resumeFileName?: string;
  resumeBase64?: string;
}

export interface UserProfile {
  name: string;
  email: string;
  phone?: string;
  location?: string;
  preferredLocation?: string;
  preferredWorkMode?: 'Remote' | 'Onsite' | 'Hybrid';
  headline?: string;
  linkedin?: string;
  github?: string;
  portfolio?: string;
  expectedSalary?: string;
  currentSalary?: string;
  noticePeriod?: string;
  languageProficiency?: string;
  verifiedFields?: string[];
  resume?: UserResume;
}
