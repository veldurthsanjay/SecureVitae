import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { applyActionCode, verifyPasswordResetCode, confirmPasswordReset } from 'firebase/auth';
import { auth } from './lib/firebase';
import { MailCheck, AlertCircle, KeyRound, ArrowRight, ShieldCheck, CheckCircle } from 'lucide-react';
import { Card } from './Card';
import { Button } from './Button';
import { LoadingSpinner } from './LoadingSpinner';

export default function AuthActionPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const mode = searchParams.get('mode');
  const oobCode = searchParams.get('oobCode');

  const [status, setStatus] = useState<'loading' | 'success' | 'error' | 'awaiting-password'>('loading');
  const [errorMessage, setErrorMessage] = useState('');
  
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [email, setEmail] = useState<string | null>(null);

  const hasProcessed = React.useRef(false);

  useEffect(() => {
    if (!mode || !oobCode) {
      setStatus('error');
      setErrorMessage('Invalid or missing authentication code. Please request a new link.');
      return;
    }

    // Guard against React Strict Mode double-running in development
    if (hasProcessed.current) return;
    hasProcessed.current = true;

    const processAction = async () => {
      try {
        if (mode === 'verifyEmail') {
          await applyActionCode(auth, oobCode);
          setStatus('success');
        } else if (mode === 'resetPassword') {
          // First verify the code is still valid
          const resetEmail = await verifyPasswordResetCode(auth, oobCode);
          setEmail(resetEmail);
          setStatus('awaiting-password');
        } else if (mode === 'recoverEmail') {
          // Note: Recover email is less common but good to handle generically
          await applyActionCode(auth, oobCode);
          setStatus('success');
        } else {
          setStatus('error');
          setErrorMessage('Unknown authentication action requested.');
        }
      } catch (err: any) {
        setStatus('error');
        if (err.code === 'auth/invalid-action-code') {
          setErrorMessage('This link has expired or has already been used. Please request a new one.');
        } else {
          setErrorMessage(err.message || 'An error occurred while processing your request.');
        }
      }
    };

    processAction();
  }, [mode, oobCode]);

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }
    if (newPassword.length < 6) {
      setErrorMessage('Password must be at least 6 characters.');
      return;
    }

    setStatus('loading');
    try {
      await confirmPasswordReset(auth, oobCode!, newPassword);
      setStatus('success');
    } catch (err: any) {
      setStatus('error');
      setErrorMessage(err.message || 'Failed to reset password.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-4">
      <Link to="/" className="flex items-center gap-2 mb-8 group">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-emerald-500/20 group-hover:shadow-emerald-500/40 transition-all">
          S
        </div>
        <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-600 to-teal-600 dark:from-emerald-400 dark:to-teal-400">
          SecureVitae
        </span>
      </Link>

      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <Card className="p-8 bg-white dark:bg-slate-900 shadow-xl border border-slate-100 dark:border-slate-800">
          
          {status === 'loading' && (
            <div className="flex flex-col items-center py-8 space-y-6">
              <LoadingSpinner />
              <p className="text-slate-500 dark:text-slate-400 font-semibold animate-pulse">
                {mode === 'resetPassword' ? 'Verifying security code...' : 'Verifying your email...'}
              </p>
            </div>
          )}

          {status === 'success' && (
            <div className="flex flex-col items-center text-center py-4 space-y-6">
              <div className="w-20 h-20 rounded-full bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center">
                <CheckCircle className="text-emerald-500 w-10 h-10" />
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                  {mode === 'resetPassword' ? 'Password Reset Complete!' : 'Email Verified!'}
                </h2>
                <p className="text-slate-500 dark:text-slate-400 text-sm">
                  {mode === 'resetPassword' 
                    ? 'Your password has been securely updated. You can now log in.' 
                    : 'Your email address has been successfully verified. Welcome to the platform!'}
                </p>
              </div>
              <Button onClick={() => navigate('/login')} className="w-full mt-4 py-3.5 shadow-lg shadow-emerald-600/20">
                Continue to Login
              </Button>
            </div>
          )}

          {status === 'error' && (
            <div className="flex flex-col items-center text-center py-4 space-y-6">
              <div className="w-20 h-20 rounded-full bg-rose-50 dark:bg-rose-900/20 flex items-center justify-center">
                <AlertCircle className="text-rose-500 w-10 h-10" />
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Verification Failed</h2>
                <p className="text-slate-500 dark:text-slate-400 text-sm">{errorMessage}</p>
              </div>
              <Button onClick={() => navigate('/login')} variant="secondary" className="w-full mt-4 py-3.5">
                Back to Login
              </Button>
            </div>
          )}

          {status === 'awaiting-password' && (
            <div className="flex flex-col py-2 space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center shrink-0">
                  <KeyRound className="text-indigo-600 dark:text-indigo-400" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">Create New Password</h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 truncate max-w-[250px]">
                    For {email}
                  </p>
                </div>
              </div>

              <form onSubmit={handlePasswordReset} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase">New Password</label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all text-base dark:text-slate-200"
                    placeholder="Min. 6 characters"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase">Confirm Password</label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all text-base dark:text-slate-200"
                    placeholder="Repeat new password"
                  />
                </div>
                
                {errorMessage && (
                  <p className="text-sm text-rose-500 font-semibold">{errorMessage}</p>
                )}

                <Button type="submit" className="w-full py-3.5 shadow-lg shadow-emerald-600/20 pt-2">
                  Reset Password
                </Button>
              </form>
            </div>
          )}

        </Card>

        <div className="mt-8 flex justify-center">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 dark:text-slate-500">
            <ShieldCheck size={14} />
            Secured by SecureVitae
          </div>
        </div>
      </motion.div>
    </div>
  );
}
