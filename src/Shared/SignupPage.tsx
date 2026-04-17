import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, Lock, User, Eye, EyeOff, Loader2, ShieldAlert, AlertOctagon } from 'lucide-react';
import { useAuth } from './context/AuthContext';
import { Button } from './Button';
import { Card } from './Card';

export default function SignupPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [showLinkPrompt, setShowLinkPrompt] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { signup, loginWithGoogle, addPasswordToAccount } = useAuth() as any;
  const navigate = useNavigate();

  const handleRedirection = (user: any) => {
    if (!user.role) {
      navigate('/portal-entry');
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
        className="md:hidden flex items-center gap-2 cursor-pointer group z-50 mb-6"
        onClick={() => navigate('/')}
      >
        <div className="w-9 h-9 flex items-center justify-center p-0 transition-transform duration-300 group-hover:scale-110">
          <img 
            src="/assets/securevitae.png" 
            alt="SecureVitae Logo" 
            className="w-full h-full object-contain" 
          />
        </div>
        <span className="text-lg font-black bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent tracking-tight">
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
            <div className="w-12 h-12 flex items-center justify-center p-0 transition-transform duration-300 group-hover:scale-110">
              <img 
                src="/assets/securevitae.png" 
                alt="SecureVitae Logo" 
                className="w-full h-full object-contain" 
              />
            </div>
            <span className="text-2xl font-black bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent tracking-tight">
              SecureVitae
            </span>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-10 md:gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.9, ease: "easeOut" }}
              className="hidden md:flex flex-col items-center justify-center text-center"
            >
              <div className="w-full max-w-md h-120 overflow-hidden rounded-xl">
                <video
                  className="w-full h-full object-cover drop-shadow-2xl dark:opacity-80"
                  autoPlay={true}
                  loop={true}
                  muted={true}
                  playsInline={true}
                  disablePictureInPicture
                  controls={false}
                >
                  <source src="/assets/SignUp2.mp4" type="video/mp4" />
                </video>
              </div>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6, duration: 0.8 }}
                className="mt-8 text-xl font-medium text-slate-700 dark:text-slate-300 max-w-sm"
              >
                Join the most <span className="text-emerald-600 dark:text-emerald-400 font-bold">trusted</span> hiring platform in India
              </motion.p>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8, duration: 0.8 }}
                className="mt-3 text-slate-500 dark:text-slate-400"
              >
                Verified companies • Real opportunities • No fake jobs
              </motion.p>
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

                <div className="text-center mb-10 md:mb-12">
                  <h1 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white">Sign up</h1>
                  <p className="text-slate-500 dark:text-slate-400 mt-3 text-lg">
                    Join the world's most trusted job portal
                  </p>
                </div>
                
                <form onSubmit={handleSubmit} className="space-y-5">
                  <AnimatePresence>
                    {error && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className={`p-5 rounded-2xl text-sm border-2 flex gap-3 shadow-xl transition-all duration-300 ${
                          error.includes('Administrative Notice') 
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
                                href="mailto:support@securevitae.com" 
                                className="inline-flex items-center gap-1.5 text-red-700 dark:text-red-400 font-bold hover:underline text-[12px]"
                              >
                                support@securevitae.com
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
                  {/* ... existing form fields remain same ... */}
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