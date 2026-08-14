import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldCheck, ArrowLeft, ChevronRight, X, Check, ChevronLeft, AlertTriangle } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../Shared/context/AuthContext';
import { useToast } from '../Shared/context/ToastContext';
import { Button } from '../Shared/Button';
import { Card } from '../Shared/Card';

import { VerificationFormData } from './components/SeekerVerification/types';
import { TrustBanner } from './components/SeekerVerification/TrustBanner';
import { PersonalInfoFields } from './components/SeekerVerification/PersonalInfoFields';
import { ExperienceSection } from './components/SeekerVerification/ExperienceSection';
import { CertificationSection } from './components/SeekerVerification/CertificationSection';

export default function JobSeekerVerificationPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, submitSeekerVerification } = useAuth();
  const { error: showToastError } = useToast();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploadingExperience, setIsUploadingExperience] = useState(false);
  const [isUploadingCertification, setIsUploadingCertification] = useState(false);
  const [activeLightboxImg, setActiveLightboxImg] = useState<string | null>(null);

  const prevDetails = user?.seekerVerificationDetails;

  const [experienceFileName, setExperienceFileName] = useState(
    prevDetails?.latestExperience?.proofImage ? 'Previously uploaded file' : ''
  );
  const [certificationFileName, setCertificationFileName] = useState(
    prevDetails?.certification?.proofImage ? 'Previously uploaded file' : ''
  );

  const [hasLoadedInitialData, setHasLoadedInitialData] = useState(false);
  const [step, setStep] = useState(1);

  const [formData, setFormData] = useState<VerificationFormData>({
    fullName: '',
    linkedin: '',
    github: '',
    portfolio: '',
    latestExperience: {
      title: '',
      company: '',
      duration: '',
      employmentType: 'Full-time',
      startDate: '',
      endDate: '',
      isCurrentlyWorking: false,
      isFresher: false,
      proofImage: '',
      workEmail: '',
      verificationDocType: 'Experience Letter / Certificate',
      workEmailVerified: false,
    },
    certification: {
      title: '',
      issuer: '',
      issueDate: '',
      expirationDate: '',
      doesNotExpire: false,
      credentialId: '',
      credentialUrl: '',
      proofImage: '',
    },
    consentGiven: false,
  });

  const unmatchedSocials = React.useMemo(() => {
    if (!formData.fullName) return [];

    // Clean and split name into lowercase alphanumeric parts of length >= 3
    const nameParts = formData.fullName.toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .split(/\s+/)
      .filter(part => part.length >= 3);

    if (nameParts.length === 0) return [];

    const unmatched: string[] = [];

    if (formData.linkedin) {
      const cleanLi = formData.linkedin.toLowerCase();
      const matched = nameParts.some(part => cleanLi.includes(part));
      if (!matched) unmatched.push('LinkedIn Profile');
    }

    if (formData.github) {
      const cleanGh = formData.github.toLowerCase();
      const matched = nameParts.some(part => cleanGh.includes(part));
      if (!matched) unmatched.push('GitHub Profile');
    }

    if (formData.portfolio) {
      const cleanPf = formData.portfolio.toLowerCase();
      const matched = nameParts.some(part => cleanPf.includes(part));
      if (!matched) unmatched.push('Portfolio / Website');
    }

    return unmatched;
  }, [formData.fullName, formData.linkedin, formData.github, formData.portfolio]);


  const validateStep = (s: number) => {
    if (s === 1) {
      if (!formData.fullName.trim()) return 'Please enter your full legal name.';
      if (!formData.linkedin.trim() || !formData.linkedin.startsWith('http')) return 'Please enter a valid LinkedIn URL.';
      if (!formData.portfolio.trim() || !formData.portfolio.startsWith('http')) return 'Please enter a valid Portfolio URL.';
    }
    if (s === 2) {
      const exp = formData.latestExperience;
      if (!exp.title.trim()) return exp.isFresher ? 'Please enter your highest degree / qualification.' : 'Please enter your job title.';
      if (!exp.company.trim()) return exp.isFresher ? 'Please enter your institution / university Name.' : 'Please enter your company name.';
      if (!exp.startDate) return 'Please enter the start date.';
      if (!exp.isCurrentlyWorking && !exp.endDate) return exp.isFresher ? 'Please enter completion date.' : 'Please enter end date.';
      if (!exp.workEmail?.trim()) return exp.isFresher ? 'Please enter your student or personal email address.' : 'Please enter your official work email.';
      if (!exp.workEmailVerified) return exp.isFresher ? 'Please verify your student or personal email with the OTP to continue.' : 'Please verify your official work email to continue.';
      if (!exp.proofImage) return 'Please upload proof document.';
    }
    if (s === 3) {
      const cert = formData.certification;
      if (!cert.title.trim()) return 'Please enter certification title.';
      if (!cert.issuer.trim()) return 'Please enter certification issuer.';
      if (!cert.issueDate) return 'Please enter issue date.';
      if (!cert.proofImage) return 'Please upload certification proof document.';
    }
    return null;
  };

  const handleNext = () => {
    const error = validateStep(step);
    if (error) {
      showToastError(error);
      return;
    }
    setStep(prev => Math.min(prev + 1, 4));
  };

  const handlePrev = () => {
    setStep(prev => Math.max(prev - 1, 1));
  };

  const handleStepClick = (targetStep: number) => {
    if (targetStep < step) {
      setStep(targetStep);
    } else {
      for (let i = step; i < targetStep; i++) {
        const error = validateStep(i);
        if (error) {
          showToastError(error);
          return;
        }
      }
      setStep(targetStep);
    }
  };

  React.useEffect(() => {
    // One-time migration: purge old localStorage keys left from previous sessions
    localStorage.removeItem('securevitae_verification_form_data');
    localStorage.removeItem('securevitae_verification_step');

    if (user && !hasLoadedInitialData) {
      const prevDetails = user.seekerVerificationDetails;

      // Try restoring from sessionStorage
      let cachedData = null;
      let cachedStep = null;
      try {
        const savedData = sessionStorage.getItem('securevitae_verification_form_data');
        if (savedData) {
          cachedData = JSON.parse(savedData);
        }
        const savedStep = sessionStorage.getItem('securevitae_verification_step');
        if (savedStep) {
          cachedStep = parseInt(savedStep, 10);
        }
      } catch (e) { }

      if (cachedData) {
        setFormData(cachedData);
        if (cachedStep) {
          setStep(cachedStep);
        }
      } else {
        const initialForm: VerificationFormData = {
          fullName: prevDetails?.fullName || user.name || '',
          linkedin: prevDetails?.linkedin || user.linkedin || '',
          github: prevDetails?.github || user.github || '',
          portfolio: prevDetails?.portfolio || user.portfolio || '',
          latestExperience: {
            title: prevDetails?.latestExperience?.title || (user.resume?.experience?.[0]?.title || user.resume?.education?.[0]?.degree || ''),
            company: prevDetails?.latestExperience?.company || (user.resume?.experience?.[0]?.company || user.resume?.education?.[0]?.school || ''),
            duration: prevDetails?.latestExperience?.duration || (user.resume?.experience?.[0]?.period || user.resume?.education?.[0]?.year || ''),
            employmentType: prevDetails?.latestExperience?.employmentType || (user.resume?.experience?.[0]?.employmentType || 'Full-time'),
            startDate: prevDetails?.latestExperience?.startDate || (user.resume?.experience?.[0]?.startDate || user.resume?.education?.[0]?.startDate || ''),
            endDate: prevDetails?.latestExperience?.endDate || (user.resume?.experience?.[0]?.endDate || user.resume?.education?.[0]?.completionDate || ''),
            isCurrentlyWorking: prevDetails?.latestExperience?.isCurrentlyWorking || (user.resume?.experience?.[0]?.endDate === 'Present' || false),
            isFresher: prevDetails?.latestExperience?.isFresher !== undefined ? prevDetails.latestExperience.isFresher : ((!user.resume?.experience || user.resume?.experience?.length === 0) && (user.resume?.education && user.resume?.education?.length > 0)),
            proofImage: prevDetails?.latestExperience?.proofImage || '',
            workEmail: prevDetails?.latestExperience?.workEmail || '',
            verificationDocType: prevDetails?.latestExperience?.verificationDocType || 'Experience Letter / Certificate',
            workEmailVerified: prevDetails?.latestExperience?.workEmailVerified || false,
          },
          certification: {
            title: prevDetails?.certification?.title || '',
            issuer: prevDetails?.certification?.issuer || '',
            issueDate: prevDetails?.certification?.issueDate || '',
            expirationDate: prevDetails?.certification?.expirationDate || '',
            doesNotExpire: prevDetails?.certification?.doesNotExpire || false,
            credentialId: prevDetails?.certification?.credentialId || '',
            credentialUrl: prevDetails?.certification?.credentialUrl || '',
            proofImage: prevDetails?.certification?.proofImage || '',
          },
          consentGiven: prevDetails?.consentGiven || false,
        };
        setFormData(initialForm);

        if (prevDetails) {
          const step1Valid = prevDetails.fullName?.trim() && prevDetails.linkedin?.trim() && prevDetails.portfolio?.trim();
          const step2Valid = prevDetails.latestExperience?.title?.trim() && prevDetails.latestExperience?.company?.trim() && prevDetails.latestExperience?.proofImage;
          const step3Valid = prevDetails.certification?.title?.trim() && prevDetails.certification?.issuer?.trim() && prevDetails.certification?.proofImage;

          if (!step1Valid) setStep(1);
          else if (!step2Valid) setStep(2);
          else if (!step3Valid) setStep(3);
          else setStep(4);
        } else {
          setStep(1);
        }
      }
      setHasLoadedInitialData(true);
    }
  }, [user, hasLoadedInitialData]);

  React.useEffect(() => {
    if (!hasLoadedInitialData) return;
    try {
      sessionStorage.setItem('securevitae_verification_form_data', JSON.stringify(formData));
      sessionStorage.setItem('securevitae_verification_step', step.toString());
      if (formData.latestExperience.proofImage && !experienceFileName) {
        setExperienceFileName('Proof Document Uploaded');
      }
      if (formData.certification.proofImage && !certificationFileName) {
        setCertificationFileName('Certificate Uploaded');
      }
    } catch (e) { }
  }, [formData, step, hasLoadedInitialData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.linkedin || !formData.portfolio) {
      showToastError('LinkedIn and Portfolio URL are required for professional verification.');
      return;
    }
    if (!formData.latestExperience.proofImage) {
      showToastError(
        'Official proof of your ' +
        (formData.latestExperience.isFresher ? 'Educational Qualification' : 'Latest Experience') +
        ' is MANDATORY. Please upload a document or image to continue.'
      );
      return;
    }
    if (!formData.certification.proofImage) {
      showToastError('Official proof of your Top Professional Certification is MANDATORY. Please upload a relevant document or certificate image.');
      return;
    }
    if (formData.certification.credentialUrl && !formData.certification.credentialUrl.startsWith('http')) {
      showToastError('Please provide a valid Credential URL (starting with http:// or https://).');
      return;
    }
    if (!formData.consentGiven) {
      showToastError('You must agree to the declarations and authorizations to submit.');
      return;
    }

    setIsSubmitting(true);
    try {
      await submitSeekerVerification({ ...formData, submittedAt: new Date() });
      try {
        sessionStorage.removeItem('securevitae_verification_form_data');
        sessionStorage.removeItem('securevitae_verification_step');
      } catch (e) { }
      const applyId = searchParams.get('apply');
      const queryParam = applyId ? `?apply=${applyId}` : '';
      navigate('/jobseeker/waiting' + queryParam);
    } catch (err: any) {
      showToastError('Failed to submit verification: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!user || !hasLoadedInitialData) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs text-slate-500 font-bold uppercase tracking-widest animate-pulse">Loading Verification Profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center p-4 sm:p-6 lg:p-8 pt-6 sm:pt-20 pb-20">
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-4xl"
      >
        {/* Page Header */}
        <div className="mb-8 flex items-center sm:items-start gap-4 sm:gap-6 text-left w-full">
          <button
            onClick={() => {
              const applyId = searchParams.get('apply');
              const queryParam = applyId ? `?apply=${applyId}` : '';
              navigate('/job-seeker/dashboard/dashboard' + queryParam);
            }}
            className="p-2 mt-1 sm:mt-0 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:border-emerald-200 dark:hover:border-emerald-800/50 transition-all shadow-sm group shrink-0"
          >
            <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
          </button>
          <div className="flex-1">
            <h1 className="text-xl sm:text-3xl font-bold text-slate-900 dark:text-white flex items-center justify-start gap-2 sm:gap-3 tracking-tight">
              Professional Verification
              <ShieldCheck className="text-emerald-600 dark:text-emerald-400 shrink-0" size={24} />
            </h1>
            <p className="text-[11px] sm:text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-xl pr-2">
              Verify your professional identity to build trust with top recruiters and unlock verified job opportunities.
            </p>
          </div>
        </div>

        <Card className="px-4 py-6 sm:px-10 sm:py-10 border-slate-200 dark:border-slate-800 shadow-xl bg-white dark:bg-slate-900 rounded-3xl overflow-hidden relative">
          <TrustBanner />

          {/* Step Indicator Progress Bar */}
          <div className="mb-10 relative px-4 sm:px-6">
            <div className="absolute top-5 left-8 right-8 h-[2px] bg-slate-200 dark:bg-slate-800 -translate-y-1/2 rounded-full z-0" />
            <div
              className="absolute top-5 left-8 h-[2px] bg-emerald-500 -translate-y-1/2 rounded-full z-0 transition-all duration-300"
              style={{ width: `calc(${((step - 1) / 3) * 100}% - ${step === 1 ? 0 : step === 4 ? 64 : 32}px)` }}
            />

            <div className="relative flex justify-between items-center z-10">
              {[
                { number: 1, label: 'Identity' },
                { number: 2, label: 'Experience / Edu' },
                { number: 3, label: 'Certification' },
                { number: 4, label: 'Declaration' }
              ].map((s) => (
                <div key={s.number} className="flex flex-col items-center">
                  <button
                    type="button"
                    onClick={() => handleStepClick(s.number)}
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm border-2 transition-all ${step >= s.number
                        ? 'bg-emerald-500 border-emerald-500 text-white shadow-lg shadow-emerald-500/20'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-600'
                      }`}
                  >
                    {step > s.number ? <Check size={16} /> : s.number}
                  </button>
                  <span className={`text-[10px] font-black uppercase tracking-wider mt-2.5 transition-colors hidden sm:block ${step >= s.number ? 'text-slate-800 dark:text-white' : 'text-slate-400 dark:text-slate-600'
                    }`}>
                    {s.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <form id="verification-form" onSubmit={handleSubmit} className="space-y-8">
            {/* Step 1: Personal Info & Identity */}
            {step === 1 && (
              <div className="space-y-6 bg-slate-50/50 dark:bg-slate-800/50 p-6 sm:p-8 rounded-3xl border border-slate-100 dark:border-slate-800">
                <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest border-b border-slate-200 dark:border-slate-800 pb-3 flex items-center gap-2">
                  <span>Step 1: Personal Identity Details</span>
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <PersonalInfoFields formData={formData} setFormData={setFormData} />
                </div>

                {/* Profile Name Alignment Warning shown in-place below fields */}
                {unmatchedSocials.length > 0 && (
                  <div className="p-4 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 rounded-2xl flex items-start gap-3">
                    <AlertTriangle className="text-amber-600 dark:text-amber-500 shrink-0 mt-0.5" size={16} />
                    <div className="text-xs">
                      <p className="font-bold text-amber-850 dark:text-amber-400"> Personal Identity Details</p>
                      <p className="text-amber-750/90 dark:text-amber-550/90 mt-1 leading-relaxed">
                        Your <strong>{unmatchedSocials.join(' and ')}</strong> handle does not contain any part of your legal name (<strong>{formData.fullName}</strong>). Please verify that you have entered your correct personal profile links to ensure a quick and smooth verification.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Step 2: Experience / Education */}
            {step === 2 && (
              <ExperienceSection
                formData={formData}
                setFormData={setFormData}
                experienceFileName={experienceFileName}
                setExperienceFileName={setExperienceFileName}
                isUploading={isUploadingExperience}
                setIsUploading={setIsUploadingExperience}
                onLightbox={setActiveLightboxImg}
              />
            )}

            {/* Step 3: Certification Section */}
            {step === 3 && (
              <CertificationSection
                formData={formData}
                setFormData={setFormData}
                certificationFileName={certificationFileName}
                setCertificationFileName={setCertificationFileName}
                isUploading={isUploadingCertification}
                setIsUploading={setIsUploadingCertification}
                onLightbox={setActiveLightboxImg}
              />
            )}

            {/* Step 4: Declaration & Summary */}
            {step === 4 && (
              <div className="space-y-6 bg-slate-50/50 dark:bg-slate-800/50 p-6 sm:p-8 rounded-3xl border border-slate-100 dark:border-slate-800">
                <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest border-b border-slate-200 dark:border-slate-800 pb-3 flex items-center gap-2">
                  <span>Step 4: Declaration & Authorizations</span>
                </h3>

                {/* Trust Summary */}
                <div className="p-5 bg-white dark:bg-slate-950 border border-slate-200/60 dark:border-slate-850 rounded-2xl space-y-4">
                  <h4 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">Verification Summary Claim</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <p className="text-slate-400 font-medium">Legal Name</p>
                      <p className="font-bold text-slate-800 dark:text-white mt-0.5">{formData.fullName}</p>
                    </div>
                    <div>
                      <p className="text-slate-400 font-medium">LinkedIn Profile</p>
                      <p className="font-bold text-slate-800 dark:text-white mt-0.5 truncate">{formData.linkedin}</p>
                    </div>
                    {formData.github && (
                      <div>
                        <p className="text-slate-400 font-medium">GitHub Profile</p>
                        <p className="font-bold text-slate-800 dark:text-white mt-0.5 truncate">{formData.github}</p>
                      </div>
                    )}
                    {formData.portfolio && (
                      <div>
                        <p className="text-slate-400 font-medium">Portfolio / Website</p>
                        <p className="font-bold text-slate-800 dark:text-white mt-0.5 truncate">{formData.portfolio}</p>
                      </div>
                    )}
                    <div>
                      <p className="text-slate-400 font-medium">{formData.latestExperience.isFresher ? 'Academic Degree' : 'Professional Title'}</p>
                      <p className="font-bold text-slate-800 dark:text-white mt-0.5">
                        {formData.latestExperience.title} {formData.latestExperience.company ? `at ${formData.latestExperience.company}` : ''}
                      </p>
                    </div>
                     {formData.latestExperience.workEmail && (
                       <div>
                         <p className="text-slate-400 font-medium">
                           {formData.latestExperience.isFresher ? 'Student / Personal Email' : 'Official Work Email'}
                         </p>
                         <p className="font-bold text-slate-800 dark:text-white mt-0.5 flex items-center gap-1">
                           <span>{formData.latestExperience.workEmail}</span>
                           {formData.latestExperience.workEmailVerified ? (
                             <span className="text-[9px] bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 px-1.5 py-0.5 rounded font-black uppercase tracking-wider">Verified</span>
                           ) : (
                             <span className="text-[9px] bg-slate-100 dark:bg-slate-900 text-slate-500 px-1.5 py-0.5 rounded font-black uppercase tracking-wider">Unverified</span>
                           )}
                         </p>
                       </div>
                     )}
                    <div>
                      <p className="text-slate-400 font-medium">Certification</p>
                      <p className="font-bold text-slate-800 dark:text-white mt-0.5">
                        {formData.certification.title} ({formData.certification.issuer})
                      </p>
                    </div>
                  </div>
                </div>

                {/* Consent Checkbox */}
                <div className="pt-2 flex items-start gap-3">
                  <input
                    required
                    type="checkbox"
                    id="consentGiven"
                    checked={formData.consentGiven || false}
                    onChange={(e) => setFormData(prev => ({ ...prev, consentGiven: e.target.checked }))}
                    className="w-5 h-5 mt-0.5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer shrink-0"
                  />
                  <label htmlFor="consentGiven" className="text-xs text-slate-500 dark:text-slate-400 cursor-pointer select-none leading-relaxed">
                    I hereby declare that the details and documents uploaded above belong to me and are authentic. I authorize SecureVitae to process this data, perform verification checks on my employment and educational background, and generate a cryptographic verification report.
                  </label>
                </div>
              </div>
            )}

            {/* Navigation Controls */}
            <div className="pt-6 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4 transition-colors duration-200">
              <Button
                type="button"
                variant="outline"
                onClick={handlePrev}
                disabled={step === 1}
                className={`gap-1.5 md:gap-2 rounded-xl px-4 md:px-8 py-2 md:py-3 text-sm md:text-base dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 h-11 md:h-auto ${step === 1 ? "opacity-0 pointer-events-none" : ""
                  }`}
              >
                <ChevronLeft size={18} className="md:w-5 md:h-5" />
                <span className="hidden sm:inline">Back</span>
              </Button>

              <div className="flex flex-col items-center flex-1">
                <span className="text-[10px] md:text-sm font-bold text-slate-400 md:text-slate-500 uppercase tracking-widest whitespace-nowrap">
                  Step {step} <span className="text-slate-300 dark:text-slate-700 mx-1">/</span> 4
                </span>
              </div>

              {step < 4 ? (
                <Button
                  type="button"
                  variant="secondary"
                  className="gap-2 md:gap-3 rounded-xl px-5 md:px-10 py-2 md:py-3.5 shadow-lg shadow-emerald-600/20 text-sm md:text-base h-11 md:h-auto"
                  onClick={handleNext}
                >
                  <span>Continue</span>
                  <ChevronRight size={18} className="md:w-5 md:h-5" />
                </Button>
              ) : (
                <Button
                  type="submit"
                  variant="secondary"
                  className="gap-2 md:gap-3 rounded-xl px-5 md:px-10 py-2 md:py-3.5 shadow-lg shadow-emerald-600/20 text-sm md:text-base h-11 md:h-auto"
                  loading={isSubmitting}
                  disabled={isSubmitting || isUploadingExperience || isUploadingCertification || !formData.consentGiven}
                >
                  <span>Submit Verification</span>
                  <ChevronRight size={18} className="md:w-5 md:h-5" />
                </Button>
              )}
            </div>
          </form>
        </Card>
      </motion.div>



      {/* Lightbox */}
      <AnimatePresence>
        {activeLightboxImg && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveLightboxImg(null)}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative max-w-[90vw] max-h-[85vh] z-10 flex flex-col items-center"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setActiveLightboxImg(null)}
                className="absolute -top-12 right-0 p-2 text-white/70 hover:text-white hover:bg-white/10 rounded-full transition-colors z-20"
              >
                <X size={24} />
              </button>
              <img
                src={activeLightboxImg}
                alt="Document Preview"
                className="max-w-[90vw] max-h-[80vh] object-contain rounded-2xl border border-slate-800 shadow-2xl bg-slate-900"
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
