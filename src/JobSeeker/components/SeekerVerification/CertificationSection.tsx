import React from 'react';
import { Award, AlertCircle } from 'lucide-react';
import { VerificationFormData } from './types';
import { ProofUploadZone } from './ProofUploadZone';
import { uploadFile } from '../../../Shared/lib/cloudinaryService';
import { useToast } from '../../../Shared/context/ToastContext';

const inputClass =
  'w-full px-4 py-3 bg-white dark:bg-slate-950 border border-emerald-500/30 dark:border-emerald-500/20 rounded-xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white';

interface CertificationSectionProps {
  formData: VerificationFormData;
  setFormData: React.Dispatch<React.SetStateAction<VerificationFormData>>;
  certificationFileName: string;
  setCertificationFileName: React.Dispatch<React.SetStateAction<string>>;
  isUploading: boolean;
  setIsUploading: React.Dispatch<React.SetStateAction<boolean>>;
  onLightbox: (url: string) => void;
}

export function CertificationSection({
  formData,
  setFormData,
  certificationFileName,
  setCertificationFileName,
  isUploading,
  setIsUploading,
  onLightbox,
}: CertificationSectionProps) {
  const { error: showToastError } = useToast();
  const cert = formData.certification;

  const setCert = (patch: Partial<typeof cert>) =>
    setFormData((prev) => ({ ...prev, certification: { ...prev.certification, ...patch } }));

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showToastError(`File too large: ${Math.round(file.size / (1024 * 1024))}MB. Maximum allowed is 2MB.`);
      e.target.value = '';
      return;
    }

    // PDF/DOCX Document Integrity Check (Tall Wall verification)
    if (file.type === 'application/pdf' || file.name.endsWith('.pdf') || file.name.endsWith('.docx')) {
      try {
        const { extractTextFromFile } = await import('../../../Shared/lib/resumeParser');
        const extractedText = await extractTextFromFile(file);
        
        // 1. Name match (case-insensitive check for candidate legal name words)
        const candidateName = (formData.fullName || '').toLowerCase().trim();
        const candidateWords = candidateName.split(/\s+/).filter(w => w.length > 2);
        
        if (candidateName) {
          const fileTextLower = extractedText.toLowerCase();
          const hasNameMatch = fileTextLower.includes(candidateName) || 
            (candidateWords.length > 0 && candidateWords.every(word => fileTextLower.includes(word)));
          
          if (!hasNameMatch) {
            showToastError(`Integrity Check Failed: Candidate name "${formData.fullName}" was not found inside the uploaded certificate. Please upload your own document.`);
            e.target.value = '';
            return;
          }
        }

        // 2. Certification title or issuer match (case-insensitive)
        const titleName = (cert.title || '').toLowerCase().trim();
        const issuerName = (cert.issuer || '').toLowerCase().trim();
        const titleCleanWords = titleName.split(/\s+/)
          .map(w => w.replace(/[^a-z0-9]/g, ''))
          .filter(w => w.length > 2 && !['and', 'the', 'certificate', 'certification', 'certified'].includes(w));
        
        if (titleName || issuerName) {
          const fileTextLower = extractedText.toLowerCase();
          const hasTitleMatch = titleName && (fileTextLower.includes(titleName) || titleCleanWords.some(word => fileTextLower.includes(word)));
          const hasIssuerMatch = issuerName && fileTextLower.includes(issuerName);
          
          if (!hasTitleMatch && !hasIssuerMatch) {
            showToastError(`Integrity Check Failed: The certificate title "${cert.title}" or organization "${cert.issuer}" was not found in the text of the uploaded file.`);
            e.target.value = '';
            return;
          }
        }
      } catch (err: any) {
        console.error('Certification verification error:', err);
      }
    }

    setCertificationFileName(file.name);
    setIsUploading(true);
    try {
      const url = await uploadFile(file);
      setCert({ proofImage: url });
    } catch (err: any) {
      showToastError('Failed to upload certification proof: ' + err.message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = () => {
    setCert({ proofImage: '' });
    setCertificationFileName('');
    const input = document.getElementById('cert-proof') as HTMLInputElement;
    if (input) input.value = '';
  };

  return (
    <div className="space-y-6 bg-slate-50/50 dark:bg-slate-800/50 p-6 sm:p-8 rounded-3xl border border-slate-100 dark:border-slate-800 md:col-span-2">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1 flex items-center gap-2">
            <Award size={16} className="text-rose-600" /> Top Professional Certification
          </label>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium mt-0.5 ml-7">
            Any professional or online certificate (Coursera, Udemy, LinkedIn Learning, etc.) is accepted.
          </p>
        </div>
        <div className="px-3 py-1 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/50 rounded-lg flex items-center gap-2 w-fit">
          <AlertCircle size={12} className="text-amber-600 dark:text-amber-500" />
          <span className="text-[10px] font-bold text-amber-600 dark:text-amber-500 uppercase tracking-tight">Proof is Mandatory</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch pt-2">
        {/* Left: Fields */}
        <div className="lg:col-span-7 space-y-5 flex flex-col justify-between">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Certification Title</label>
              <input
                required
                placeholder="e.g. AWS Solutions Architect"
                value={cert.title}
                onChange={(e) => setCert({ title: e.target.value })}
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Issuing Organization</label>
              <input
                required
                placeholder="e.g. Amazon Web Services"
                value={cert.issuer}
                onChange={(e) => setCert({ issuer: e.target.value })}
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Issue Date</label>
              <input
                required
                type="date"
                value={cert.issueDate}
                onChange={(e) => setCert({ issueDate: e.target.value })}
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5 relative">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Expiration Date</label>
              <input
                disabled={cert.doesNotExpire}
                required={!cert.doesNotExpire}
                type="date"
                value={cert.expirationDate}
                onChange={(e) => setCert({ expirationDate: e.target.value })}
                className={inputClass + ' disabled:opacity-30 disabled:cursor-not-allowed'}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Credential ID</label>
              <input
                placeholder="e.g. CERT-12345 (Optional)"
                value={cert.credentialId}
                onChange={(e) => setCert({ credentialId: e.target.value })}
                className={inputClass}
              />
            </div>

            <div className="flex items-center gap-3 pt-6 px-2">
              <input
                type="checkbox"
                id="doesNotExpire"
                checked={cert.doesNotExpire}
                onChange={(e) =>
                  setCert({ doesNotExpire: e.target.checked, expirationDate: e.target.checked ? '' : cert.expirationDate })
                }
                className="w-5 h-5 rounded border-slate-300 text-rose-600 focus:ring-rose-500 cursor-pointer"
              />
              <label htmlFor="doesNotExpire" className="text-xs font-bold text-slate-600 dark:text-slate-300 cursor-pointer select-none">
                Does not expire
              </label>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Credential URL</label>
              <input
                type="url"
                placeholder="https://verify.org/id/..."
                value={cert.credentialUrl}
                onChange={(e) => setCert({ credentialUrl: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>
        </div>

        {/* Right: Upload */}
        <div className="lg:col-span-5 flex flex-col justify-stretch">
          <input
            type="file"
            id="cert-proof"
            className="hidden"
            accept=".pdf,.doc,.docx,image/*"
            disabled={isUploading}
            onChange={handleFileChange}
          />
          <ProofUploadZone
            inputId="cert-proof"
            proofImage={cert.proofImage}
            fileName={certificationFileName}
            isUploading={isUploading}
            accentColor="rose"
            emptyLabel="Mandatory Certification Proof"
            emptyHint="PDF, DOC, or Image � Max 2MB"
            imageLoadedLabel="Certification Badge Loaded"
            defaultFileName="Certification_Proof.pdf"
            onDelete={handleDelete}
            onLightbox={onLightbox}
          />
        </div>
      </div>
    </div>
  );
}
