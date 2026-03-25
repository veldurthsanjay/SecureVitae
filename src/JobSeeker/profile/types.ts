export interface UserResume {
  summary?: string;
  skills: string[];
  experience: { title: string; company: string; startDate?: string; endDate?: string; period?: string; description: string }[];
  education: { degree: string; school: string; startDate?: string; completionDate?: string; year?: string }[];
  projects?: { title: string; description: string; link?: string; period?: string }[];
  certifications?: { title: string; issuer: string; year?: string; link?: string }[];
  resumeFileName?: string;
  resumeBase64?: string;
}

export interface UserProfile {
  name: string;
  email: string;
  phone?: string;
  location?: string;
  headline?: string;
  linkedin?: string;
  github?: string;
  portfolio?: string;
  verifiedFields?: string[];
  resume?: UserResume;
}
