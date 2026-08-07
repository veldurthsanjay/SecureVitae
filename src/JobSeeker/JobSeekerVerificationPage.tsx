import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldCheck, ArrowLeft, ChevronRight, X } from 'lucide-react';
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

  const [formData, setFormData] = useState<VerificationFormData>({
    fullName: prevDetails?.fullName || user?.name || '',
    linkedin: prevDetails?.linkedin || user?.linkedin || '',
    github: prevDetails?.github || user?.github || '',
    portfolio: prevDetails?.portfolio || user?.portfolio || '',
    latestExperience: {
      title: prevDetails?.latestExperience?.title || '',
      company: prevDetails?.latestExperience?.company || '',
      duration: prevDetails?.latestExperience?.duration || '',
      employmentType: prevDetails?.latestExperience?.employmentType || 'Full-time',
      startDate: prevDetails?.latestExperience?.startDate || '',
      endDate: prevDetails?.latestExperience?.endDate || '',
      isCurrentlyWorking: prevDetails?.latestExperience?.isCurrentlyWorking || false,
      isFresher: prevDetails?.latestExperience?.isFresher || false,
      proofImage: prevDetails?.latestExperience?.proofImage || '',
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
  });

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

    setIsSubmitting(true);
    try {
      await submitSeekerVerification({ ...formData, submittedAt: new Date() });
      const applyId = searchParams.get('apply');
      const queryParam = applyId ? `?apply=${applyId}` : '';
      navigate('/jobseeker/waiting' + queryParam);
    } catch (err: any) {
      showToastError('Failed to submit verification: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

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

          <form id="verification-form" onSubmit={handleSubmit} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <PersonalInfoFields formData={formData} setFormData={setFormData} />

              <ExperienceSection
                formData={formData}
                setFormData={setFormData}
                experienceFileName={experienceFileName}
                setExperienceFileName={setExperienceFileName}
                isUploading={isUploadingExperience}
                setIsUploading={setIsUploadingExperience}
                onLightbox={setActiveLightboxImg}
              />

              <CertificationSection
                formData={formData}
                setFormData={setFormData}
                certificationFileName={certificationFileName}
                setCertificationFileName={setCertificationFileName}
                isUploading={isUploadingCertification}
                setIsUploading={setIsUploadingCertification}
                onLightbox={setActiveLightboxImg}
              />
            </div>

            {/* Desktop Submit */}
            <div className="hidden sm:flex pt-6 border-t border-slate-100 dark:border-slate-800 flex-row gap-4 items-center justify-between">
              <p className="text-xs text-slate-400 italic">Fields marked will be locked once submitted.</p>
              <Button
                type="submit"
                loading={isSubmitting}
                disabled={isSubmitting || isUploadingExperience || isUploadingCertification}
                className="w-auto px-10 py-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold uppercase tracking-widest shadow-lg shadow-emerald-500/10 flex items-center justify-center gap-3 transition-all text-sm"
              >
                Submit Professional Verification
                <ChevronRight size={18} />
              </Button>
            </div>
          </form>
        </Card>
      </motion.div>

      {/* Sticky Mobile Submit */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 p-4 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 z-50 shadow-[0_-4px_10px_-2px_rgba(0,0,0,0.1)]">
        <Button
          type="submit"
          form="verification-form"
          loading={isSubmitting}
          disabled={isSubmitting || isUploadingExperience || isUploadingCertification}
          className="w-full py-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold uppercase tracking-widest shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-3 transition-all text-sm"
        >
          Submit Verification
          <ChevronRight size={18} />
        </Button>
      </div>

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
