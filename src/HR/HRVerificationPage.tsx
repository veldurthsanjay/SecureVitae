import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldCheck, Building, Mail, UserCheck, Globe, Linkedin, ArrowLeft, Info, AlertTriangle, Check, User, Loader2, ChevronRight } from 'lucide-react';
import { useAuth } from '../Shared/context/AuthContext';
import { useToast } from '../Shared/context/ToastContext';
import { Button } from '../Shared/Button';
import { Card } from '../Shared/Card';
import { uploadFile } from '../Shared/lib/cloudinaryService';

const compressAndResizeImage = (file: File, maxWidth: number, maxHeight: number): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context not available'));
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
        resolve(dataUrl);
      };
      img.onerror = (err) => reject(err);
    };
    reader.onerror = (err) => reject(err);
  });
};

export default function HRVerificationPage() {
  const { submitVerification, logout, user } = useAuth();
  const { toast: globalToast } = useToast();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: user?.name || '',
    companyName: user?.companyDetails?.companyName || '',
    cin: user?.companyDetails?.cin || '',
    officialEmail: user?.companyDetails?.officialEmail || '',
    workEmail: user?.email || '',
    website: user?.companyDetails?.website || '',
    linkedin: user?.companyDetails?.linkedin || '',
    hrRole: user?.companyDetails?.hrRole || 'Human Resource'
  });

  const [logoImage, setLogoImage] = useState(user?.companyDetails?.logoImage || '');
  const [uploadingLogo, setUploadingLogo] = useState(false);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingLogo(true);
    try {
      const base64 = await compressAndResizeImage(file, 200, 200);
      const url = await uploadFile(base64);
      setLogoImage(url);
      globalToast('Logo uploaded successfully!', 'success');
    } catch (err: any) {
      globalToast('Failed to upload logo: ' + err.message, 'error');
    } finally {
      setUploadingLogo(false);
    }
  };

  const showToast = (text: string, type: 'error' | 'success' = 'error') => {
    globalToast(text, type);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!logoImage) {
      showToast('Please upload a Company Logo.');
      return;
    }

    const officialDomain = formData.officialEmail.split('@')[1]?.toLowerCase();
    const workDomain = formData.workEmail.split('@')[1]?.toLowerCase();
    
    const blockedDomains = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'live.com', 'icloud.com', 'aol.com'];

    if (officialDomain && blockedDomains.includes(officialDomain)) {
      showToast(`Invalid Company Email! You cannot use a free public email provider (@${officialDomain}) for official company registration.`);
      return;
    }

    if (officialDomain && workDomain && officialDomain !== workDomain) {
      showToast(`Domain Mismatch! Your Work Email must belong to the same company domain as the Official Company Email (@${officialDomain}).`);
      return;
    }

    try {
      await submitVerification({
        companyName: formData.companyName,
        cin: formData.cin,
        officialEmail: formData.officialEmail,
        workEmail: formData.workEmail,
        website: formData.website,
        linkedin: formData.linkedin,
        hrRole: formData.hrRole,
        logoImage: logoImage
      }, formData.fullName);
      navigate('/hr/waiting');
    } catch (err) {
      showToast('Failed to submit verification: ' + err.message);
    }
  };

  const handleBackToDashboard = () => {
    navigate('/hr/dashboard');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4 sm:p-6 lg:p-8 transition-colors duration-200">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-5xl"
      >

        <div className="mb-8 flex flex-col gap-2">
          <div className="flex items-center sm:items-start gap-4 sm:gap-6 text-left w-full">
            <button
              onClick={handleBackToDashboard}
              className="p-2 mt-1 sm:mt-0 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:border-emerald-200 dark:hover:border-emerald-800/50 transition-all shadow-sm group shrink-0"
              title="Back to Dashboard"
            >
              <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
            </button>

            <div className="flex-1">
              <h1 className="text-xl sm:text-3xl font-bold text-slate-900 dark:text-white flex items-center justify-start gap-2 sm:gap-3 tracking-tight">
                Recruiter Verification
                <ShieldCheck className="text-emerald-600 dark:text-emerald-400 shrink-0" size={24} />
              </h1>
              <p className="text-[11px] sm:text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-xl pr-2">
                Complete verification to unlock SecureVitae recruiter access.
              </p>
            </div>
          </div>
        </div>

        <Card className="px-4 py-5 sm:p-6 lg:p-8 border-t-4 border-t-emerald-500 dark:border-t-emerald-600 bg-white dark:bg-slate-900 transition-colors duration-200">
          
          <div className="mb-8 p-6 bg-emerald-50/50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-800/30 rounded-2xl">
            <div className="flex gap-4 mb-4">
              <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center shrink-0">
                <ShieldCheck size={24} className="text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Why do we request these details?</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  To maintain our <strong>High-Trust Talent Network</strong>, we verify every recruiter's identity. Details like your CIN, Official Website, and Official Email help us prevent fraud and impersonation, protecting both you and our verified candidates.
                </p>
              </div>
            </div>
            
            <div className="hidden sm:grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-emerald-100 dark:border-emerald-800/50 pt-4 relative z-10">
              <div className="space-y-1">
                <p className="text-[10px] font-black text-emerald-600 dark:text-emerald-500 uppercase tracking-widest">Legal Status</p>
                <p className="text-[11px] leading-snug text-slate-600 dark:text-slate-400 font-medium">CIN/LLPIN validates your legal registration and existence.</p>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-black text-emerald-600 dark:text-emerald-500 uppercase tracking-widest">Brand Safety</p>
                <p className="text-[11px] leading-snug text-slate-600 dark:text-slate-400 font-medium">Official emails prevent unauthorized job postings in your name.</p>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-black text-emerald-600 dark:text-emerald-500 uppercase tracking-widest">The Reward</p>
                <p className="text-[11px] leading-snug text-slate-600 dark:text-slate-400 font-medium">Approved jobs get the <strong>Verified Shield</strong>, attracting up to 40% higher quality talent.</p>
              </div>
            </div>

            <div className="mt-4 pt-3 flex items-center gap-2 border-t border-emerald-50/50 border-dashed dark:border-emerald-800/20">
              <Info size={14} className="text-emerald-500" />
              <p className="text-[10px] font-bold text-emerald-600/80 dark:text-emerald-500/80">Your data is encrypted and used strictly for identity verification.</p>
            </div>
          </div>

          <form id="hr-verification-form" onSubmit={handleSubmit} className="space-y-6">

            {/* Company Logo Upload */}
            <div className="space-y-2 border-b border-slate-100 dark:border-slate-800/80 pb-6">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                Company Logo
              </label>
              <div className="flex items-center gap-6">
                <div className="relative w-20 h-20 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 flex items-center justify-center overflow-hidden group shrink-0 shadow-inner">
                  {logoImage ? (
                    <img src={logoImage} alt="Logo Preview" className="w-full h-full object-cover" />
                  ) : (
                    <Building className="text-slate-400 dark:text-slate-500" size={28} />
                  )}
                  {uploadingLogo && (
                    <div className="absolute inset-0 bg-slate-900/60 flex items-center justify-center">
                      <Loader2 className="animate-spin text-white" size={20} />
                    </div>
                  )}
                </div>
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="relative cursor-pointer py-2 px-4 bg-emerald-50 hover:bg-emerald-100/80 dark:bg-emerald-950/40 dark:hover:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 rounded-xl text-xs font-bold transition-all border border-emerald-100 dark:border-emerald-900/30">
                      <span>{logoImage ? 'Change Logo' : 'Upload Logo'}</span>
                      <input 
                        type="file" 
                        accept="image/*" 
                        onChange={handleLogoUpload} 
                        className="hidden" 
                        disabled={uploadingLogo}
                      />
                    </label>
                    {logoImage && (
                      <button
                        type="button"
                        onClick={() => setLogoImage('')}
                        className="py-2 px-4 text-xs font-bold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl border border-transparent hover:border-red-100 dark:hover:border-red-900/20 transition-all"
                      >
                        Remove Logo
                      </button>
                    )}
                  </div>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 leading-normal">
                    JPG or PNG formats. High quality square format works best. Logo will display on all your job listings.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">

              {/* Full Name */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Your Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={18} />
                  <input
                    required
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white"
                    placeholder="e.g. John Doe"
                  />
                </div>
              </div>

              {/* Company Name */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Company Name (Official Registration Name)
                </label>
                <div className="relative">
                  <Building className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={18} />
                  <input
                    required
                    value={formData.companyName}
                    onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white"
                    placeholder="e.g. TechNova Pvt Ltd"
                  />
                </div>
              </div>

              {/* CIN */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Company CIN / LLPIN (for verification)
                </label>
                <div className="relative">
                  <ShieldCheck className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={18} />
                  <input
                    required
                    value={formData.cin}
                    onChange={(e) => setFormData({ ...formData, cin: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white"
                    placeholder="U12345KA2023PTC123456"
                  />
                </div>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
                  Don't know it? 
                  <a 
                    href={`https://www.google.com/search?q=${encodeURIComponent(formData.companyName || 'my company')} CIN LLPIN`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-600 dark:text-emerald-500 font-bold hover:underline"
                  >
                    Search your company on Google ↗
                  </a>
                </p>
              </div>

              {/* Official Email */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Official Company Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={18} />
                  <input
                    type="email"
                    required
                    value={formData.officialEmail}
                    onChange={(e) => setFormData({ ...formData, officialEmail: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white"
                    placeholder="@company.com"
                  />
                </div>
              </div>

              {/* Website */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Official Company Website
                </label>
                <div className="relative">
                  <Globe className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={18} />
                  <input
                    required
                    value={formData.website}
                    onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white"
                    placeholder="https://company.com"
                  />
                </div>
              </div>

              {/* LinkedIn */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Official Company LinkedIn Profile
                </label>
                <div className="relative">
                  <Linkedin className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={18} />
                  <input
                    required
                    value={formData.linkedin}
                    onChange={(e) => setFormData({ ...formData, linkedin: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white"
                    placeholder="https://linkedin.com/company/yourcompany"
                  />
                </div>
              </div>

              {/* Work Email */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Your Work Email (Verified Signup Email)
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={18} />
                  <input
                    type="email"
                    required
                    value={formData.workEmail}
                    disabled
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl outline-none text-slate-500 cursor-not-allowed font-medium"
                    placeholder="yourname@company.com"
                  />
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  This matches your verified signup email. To change it, sign out and register a new account.
                </p>
              </div>

              {/* Role */}
              <div className="space-y-2 sm:col-span-2 lg:col-span-3">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Your Job Role
                </label>
                <div className="relative">
                  <UserCheck className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={18} />
                  <input
                    required
                    value={formData.hrRole}
                    onChange={(e) => setFormData({ ...formData, hrRole: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white"
                    placeholder="e.g. Talent Acquisition Manager"
                  />
                </div>
              </div>

            </div>



            {/* Desktop Submit Button (Hidden on Mobile) */}
            <div className="hidden sm:flex gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
              <Button
                type="submit"
                variant="primary"
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-lg shadow-emerald-600/20"
              >
                Submit Verification
              </Button>
            </div>

          </form>
        </Card>
      </motion.div>

      {/* Sticky Mobile Submit Bar */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 p-4 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 z-50 shadow-[0_-4px_10px_-2px_rgba(0,0,0,0.1)]">
        <Button
          type="submit"
          form="hr-verification-form"
          variant="primary"
          className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold uppercase tracking-widest rounded-xl shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-3 transition-all text-sm"
        >
          Submit Verification
          <ChevronRight size={18} />
        </Button>
      </div>
    </div>
  );
}
