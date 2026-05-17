import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ShieldCheck, ArrowLeft, RefreshCw, Mail, CheckCircle2, ShieldAlert } from 'lucide-react';
import { useAuth } from './context/AuthContext';
import { Button } from './Button';
import { Card } from './Card';

export default function EmailVerificationPage() {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resendDisabled, setResendDisabled] = useState(false);
  const [timer, setTimer] = useState(60);
  const { user, sendVerificationEmail, checkEmailVerification, logout } = useAuth();
  const navigate = useNavigate();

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

  const handleCheckVerification = async () => {
    setError(null);
    setIsSubmitting(true);
    try {
      const isVerified = await checkEmailVerification();
      if (isVerified) {
        if (user?.role === 'hr') navigate('/hr/dashboard');
        else if (user?.role === 'jobseeker') navigate('/job-seeker/dashboard');
        else if (user?.role === 'admin') navigate('/admin/dashboard');
      } else {
        setError('Email not verified yet. Please check your inbox and click the link.');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to check verification status');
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
      setSuccess('Verification email sent! Please check your inbox.');
    } catch (err: any) {
      setError(err.message || 'Failed to resend verification email');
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
              <Mail size={32} />
            </div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Verify Your Email</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-4">
              We've sent a verification link to <br />
              <span className="font-semibold text-slate-700 dark:text-slate-300">{user?.email}</span>
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-4">
              Please click the link in the email to verify your account. Once verified, you can refresh this page or log in again to access the platform.
            </p>
          </div>

          <div className="space-y-6">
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

            {/* Network Blocked Notice */}
            {(error?.includes('blocked-by-client') || error?.includes('unavailable')) && (
              <div className="p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/50 rounded-xl flex gap-3 shadow-sm">
                <ShieldAlert size={20} className="text-amber-600 dark:text-amber-500 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-sm font-bold text-amber-900 dark:text-amber-200">Network Interference Detected</p>
                  <p className="text-[11px] leading-relaxed text-amber-800/80 dark:text-amber-300/80">
                    An AdBlocker or firewall is blocking the secure connection to our database. 
                    <span className="block mt-1 font-bold italic">Please disable your AdBlocker for securevitae.in and refresh to continue.</span>
                  </p>
                </div>
              </div>
            )}

            <Button
              onClick={handleCheckVerification}
              disabled={isSubmitting}
              className="w-full py-4 rounded-xl font-bold shadow-lg shadow-emerald-600/20"
            >
              {isSubmitting ? 'Checking...' : "I've Verified My Email"}
            </Button>

            <div className="text-center">
              <button
                type="button"
                onClick={handleResend}
                disabled={resendDisabled || isSubmitting}
                className="text-sm font-semibold text-emerald-600 hover:text-emerald-700 disabled:text-slate-400 transition-colors flex items-center justify-center gap-2 mx-auto"
              >
                <RefreshCw size={16} className={isSubmitting ? 'animate-spin' : ''} />
                {resendDisabled ? `Resend link in ${timer}s` : 'Resend Verification Email'}
              </button>
            </div>
          </div>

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
