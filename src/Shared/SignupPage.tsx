import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, Lock, Eye, EyeOff, Loader2, ShieldAlert, UserCheck, Building2, ShieldCheck, Sparkles } from 'lucide-react';
import { useAuth } from './context/AuthContext';
import { Button } from './Button';
import { Card } from './Card';

function SignupMarketingPanel({ selectedRole }: { selectedRole: 'jobseeker' | 'hr' | null }) {
  return (
    <div className="w-full max-w-lg mx-auto flex flex-col items-stretch justify-start pt-4">
      <AnimatePresence mode="wait">
        {!selectedRole && (
          <motion.div
            key="neutral-marketing"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.4 }}
            className="w-full flex flex-col text-left space-y-6"
          >
            <div className="space-y-2">
              <span className="px-3 py-1 text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 rounded-full border border-emerald-100 dark:border-emerald-900/30">
                Verified Hiring Platform
              </span>
              <h2 className="text-3xl font-black tracking-tight text-slate-800 dark:text-white leading-tight">
                Welcome to <span className="bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">SecureVitae</span>
              </h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                India's first verified talent portal. We check candidate profiles so companies can hire with complete trust.
              </p>
            </div>

            {/* Quick stats grid */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-white/50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800/80 shadow-sm">
                <p className="text-2xl font-black text-slate-800 dark:text-white">4.8x</p>
                <p className="text-xs font-medium text-slate-400 mt-1">More replies for verified candidates</p>
              </div>
              <div className="p-4 rounded-2xl bg-white/50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800/80 shadow-sm">
                <p className="text-2xl font-black text-slate-800 dark:text-white">18 Days</p>
                <p className="text-xs font-medium text-slate-400 mt-1">Saved on background check delays</p>
              </div>
            </div>

            {/* Trust highlight banner */}
            <div className="flex gap-4 p-4 rounded-2xl bg-emerald-50/30 dark:bg-emerald-950/10 border border-emerald-100/40 dark:border-emerald-900/20 items-start">
              <div className="p-2 rounded-xl bg-emerald-500 text-white shrink-0 mt-0.5">
                <ShieldCheck size={20} />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800 dark:text-slate-200">100% Genuine Profiles</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Every degree and job listed is checked by our team before a candidate can apply.
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {selectedRole === 'jobseeker' && (
          <motion.div
            key="jobseeker-marketing"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.4 }}
            className="w-full flex flex-col text-left space-y-6"
          >
            <div className="space-y-2">
              <span className="px-3 py-1 text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 rounded-full border border-emerald-100 dark:border-emerald-900/30">
                For Job Seekers
              </span>
              <h2 className="text-3xl font-black tracking-tight text-slate-800 dark:text-white leading-tight">
                Stand out with a <span className="bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">Verified Badge</span>
              </h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                Companies trust verified candidates first. Verify your profile, upload your resume, and apply to jobs instantly.
              </p>
            </div>

            {/* Verification Steps Timeline */}
            <div className="p-8 md:py-10 md:px-8 rounded-2xl bg-white/70 dark:bg-slate-900/60 border border-slate-100/80 dark:border-slate-800/80 shadow-2xl relative overflow-hidden backdrop-blur-md">
              {/* Subtle background glow */}
              <div className="absolute -right-20 -top-20 w-40 h-40 rounded-full bg-emerald-500/10 dark:bg-emerald-500/5 blur-3xl pointer-events-none" />
              
              <p className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest mb-6 flex items-center gap-1.5">
                <Sparkles size={12} className="animate-pulse" /> How it works
              </p>
              
              <div className="relative pl-2 space-y-10">
                {/* Vertical Connector Line */}
                <div className="absolute left-[18px] top-3 bottom-3 w-0.5 bg-gradient-to-b from-emerald-500 via-emerald-400/50 to-slate-200 dark:to-slate-800" />

                {/* Step 1 */}
                <motion.div 
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 }}
                  className="flex items-start gap-4 group"
                >
                  <div className="w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[10px] font-bold border-2 border-white dark:border-slate-900 shadow-md shrink-0 z-10">
                    ✓
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                      1. Sign up
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                      Create your account in seconds with Google or email.
                    </p>
                  </div>
                </motion.div>

                {/* Step 2 */}
                <motion.div 
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.25 }}
                  className="flex items-start gap-4 group"
                >
                  {/* Glowing pulsing dot for active step */}
                  <div className="relative w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[10px] font-bold border-2 border-white dark:border-slate-900 shadow-lg shadow-emerald-500/50 shrink-0 z-10">
                    <span className="absolute inset-0 rounded-full bg-emerald-500 animate-ping opacity-60" />
                    2
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                      2. Quick Profile Check <span className="px-1.5 py-0.5 rounded text-[8px] bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 font-black tracking-normal uppercase">Next Up</span>
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                      We verify your degree and past jobs to make sure everything is correct.
                    </p>
                  </div>
                </motion.div>

                {/* Step 3 */}
                <motion.div 
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 }}
                  className="flex items-start gap-4 opacity-50 hover:opacity-85 transition-opacity duration-200"
                >
                  <div className="w-5 h-5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-500 flex items-center justify-center text-[10px] font-bold border-2 border-white dark:border-slate-900 shadow-sm shrink-0 z-10">
                    3
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                      3. Upload Resume
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                      Upload your resume. Our AI instantly fills out your profile so you don't have to type it.
                    </p>
                  </div>
                </motion.div>

                {/* Step 4 */}
                <motion.div 
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.55 }}
                  className="flex items-start gap-4 opacity-50 hover:opacity-85 transition-opacity duration-200"
                >
                  <div className="w-5 h-5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-500 flex items-center justify-center text-[10px] font-bold border-2 border-white dark:border-slate-900 shadow-sm shrink-0 z-10">
                    4
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1">
                      4. Get Verified Badge <Sparkles size={11} className="text-emerald-500" />
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                      Apply to jobs in one click and show companies that you are verified.
                    </p>
                  </div>
                </motion.div>
              </div>
            </div>
          </motion.div>
        )}

        {selectedRole === 'hr' && (
          <motion.div
            key="hr-marketing"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.4 }}
            className="w-full flex flex-col text-left space-y-6"
          >
            <div className="space-y-2">
              <span className="px-3 py-1 text-[11px] font-semibold bg-teal-50 dark:bg-teal-950/30 text-teal-600 dark:text-teal-400 rounded-full border border-teal-100 dark:border-teal-900/30">
                For Recruiters
              </span>
              <h2 className="text-3xl font-black tracking-tight text-slate-800 dark:text-white leading-tight">
                Hire <span className="bg-gradient-to-r from-teal-600 to-emerald-500 bg-clip-text text-transparent">Vetted</span> candidates
              </h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                Stop waiting weeks for background checks. Hire candidates whose degrees and jobs are already checked.
              </p>
            </div>

            {/* Recruiter Steps Timeline */}
            <div className="p-8 md:py-10 md:px-8 rounded-2xl bg-white/70 dark:bg-slate-900/60 border border-slate-100/80 dark:border-slate-800/80 shadow-2xl relative overflow-hidden backdrop-blur-md">
              {/* Subtle background glow */}
              <div className="absolute -right-20 -top-20 w-40 h-40 rounded-full bg-teal-500/10 dark:bg-teal-500/5 blur-3xl pointer-events-none" />
              
              <p className="text-[10px] font-black text-teal-600 dark:text-teal-400 uppercase tracking-widest mb-6 flex items-center gap-1.5">
                <Sparkles size={12} className="animate-pulse" /> How it works
              </p>
              
              <div className="relative pl-2 space-y-10">
                {/* Vertical Connector Line */}
                <div className="absolute left-[18px] top-3 bottom-3 w-0.5 bg-gradient-to-b from-teal-500 via-teal-400/50 to-slate-200 dark:to-slate-800" />

                {/* Step 1 */}
                <motion.div 
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 }}
                  className="flex items-start gap-4 group"
                >
                  <div className="w-5 h-5 rounded-full bg-teal-500 text-white flex items-center justify-center text-[10px] font-bold border-2 border-white dark:border-slate-900 shadow-md shrink-0 z-10">
                    ✓
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                      1. Sign up
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                      Create your account in seconds with your work email or Google.
                    </p>
                  </div>
                </motion.div>

                {/* Step 2 */}
                <motion.div 
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.25 }}
                  className="flex items-start gap-4 group"
                >
                  {/* Glowing pulsing dot for active step */}
                  <div className="relative w-5 h-5 rounded-full bg-teal-500 text-white flex items-center justify-center text-[10px] font-bold border-2 border-white dark:border-slate-900 shadow-lg shadow-teal-500/50 shrink-0 z-10">
                    <span className="absolute inset-0 rounded-full bg-teal-500 animate-ping opacity-60" />
                    2
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                      2. Company Setup <span className="px-1.5 py-0.5 rounded text-[8px] bg-teal-100 dark:bg-teal-950 text-teal-700 dark:text-teal-400 font-black tracking-normal uppercase">Next Up</span>
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                      Tell us about your company and the key roles you are hiring for.
                    </p>
                  </div>
                </motion.div>

                {/* Step 3 */}
                <motion.div 
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 }}
                  className="flex items-start gap-4 opacity-50 hover:opacity-85 transition-opacity duration-200"
                >
                  <div className="w-5 h-5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-500 flex items-center justify-center text-[10px] font-bold border-2 border-white dark:border-slate-900 shadow-sm shrink-0 z-10">
                    3
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                      3. Quick Profile Check
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                      We confirm your recruiter identity and company details to protect the platform.
                    </p>
                  </div>
                </motion.div>

                {/* Step 4 */}
                <motion.div 
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.55 }}
                  className="flex items-start gap-4 opacity-50 hover:opacity-85 transition-opacity duration-200"
                >
                  <div className="w-5 h-5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-500 flex items-center justify-center text-[10px] font-bold border-2 border-white dark:border-slate-900 shadow-sm shrink-0 z-10">
                    4
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1">
                      4. Hire Vetted Talent <Sparkles size={11} className="text-teal-500" />
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                      Post your open roles, view AI matching scores, and connect with verified candidates.
                    </p>
                  </div>
                </motion.div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function SignupPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [showLinkPrompt, setShowLinkPrompt] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState<'jobseeker' | 'hr' | null>(
    (sessionStorage.getItem('sv_pending_role') as 'jobseeker' | 'hr' | null) || null
  );
  const [hasRoleFromLanding, setHasRoleFromLanding] = useState(
    !!sessionStorage.getItem('sv_pending_role')
  );
  const { signup, loginWithGoogle, addPasswordToAccount } = useAuth() as any;
  const navigate = useNavigate();

  const handleRoleSelect = (role: 'jobseeker' | 'hr') => {
    setSelectedRole(role);
    sessionStorage.setItem('sv_pending_role', role);
  };

  const handleChangeRoleClick = () => {
    setHasRoleFromLanding(false);
  };

  const handleRedirection = (user: any) => {
    if (!user.role) {
      navigate('/');
    } else if (!user.isEmailVerified && user.role !== 'admin') {
      navigate('/verify-email');
    } else {
      if (user.role === 'hr') navigate('/hr/dashboard');
      else if (user.role === 'jobseeker') navigate('/job-seeker/dashboard');
      else if (user.role === 'admin') navigate('/admin/dashboard');
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    try {
      const loggedInUser = await loginWithGoogle();
      if (loggedInUser) {
        handleRedirection(loggedInUser);
      }
    } catch (err: any) {
      setError(err.message || 'Google sign in failed');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setShowLinkPrompt(false);
    setIsSubmitting(true);

    if (selectedRole === 'hr') {
      const domain = email.split('@')[1]?.toLowerCase();
      const blockedDomains = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'live.com', 'icloud.com', 'aol.com'];
      if (domain && blockedDomains.includes(domain)) {
        setError('Public Domain Error: Recruiters cannot sign up using personal email accounts (like @gmail.com). Please use your company email.');
        setIsSubmitting(false);
        return;
      }

      const disposableDomains = [
        'mailinator.com', 'yopmail.com', 'tempmail.com', '10minutemail.com', 
        'dispostable.com', 'sharklasers.com', 'guerrillamail.com', 'getairmail.com', 
        'burnermail.io', 'trashmail.com', 'temp-mail.org', 'maildrop.cc', 
        'tempmailo.com', 'temp-mail.io', 'crazymailing.com', 'generator.email',
        'psnator.com', 'boun.cr', 'dralias.com', 'emailnator.com', 'tempmail.dev',
        'mailnull.com', 'moakt.com'
      ];
      
      let isDisposable = false;
      if (domain) {
        if (disposableDomains.includes(domain) || domain.includes('nator')) {
          isDisposable = true;
        } else {
          try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 2500);
            const res = await fetch(`https://disposable.debounce.io/?email=${encodeURIComponent(email)}`, {
              signal: controller.signal
            });
            clearTimeout(timeoutId);
            if (res.ok) {
              const data = await res.json();
              isDisposable = data.disposable === 'true' || data.disposable === true;
            }
          } catch (e) {
            console.warn('[Security] Live disposable email check failed for HR, using fallback:', e);
          }
        }
      }

      if (isDisposable) {
        setError('Invalid Email: Temporary, fake, or disposable email addresses are not allowed. Please use a permanent company email.');
        setIsSubmitting(false);
        return;
      }
    }

    if (selectedRole === 'jobseeker') {
      const domain = email.split('@')[1]?.toLowerCase();
      const disposableDomains = [
        'mailinator.com', 'yopmail.com', 'tempmail.com', '10minutemail.com', 
        'dispostable.com', 'sharklasers.com', 'guerrillamail.com', 'getairmail.com', 
        'burnermail.io', 'trashmail.com', 'temp-mail.org', 'maildrop.cc', 
        'tempmailo.com', 'temp-mail.io', 'crazymailing.com', 'generator.email',
        'psnator.com', 'boun.cr', 'dralias.com', 'emailnator.com', 'tempmail.dev',
        'mailnull.com', 'moakt.com'
      ];
      
      let isDisposable = false;
      if (domain) {
        if (disposableDomains.includes(domain) || domain.includes('nator')) {
          isDisposable = true;
        } else {
          try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 2500);
            const res = await fetch(`https://disposable.debounce.io/?email=${encodeURIComponent(email)}`, {
              signal: controller.signal
            });
            clearTimeout(timeoutId);
            if (res.ok) {
              const data = await res.json();
              isDisposable = data.disposable === 'true' || data.disposable === true;
            }
          } catch (e) {
            console.warn('[Security] Live disposable email check failed, falling back to local registry:', e);
          }
        }
      }

      if (isDisposable) {
        setError('Invalid Email: Temporary, fake, or disposable email addresses are not allowed. Please use a permanent email account.');
        setIsSubmitting(false);
        return;
      }
    }

    try {
      const newUser = await signup(email, password);
      if (newUser) {
        // After successful email signup, always go to verification.
        navigate('/verify-email');
      }
    } catch (err: any) {
      if (err.message === 'This email is already registered. Please use "Continue with Google" to log in.') {
        setShowLinkPrompt(true);
      } else {
        setError(err.message || 'Failed to create account');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyAndLink = async () => {
    setError(null);
    setShowLinkPrompt(false);
    setIsSubmitting(true);
    try {
      await loginWithGoogle();
      await addPasswordToAccount(password);
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Failed to verify and link account');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50/30 via-white to-teal-50/20 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 flex flex-col p-4 md:p-8 transition-colors duration-200">
      {/* Top Branding - Mobile Only (at draw place) */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="md:hidden flex items-center gap-3 cursor-pointer group z-50 mb-6"
        onClick={() => navigate('/')}
      >
        <div className="w-9 h-9 flex items-center justify-center p-0 rounded-lg overflow-hidden transition-transform duration-300 group-hover:scale-105">
          <img
            src="/assets/Vector.svg"
            alt="SecureVitae Logo"
            className="w-full h-full object-contain scale-[1.2]"
          />
        </div>
        <span className="text-lg font-black bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent tracking-tighter">
          SecureVitae
        </span>
      </motion.div>

      <div className="flex-1 flex items-start md:items-center justify-center pt-6 md:pt-0">
        <div className="w-full max-w-6xl mx-auto">
          {/* Integrated Branding Section - Desktop Only */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="hidden md:flex items-center gap-3 cursor-pointer group z-50 mb-6"
            onClick={() => navigate('/')}
          >
            <div className="w-10 h-10 md:w-14 md:h-14 flex items-center justify-center p-0 rounded-lg md:rounded-xl overflow-hidden transition-transform duration-300 group-hover:scale-105">
              <img
                src="/assets/Vector.svg"
                alt="SecureVitae Logo"
                className="w-full h-full object-contain scale-[1.2]"
              />
            </div>
            <span className="text-2xl font-black bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent tracking-tighter">
              SecureVitae
            </span>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-10 md:gap-16 items-start">
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.9, ease: "easeOut" }}
              className="hidden md:flex flex-col items-center justify-center w-full"
            >
              <SignupMarketingPanel selectedRole={selectedRole} />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.9, ease: "easeOut", delay: 0.2 }}
            >
              <Card className="p-8 shadow-2xl border border-slate-100/80 dark:border-slate-800 rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm transition-colors duration-200 relative overflow-hidden">
                {/* Loading Overlay */}
                <AnimatePresence>
                  {isSubmitting && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm rounded-2xl"
                    >
                      <Loader2 className="animate-spin text-emerald-500" size={40} strokeWidth={2.5} />
                      <p className="mt-3 text-sm font-semibold text-emerald-600 dark:text-emerald-400">Creating your account...</p>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="text-center mb-8">
                  <h1 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white">Sign up</h1>
                  <p className="text-slate-500 dark:text-slate-400 mt-2 text-base">
                    {selectedRole === 'jobseeker'
                      ? 'Create your verified candidate profile'
                      : selectedRole === 'hr'
                        ? 'Start hiring verified talent today'
                        : 'Select your account type to get started'}
                  </p>
                </div>

                {/* Role Confirmation Banner or Role Picker */}
                {hasRoleFromLanding && selectedRole ? (
                  <div className="mb-6 p-4 rounded-xl border border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/50 flex items-center justify-between transition-all duration-200">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${selectedRole === 'jobseeker'
                          ? 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400'
                          : 'bg-teal-100 dark:bg-teal-950/40 text-teal-600 dark:text-teal-400'
                        }`}>
                        {selectedRole === 'jobseeker' ? <UserCheck size={20} /> : <Building2 size={20} />}
                      </div>
                      <div className="text-left">
                        <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest leading-none mb-1">Joining as</p>
                        <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
                          {selectedRole === 'jobseeker' ? 'Job Seeker (Candidate)' : 'Recruiter (Company)'}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleChangeRoleClick}
                      className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 hover:underline px-3 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                      Change
                    </button>
                  </div>
                ) : (
                  <div className="mb-7">
                    <p className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3 text-center">I am joining as a</p>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => handleRoleSelect('jobseeker')}
                        className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all duration-200 ${selectedRole === 'jobseeker'
                            ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30 shadow-md shadow-emerald-500/10'
                            : 'border-slate-200 dark:border-slate-700 hover:border-emerald-300 dark:hover:border-emerald-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                          }`}
                      >
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center ${selectedRole === 'jobseeker' ? 'bg-emerald-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                          }`}>
                          <UserCheck size={18} />
                        </div>
                        <div className="text-center">
                          <p className={`text-xs font-black tracking-wide ${selectedRole === 'jobseeker' ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-600 dark:text-slate-400'
                            }`}>Job Seeker</p>
                          <p className="text-[10px] text-slate-400 mt-0.5">Find & apply to verified jobs</p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleRoleSelect('hr')}
                        className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all duration-200 ${selectedRole === 'hr'
                            ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30 shadow-md shadow-emerald-500/10'
                            : 'border-slate-200 dark:border-slate-700 hover:border-emerald-300 dark:hover:border-emerald-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                          }`}
                      >
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center ${selectedRole === 'hr' ? 'bg-emerald-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                          }`}>
                          <Building2 size={18} />
                        </div>
                        <div className="text-center">
                          <p className={`text-xs font-black tracking-wide ${selectedRole === 'hr' ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-600 dark:text-slate-400'
                            }`}>Recruiter</p>
                          <p className="text-[10px] text-slate-400 mt-0.5">Hire verified candidates</p>
                        </div>
                      </button>
                    </div>
                  </div>
                )}

                <AnimatePresence initial={false}>
                  {selectedRole && (
                    <motion.div
                      key="signup-fields"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3, ease: "easeInOut" }}
                      className="overflow-hidden"
                    >
                      <form onSubmit={handleSubmit} className="space-y-5 pt-2">
                        <AnimatePresence>
                          {error && (
                            <motion.div
                              initial={{ opacity: 0, y: -10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -10 }}
                              className={`p-5 rounded-2xl text-sm border-2 flex gap-3 shadow-xl transition-all duration-300 ${error.includes('Administrative Notice')
                                  ? 'bg-red-50/80 border-red-200/60 dark:bg-red-950/30 dark:border-red-900/40 shadow-red-500/10'
                                  : 'bg-red-50 dark:bg-red-900/20 border-red-100 dark:border-red-900/40 text-red-700 dark:text-red-400'
                                }`}
                            >
                              {error.includes('Administrative Notice') ? (
                                <div className="flex flex-col gap-3 w-full">
                                  <div className="flex items-center gap-3">
                                    <ShieldAlert size={20} className="text-red-600 dark:text-red-500 shrink-0" />
                                    <span className="font-bold text-red-900 dark:text-red-200 uppercase tracking-tight text-xs">
                                      Administrative Notice
                                    </span>
                                  </div>
                                  <span className="font-medium leading-relaxed text-[13px] text-red-800 dark:text-red-300">
                                    {error.replace('Administrative Notice: ', '')}
                                  </span>
                                  <div className="pt-3 border-t border-red-200/50 dark:border-red-800/30 flex items-center justify-between">
                                    <span className="text-[11px] font-semibold opacity-70">Need assistance?</span>
                                    <a
                                      href="mailto:support@securevitae.in"
                                      className="inline-flex items-center gap-1.5 text-red-700 dark:text-red-400 font-bold hover:underline text-[12px]"
                                    >
                                      support@securevitae.in
                                    </a>
                                  </div>
                                </div>
                              ) : (
                                <span>{error}</span>
                              )}
                            </motion.div>
                          )}
                          {showLinkPrompt && (
                            <motion.div
                              initial={{ opacity: 0, y: -10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -10 }}
                              className="p-4.5 bg-red-50/80 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 text-red-800 dark:text-red-300 rounded-xl shadow-sm text-left"
                            >
                              <p className="mb-2 text-[13.5px] font-bold">This email is registered with Google.</p>
                              <p className="mb-4 text-xs font-medium opacity-80 leading-relaxed">
                                Would you like to securely verify with Google to add this password to your account?
                              </p>
                              <Button
                                type="button"
                                onClick={handleVerifyAndLink}
                                className="w-full bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-500/20 text-xs py-2 h-auto font-bold uppercase tracking-wide"
                              >
                                Verify & Link password
                              </Button>
                            </motion.div>
                          )}
                        </AnimatePresence>

                        <div className="relative">
                          <input
                            type="email"
                            id="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            autoComplete="email"
                            className="peer w-full pl-11 pr-4 pt-6 pb-2 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-400 hover:border-slate-300 dark:hover:border-slate-600 hover:shadow-sm transition-all duration-200 bg-transparent text-slate-900 dark:text-white"
                            placeholder=" "
                          />
                          <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 peer-focus:text-emerald-500 transition-colors" size={18} />
                          <label
                            htmlFor="email"
                            className={`absolute left-11 pointer-events-none transition-all duration-300 text-slate-500 dark:text-slate-400
                              ${email ? 'top-1.5 text-xs text-emerald-600 dark:text-emerald-400 px-1.5' : 'top-1/2 -translate-y-1/2 text-base peer-focus:text-xs peer-focus:top-1.5 peer-focus:text-emerald-600 dark:peer-focus:text-emerald-400 peer-focus:bg-white dark:peer-focus:bg-slate-900 peer-focus:px-1.5'}`}
                          >
                            Email Address
                          </label>
                        </div>
                        <div className="relative">
                          <input
                            type={showPassword ? 'text' : 'password'}
                            id="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            autoComplete="new-password"
                            className="peer w-full pl-11 pr-12 pt-6 pb-2 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-400 hover:border-slate-300 dark:hover:border-slate-600 hover:shadow-sm transition-all duration-200 bg-transparent text-slate-900 dark:text-white"
                            placeholder=" "
                          />
                          <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 peer-focus:text-emerald-500 transition-colors" size={18} />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-emerald-500 focus:outline-none transition-colors"
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                          >
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                          </button>
                          <label
                            htmlFor="password"
                            className={`absolute left-11 pointer-events-none transition-all duration-300 text-slate-500 dark:text-slate-400
                              ${password ? 'top-1.5 text-xs text-emerald-600 dark:text-emerald-400 px-1.5' : 'top-1/2 -translate-y-1/2 text-base peer-focus:text-xs peer-focus:top-1.5 peer-focus:text-emerald-600 dark:peer-focus:text-emerald-400 peer-focus:bg-white dark:peer-focus:bg-slate-900 peer-focus:px-1.5'}`}
                          >
                            Password
                          </label>
                        </div>

                        <Button
                          type="submit"
                          className="w-full py-3.5 text-base font-semibold transition-all duration-300 hover:shadow-lg hover:shadow-emerald-100/60 dark:hover:shadow-emerald-900/20 active:scale-[0.98] mt-2"
                          disabled={isSubmitting}
                        >
                          {isSubmitting ? (
                            <span className="flex items-center justify-center gap-2">
                              <Loader2 className="animate-spin" size={18} /> Creating Account...
                            </span>
                          ) : 'Create Account'}
                        </Button>

                        <div className="relative py-1">
                          <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-slate-100 dark:border-slate-800"></div>
                          </div>
                          <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-white dark:bg-slate-900 px-4 text-slate-400 dark:text-slate-500 font-medium transition-colors duration-200">Or</span>
                          </div>
                        </div>

                        <Button
                          variant="outline"
                          type="button"
                          onClick={handleGoogleLogin}
                          className="w-full flex items-center justify-center gap-2 py-3 text-sm border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800 hover:shadow-sm transition-all duration-200 dark:text-slate-300"
                        >
                          <svg width="18" height="18" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.51h5.84c-.25 1.31-.98 2.42-2.07 3.16v2.63h3.35c1.96-1.81 3.09-4.47 3.09-7.25z" fill="#4285F4" />
                            <path d="M12 23c2.97 0 5.46-1.01 7.28-2.73l-3.35-2.63c-1.01.68-2.29 1.08-3.93 1.08-3.02 0-5.58-2.04-6.49-4.79H.96v2.67C2.77 20.39 6.62 23 12 23z" fill="#34A853" />
                            <path d="M5.51 14.21c-.23-.68-.36-1.41-.36-2.21s.13-1.53.36-2.21V7.34H.96C.35 8.85 0 10.39 0 12s.35 3.15.96 4.66l4.55-2.45z" fill="#FBBC05" />
                            <path d="M12 4.98c1.64 0 3.11.56 4.27 1.66l3.19-3.19C17.46 1.01 14.97 0 12 0 6.62 0 2.77 2.61 0.96 6.34l4.55 2.45C6.42 6.02 8.98 4.98 12 4.98z" fill="#EA4335" />
                          </svg>
                          Continue with Google
                        </Button>
                      </form>
                    </motion.div>
                  )}
                </AnimatePresence>

                <p className="mt-6 text-center text-sm text-slate-500">
                  Already have an account?{' '}
                  <Link to="/login" className="text-emerald-600 font-semibold hover:text-emerald-700 transition-colors duration-200 hover:underline">
                    Sign in
                  </Link>
                </p>
              </Card>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
