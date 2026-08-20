import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ShieldCheck, ArrowLeft, RefreshCw, Mail, CheckCircle2, KeyRound, Lock } from 'lucide-react';
import { useAuth } from './context/AuthContext';
import { Button } from './Button';
import { Card } from './Card';

export default function EmailVerificationPage() {
  const [otp, setOtp] = useState<string[]>(['', '', '', '', '', '']);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resendDisabled, setResendDisabled] = useState(false);
  const [timer, setTimer] = useState(60);
  const [lockoutTimeLeft, setLockoutTimeLeft] = useState<number>(0);
  
  const { user, sendVerificationEmail, verifyAccountOtp, logout } = useAuth();
  const navigate = useNavigate();
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    const expiresAt = sessionStorage.getItem('sv_lockout_expires_at');
    if (expiresAt) {
      const remainingMs = parseInt(expiresAt, 10) - Date.now();
      if (remainingMs > 0) {
        setLockoutTimeLeft(Math.ceil(remainingMs / 1000));
      } else {
        sessionStorage.removeItem('sv_lockout_expires_at');
      }
    }
  }, []);

  useEffect(() => {
    let interval: any;
    if (lockoutTimeLeft > 0) {
      interval = setInterval(() => {
        setLockoutTimeLeft((prev) => {
          if (prev <= 1) {
            sessionStorage.removeItem('sv_lockout_expires_at');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [lockoutTimeLeft]);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (user.isEmailVerified && user.role) {
      if (user.role === 'hr') navigate('/hr/dashboard');
      else if (user.role === 'jobseeker') navigate('/job-seeker/dashboard');
      else if (user.role === 'admin') navigate('/admin/dashboard');
    }
  }, [user, navigate]);

  useEffect(() => {
    let interval: any;
    if (resendDisabled && timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    } else if (timer === 0) {
      setResendDisabled(false);
      setTimer(60);
    }
    return () => clearInterval(interval);
  }, [resendDisabled, timer]);

  const handleOtpChange = (index: number, value: string) => {
    // Allow digits only
    if (value && !/^\d+$/.test(value)) return;

    const newOtp = [...otp];
    
    // Handle pasted strings (e.g. user pastes '592814')
    if (value.length > 1) {
      const pastedDigits = value.slice(0, 6).split('');
      for (let i = 0; i < 6; i++) {
        newOtp[i] = pastedDigits[i] || '';
      }
      setOtp(newOtp);
      const nextFocus = Math.min(pastedDigits.length, 5);
      inputRefs.current[nextFocus]?.focus();
      return;
    }

    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input box
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerifyOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const fullCode = otp.join('');
    if (fullCode.length !== 6) {
      setError('Please enter the full 6-digit verification code.');
      return;
    }

    setError(null);
    setSuccess(null);
    setIsSubmitting(true);

    try {
      const isVerified = await verifyAccountOtp(fullCode);
      if (isVerified) {
        setSuccess('Account verified successfully! Redirecting...');
        setTimeout(() => {
          if (user?.role === 'hr') navigate('/hr/dashboard');
          else if (user?.role === 'jobseeker') navigate('/job-seeker/dashboard');
          else if (user?.role === 'admin') navigate('/admin/dashboard');
          else navigate('/login');
        }, 1000);
      } else {
        setError('Invalid or expired verification code. Please check your inbox or click Resend Code.');
      }
    } catch (err: any) {
      setError(err.message || 'Verification failed. Please try again.');
      if (err.message?.includes('lockout active') || err.message?.includes('Too many failed attempts')) {
        const match = err.message.match(/wait (\d+) minute/);
        const minutes = match ? parseInt(match[1], 10) : 5;
        const expiryTime = Date.now() + minutes * 60 * 1000;
        sessionStorage.setItem('sv_lockout_expires_at', expiryTime.toString());
        setLockoutTimeLeft(minutes * 60);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResend = async () => {
    setError(null);
    setSuccess(null);
    setResendDisabled(true);
    setIsSubmitting(true);
    try {
      await sendVerificationEmail();
      setSuccess('A new 6-digit verification code has been sent to your email!');
    } catch (err: any) {
      setError(err.message || 'Failed to resend verification code');
      setResendDisabled(false);
    } finally {
      setIsSubmitting(false);
    }
  };


  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md"
      >
        <Card className="p-8 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl rounded-2xl">

          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 rounded-2xl flex items-center justify-center mx-auto mb-4 text-emerald-600 dark:text-emerald-400">
              <KeyRound size={32} />
            </div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Verify Your Email</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-2 text-sm">
              We've sent a 6-digit verification code to <br />
              <span className="font-semibold text-slate-700 dark:text-slate-300">{user?.email}</span>
            </p>
          </div>

          <form onSubmit={handleVerifyOtp} className="space-y-6">
            {error && (
              <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/30 rounded-xl">
                <p className="text-sm text-red-600 dark:text-red-400 text-center font-medium">
                  {error}
                </p>
              </div>
            )}

            {success && (
              <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-900/30 rounded-xl flex items-center gap-3">
                <CheckCircle2 size={18} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                <p className="text-sm text-emerald-600 dark:text-emerald-400 font-medium">
                  {success}
                </p>
              </div>
            )}

            {/* 6-Digit OTP Inputs */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 text-center mb-3">
                Enter 6-Digit Verification Code
              </label>
              <div className="flex justify-between gap-2">
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => (inputRefs.current[index] = el)}
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={digit}
                    disabled={lockoutTimeLeft > 0}
                    onChange={(e) => handleOtpChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    className="w-12 h-14 text-center text-xl font-bold rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 transition-all shadow-sm disabled:opacity-50"
                  />
                ))}
              </div>
            </div>

            {lockoutTimeLeft > 0 && (
              <div className="p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-900/30 rounded-xl flex items-center gap-3">
                <Lock size={18} className="text-amber-600 dark:text-amber-400 shrink-0" />
                <p className="text-sm text-amber-600 dark:text-amber-400 font-medium">
                  Security Lockout Active. Please wait {Math.floor(lockoutTimeLeft / 60)}m {lockoutTimeLeft % 60}s.
                </p>
              </div>
            )}

            <Button
              type="submit"
              disabled={isSubmitting || otp.join('').length !== 6 || lockoutTimeLeft > 0}
              className="w-full py-4 rounded-xl font-bold shadow-lg shadow-emerald-600/20"
            >
              {isSubmitting ? 'Verifying Code...' : 'Verify OTP & Activate Account'}
            </Button>

            <div className="text-center pt-2">
              <button
                type="button"
                onClick={handleResend}
                disabled={resendDisabled || isSubmitting || lockoutTimeLeft > 0}
                className="text-sm font-semibold text-emerald-600 hover:text-emerald-700 disabled:text-slate-400 transition-colors flex items-center justify-center gap-2 mx-auto"
              >
                <RefreshCw size={16} className={isSubmitting ? 'animate-spin' : ''} />
                {resendDisabled ? `Resend Code in ${timer}s` : 'Resend 6-Digit Code'}
              </button>
            </div>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 text-center">
            <button
              onClick={logout}
              className="text-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 flex items-center justify-center gap-2 mx-auto"
            >
              <ArrowLeft size={16} />
              Back to Login
            </button>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
