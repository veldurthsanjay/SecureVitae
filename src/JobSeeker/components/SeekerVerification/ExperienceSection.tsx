import React, { useState } from 'react';
import { Briefcase, AlertCircle, ShieldCheck, Lock } from 'lucide-react';
import { VerificationFormData } from './types';
import { ProofUploadZone } from './ProofUploadZone';
import { uploadFile } from '../../../Shared/lib/cloudinaryService';
import { useToast } from '../../../Shared/context/ToastContext';
import { ROLES } from '../../../Shared/data/searchData';
import { checkIsEmailDisposable, getApiBase } from '../../../Shared/context/AuthContext';

const inputClass =
  'w-full px-4 py-3 bg-white dark:bg-slate-950 border border-emerald-500/30 dark:border-emerald-500/20 rounded-xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white';

const POPULAR_UNIVERSITIES = [
  'Indian Institute of Technology (IIT)',
  'Indian Institute of Management (IIM)',
  'Birla Institute of Technology and Science (BITS)',
  'Delhi University (DU)',
  'Anna University',
  'Visvesvaraya Technological University (VTU)',
  'Mumbai University',
  'Jawaharlal Nehru University (JNU)',
  'Vellore Institute of Technology (VIT)',
  'Stanford University',
  'Harvard University',
  'Massachusetts Institute of Technology (MIT)',
  'University of Oxford',
  'University of Cambridge',
  'Other'
];

const ALL_EDUCATION_OPTIONS = [
  'B.Tech/B.E.', 'BCA', 'B.Sc', 'B.Com', 'B.A', 'B.B.A/ B.M.S', 'B.Arch', 'BS - Bachelor', 'B.Sc. - Bachelor', 'Bachelor of Arts', 'B.A - Bachelor',
  'MCA', 'M.Tech', 'MBA/PGDM', 'MS/M.Sc', 'M.Com', 'M.A', 'LLM', 'CA', 'Medical-MS/MD', 'Post Graduate Diploma',
  'Diploma', 'PhD', 'Any Graduate'
];

interface ExperienceSectionProps {
  formData: VerificationFormData;
  setFormData: React.Dispatch<React.SetStateAction<VerificationFormData>>;
  experienceFileName: string;
  setExperienceFileName: React.Dispatch<React.SetStateAction<string>>;
  isUploading: boolean;
  setIsUploading: React.Dispatch<React.SetStateAction<boolean>>;
  onLightbox: (url: string) => void;
}

