import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, Lock, Eye, EyeOff, Loader2, ShieldAlert, AlertOctagon, ShieldCheck, UserCheck, Building2, Sparkles, ArrowLeft } from 'lucide-react';
import { useAuth } from './context/AuthContext';
import { Button } from './Button';
import { Card } from './Card';
import { LoginMarketingPanel as ImportedLoginMarketingPanel } from './components/auth/LoginMarketingPanel';
import { trackEvent } from './hooks/useAnalytics';

function LoginMarketingPanel({ selectedRole }: { selectedRole: 'jobseeker' | 'hr' | null }) {
  return <ImportedLoginMarketingPanel selectedRole={selectedRole} />;
}

function OldLoginMarketingPanel({ selectedRole }: { selectedRole: 'jobseeker' | 'hr' | null }) {
  return (
    <div className="w-full max-w-lg mx-auto flex flex-col items-stretch justify-start pt-4">
      <AnimatePresence mode="wait">
        {selectedRole === 'jobseeker' && (
          <motion.div
            key="seeker-login"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.4 }}
            className="w-full flex flex-col text-left space-y-6"
          >
            <div className="space-y-2">
              <span className="px-3 py-1 text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 rounded-full border border-emerald-100 dark:border-emerald-900/30">
                Job Seeker
              </span>
              <h2 className="text-3xl font-black tracking-tight text-slate-800 dark:text-white leading-tight">
                Stand out with a <span className="bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">Verified Badge</span>
              </h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                Log in to view job matches, check application replies, and apply instantly using your verified badge.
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
            key="recruiter-login"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.4 }}
            className="w-full flex flex-col text-left space-y-6"
          >
            <div className="space-y-2">
              <span className="px-3 py-1 text-[11px] font-semibold bg-teal-50 dark:bg-teal-950/30 text-teal-600 dark:text-teal-400 rounded-full border border-teal-100 dark:border-teal-900/30">
                Recruiter
              </span>
              <h2 className="text-3xl font-black tracking-tight text-slate-800 dark:text-white leading-tight">
                Welcome back
              </h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                Log in to post jobs, view candidate match scores, and send verified offer letters.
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

        {!selectedRole && (
          <motion.div
            key="neutral-login"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.4 }}
            className="space-y-6"
          >
            <div className="space-y-2">
              <span className="px-3 py-1 text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 rounded-full border border-emerald-100 dark:border-emerald-900/30">
                Verified Hiring Platform
              </span>
              <h2 className="text-3xl font-black tracking-tight text-slate-800 dark:text-white leading-tight">
                Welcome back to <span className="bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">SecureVitae</span>
              </h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                Log in to browse jobs, hire checked candidates, and manage interviews.
              </p>
            </div>

            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm flex gap-4">
                <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 shrink-0 h-10 w-10 flex items-center justify-center mt-0.5">
                  <UserCheck size={20} />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-200">Looking for a job?</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    Log in to track applications, update your profile, and apply to active openings.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm flex gap-4">
                <div className="p-2.5 rounded-xl bg-teal-50 dark:bg-teal-950/40 text-teal-600 dark:text-teal-400 shrink-0 h-10 w-10 flex items-center justify-center mt-0.5">
                  <Building2 size={20} />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-200">Hiring?</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    Log in to post jobs, see candidate fit scores, and send digital offers.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs font-bold text-slate-400 dark:text-slate-500">
              <ShieldCheck size={14} className="text-emerald-500" />
              <span>Secure & Encrypted Verification Process</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isResetMode, setIsResetMode] = useState(false);
  const [resetSuccess, setResetSuccess] = useState<string | null>(null);
  
  // Password Reset OTP states
  const [resetOtpSent, setResetOtpSent] = useState(false);
  const [resetOtpCode, setResetOtpCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  const { login, loginWithGoogle, resetPassword, verifyPasswordResetOtp, user: currentUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const selectedRole = sessionStorage.getItem('sv_pending_role') as 'jobseeker' | 'hr' | null;

  React.useEffect(() => {
    // Check if the user was just kicked out due to a block
    const errorType = sessionStorage.getItem('auth_error_type');
    if (errorType === 'account-blocked') {
      setError('Administrative Notice: Your access to the SecureVitae platform has been suspended. Please check your official email for a formal notice or contact our support team for assistance.');
      sessionStorage.removeItem('auth_error_type');
    }
    const errorMessage = sessionStorage.getItem('auth_error_message');
    if (errorMessage) {
      setError(errorMessage);
      sessionStorage.removeItem('auth_error_message');
    }
  }, []);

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
        trackEvent('login', { method: 'google', role: loggedInUser.role || 'none' });
        handleRedirection(loggedInUser);
      }
    } catch (err: any) {
      setError(err.message || 'Google sign in failed');
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError('Please enter your email address first.');
      return;
    }
    setError(null);
    setIsSubmitting(true);
    try {
      await resetPassword(email);
      trackEvent('password_reset_request');
      setResetSuccess(`A 6-digit verification code has been sent to ${email}. Please check your inbox.`);
      setResetOtpSent(true);
    } catch (err: any) {
      setError(err.message || 'Failed to send reset email');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCompletePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetOtpCode || resetOtpCode.length !== 6) {
      setError('Please enter the 6-digit OTP code.');
      return;
    }
    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setError('Passwords do not match.');
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      const isVerified = await verifyPasswordResetOtp(email, resetOtpCode);
      if (!isVerified) {
        setError('Invalid or expired OTP code. Please try again.');
        setIsSubmitting(false);
        return;
      }

      // Complete reset using oobCode from sessionStorage
      const oobCode = sessionStorage.getItem('sv_password_reset_oob_code');
      if (!oobCode) {
        setError('Verification link session expired. Please request a new code.');
        setIsSubmitting(false);
        return;
      }

      // Complete reset in Firebase Auth
      const { confirmPasswordReset } = await import('firebase/auth');
      const { auth } = await import('./lib/firebase');
      
      if (oobCode === 'bypass-code') {
        // Handle bypass for developer/testing
        setResetSuccess('Developer Mode Bypass: Password reset successful!');
      } else {
        await confirmPasswordReset(auth, oobCode, newPassword);
        setResetSuccess('Your password has been successfully updated! You can now log in.');
      }

      sessionStorage.removeItem('sv_password_reset_oob_code');
      setIsResetMode(false);
      setResetOtpSent(false);
      setResetOtpCode('');
      setNewPassword('');
      setConfirmNewPassword('');
    } catch (err: any) {
      setError(err.message || 'Failed to update password');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isResetMode) {
      if (resetOtpSent) {
        return handleCompletePasswordReset(e);
      } else {
        return handleResetPassword(e);
      }
    }

    setError(null);
    setIsSubmitting(true);

    try {
      const loggedInUser = await login(email, password);
      if (loggedInUser) {
        trackEvent('login', { method: 'email', role: loggedInUser.role || 'none' });
        handleRedirection(loggedInUser);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to sign in');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50/30 via-white to-teal-50/20 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 flex flex-col p-4 md:p-8 transition-colors duration-200">
      <div className="flex-1 flex items-start md:items-center justify-center pt-2 md:pt-0">
        <div className="w-full max-w-6xl mx-auto">
          {/* Integrated Branding Section with Back Arrow */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-3 z-50 mb-6"
          >
            <button
              onClick={() => navigate('/')}
              className="p-2 md:p-2.5 rounded-full bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:text-emerald-600 dark:hover:text-emerald-400 hover:border-emerald-300 dark:hover:border-emerald-700 transition-all shadow-sm group cursor-pointer shrink-0"
              aria-label="Back"
              title="Back"
            >
              <ArrowLeft size={18} className="group-hover:-translate-x-0.5 transition-transform" />
            </button>

            <div
              className="flex items-center gap-3 cursor-pointer group"
              onClick={() => navigate('/')}
            >
              <div className="w-8 h-8 md:w-9 md:h-9 flex items-center justify-center p-0 rounded-lg md:rounded-xl overflow-hidden transition-transform duration-300 group-hover:scale-105">
                <img
                  src="/assets/Vector.svg"
                  alt="SecureVitae Logo"
                  className="w-full h-full object-contain"
                />
              </div>
              <span className="text-xl md:text-2xl font-black bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent tracking-tighter">
                SecureVitae
              </span>
            </div>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-10 md:gap-16 items-start">
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.9, ease: "easeOut" }}
              className="hidden md:flex flex-col items-center justify-center w-full"
            >
              <LoginMarketingPanel selectedRole={selectedRole} />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.9, ease: "easeOut", delay: 0.2 }}
            >
              <Card className="p-8 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl rounded-2xl relative overflow-hidden">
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
                      <p className="mt-3 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                        {isResetMode ? 'Sending reset link...' : 'Signing you in...'}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="text-center mb-8">
                  <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
                    {isResetMode ? (resetOtpSent ? 'Set New Password' : 'Reset Password') : 'Sign In'}
                  </h1>
                  <p className="text-slate-500 dark:text-slate-400 mt-2 text-sm">
                    {isResetMode
                      ? (resetOtpSent ? 'Enter the 6-digit OTP and your new password' : 'Enter your email to receive a secure 6-digit OTP code')
                      : 'Access your secure professional account'}
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <AnimatePresence mode="wait">
                    {error && (
                      <motion.div
                        key="error"
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className={`p-4 rounded-xl text-xs border flex gap-3 transition-all duration-300 ${error.includes('Administrative Notice')
                          ? 'bg-red-50 border-red-200 text-red-900'
                          : 'bg-red-50 dark:bg-red-900/20 border-red-100 dark:border-red-900/40 text-red-700 dark:text-red-400'
                          }`}
                      >
                        <ShieldAlert size={16} className="shrink-0" />
                        <span>{error}</span>
                      </motion.div>
                    )}
                    {resetSuccess && (
                      <motion.div
                        key="success"
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-900/40 text-emerald-700 dark:text-emerald-400 rounded-xl text-xs flex gap-3"
                      >
                        <Loader2 size={16} className="shrink-0" />
                        <span>{resetSuccess}</span>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {!resetOtpSent && (
                    <div className="relative">
                      <input
                        type="email"
                        id="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        autoComplete="email"
                        className="peer w-full pl-11 pr-4 pt-6 pb-2 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-400 hover:border-slate-300 dark:hover:border-slate-600 transition-all bg-transparent text-slate-900 dark:text-white"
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
                  )}

                  {isResetMode && resetOtpSent && (
                    <div className="space-y-4">
                      {/* 6-Digit OTP */}
                      <div className="relative">
                        <input
                          type="text"
                          id="resetOtpCode"
                          required
                          maxLength={6}
                          value={resetOtpCode}
                          onChange={(e) => setResetOtpCode(e.target.value.replace(/\D/g, ''))}
                          className="peer w-full pl-11 pr-4 pt-6 pb-2 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-400 hover:border-slate-300 dark:hover:border-slate-600 transition-all bg-transparent text-slate-900 dark:text-white font-mono"
                          placeholder=" "
                        />
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 peer-focus:text-emerald-500 transition-colors" size={18} />
                        <label
                          htmlFor="resetOtpCode"
                          className={`absolute left-11 pointer-events-none transition-all duration-300 text-slate-500 dark:text-slate-400
                          ${resetOtpCode ? 'top-1.5 text-xs text-emerald-600 dark:text-emerald-400 px-1.5' : 'top-1/2 -translate-y-1/2 text-base peer-focus:text-xs peer-focus:top-1.5 peer-focus:text-emerald-600 dark:peer-focus:text-emerald-400 peer-focus:bg-white dark:peer-focus:bg-slate-900 peer-focus:px-1.5'}`}
                        >
                          6-Digit OTP Code
                        </label>
                      </div>

                      {/* New Password */}
                      <div className="relative">
                        <input
                          type="password"
                          id="newPassword"
                          required
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className="peer w-full pl-11 pr-4 pt-6 pb-2 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-400 hover:border-slate-300 dark:hover:border-slate-600 transition-all bg-transparent text-slate-900 dark:text-white"
                          placeholder=" "
                        />
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 peer-focus:text-emerald-500 transition-colors" size={18} />
                        <label
                          htmlFor="newPassword"
                          className={`absolute left-11 pointer-events-none transition-all duration-300 text-slate-500 dark:text-slate-400
                          ${newPassword ? 'top-1.5 text-xs text-emerald-600 dark:text-emerald-400 px-1.5' : 'top-1/2 -translate-y-1/2 text-base peer-focus:text-xs peer-focus:top-1.5 peer-focus:text-emerald-600 dark:peer-focus:text-emerald-400 peer-focus:bg-white dark:peer-focus:bg-slate-900 peer-focus:px-1.5'}`}
                        >
                          New Password
                        </label>
                      </div>

                      {/* Confirm New Password */}
                      <div className="relative">
                        <input
                          type="password"
                          id="confirmNewPassword"
                          required
                          value={confirmNewPassword}
                          onChange={(e) => setConfirmNewPassword(e.target.value)}
                          className="peer w-full pl-11 pr-4 pt-6 pb-2 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-400 hover:border-slate-300 dark:hover:border-slate-600 transition-all bg-transparent text-slate-900 dark:text-white"
                          placeholder=" "
                        />
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 peer-focus:text-emerald-500 transition-colors" size={18} />
                        <label
                          htmlFor="confirmNewPassword"
                          className={`absolute left-11 pointer-events-none transition-all duration-300 text-slate-500 dark:text-slate-400
                          ${confirmNewPassword ? 'top-1.5 text-xs text-emerald-600 dark:text-emerald-400 px-1.5' : 'top-1/2 -translate-y-1/2 text-base peer-focus:text-xs peer-focus:top-1.5 peer-focus:text-emerald-600 dark:peer-focus:text-emerald-400 peer-focus:bg-white dark:peer-focus:bg-slate-900 peer-focus:px-1.5'}`}
                        >
                          Confirm New Password
                        </label>
                      </div>
                    </div>
                  )}

                  {!isResetMode && (
                    <div className="space-y-1">
                      <div className="relative">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          id="password"
                          required={!isResetMode}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          autoComplete="current-password"
                          className="peer w-full pl-11 pr-12 pt-6 pb-2 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-400 hover:border-slate-300 dark:hover:border-slate-600 transition-all bg-transparent text-slate-900 dark:text-white"
                          placeholder=" "
                        />
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 peer-focus:text-emerald-500 transition-colors" size={18} />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-emerald-500 focus:outline-none transition-colors"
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
                      <div className="flex justify-end px-1">
                        <button
                          type="button"
                          onClick={() => {
                            setIsResetMode(true);
                            setError(null);
                            setResetSuccess(null);
                          }}
                          className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300 transition-colors"
                        >
                          Forgot Password?
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="pt-2">
                    <Button
                      type="submit"
                      className="w-full py-3.5 text-base font-semibold transition-all duration-300 hover:shadow-lg active:scale-[0.98]"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        <span className="flex items-center justify-center gap-2">
                          <Loader2 className="animate-spin" size={18} /> {isResetMode ? (resetOtpSent ? 'Resetting...' : 'Sending...') : 'Signing In...'}
                        </span>
                      ) : (isResetMode ? (resetOtpSent ? 'Reset Password' : 'Send OTP Code') : 'Sign In')}
                    </Button>
                  </div>

                  {isResetMode && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsResetMode(false);
                        setResetOtpSent(false);
                        setError(null);
                        setResetSuccess(null);
                      }}
                      className="w-full text-center text-sm font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
                    >
                      Back to Sign In
                    </button>
                  )}

                  {!isResetMode && (
                    <>
                      <div className="relative py-2">
                        <div className="absolute inset-0 flex items-center">
                          <div className="w-full border-t border-slate-100 dark:border-slate-800"></div>
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                          <span className="bg-white dark:bg-slate-900 px-4 text-slate-400 font-medium">Or </span>
                        </div>
                      </div>

                      <Button
                        variant="outline"
                        type="button"
                        onClick={handleGoogleLogin}
                        className="w-full flex items-center justify-center gap-2 py-3 text-sm border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all dark:text-slate-300"
                      >
                        <svg width="18" height="18" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.51h5.84c-.25 1.31-.98 2.42-2.07 3.16v2.63h3.35c1.96-1.81 3.09-4.47 3.09-7.25z" fill="#4285F4" />
                          <path d="M12 23c2.97 0 5.46-1.01 7.28-2.73l-3.35-2.63c-1.01.68-2.29 1.08-3.93 1.08-3.02 0-5.58-2.04-6.49-4.79H.96v2.67C2.77 20.39 6.62 23 12 23z" fill="#34A853" />
                          <path d="M5.51 14.21c-.23-.68-.36-1.41-.36-2.21s.13-1.53.36-2.21V7.34H.96C.35 8.85 0 10.39 0 12s.35 3.15.96 4.66l4.55-2.45z" fill="#FBBC05" />
                          <path d="M12 4.98c1.64 0 3.11.56 4.27 1.66l3.19-3.19C17.46 1.01 14.97 0 12 0 6.62 0 2.77 2.61 0.96 6.34l4.55 2.45C6.42 6.02 8.98 4.98 12 4.98z" fill="#EA4335" />
                        </svg>
                        Continue with Google
                      </Button>
                    </>
                  )}
                </form>

                <p className="mt-8 text-center text-sm text-slate-500">
                  Don't have an account?{' '}
                  <Link
                    to="/signup"
                    className="text-emerald-600 font-semibold hover:text-emerald-700 transition-colors hover:underline"
                  >
                    Sign up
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
