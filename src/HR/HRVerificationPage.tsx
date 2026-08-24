import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldCheck, Building, Mail, UserCheck, Globe, Linkedin, ArrowLeft, Info, AlertTriangle, Check, User, Loader2, ChevronRight, MapPin, ExternalLink, Lock } from 'lucide-react';
import { useAuth, getApiBase } from '../Shared/context/AuthContext';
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

const getCoreCompanyName = (name: string): string => {
  const clean = name.toLowerCase().trim();
  if (!clean) return '';
  const words = clean.split(/[^a-z0-9]+/);
  const suffixes = new Set(['pvtltd', 'pvt', 'ltd', 'inc', 'llc', 'corporation', 'corp', 'solutions', 'co', 'limited', 'private', 'india', 'services', 'tech', 'technology', 'technologies', 'group', 'global']);
  const filtered = words.filter(w => w.length >= 2 && !suffixes.has(w));
  return filtered.length > 0 ? filtered[0] : words[0] || '';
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
    hrRole: user?.companyDetails?.hrRole || 'Human Resource',
    hqAddress: user?.companyDetails?.hqAddress || '',
    ambitionBox: user?.companyDetails?.ambitionBox || ''
  });

  const [logoImage, setLogoImage] = useState(user?.companyDetails?.logoImage || '');
  const [uploadingLogo, setUploadingLogo] = useState(false);

  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isOtpVerifying, setIsOtpVerifying] = useState(false);
  const [workEmailVerified, setWorkEmailVerified] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [lockoutTimeLeft, setLockoutTimeLeft] = useState(0);

  const [step, setStep] = useState(() => {
    const saved = localStorage.getItem('hr_verification_step');
    return saved ? parseInt(saved, 10) : 1;
  });

  useEffect(() => {
    localStorage.setItem('hr_verification_step', step.toString());
  }, [step]);

  const validateStep = (s: number) => {
    if (s === 1) {
      if (!logoImage) return 'Please upload your company logo.';
      if (!String(formData.companyName || '').trim()) return 'Please enter the Company Name.';
      if (!String(formData.cin || '').trim()) return 'Please enter the Corporate Identification Number (CIN).';
      if (!String(formData.hqAddress || '').trim()) return 'Please enter the Office Headquarters Address.';
    }
    if (s === 2) {
      if (!String(formData.website || '').trim()) return 'Please enter the Company Website URL.';
      if (!String(formData.linkedin || '').trim()) return 'Please enter the LinkedIn Company Profile URL.';

      const coreCompany = getCoreCompanyName(formData.companyName);
      if (coreCompany) {
        const websiteUrl = String(formData.website || '').toLowerCase();
        const linkedinUrl = String(formData.linkedin || '').toLowerCase();

        if (!websiteUrl.includes(coreCompany)) {
          return `Security Alert: Official Company Website URL does not contain your Company Name ("${formData.companyName}").`;
        }
        if (!linkedinUrl.includes(coreCompany)) {
          return `Security Alert: Official Company LinkedIn profile URL does not contain your Company Name ("${formData.companyName}").`;
        }
        if (String(formData.ambitionBox || '').trim()) {
          const ambitionBoxUrl = String(formData.ambitionBox || '').toLowerCase();
          if (!ambitionBoxUrl.includes(coreCompany)) {
            return `Security Alert: AmbitionBox Company Profile URL does not contain your Company Name ("${formData.companyName}").`;
          }
        }
      }
    }
    if (s === 3) {
      if (!String(formData.fullName || '').trim()) return 'Please enter your Full Name.';
      if (!String(formData.officialEmail || '').trim()) return 'Please enter the Official Company Email.';
      if (!String(formData.workEmail || '').trim()) return 'Please enter your Work Email.';
      if (!workEmailVerified) return 'Please verify your work email address with the OTP.';
      if (!String(formData.hrRole || '').trim()) return 'Please enter your Job Role.';

      const emailLower = String(formData.workEmail || '').toLowerCase().trim();
      const isDevBypass = ['veldurthsanjay@gmail.com'].includes(emailLower);

      const officialDomain = formData.officialEmail.split('@')[1]?.toLowerCase();
      const workDomain = formData.workEmail.split('@')[1]?.toLowerCase();
      const blockedDomains = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'live.com', 'icloud.com', 'aol.com'];

      if (officialDomain && blockedDomains.includes(officialDomain)) {
        return `Invalid Company Email! You cannot use a free public email provider (@${officialDomain}) for official company registration.`;
      }

      if (!isDevBypass && officialDomain && workDomain && officialDomain !== workDomain) {
        return `Domain Mismatch! Your Work Email must belong to the same company domain as the Official Company Email (@${officialDomain}).`;
      }

      const coreCompany = getCoreCompanyName(formData.companyName);
      if (coreCompany) {
        const emailDomain = formData.officialEmail.toLowerCase().split('@')[1] || '';
        const workEmailDomain = formData.workEmail.toLowerCase().split('@')[1] || '';

        if (!emailDomain.includes(coreCompany)) {
          return `Security Alert: Official Company Email domain (@${emailDomain}) does not contain your Company Name ("${formData.companyName}").`;
        }
        if (!isDevBypass && !workEmailDomain.includes(coreCompany)) {
          return `Security Alert: Your Work Email domain (@${workEmailDomain}) does not contain your Company Name ("${formData.companyName}").`;
        }
      }

      // Name consistency validation
      if (!isDevBypass && formData.fullName.trim() && formData.workEmail.trim()) {
        const localPart = formData.workEmail.split('@')[0]?.toLowerCase() || '';
        const nameParts = formData.fullName.toLowerCase().split(/[^a-z0-9]+/).filter(p => p.length >= 2);
        const hasNameMatch = nameParts.length === 0 || nameParts.some(part => localPart.includes(part));

        if (!hasNameMatch) {
          return `Security Verification Failed: The work email local username ("${localPart}") must contain either your first name or last name (from "${formData.fullName}").`;
        }
      }
    }
    return null;
  };

  const handleNext = () => {
    const error = validateStep(step);
    if (error) {
      showToast(error);
      return;
    }
    setStep(prev => Math.min(prev + 1, 3));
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
          showToast(error);
          return;
        }
      }
      setStep(targetStep);
    }
  };

  useEffect(() => {
    const expiresAt = sessionStorage.getItem('sv_hr_lockout_expires_at');
    if (expiresAt) {
      const remainingMs = parseInt(expiresAt, 10) - Date.now();
      if (remainingMs > 0) {
        setLockoutTimeLeft(Math.ceil(remainingMs / 1000));
      } else {
        sessionStorage.removeItem('sv_hr_lockout_expires_at');
      }
    }
  }, []);

  useEffect(() => {
    let interval: any;
    if (lockoutTimeLeft > 0) {
      interval = setInterval(() => {
        setLockoutTimeLeft((prev) => {
          if (prev <= 1) {
            sessionStorage.removeItem('sv_hr_lockout_expires_at');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [lockoutTimeLeft]);

  useEffect(() => {
    if (cooldown > 0) {
      const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldown]);

  const handleSendOtp = async () => {
    // Run all required field checks first
    if (!formData.fullName?.trim()) {
      showToast('Please enter your Full Name first.');
      return;
    }
    if (!formData.officialEmail?.trim()) {
      showToast('Please enter the Official Company Email first.');
      return;
    }
    if (!formData.workEmail?.trim()) {
      showToast('Please enter a valid work email address.');
      return;
    }
    if (!formData.hrRole?.trim()) {
      showToast('Please enter your Job Role first.');
      return;
    }

    const emailLower = formData.workEmail.toLowerCase().trim();
    const domain = emailLower.split('@')[1];
    
    if (!domain) {
      showToast('Please enter a valid email address.');
      return;
    }

    const isDevBypass = ['admin@securevitae.in'].includes(emailLower);

    const blockedDomains = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'live.com', 'icloud.com', 'aol.com'];

    // Check official email domain
    const officialDomain = formData.officialEmail.split('@')[1]?.toLowerCase();
    if (!isDevBypass && officialDomain && blockedDomains.includes(officialDomain)) {
      showToast(`Invalid Company Email! You cannot use a free public email provider (@${officialDomain}) for official company registration.`);
      return;
    }

    // Check work email domain
    if (!isDevBypass && blockedDomains.includes(domain)) {
      showToast('Personal email addresses are not allowed. Please use your official corporate work email.');
      return;
    }

    // Domain consistency: both emails must share the same domain
    if (!isDevBypass && officialDomain && officialDomain !== domain) {
      showToast(`Domain Mismatch! Your Work Email must belong to the same company domain as the Official Company Email (@${officialDomain}).`);
      return;
    }

    // Company name in domain check
    const coreCompany = getCoreCompanyName(formData.companyName);
    if (!isDevBypass && coreCompany) {
      const officialEmailDomain = formData.officialEmail.toLowerCase().split('@')[1] || '';
      if (!officialEmailDomain.includes(coreCompany)) {
        showToast(`Security Alert: Official Company Email domain (@${officialEmailDomain}) does not contain your Company Name ("${formData.companyName}").`);
        return;
      }
      if (!domain.includes(coreCompany)) {
        showToast(`Security Alert: Your Work Email domain (@${domain}) does not contain your Company Name ("${formData.companyName}").`);
        return;
      }
    }

    // Name consistency: work email username must include first or last name
    const localPart = formData.workEmail.split('@')[0]?.toLowerCase() || '';
    const nameParts = formData.fullName.toLowerCase().split(/[^a-z0-9]+/).filter(p => p.length >= 2);
    const hasNameMatch = nameParts.length === 0 || nameParts.some(part => localPart.includes(part));
    if (!isDevBypass && !hasNameMatch) {
      showToast(`Security Verification Failed: The work email username ("${localPart}") must contain either your first name or last name (from "${formData.fullName}").`);
      return;
    }

    setIsSendingOtp(true);
    try {
      const apiBase = getApiBase();

      const response = await fetch(`${apiBase}/api/send-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.workEmail,
          name: formData.fullName || 'Recruiter',
          otpType: 'recruiter-verification',
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (response.ok && data.success && data.token) {
        sessionStorage.setItem('sv_recruiter_verification_token', data.token);
        setOtpSent(true);
        setOtpCode('');
        setCooldown(60);
        showToast(`Verification code sent to ${formData.workEmail}. Please check your inbox.`, 'success');
      } else {
        showToast(data.error || 'Failed to send OTP. Please check your email address and try again.');
      }
    } catch (err: any) {
      showToast('Failed to send OTP. Please check your email address and try again.');
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleVerifyOtp = async () => {
    setIsOtpVerifying(true);
    const token = sessionStorage.getItem('sv_recruiter_verification_token');
    
    if (!token) {
      showToast('Verification token missing. Please click resend code.');
      setIsOtpVerifying(false);
      return;
    }

    try {
      let isValid = false;

      const apiBase = getApiBase();

        const response = await fetch(`${apiBase}/api/verify-otp`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: formData.workEmail,
            token,
            codeEntered: otpCode,
          }),
        });

        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          showToast(data.error || 'Invalid verification code. Please try again or resend.', 'error');
          if (data.error?.includes('lockout active') || data.error?.includes('Too many failed attempts')) {
            const match = data.error.match(/wait (\d+) minute/);
            const minutes = match ? parseInt(match[1], 10) : 5;
            const expiryTime = Date.now() + minutes * 60 * 1000;
            sessionStorage.setItem('sv_hr_lockout_expires_at', expiryTime.toString());
            setLockoutTimeLeft(minutes * 60);
          }
          setIsOtpVerifying(false);
          return;
        }
        isValid = data.success;

      if (isValid) {
        setWorkEmailVerified(true);
        setOtpSent(false);
        sessionStorage.removeItem('sv_recruiter_verification_token');
        showToast('Corporate email verified successfully!', 'success');
      } else {
        showToast('Invalid verification code. Please try again or resend.', 'error');
      }
    } catch (err) {
      showToast('Failed to verify OTP. Please try again.');
    } finally {
      setIsOtpVerifying(false);
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 1024 * 1024) {
      globalToast('File too large. Maximum size allowed is 1MB.', 'error');
      e.target.value = '';
      return;
    }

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

    if (!workEmailVerified) {
      showToast('Please verify your work email address first.');
      return;
    }

    if (!logoImage) {
      showToast('Please upload a Company Logo.');
      return;
    }

    const officialDomain = formData.officialEmail.split('@')[1]?.toLowerCase();
    const workDomain = formData.workEmail.split('@')[1]?.toLowerCase();
    const emailLower = formData.workEmail.toLowerCase().trim();
    const isDevBypass = ['admin@securevitae.in'].includes(emailLower);
    
    const blockedDomains = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'live.com', 'icloud.com', 'aol.com'];

    if (!formData.hqAddress.trim()) {
      showToast('Please enter the Office Headquarters Address.');
      return;
    }

    // Corporate domain security and name consistency checks
    const coreCompany = getCoreCompanyName(formData.companyName);
    if (coreCompany) {
      const emailDomain = formData.officialEmail.toLowerCase().split('@')[1] || '';
      const workEmailDomain = formData.workEmail.toLowerCase().split('@')[1] || '';
      const websiteUrl = formData.website.toLowerCase();
      const linkedinUrl = formData.linkedin.toLowerCase();

      if (!emailDomain.includes(coreCompany)) {
        showToast(`Security Alert: Official Company Email domain (@${emailDomain}) does not contain your Company Name ("${formData.companyName}").`);
        return;
      }
      if (!isDevBypass && !workEmailDomain.includes(coreCompany)) {
        showToast(`Security Alert: Your Work Email domain (@${workEmailDomain}) does not contain your Company Name ("${formData.companyName}").`);
        return;
      }
      if (!websiteUrl.includes(coreCompany)) {
        showToast(`Security Alert: Official Company Website URL does not contain your Company Name ("${formData.companyName}").`);
        return;
      }
      if (!linkedinUrl.includes(coreCompany)) {
        showToast(`Security Alert: Official Company LinkedIn profile URL does not contain your Company Name ("${formData.companyName}").`);
        return;
      }
      if (formData.ambitionBox.trim()) {
        const ambitionBoxUrl = formData.ambitionBox.toLowerCase();
        if (!ambitionBoxUrl.includes(coreCompany)) {
          showToast(`Security Alert: AmbitionBox Company Profile URL does not contain your Company Name ("${formData.companyName}").`);
          return;
        }
      }
    }

    // Name consistency validation: check if email username matches either first or last name
    if (!isDevBypass && formData.fullName.trim() && formData.workEmail.trim()) {
      const localPart = formData.workEmail.split('@')[0]?.toLowerCase() || '';
      const nameParts = formData.fullName.toLowerCase().split(/[^a-z0-9]+/).filter(p => p.length >= 2);
      const hasNameMatch = nameParts.length === 0 || nameParts.some(part => localPart.includes(part));

      if (!hasNameMatch) {
        showToast(`Security Verification Failed: The work email local username ("${localPart}") must contain either your first name or last name (from "${formData.fullName}").`);
        return;
      }
    }

    if (!isDevBypass && officialDomain && blockedDomains.includes(officialDomain)) {
      showToast(`Invalid Company Email! You cannot use a free public email provider (@${officialDomain}) for official company registration.`);
      return;
    }

    if (!isDevBypass && officialDomain && workDomain && officialDomain !== workDomain) {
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
        logoImage: logoImage,
        hqAddress: formData.hqAddress,
        ambitionBox: formData.ambitionBox
      }, formData.fullName);
      localStorage.removeItem('hr_verification_step');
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
                <p className="text-xs text-slate-505/85 dark:text-slate-400 mt-1 leading-relaxed">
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

          {/* Step Indicator Progress Bar */}
          <div className="mb-10 mt-4 relative px-4 sm:px-6">
            <div className="absolute top-5 left-8 right-8 h-[2px] bg-slate-200 dark:bg-slate-800 -translate-y-1/2 rounded-full z-0" />
            <div
              className="absolute top-5 left-8 h-[2px] bg-emerald-500 -translate-y-1/2 rounded-full z-0 transition-all duration-300"
              style={{ width: `calc(${((step - 1) / 2) * 100}% - ${step === 1 ? 0 : step === 3 ? 64 : 32}px)` }}
            />

            <div className="relative flex justify-between items-center z-10">
              {[
                { number: 1, label: 'Company Profile' },
                { number: 2, label: 'Digital Presence' },
                { number: 3, label: 'Recruiter Details' }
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

          <form id="hr-verification-form" onSubmit={handleSubmit} className="space-y-6">

            {/* Step 1: Company Profile */}
            {step === 1 && (
              <div className="space-y-6 bg-slate-50/50 dark:bg-slate-800/50 p-6 sm:p-8 rounded-3xl border border-slate-100 dark:border-slate-800 text-left">
                <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest border-b border-slate-200 dark:border-slate-800 pb-3 flex items-center gap-2">
                  <span>Step 1: Company Profile Details</span>
                </h3>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch pt-2">
                  {/* Left Side: Company Registration Details (col-span-7) */}
                  <div className="lg:col-span-7 space-y-5 flex flex-col justify-between">
                    {/* Company Name */}
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                        Company Name (Official Registration Name)
                      </label>
                      <div className="relative">
                        <Building className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-505" size={18} />
                        <input
                          required
                          value={formData.companyName}
                          onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                          className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white"
                          placeholder="e.g. Acme Corporation"
                        />
                      </div>
                    </div>

                    {/* CIN */}
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                        Corporate Identification Number (CIN / LLPIN)
                      </label>
                      <div className="relative">
                        <ShieldCheck className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-505" size={18} />
                        <input
                          required
                          value={formData.cin}
                          onChange={(e) => setFormData({ ...formData, cin: e.target.value.toUpperCase() })}
                          className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white uppercase"
                          placeholder="e.g. U74999KA2020PTC123456"
                        />
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Must match your official registration.{" "}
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

                    {/* Office Headquarters Address */}
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                        Office Headquarters Address
                      </label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-3 text-slate-400 dark:text-slate-505" size={18} />
                        <textarea
                          required
                          rows={2}
                          value={formData.hqAddress}
                          onChange={(e) => setFormData({ ...formData, hqAddress: e.target.value })}
                          className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white text-sm"
                          placeholder="e.g. 5th Floor, Tower B, Prestige Tech Park, Bangalore, KA, 560103"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Right Side: Company Brand Image Container (col-span-5) */}
                  <div className="lg:col-span-5 flex flex-col justify-stretch">
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                      Company Brand Image / Logo
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      id="logo-upload"
                      className="hidden"
                      onChange={handleLogoUpload}
                      disabled={uploadingLogo}
                    />
                    
                    <label
                      htmlFor="logo-upload"
                      className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-emerald-500/30 dark:border-emerald-500/20 rounded-2xl bg-white dark:bg-slate-900 p-6 text-center cursor-pointer hover:border-emerald-500 dark:hover:border-emerald-500/50 transition-all shadow-sm min-h-[220px] relative group overflow-hidden"
                    >
                      {logoImage ? (
                        <div className="absolute inset-0 w-full h-full">
                          <img src={logoImage} alt="Uploaded logo" className="w-full h-full object-contain p-2" />
                          <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                            <span className="bg-white/95 dark:bg-slate-900/95 text-slate-900 dark:text-white text-xs font-bold px-4 py-2 rounded-xl shadow-lg">
                              Change Brand Image
                            </span>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center gap-3">
                          <div className="w-16 h-16 rounded-2xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 group-hover:scale-105 transition-transform">
                            <Building size={28} />
                          </div>
                          <div className="space-y-1">
                            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline">
                              Upload Brand Logo File
                            </span>
                            <p className="text-[10px] text-slate-400 leading-normal">
                              PNG, JPG, or GIF up to 1MB.<br />Square format works best.
                            </p>
                          </div>
                        </div>
                      )}
                      {uploadingLogo && (
                        <div className="absolute inset-0 bg-white/85 dark:bg-slate-950/85 flex items-center justify-center z-10">
                          <Loader2 className="animate-spin text-emerald-600" size={24} />
                        </div>
                      )}
                    </label>

                    {logoImage && (
                      <button
                        type="button"
                        onClick={() => setLogoImage('')}
                        className="mt-3 py-2.5 w-full text-xs font-bold text-red-650 dark:text-red-400 bg-red-50 hover:bg-red-100/60 dark:bg-red-950/10 dark:hover:bg-red-950/20 rounded-xl transition-colors border border-red-150 dark:border-red-900/20"
                      >
                        Remove Logo
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Digital Presence */}
            {step === 2 && (
              <div className="space-y-6 bg-slate-50/50 dark:bg-slate-800/50 p-6 sm:p-8 rounded-3xl border border-slate-100 dark:border-slate-800">
                <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest border-b border-slate-200 dark:border-slate-800 pb-3 flex items-center gap-2">
                  <span>Step 2: Digital & Corporate Presence</span>
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Website */}
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                      Official Company Website
                    </label>
                    <div className="relative">
                      <Globe className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-505" size={18} />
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
                      <Linkedin className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-505" size={18} />
                      <input
                        required
                        value={formData.linkedin}
                        onChange={(e) => setFormData({ ...formData, linkedin: e.target.value })}
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white"
                        placeholder="https://linkedin.com/company/yourcompany"
                      />
                    </div>
                  </div>
                </div>

                {/* AmbitionBox Link */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                    AmbitionBox Company Profile URL
                  </label>
                  <div className="relative">
                    <ExternalLink className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-505" size={18} />
                    <input
                      type="url"
                      value={formData.ambitionBox}
                      onChange={(e) => setFormData({ ...formData, ambitionBox: e.target.value })}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white text-sm"
                      placeholder="https://www.ambitionbox.com/reviews/securevitae-reviews"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Recruiter Verification */}
            {step === 3 && (
              <div className="space-y-6 bg-slate-50/50 dark:bg-slate-800/50 p-6 sm:p-8 rounded-3xl border border-slate-100 dark:border-slate-800">
                <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest border-b border-slate-200 dark:border-slate-800 pb-3 flex items-center gap-2">
                  <span>Step 3: Recruiter Verification Details</span>
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Full Name */}
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                      Your Full Name
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-505" size={18} />
                      <input
                        required
                        value={formData.fullName}
                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white"
                        placeholder="e.g. John Doe"
                      />
                    </div>
                  </div>

                  {/* Role */}
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                      Your Job Role
                    </label>
                    <div className="relative">
                      <UserCheck className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-505" size={18} />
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

                <div className="grid grid-cols-1 gap-6">
                  {/* Official Email */}
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                      Official Company Email
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-505" size={18} />
                      <input
                        type="email"
                        required
                        value={formData.officialEmail}
                        onChange={(e) => setFormData({ ...formData, officialEmail: e.target.value })}
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white"
                        placeholder="hr@company.com"
                      />
                    </div>
                  </div>

                  {/* Work Email with OTP verification */}
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                      Your Work Email
                    </label>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={18} />
                        <input
                          type="email"
                          required
                          value={formData.workEmail}
                          onChange={(e) => {
                            setFormData({ ...formData, workEmail: e.target.value });
                            // Reset OTP state if user edits the email
                            if (otpSent && !workEmailVerified) {
                              setOtpSent(false);
                              setOtpCode('');
                            }
                          }}
                          disabled={workEmailVerified || otpSent}
                          className={`w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white ${
                            workEmailVerified ? "border-emerald-500 bg-emerald-50/20 dark:bg-emerald-950/10" : "border-slate-200 dark:border-slate-700"
                          }`}
                          placeholder="yourname@company.com"
                        />
                      </div>
                      {!workEmailVerified && !otpSent && (
                        <Button
                          type="button"
                          disabled={isSendingOtp || cooldown > 0 || !formData.workEmail}
                          onClick={handleSendOtp}
                          className="px-5 rounded-xl border border-slate-200 dark:border-slate-700 font-semibold"
                          variant="outline"
                        >
                          {isSendingOtp ? 'Sending...' : 'Send OTP'}
                        </Button>
                      )}
                    </div>

                    {otpSent && !workEmailVerified && (
                      <motion.div
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-2 mt-1"
                      >
                        <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                          <Mail size={12} className="shrink-0 text-emerald-500" />
                          Code sent to <span className="font-semibold text-slate-700 dark:text-slate-300">{formData.workEmail}</span>.
                          <button
                            type="button"
                            onClick={() => {
                              setOtpSent(false);
                              setOtpCode('');
                              setCooldown(0);
                            }}
                            className="ml-1 text-emerald-600 dark:text-emerald-400 font-bold hover:underline underline-offset-2"
                          >
                            Wrong email? Edit
                          </button>
                        </p>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            maxLength={6}
                            value={otpCode}
                            disabled={lockoutTimeLeft > 0}
                            onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                            className="w-32 text-center py-2 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 font-bold text-lg tracking-widest text-slate-900 dark:text-white disabled:opacity-50"
                            placeholder="------"
                          />
                          <Button
                            type="button"
                            disabled={isOtpVerifying || otpCode.length !== 6 || lockoutTimeLeft > 0}
                            onClick={handleVerifyOtp}
                            className="px-5 rounded-xl font-semibold bg-emerald-600 hover:bg-emerald-700 text-white"
                          >
                            {isOtpVerifying ? 'Verifying...' : 'Verify OTP'}
                          </Button>
                          <Button
                            type="button"
                            disabled={isSendingOtp || cooldown > 0 || lockoutTimeLeft > 0}
                            onClick={handleSendOtp}
                            variant="outline"
                            className="px-4 rounded-xl border border-slate-200 dark:border-slate-700 font-semibold text-sm"
                          >
                            {isSendingOtp ? 'Sending...' : cooldown > 0 ? `Resend (${cooldown}s)` : 'Resend'}
                          </Button>
                        </div>
                        {lockoutTimeLeft > 0 && (
                          <div className="p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-900/30 rounded-xl flex items-center gap-2 max-w-sm mt-2">
                            <Lock size={14} className="text-amber-600 dark:text-amber-400 shrink-0" />
                            <p className="text-xs text-amber-600 dark:text-amber-400 font-semibold">
                              Security Lockout Active: Try again in {Math.floor(lockoutTimeLeft / 60)}m {lockoutTimeLeft % 60}s.
                            </p>
                          </div>
                        )}
                      </motion.div>
                    )}

                    {workEmailVerified && (
                      <p className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1.5 mt-1">
                        <ShieldCheck size={14} /> Corporate work email verified successfully.
                      </p>
                    )}
                    
                    {!workEmailVerified && !otpSent && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        Please verify your professional work email to secure your recruiter verification.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Desktop Navigation Buttons */}
            <div className="hidden sm:flex gap-4 pt-4 border-t border-slate-100 dark:border-slate-800 justify-between">
              {step > 1 ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handlePrev}
                  className="px-6 py-3 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold rounded-xl"
                >
                  Previous
                </Button>
              ) : (
                <div />
              )}
              {step < 3 ? (
                <Button
                  type="button"
                  onClick={handleNext}
                  className="px-8 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-lg shadow-emerald-600/20"
                >
                  Continue
                </Button>
              ) : (
                <Button
                  type="submit"
                  variant="primary"
                  className="px-8 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-lg shadow-emerald-600/20"
                >
                  Submit Verification
                </Button>
              )}
            </div>

          </form>
        </Card>
      </motion.div>

      {/* Sticky Mobile Submit Bar */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 p-4 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 z-50 shadow-[0_-4px_10px_-2px_rgba(0,0,0,0.1)] flex gap-2">
        {step > 1 && (
          <Button
            type="button"
            variant="outline"
            onClick={handlePrev}
            className="flex-1 py-4 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold uppercase tracking-widest rounded-xl text-sm"
          >
            Back
          </Button>
        )}
        {step < 3 ? (
          <Button
            type="button"
            onClick={handleNext}
            className="flex-1 py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold uppercase tracking-widest rounded-xl shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-3 transition-all text-sm"
          >
            Continue
            <ChevronRight size={18} />
          </Button>
        ) : (
          <Button
            type="submit"
            form="hr-verification-form"
            variant="primary"
            className="flex-1 py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold uppercase tracking-widest rounded-xl shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-3 transition-all text-sm"
          >
            Submit
            <ChevronRight size={18} />
          </Button>
        )}
      </div>
    </div>
  );
}