export function ExperienceSection({
  formData,
  setFormData,
  experienceFileName,
  setExperienceFileName,
  isUploading,
  setIsUploading,
  onLightbox,
}: ExperienceSectionProps) {
  const { error: showToastError, success: showToastSuccess } = useToast();
  const exp = formData.latestExperience;
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [filteredSuggestions, setFilteredSuggestions] = useState<string[]>([]);

  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [isOtpVerifying, setIsOtpVerifying] = useState(false);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [lockoutTimeLeft, setLockoutTimeLeft] = useState(0);

  const setExp = (patch: Partial<typeof exp>) =>
    setFormData((prev) => ({ ...prev, latestExperience: { ...prev.latestExperience, ...patch } }));

  React.useEffect(() => {
    const expiresAt = sessionStorage.getItem('sv_seeker_lockout_expires_at');
    if (expiresAt) {
      const remainingMs = parseInt(expiresAt, 10) - Date.now();
      if (remainingMs > 0) {
        setLockoutTimeLeft(Math.ceil(remainingMs / 1000));
      } else {
        sessionStorage.removeItem('sv_seeker_lockout_expires_at');
      }
    }
  }, []);

  React.useEffect(() => {
    let interval: any;
    if (lockoutTimeLeft > 0) {
      interval = setInterval(() => {
        setLockoutTimeLeft((prev) => {
          if (prev <= 1) {
            sessionStorage.removeItem('sv_seeker_lockout_expires_at');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [lockoutTimeLeft]);

  React.useEffect(() => {
    if (cooldown === 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const isValidEmail = (email?: string) => {
    if (!email) return false;
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };


  // Known personal / free-tier email providers that are NOT valid corporate work emails
  const PERSONAL_DOMAINS = new Set([
    'gmail.com', 'googlemail.com', 'yahoo.com', 'yahoo.in', 'yahoo.co.in', 'yahoo.co.uk',
    'hotmail.com', 'hotmail.in', 'hotmail.co.uk', 'outlook.com', 'outlook.in',
    'live.com', 'live.in', 'msn.com', 'icloud.com', 'me.com', 'mac.com',
    'aol.com', 'proton.me', 'protonmail.com', 'zoho.com', 'rediffmail.com',
    'ymail.com', 'rocketmail.com', 'inbox.com', 'mail.com', 'email.com',
    'gmx.com', 'gmx.net', 'gmx.de', 'web.de', 'fastmail.com', 'fastmail.fm',
    'tutanota.com', 'tuta.io', 'hushmail.com', 'lavabit.com', 'startmail.com',
    'guerrillamail.com', 'yopmail.com', 'sharklasers.com', 'cock.li',
  ]);

  const handleSendOtp = async () => {
    if (!exp.workEmail || !isValidEmail(exp.workEmail)) {
      showToastError(exp.isFresher ? 'Please enter a valid email address first.' : 'Please enter a valid official work email first.');
      return;
    }

    const emailLower = exp.workEmail.toLowerCase().trim();
    const domain = emailLower.split('@')[1] || '';

    // Allow freshers to bypass domain restrictions
    if (!exp.isFresher) {
      if (PERSONAL_DOMAINS.has(domain)) {
        showToastError('Personal email addresses are not allowed. Please use your official corporate work email (e.g. you@yourcompany.com).');
        return;
      }
    }

    setIsSendingOtp(true);
    try {
      const isDisposable = await checkIsEmailDisposable(exp.workEmail);
      if (isDisposable) {
        showToastError(exp.isFresher 
          ? 'Disposable or temporary email addresses are not allowed. Please use a valid personal or student email.' 
          : 'Disposable or temporary email addresses are not allowed. Please use your official corporate work email.'
        );
        return;
      }
    } catch {
      // If the check itself fails, block as a safe default
      showToastError('Unable to validate email address. Please try again.');
      return;
    } finally {
      setIsSendingOtp(false);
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
          email: exp.workEmail,
          name: formData.fullName || 'Candidate',
          otpType: 'candidate-verification',
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (response.ok && data.success && data.token) {
        sessionStorage.setItem('sv_candidate_verification_token', data.token);
        setOtpSent(true);
        setOtpCode('');
        setCooldown(60);
        showToastSuccess(`Verification code sent to ${exp.workEmail}. Please check your inbox.`);
      } else {
        showToastError(data.error || 'Failed to send OTP. Please check your email address and try again.');
      }
    } catch (err: any) {
      showToastError('Failed to send OTP. Please check your email address and try again.');
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleVerifyOtp = async () => {
    setIsOtpVerifying(true);
    const token = sessionStorage.getItem('sv_candidate_verification_token');
    
    if (!token) {
      showToastError('Verification token missing. Please click resend code.');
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
            email: exp.workEmail,
            token,
            codeEntered: otpCode,
          }),
        });

        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          showToastError(data.error || 'Invalid verification code. Please try again or resend.');
          if (data.error?.includes('lockout active') || data.error?.includes('Too many failed attempts')) {
            const match = data.error.match(/wait (\d+) minute/);
            const minutes = match ? parseInt(match[1], 10) : 5;
            const expiryTime = Date.now() + minutes * 60 * 1000;
            sessionStorage.setItem('sv_seeker_lockout_expires_at', expiryTime.toString());
            setLockoutTimeLeft(minutes * 60);
          }
          setIsOtpVerifying(false);
          return;
        }
        isValid = data.success;

      if (isValid) {
        setExp({ workEmailVerified: true });
        setOtpSent(false);
        sessionStorage.removeItem('sv_candidate_verification_token');
        showToastSuccess('Corporate email verified successfully!');
      } else {
        showToastError('Invalid verification code. Please try again or resend.');
      }
    } catch (err) {
      showToastError('Failed to verify OTP. Please try again.');
    } finally {
      setIsOtpVerifying(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showToastError(`File too large: ${Math.round(file.size / (1024 * 1024))}MB. Maximum allowed is 2MB.`);
      e.target.value = '';
      return;
    }
    setExperienceFileName(file.name);
    setIsUploading(true);
    try {
      const url = await uploadFile(file);
      setExp({ proofImage: url });
    } catch (err: any) {
      showToastError('Failed to upload proof file: ' + err.message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = () => {
    setExp({ proofImage: '' });
    setExperienceFileName('');
    const input = document.getElementById('experience-proof') as HTMLInputElement;
    if (input) input.value = '';
  };

  return (
    <div className="space-y-6 bg-slate-50/50 dark:bg-slate-800/50 p-6 sm:p-8 rounded-3xl border border-slate-100 dark:border-slate-800 md:col-span-2">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full sm:w-auto">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1 flex items-center gap-2">
            <Briefcase size={16} className={exp.isFresher ? 'text-purple-600' : 'text-amber-600'} />
            {exp.isFresher ? 'Educational Verification' : 'Latest Professional Experience'}
          </label>
          <label className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl cursor-pointer hover:border-emerald-400/50 transition-all group">
            <input
              type="checkbox"
              checked={exp.isFresher}
              onChange={() =>
                setExp({ isFresher: !exp.isFresher, title: '', company: '', duration: '', startDate: '', endDate: '', isCurrentlyWorking: false })
              }
              className="w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
            />
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 group-hover:text-emerald-600 transition-colors">
              I am a Fresher
            </span>
          </label>
        </div>
        <div className="px-3 py-1 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/50 rounded-lg flex items-center gap-2 w-fit shrink-0">
          <AlertCircle size={12} className="text-amber-600 dark:text-amber-500" />
          <span className="text-[10px] font-bold text-amber-600 dark:text-amber-500 uppercase tracking-tight">Proof is Mandatory</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch pt-2">
        {/* Left: Fields */}
        <div className="lg:col-span-7 space-y-5 flex flex-col justify-between">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Title / Highest Degree Dropdown */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1 block whitespace-nowrap truncate">
                {exp.isFresher ? 'Highest Degree / Qualification' : 'Job Title'}
              </label>
              {exp.isFresher ? (() => {
                const isCustomDegree = exp.title && !ALL_EDUCATION_OPTIONS.includes(exp.title);
                return (
                  <div className="space-y-2 w-full">
                    <select
                      required
                      value={isCustomDegree ? 'Other' : exp.title}
                      onChange={(e) => {
                        if (e.target.value === 'Other') {
                          setExp({ title: '' });
                        } else {
                          setExp({ title: e.target.value });
                        }
                      }}
                      className={inputClass + ' appearance-none'}
                    >
                      <option value="">Select Qualification...</option>
                      {ALL_EDUCATION_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                      <option value="Other">Other (Type Custom...)</option>
                    </select>
                    {(isCustomDegree || exp.title === '') && (
                      <input
                        required
                        placeholder="Type your custom qualification..."
                        value={isCustomDegree ? exp.title : ''}
                        onChange={(e) => setExp({ title: e.target.value })}
                        className={inputClass}
                      />
                    )}
                  </div>
                );
              })() : (
                <div className="relative w-full">
                  <input
                    required
                    autoComplete="off"
                    placeholder="e.g. Lead Developer"
                    value={exp.title}
                    onFocus={() => {
                      if (exp.title.trim()) {
                        const filtered = ROLES.filter(role =>
                          role.toLowerCase().includes(exp.title.toLowerCase())
                        ).slice(0, 8);
                        setFilteredSuggestions(filtered);
                        setShowSuggestions(filtered.length > 0);
                      }
                    }}
                    onBlur={() => setTimeout(() => setShowSuggestions(false), 250)}
                    onChange={(e) => {
                      const val = e.target.value;
                      setExp({ title: val });
                      if (val.trim()) {
                        const filtered = ROLES.filter(role =>
                          role.toLowerCase().includes(val.toLowerCase())
                        ).slice(0, 8);
                        setFilteredSuggestions(filtered);
                        setShowSuggestions(filtered.length > 0);
                      } else {
                        setFilteredSuggestions([]);
                        setShowSuggestions(false);
                      }
                    }}
                    className={inputClass}
                  />
                  {showSuggestions && (
                    <div className="absolute left-0 right-0 mt-1 bg-slate-950 border border-emerald-500/20 rounded-xl shadow-2xl overflow-hidden z-50 max-h-60 overflow-y-auto no-scrollbar">
                      {filteredSuggestions.map((role) => (
                        <button
                          key={role}
                          type="button"
                          onMouseDown={() => {
                            setExp({ title: role });
                            setShowSuggestions(false);
                          }}
                          className="w-full text-left px-4 py-2.5 text-xs font-semibold text-slate-350 dark:text-slate-350 hover:bg-emerald-500 hover:text-white transition-colors"
                        >
                          {role}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Company / Institution */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1 block whitespace-nowrap truncate">
                {exp.isFresher ? 'Institution / University' : 'Company'}
              </label>
              {exp.isFresher ? (() => {
                const isCustomUniv = exp.company && !POPULAR_UNIVERSITIES.slice(0, -1).includes(exp.company);
                return (
                  <div className="space-y-2 w-full">
                    <select
                      required
                      value={isCustomUniv ? 'Other' : exp.company}
                      onChange={(e) => {
                        if (e.target.value === 'Other') {
                          setExp({ company: '' });
                        } else {
                          setExp({ company: e.target.value });
                        }
                      }}
                      className={inputClass + ' appearance-none'}
                    >
                      <option value="">Select Institution...</option>
                      {POPULAR_UNIVERSITIES.map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                    {(isCustomUniv || exp.company === '') && (
                      <input
                        required
                        placeholder="Type your custom university/college name..."
                        value={isCustomUniv ? exp.company : ''}
                        onChange={(e) => setExp({ company: e.target.value })}
                        className={inputClass}
                      />
                    )}
                  </div>
                );
              })() : (
                <input
                  required
                  placeholder="e.g. Google"
                  value={exp.company}
                  onChange={(e) => setExp({ company: e.target.value })}
                  className={inputClass}
                />
              )}
            </div>

            {/* Employment Type (only for experienced candidates) */}
            {!exp.isFresher && (
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1 block whitespace-nowrap truncate">Employment Type</label>
                <select
                  value={exp.employmentType}
                  onChange={(e) => setExp({ employmentType: e.target.value })}
                  className={inputClass + ' appearance-none'}
                >
                  <option value="Full-time" >Full-time</option>
                  <option value="Part-time" >Part-time</option>
                  <option value="Contract" >Contract</option>
                  <option value="Freelance" >Freelance</option>
                  <option value="Internship" >Internship</option>
                </select>
              </div>
            )}

            {/* Start / End Date (Shared for both experienced and freshers) */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1 block whitespace-nowrap truncate">Start Date</label>
              <input
                required
                type="date"
                max={new Date().toISOString().split('T')[0]}
                value={exp.startDate || ''}
                onChange={(e) => {
                  const val = e.target.value;
                  const todayStr = new Date().toISOString().split('T')[0];
                  if (val > todayStr) {
                    setExp({ startDate: '' });
                  } else {
                    setExp({ startDate: val });
                  }
                }}
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5 relative">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1 block whitespace-nowrap truncate">
                {exp.isFresher ? 'Completion Date' : 'End Date'}
              </label>
              <input
                disabled={exp.isCurrentlyWorking}
                required={!exp.isCurrentlyWorking}
                type="date"
                max={new Date().toISOString().split('T')[0]}
                value={exp.endDate || ''}
                onChange={(e) => {
                  const val = e.target.value;
                  const todayStr = new Date().toISOString().split('T')[0];
                  if (val > todayStr) {
                    setExp({ endDate: '' });
                  } else {
                    setExp({ endDate: val });
                  }
                }}
                className={inputClass + ' disabled:opacity-30 disabled:cursor-not-allowed'}
              />
            </div>

            <div className="flex items-center gap-3 pt-6 px-2">
              <input
                type="checkbox"
                id="isCurrentlyWorking"
                checked={exp.isCurrentlyWorking || false}
                onChange={(e) =>
                  setExp({ isCurrentlyWorking: e.target.checked, endDate: e.target.checked ? '' : exp.endDate })
                }
                className="w-5 h-5 rounded border-slate-300 text-amber-600 focus:ring-amber-500 cursor-pointer"
              />
              <label htmlFor="isCurrentlyWorking" className="text-xs font-bold text-slate-650 dark:text-slate-300 cursor-pointer select-none whitespace-nowrap">
                {exp.isFresher ? 'Currently pursuing this qualification' : 'Currently working here'}
              </label>
            </div>

            {/* Email Verification Section (Visible for BOTH experienced and freshers) */}
            <div className="space-y-1.5 col-span-1 sm:col-span-2">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1 block whitespace-nowrap truncate">
                {exp.isFresher ? 'Student / Personal Email' : 'Official Work Email'}
              </label>
              <div className="flex gap-2">
                <input
                  required
                  type="email"
                  disabled={exp.workEmailVerified || otpSent}
                  placeholder={exp.isFresher ? 'e.g. you@univ.edu or you@gmail.com' : 'e.g. name@company.com'}
                  value={exp.workEmail || ''}
                  onChange={(e) => {
                    setExp({ workEmail: e.target.value, workEmailVerified: false });
                    // Reset OTP state if user edits the email while OTP pending
                    if (otpSent && !exp.workEmailVerified) {
                      setOtpSent(false);
                      setOtpCode('');
                    }
                  }}
                  className={inputClass + (exp.workEmailVerified ? ' border-emerald-500/50 bg-emerald-500/5 dark:bg-emerald-950/10 text-emerald-600 dark:text-emerald-400 font-semibold' : '')}
                />
                {!exp.workEmailVerified && !otpSent && (
                  <button
                    type="button"
                    disabled={!isValidEmail(exp.workEmail) || cooldown > 0 || isSendingOtp}
                    onClick={handleSendOtp}
                    className="px-5 rounded-xl bg-slate-900 border border-slate-700 text-slate-350 dark:text-slate-300 font-bold text-xs uppercase tracking-widest hover:border-emerald-500 hover:text-white transition-all disabled:opacity-30 disabled:hover:border-slate-700 disabled:hover:text-slate-300 shrink-0"
                  >
                    {isSendingOtp ? 'Sending...' : 'Send OTP'}
                  </button>
                )}
              </div>

              {exp.workEmailVerified && (
                <div className="flex items-center gap-1.5 mt-1 px-1 text-[11px] font-bold text-emerald-500">
                  <ShieldCheck size={14} className="shrink-0" />
                  <span>{exp.isFresher ? 'Email Address Verified' : 'Corporate Email Verified'}</span>
                </div>
              )}

              {otpSent && !exp.workEmailVerified && (
                <div className="mt-3 p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2.5">
                  <div className="flex justify-between items-center flex-wrap gap-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Enter 6-Digit OTP</span>
                    <span className="text-[9px] text-amber-500 font-mono">Sent to {exp.workEmail}</span>
                  </div>
                  <p className="text-[10px] text-slate-500 flex items-center gap-1">
                    Wrong email?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setOtpSent(false);
                        setOtpCode('');
                        setCooldown(0);
                      }}
                      className="text-emerald-400 font-bold hover:underline underline-offset-2"
                    >
                      Edit email
                    </button>
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      maxLength={6}
                      placeholder="••••••"
                      value={otpCode}
                      disabled={lockoutTimeLeft > 0}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                      className="bg-slate-905 border border-slate-800 text-white rounded-xl px-4 py-2 w-full text-center font-mono text-lg tracking-[0.5em] focus:outline-none focus:border-emerald-500 disabled:opacity-50"
                    />
                    <button
                      type="button"
                      disabled={otpCode.length !== 6 || isOtpVerifying || lockoutTimeLeft > 0}
                      onClick={handleVerifyOtp}
                      className="px-6 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs uppercase tracking-widest transition-all disabled:opacity-50 shrink-0"
                    >
                      {isOtpVerifying ? 'Verifying...' : 'Verify'}
                    </button>
                    <button
                      type="button"
                      disabled={isSendingOtp || cooldown > 0 || lockoutTimeLeft > 0}
                      onClick={handleSendOtp}
                      className="px-4 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 font-bold text-xs uppercase tracking-widest hover:border-emerald-500 hover:text-white transition-all disabled:opacity-30 shrink-0"
                    >
                      {isSendingOtp ? '...' : cooldown > 0 ? `${cooldown}s` : 'Resend'}
                    </button>
                  </div>
                  {lockoutTimeLeft > 0 && (
                    <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-center gap-2 mt-2">
                      <Lock size={14} className="text-amber-500 shrink-0" />
                      <p className="text-[11px] text-amber-500 font-semibold">
                        Security Lockout Active: Try again in {Math.floor(lockoutTimeLeft / 60)}m {lockoutTimeLeft % 60}s.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Proof Document Type Selector (Visible ONLY for experienced candidates) */}
            {!exp.isFresher && (
              <div className="space-y-1.5 col-span-1 sm:col-span-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1 block whitespace-nowrap truncate">Proof Document Type</label>
                <select
                  value={exp.verificationDocType || 'Experience Letter / Certificate'}
                  onChange={(e) => setExp({ verificationDocType: e.target.value })}
                  className={inputClass + ' appearance-none'}
                >
                  <option value="Experience Letter / Certificate" >Experience Letter / Certificate (Standard)</option>
                  <option value="Salary Slips (Last 3 Months)" >Salary Slips - Last 3 Months (Highly Strict)</option>
                  <option value="EPF UAN Passbook" >EPF UAN Passbook (Government Certified - Extremely Strict)</option>
                  <option value="Form 16 Tax Certificate" >Form 16 Tax Certificate (Extremely Strict)</option>
                </select>
              </div>
            )}
          </div>
        </div>

        {/* Right: Upload */}
        <div className="lg:col-span-5 flex flex-col justify-stretch">
          <input
            type="file"
            id="experience-proof"
            className="hidden"
            accept=".pdf,.doc,.docx,image/*"
            disabled={isUploading}
            onChange={handleFileChange}
          />
          <ProofUploadZone
            inputId="experience-proof"
            proofImage={exp.proofImage}
            fileName={experienceFileName}
            isUploading={isUploading}
            isFresher={exp.isFresher}
            emptyLabel={exp.isFresher ? 'Mandatory Educational Proof' : 'Mandatory Experience Proof'}
            emptyHint={exp.isFresher ? 'Degree, Marksheet, or College ID � Max 2MB' : 'ID, Contract, or Certificate � Max 2MB'}
            imageLoadedLabel={exp.isFresher ? 'Academic Proof Loaded' : 'Experience Proof Loaded'}
            defaultFileName={exp.isFresher ? 'Academic_Proof.pdf' : 'Experience_Proof.pdf'}
            onDelete={handleDelete}
            onLightbox={onLightbox}
          />
        </div>
      </div>
    </div>
  );
}
