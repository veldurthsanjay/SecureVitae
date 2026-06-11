import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useSearchParams, Navigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Lock, KeyRound, ArrowLeft, Mail, RefreshCw, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../Shared/context/AuthContext';
import { useToast } from '../Shared/context/ToastContext';
import { Button } from '../Shared/Button';
import { Card } from '../Shared/Card';
import { sendAdminOtpEmail } from '../Shared/lib/emailService';

const ADMIN_EMAIL = 'sanjaysv@securevitae.in';        // Firebase Auth email (login)
const OTP_DELIVERY_EMAIL = 'admin@securevitae.in';      // New live Zoho inbox where OTP is delivered
const OTP_EXPIRY_MS = 5 * 60 * 1000; // 5 minutes
const RESEND_COOLDOWN_S = 60; // 60 seconds before resend is allowed

function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export default function AdminLoginPage() {
  const [password, setPassword] = useState('');
  const [step, setStep] = useState<'password' | 'otp'>('password');
  const [otpInput, setOtpInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  // Store OTP and its expiry in refs (not state) to avoid re-renders leaking values
  const otpRef = useRef('');
  const otpExpiryRef = useRef(0);
  const cooldownTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const autoSentRef = useRef(false);

  const { user, login } = useAuth();
  const { success: showSuccess, error: showError, info: showInfo } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const secretKey = searchParams.get('key');

  // Auto-send OTP on mount if user is already signed in to Firebase but not OTP-verified yet
  useEffect(() => {
    if (user && user.role === 'admin') {
      if (sessionStorage.getItem('admin_otp_verified') === 'true') {
        navigate('/admin/dashboard', { replace: true });
      } else if (!otpRef.current && !autoSentRef.current && step === 'password') {
        autoSentRef.current = true;
        setIsSending(true);
        sendOtp()
          .then(() => {
            setStep('otp');
            showSuccess('You are signed in. OTP sent to your admin email.');
          })
          .catch((err) => {
            const detail = err?.text || err?.message || JSON.stringify(err);
            showError(`OTP email failed: ${detail}`);
            autoSentRef.current = false;
          })
          .finally(() => {
            setIsSending(false);
          });
      }
    }
  }, [user, step]);

  if (secretKey !== 'sv') {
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

  const sendOtp = async () => {
    const otp = generateOtp();
    otpRef.current = otp;
    otpExpiryRef.current = Date.now() + OTP_EXPIRY_MS;

    await sendAdminOtpEmail(OTP_DELIVERY_EMAIL, otp);
    startResendCooldown();
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSending(true);
    try {
      // Step 1: Verify admin credentials against Firebase
      await login(ADMIN_EMAIL, password);
    } catch (err: any) {
      showError('Invalid admin credentials. Please try again.');
      setIsSending(false);
      return;
    }

    try {
      // Step 2: Generate & send OTP to admin email
      await sendOtp();
      setStep('otp');
      showSuccess('OTP sent to your admin email. Please check your inbox.');
    } catch (err: any) {
      const detail = err?.text || err?.message || JSON.stringify(err);
      showError(`OTP email failed: ${detail}`);
      console.error('[AdminLogin] Full OTP error:', err);
    } finally {
      setIsSending(false);
    }
  };

  const handleOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Check expiry
    if (Date.now() > otpExpiryRef.current) {
      showError('OTP has expired. Please request a new one.');
      setOtpInput('');
      return;
    }

    // Verify OTP
    if (otpInput === otpRef.current) {
      showSuccess('Admin authenticated successfully. Access granted.');
      sessionStorage.setItem('admin_otp_verified', 'true');
      navigate('/admin/dashboard');
    } else {
      showError('Invalid OTP. Please check your email and try again.');
      setOtpInput('');
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0 || isSending) return;
    setIsSending(true);
    try {
      await sendOtp();
      setOtpInput('');
      showInfo('A new OTP has been sent to your admin email.');
    } catch {
      showError('Failed to resend OTP. Please try again.');
    } finally {
      setIsSending(false);
    }
  };

  const handleBack = () => {
    setStep('password');
    setOtpInput('');
    otpRef.current = '';
    otpExpiryRef.current = 0;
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
          </AnimatePresence>
        </Card>
      </motion.div>
    </div>
  );
}
