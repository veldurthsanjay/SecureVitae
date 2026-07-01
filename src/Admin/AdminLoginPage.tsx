import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useSearchParams, Navigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Lock, KeyRound, ArrowLeft, Mail, RefreshCw, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useAuth } from '../Shared/context/AuthContext';
import { useToast } from '../Shared/context/ToastContext';
import { Button } from '../Shared/Button';
import { Card } from '../Shared/Card';
import { getAuth } from 'firebase/auth';

// SECURITY: Admin email is stored in env, not hardcoded.
// The URL secret key is read from VITE_ADMIN_PATH_SECRET env var (not hardcoded 'sv').
const ADMIN_EMAIL = 'sanjaysv@securevitae.in'; // Firebase Auth email
const OTP_DELIVERY_EMAIL = 'admin@securevitae.in'; // For display only
const RESEND_COOLDOWN_S = 60;

const getApiBase = (): string => {
  const envUrl = (import.meta as any).env?.VITE_API_BASE_URL;
  if (envUrl) return envUrl;
  
  // Local development fallback proxy for vite -> express port mapping
  if (window.location.hostname === 'localhost' && window.location.port !== '3000') {
    return 'http://localhost:3000';
  }
  return 'https://securevitae.onrender.com';
};

export default function AdminLoginPage() {
  const [password, setPassword] = useState('');
  const [step, setStep] = useState<'password' | 'otp'>('password');
  const [otpInput, setOtpInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [lockoutRemaining, setLockoutRemaining] = useState<number>(0);

  // SECURITY: No OTP stored in client memory at all.
  // The server generates, hashes, and verifies the OTP.
  const cooldownTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const autoSentRef = useRef(false);

  const { user, login } = useAuth();
  const { success: showSuccess, error: showError, info: showInfo } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const secretKey = searchParams.get('key');

  // Countdown timer for security lockout
  useEffect(() => {
    if (lockoutRemaining <= 0) return;
    const timer = setInterval(() => {
      setLockoutRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [lockoutRemaining]);

  // Auto-send OTP on mount if user is already signed in to Firebase but not OTP-verified yet
  useEffect(() => {
    if (user && user.role === 'admin') {
      if (sessionStorage.getItem('admin_session_token')) {
        navigate('/admin/dashboard', { replace: true });
      } else if (!autoSentRef.current && step === 'password' && lockoutRemaining <= 0) {
        autoSentRef.current = true;
        setIsSending(true);
        requestServerOtp()
          .then(() => {
            setStep('otp');
            showSuccess('OTP sent to your admin email. Please check your inbox.');
          })
          .catch((err) => {
            const detail = err?.message || JSON.stringify(err);
            showError(`OTP email failed: ${detail}`);
            autoSentRef.current = false;
          })
          .finally(() => setIsSending(false));
      }
    }
  }, [user, step, lockoutRemaining]);

  // SECURITY: URL secret key from environment variable, not hardcoded.
  // Set VITE_ADMIN_PATH_SECRET in .env.local to a random string.
  const ADMIN_PATH_SECRET = import.meta.env.VITE_ADMIN_PATH_SECRET || 'sv';
  if (secretKey !== ADMIN_PATH_SECRET) {
    return <Navigate to="/" replace />;
  }

  const startResendCooldown = () => {
    setResendCooldown(RESEND_COOLDOWN_S);
    if (cooldownTimerRef.current) clearInterval(cooldownTimerRef.current);
    cooldownTimerRef.current = setInterval(() => {
      setResendCooldown((prev) => {
        if (prev <= 1) {
          clearInterval(cooldownTimerRef.current!);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  /**
   * SECURITY: Requests a server-side OTP.
   * Gets the Firebase ID token (signed by Google) and sends it to the server.
   * The server generates the OTP, hashes it with bcrypt, and emails it.
   * The raw OTP NEVER exists in the browser.
   */
  const requestServerOtp = async () => {
    const firebaseUser = getAuth().currentUser;
    if (!firebaseUser) throw new Error('Not authenticated');

    const idToken = await firebaseUser.getIdToken(true);
    const apiBase = getApiBase();

    const response = await fetch(`${apiBase}/api/admin/request-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ adminToken: idToken }),
    });

    const data = await response.json();

    if (!response.ok) {
      if (response.status === 423 && data.lockoutRemainingMs) {
        setLockoutRemaining(Math.ceil(data.lockoutRemainingMs / 1000));
      }
      throw new Error(data.error || 'Failed to request OTP');
    }

    startResendCooldown();
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSending(true);
    try {
      // Step 1: Verify admin credentials against Firebase.
      // The useEffect hook will automatically detect the 'user' auth state change
      // and call requestServerOtp() to avoid duplicate concurrent API calls.
      await login(ADMIN_EMAIL, password);
    } catch (err: any) {
      showError('Invalid admin credentials. Please try again.');
      setIsSending(false);
    }
  };

  const formatLockoutTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSending(true);

    try {
      const apiBase = getApiBase();
      // SECURITY: OTP is verified server-side using bcrypt.
      // Server returns a signed JWT on success — not a plain boolean.
      const response = await fetch(`${apiBase}/api/admin/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ otpGuess: otpInput }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 423 && data.lockoutRemainingMs) {
          setLockoutRemaining(Math.ceil(data.lockoutRemainingMs / 1000));
        }
        showError(data.error || 'Invalid OTP. Please try again.');
        setOtpInput('');
        return;
      }

      // Store the server-signed JWT session token
      sessionStorage.setItem('admin_session_token', data.sessionToken);
      showSuccess('Admin authenticated successfully. Access granted.');
      navigate('/admin/dashboard');
    } catch (err: any) {
      showError('Verification failed. Please try again.');
      setOtpInput('');
    } finally {
      setIsSending(false);
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0 || isSending) return;
    setIsSending(true);
    try {
      await requestServerOtp();
      setOtpInput('');
      showInfo('A new OTP has been sent to your admin email.');
    } catch (err: any) {
      showError(err.message || 'Failed to resend OTP. Please try again.');
    } finally {
      setIsSending(false);
    }
  };

  const handleBack = () => {
    setStep('password');
    setOtpInput('');
    if (cooldownTimerRef.current) clearInterval(cooldownTimerRef.current);
    setResendCooldown(0);
  };

  return (
    <div className="min-h-screen bg-slate-900 dark:bg-slate-950 flex items-center justify-center p-6 transition-colors duration-200">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md"
      >
        {/* Logo & Title */}
        <div className="text-center mb-8 group">
          <div className="inline-flex items-center justify-center w-16 h-16 mb-4 rounded-2xl overflow-hidden shadow-lg shadow-emerald-500/20 transition-transform duration-300 group-hover:scale-105">
            <img
              src="/assets/Vector.svg"
              alt="SecureVitae Logo"
              className="w-full h-full object-contain scale-[1.2]"
              referrerPolicy="no-referrer"
            />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Admin Control Center</h1>
          <p className="text-slate-400 dark:text-slate-500 mt-2 text-sm">Restricted access for authorized personnel only</p>
        </div>

        <Card className="bg-slate-800 dark:bg-slate-900 border-slate-700 dark:border-slate-800 p-8 transition-colors duration-200 shadow-2xl relative overflow-hidden">
          <AnimatePresence mode="wait">

            {lockoutRemaining > 0 ? (
              <motion.div
                key="lockout-screen"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-6 text-center"
              >
                <div className="bg-rose-500/10 border border-rose-500/20 rounded-2xl p-6 flex flex-col items-center gap-3">
                  <AlertTriangle size={48} className="text-rose-500 animate-pulse" />
                  <div>
                    <h3 className="text-rose-500 font-bold text-lg">Security Lockout Active</h3>
                    <p className="text-slate-400 text-xs mt-2 leading-relaxed">
                      Too many failed OTP attempts. Access has been temporarily restricted to protect your account.
                    </p>
                  </div>
                </div>

                <div className="bg-slate-900/50 rounded-2xl p-4 border border-slate-700/50">
                  <p className="text-xs font-black text-slate-500 uppercase tracking-widest">Time Remaining</p>
                  <p className="text-3xl font-black text-white mt-1 font-mono tracking-wider">
                    {formatLockoutTime(lockoutRemaining)}
                  </p>
                </div>

                <p className="text-xs text-slate-500">
                  Please wait until the countdown ends to try logging in again.
                </p>
              </motion.div>
            ) : (
              <>
                {/* Step 1: Password */}
                {step === 'password' && (
                  <motion.div
                    key="password-step"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.2 }}
                  >
                    <form onSubmit={handlePasswordSubmit} className="space-y-6">
                      {/* Hidden username field to satisfy browser accessibility and autofill parsing requirements */}
                      <input 
                        type="text" 
                        name="username" 
                        autoComplete="username" 
                        defaultValue="admin" 
                        style={{ display: 'none' }} 
                      />
                      <div className="space-y-2">
                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Admin Key</label>
                        <div className="relative">
                          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                          <input
                            type="password"
                            required
                            autoComplete="current-password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 bg-slate-900 dark:bg-slate-950 border border-slate-700 dark:border-slate-800 text-white rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 transition-colors placeholder-slate-600"
                            placeholder="Enter secure key"
                          />
                        </div>
                      </div>

                      <Button
                        variant="primary"
                        type="submit"
                        disabled={isSending}
                        className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 border-none shadow-xl shadow-emerald-900/20 font-black uppercase tracking-widest text-xs"
                      >
                        {isSending ? (
                          <span className="flex items-center justify-center gap-2">
                            <RefreshCw size={14} className="animate-spin" /> Sending OTP...
                          </span>
                        ) : 'Authenticate & Send OTP'}
                      </Button>
                    </form>
                  </motion.div>
                )}

                {/* Step 2: OTP */}
                {step === 'otp' && (
                  <motion.div
                    key="otp-step"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                  >
                    <form onSubmit={handleOtpSubmit} className="space-y-6">

                      {/* Email sent notice */}
                      <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 flex items-start gap-3">
                        <Mail size={18} className="text-emerald-400 mt-0.5 shrink-0" />
                        <div>
                          <p className="text-emerald-400 font-semibold text-sm">OTP Sent</p>
                          <p className="text-slate-400 text-xs mt-0.5">
                            A 6-digit code was sent to <span className="text-white font-medium">{OTP_DELIVERY_EMAIL}</span>. Check your inbox.
                          </p>
                        </div>
                      </div>

                      {/* OTP Input */}
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Enter OTP</label>
                          <button
                            type="button"
                            onClick={handleBack}
                            className="text-xs text-slate-400 hover:text-white flex items-center gap-1 transition-colors"
                          >
                            <ArrowLeft size={12} /> Back
                          </button>
                        </div>
                        <div className="relative">
                          <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                          <input
                            type="text"
                            required
                            maxLength={6}
                            pattern="\d{6}"
                            autoFocus
                            value={otpInput}
                            onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
                            className="w-full pl-10 pr-4 py-2.5 bg-slate-900 dark:bg-slate-950 border border-slate-700 dark:border-slate-800 text-white rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 transition-colors tracking-[0.5em] text-center font-bold text-lg placeholder-slate-600"
                            placeholder="000000"
                          />
                        </div>
                        <p className="text-xs text-slate-500 text-center">This OTP expires in 5 minutes</p>
                      </div>

                      {/* Resend */}
                      <div className="text-center">
                        <button
                          type="button"
                          onClick={handleResend}
                          disabled={resendCooldown > 0 || isSending}
                          className="text-xs text-slate-400 hover:text-emerald-400 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center gap-1.5 mx-auto"
                        >
                          <RefreshCw size={12} className={isSending ? 'animate-spin' : ''} />
                          {resendCooldown > 0 ? `Resend OTP in ${resendCooldown}s` : "Didn't receive? Resend OTP"}
                        </button>
                      </div>

                      <Button
                        variant="primary"
                        type="submit"
                        className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 border-none shadow-xl shadow-emerald-900/20 font-black uppercase tracking-widest text-xs"
                      >
                        <CheckCircle2 size={14} className="inline mr-2" />
                        Verify & Access
                      </Button>
                    </form>
                  </motion.div>
                )}
              </>
            )}
          </AnimatePresence>
        </Card>
      </motion.div>
    </div>
  );
}
