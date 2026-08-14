// Shared TypeScript types for SeekerVerification components

export interface ExperienceFormData {
  title: string;
  company: string;
  duration: string;
  employmentType: string;
  startDate: string;
  endDate: string;
  isCurrentlyWorking: boolean;
  isFresher: boolean;
  proofImage: string;
  workEmail?: string;
  verificationDocType?: string;
  workEmailVerified?: boolean;
}

export interface CertificationFormData {
  title: string;
  issuer: string;
  issueDate: string;
  expirationDate: string;
  doesNotExpire: boolean;
  credentialId: string;
  credentialUrl: string;
  proofImage: string;
}

export interface VerificationFormData {
  fullName: string;
  linkedin: string;
  github: string;
  portfolio: string;
  latestExperience: ExperienceFormData;
  certification: CertificationFormData;
  consentGiven?: boolean;
}
