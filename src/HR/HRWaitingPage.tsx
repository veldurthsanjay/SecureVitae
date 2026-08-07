import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, Clock, CheckCircle2, AlertCircle, LogOut, Eye, Send, Search, ShieldCheck } from 'lucide-react';
import { useAuth } from '../Shared/context/AuthContext';
import { Card } from '../Shared/Card';
import { Button } from '../Shared/Button';

export default function HRWaitingPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [timeLeft, setTimeLeft] = useState(300);

  useEffect(() => {
    if (user?.verificationStatus === 'approved') {
      localStorage.removeItem('hrVerificationExpiry');
      localStorage.setItem('sv_show_verification_success_modal', 'true');
      navigate('/hr/dashboard');
    } else if (user && (user.verificationStatus === 'none' || !user.companyDetails)) {
      navigate('/hr/verify');
    }
  }, [user, navigate]);

  useEffect(() => {
    let expiry = localStorage.getItem('hrVerificationExpiry');
    let targetTime = expiry ? parseInt(expiry, 10) : 0;
    let now = Math.floor(Date.now() / 1000);

    // Start from 5:00 when entering fresh or expired, or if old timer exceeds 300s
    if (!targetTime || targetTime <= now || (targetTime - now) > 300) {
      targetTime = now + 300;
      localStorage.setItem('hrVerificationExpiry', targetTime.toString());
    }

    const updateTimer = () => {
      const currentNow = Math.floor(Date.now() / 1000);
      let remaining = targetTime - currentNow;

      if (remaining <= 0) {
        targetTime = currentNow + 300;
        localStorage.setItem('hrVerificationExpiry', targetTime.toString());
        remaining = 300;
      }
      setTimeLeft(remaining);
    };

    updateTimer();
    const timer = setInterval(updateTimer, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!user?.companyDetails || (user.verificationStatus !== 'pending' && user.verificationStatus !== 'rejected')) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-500 text-sm font-semibold">
        Redirecting to company verification setup...
      </div>
    );
  }

  // Calculate verification percentage and progress ring parameters
  const percent = Math.min(100, Math.floor(((300 - timeLeft) / 300) * 100));
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percent / 100) * circumference;

  const steps = [
    { id: 1, label: "Document upload", start: 0, end: 15 },
    { id: 2, label: "MCA/LLPIN registry lookup", start: 15, end: 45 },
    { id: 3, label: "Corporate domain validation", start: 45, end: 80 },
    { id: 4, label: "Issuing recruitment license", start: 80, end: 100 }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white dark:from-slate-950 dark:to-slate-900 flex items-center justify-center p-4 sm:p-6 lg:p-8 transition-colors duration-200">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-5xl"
      >
        <Card className="relative p-6 sm:p-8 lg:p-12 text-center shadow-xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl sm:rounded-2xl transition-colors duration-200">
          <div className="flex flex-col lg:flex-row gap-8 items-start mb-8 sm:mb-10 text-center lg:text-left">
            <div className="flex-1 w-full flex flex-col items-center lg:items-start">
              <div className="flex items-center gap-4 mb-4 justify-center lg:justify-start w-full sm:w-auto">
                <button
                  onClick={() => navigate('/hr/dashboard')}
                  className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:border-emerald-200 dark:hover:border-emerald-800/50 transition-all shadow-sm group shrink-0"
                  title="Back to Dashboard"
                >
                  <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
                </button>
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2 tracking-tight">
                  {user.verificationStatus === 'rejected' ? 'Verification Update' : 'Building Corporate Shield'}
                  <ShieldCheck className="text-emerald-600 dark:text-emerald-400 animate-pulse shrink-0" size={24} />
                </h1>
              </div>

              <p className="text-slate-500 dark:text-slate-400 text-sm sm:text-base leading-relaxed text-center lg:text-left pl-0 lg:pl-12 mb-6">
                {user.verificationStatus === 'rejected'
                  ? 'We were unable to verify your company details at this time.'
                  : 'We are currently validating your company information and corporate identity records. This high-trust verification typically takes about 5 minutes.'}
              </p>

              {/* While verification is pending — stacked vertically to fill empty column space */}
              {(!user.verificationStatus || user.verificationStatus === 'pending') && (
                <div className="w-full pl-0 lg:pl-12 mt-2">
                  <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3 text-center lg:text-left">While verification is pending…</p>
                  <div className="flex flex-col gap-3 w-full">
                    <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/20 border border-slate-100 dark:border-slate-800/60 text-left backdrop-blur-sm">
                      <div className="w-7 h-7 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 flex items-center justify-center shrink-0">
                        <Eye size={14} className="text-emerald-600 dark:text-emerald-400" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-100">You can explore the platform</p>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 leading-relaxed">Browse candidates and features freely.</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/20 border border-slate-100 dark:border-slate-800/60 text-left backdrop-blur-sm">
                      <div className="w-7 h-7 rounded-lg bg-amber-50 dark:bg-amber-950/30 flex items-center justify-center shrink-0">
                        <Send size={14} className="text-amber-600 dark:text-amber-400" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-100">Posting jobs is locked</p>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 leading-relaxed">You can publish jobs only after your company is verified.</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/20 border border-slate-100 dark:border-slate-800/60 text-left backdrop-blur-sm">
                      <div className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800/50 flex items-center justify-center shrink-0">
                        <Search size={14} className="text-slate-500 dark:text-slate-400" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-100">Company not yet listed</p>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 leading-relaxed">Your company won't appear in the candidate directory until approved.</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {!user.verificationStatus || user.verificationStatus === 'pending' ? (
              <div className="bg-slate-50 dark:bg-slate-800/40 rounded-2xl p-6 sm:p-8 border border-slate-100 dark:border-slate-800 w-full lg:w-80 shrink-0 text-center shadow-lg backdrop-blur-md">
                {/* Circular Shield Forge Progress */}
                <div className="relative w-28 h-28 mx-auto flex items-center justify-center mb-6">
                  {/* Outer pulsing atmospheric glow */}
                  <div className="absolute inset-0 rounded-full bg-emerald-500/5 dark:bg-emerald-400/5 animate-pulse" />
                  
                  {/* Circular progress SVG */}
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 112 112">
                    {/* Track circle */}
                    <circle
                      cx="56"
                      cy="56"
                      r="38"
                      className="stroke-slate-200 dark:stroke-slate-800 fill-none"
                      strokeWidth="5"
                    />
                    {/* Progress circle with custom linear trail */}
                    <motion.circle
                      cx="56"
                      cy="56"
                      r="38"
                      className="stroke-emerald-500 dark:stroke-emerald-400 fill-none"
                      strokeWidth="5"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      initial={{ strokeDashoffset: circumference }}
                      animate={{ strokeDashoffset }}
                      transition={{ duration: 0.5, ease: "easeInOut" }}
                    />
                  </svg>
                  
                  {/* Absolute Centered Shield & Percentage */}
                  <div className="absolute flex flex-col items-center justify-center">
                    <ShieldCheck size={26} className="text-emerald-500 dark:text-emerald-400 animate-pulse" />
                    <span className="text-[10px] font-black text-slate-800 dark:text-slate-100 tracking-tighter mt-1">
                      {percent === 100 ? 'Audit Done' : `${percent}%`}
                    </span>
                  </div>
                </div>

                <div className="text-center mb-4">
                  <div className="text-xs font-mono font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                    Estimate: {formatTime(timeLeft)}
                  </div>
                </div>

                {/* AI Auditor Live Stream Log */}
                <div className="mt-5 space-y-3 text-left border-t border-slate-100 dark:border-slate-800/80 pt-5">
                  <p className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2.5">AI AUDITOR LOG</p>
                  {steps.map((step) => {
                    const isCompleted = percent >= step.end;
                    const isActive = percent >= step.start && percent < step.end;
                    
                    return (
                      <div 
                        key={step.id} 
                        className={`flex items-center gap-3 transition-all duration-300 ${
                          isActive ? 'opacity-100 scale-100' : isCompleted ? 'opacity-90' : 'opacity-35'
                        }`}
                      >
                        <div className="shrink-0 flex items-center justify-center w-4 h-4">
                          {isCompleted ? (
                            <div className="w-3.5 h-3.5 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[8.5px] font-bold shadow-sm shadow-emerald-500/20">
                              ✓
                            </div>
                          ) : isActive ? (
                            <div className="w-3.5 h-3.5 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin" />
                          ) : (
                            <div className="w-3 h-3 rounded-full border border-slate-200 dark:border-slate-800" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`text-[10.5px] font-bold leading-tight truncate ${
                            isActive ? 'text-slate-800 dark:text-slate-200' : isCompleted ? 'text-slate-600 dark:text-slate-400' : 'text-slate-400 dark:text-slate-600'
                          }`}>
                            {step.label}
                          </p>
                          {isActive && (
                            <p className="text-[8.5px] text-emerald-500 dark:text-emerald-400 font-bold animate-pulse mt-0.5 uppercase tracking-wide">
                              Running Check...
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>

          {user.verificationStatus === 'rejected' && (
            <div className="mb-8 sm:mb-10 p-6 sm:p-8 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/40 rounded-2xl text-left">
              <div className="flex items-center gap-3 text-red-700 dark:text-red-400 mb-4">
                <AlertCircle size={24} className="shrink-0" />
                <h3 className="font-bold text-lg">Verification Unsuccessful</h3>
              </div>
              <div className="space-y-4 text-slate-600 dark:text-slate-300 text-sm sm:text-base">
                <p>
                  Your application for recruiter access was not approved. This typically happens due to:
                </p>
                <ul className="list-disc pl-5 space-y-2">
                  <li>Mismatch between Company Name and CIN/LLPIN</li>
                  <li>Use of a personal/generic email instead of an official company domain</li>
                  <li>Invalid or unreachable company website/LinkedIn profile</li>
                </ul>
                <div className="pt-4">
                  <p className="font-semibold text-slate-900 dark:text-white mb-3">Next Steps:</p>
                  <p className="mb-4">Please review your submitted details and ensure all information matches your official corporate records. You can re-submit the form with corrected information below.</p>
                  <Button
                    className="w-full sm:w-auto px-8 py-3 bg-red-600 hover:bg-red-700 text-white border-none shadow-lg shadow-red-600/20"
                    onClick={() => navigate('/hr/verify')}
                  >
                    Edit Details & Resubmit
                  </Button>
                </div>
              </div>
            </div>
          )}

          <div className="text-left bg-white dark:bg-slate-800/30 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 sm:p-8 mb-8 sm:mb-10 shadow-sm">
            <div className="flex items-center gap-2 mb-5 sm:mb-6">
              <div className="w-1 h-4 bg-emerald-600 dark:bg-emerald-400 rounded-full"></div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                Submitted Details
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 text-sm sm:text-base text-left">
              <div className="space-y-1">
                <p className="text-slate-400 dark:text-slate-500 font-medium">Company Logo</p>
                <div className="w-12 h-12 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden flex items-center justify-center shadow-sm mt-1">
                  {user.companyDetails.logoImage ? (
                    <img src={user.companyDetails.logoImage} alt="Company Logo" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-xs text-slate-400 font-semibold">N/A</span>
                  )}
                </div>
              </div>
              {user.name && (
                <div className="space-y-1">
                  <p className="text-slate-400 dark:text-slate-500 font-medium">Your Name</p>
                  <p className="font-bold text-slate-800 dark:text-slate-200">{user.name}</p>
                </div>
              )}
              <div className="space-y-1">
                <p className="text-slate-400 dark:text-slate-500 font-medium">Company Name</p>
                <p className="font-bold text-slate-800 dark:text-slate-200">{user.companyDetails.companyName}</p>
              </div>
              <div className="space-y-1">
                <p className="text-slate-400 dark:text-slate-500 font-medium">CIN / LLPIN</p>
                <p className="font-bold text-slate-800 dark:text-slate-200">{user.companyDetails.cin}</p>
              </div>
              <div className="space-y-1">
                <p className="text-slate-400 dark:text-slate-500 font-medium">Official Email</p>
                <p className="font-bold text-slate-800 dark:text-slate-200">{user.companyDetails.officialEmail}</p>
              </div>
              <div className="space-y-1">
                <p className="text-slate-400 dark:text-slate-500 font-medium">Website</p>
                <p className="font-bold text-slate-800 dark:text-slate-200 break-all">
                  {user.companyDetails.website ? (
                    <a 
                      href={user.companyDetails.website.startsWith('http') ? user.companyDetails.website : `https://${user.companyDetails.website}`} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="text-emerald-600 dark:text-emerald-400 hover:underline"
                    >
                      {user.companyDetails.website}
                    </a>
                  ) : (
                    '—'
                  )}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-slate-400 dark:text-slate-500 font-medium">Work Email</p>
                <p className="font-bold text-slate-800 dark:text-slate-200">{user.companyDetails.workEmail}</p>
              </div>
              <div className="space-y-1">
                <p className="text-slate-400 dark:text-slate-500 font-medium">LinkedIn</p>
                <p className="font-bold text-slate-800 dark:text-slate-200 break-all">
                  {user.companyDetails.linkedin ? (
                    <a 
                      href={user.companyDetails.linkedin.startsWith('http') ? user.companyDetails.linkedin : `https://${user.companyDetails.linkedin}`} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="text-emerald-600 dark:text-emerald-400 hover:underline"
                    >
                      {user.companyDetails.linkedin}
                    </a>
                  ) : (
                    '—'
                  )}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-slate-400 dark:text-slate-500 font-medium">Your Role</p>
                <p className="font-bold text-slate-800 dark:text-slate-200">{user.companyDetails.hrRole}</p>
              </div>
            </div>
          </div>



          <div className="flex flex-col sm:flex-row gap-4">
            {user.verificationStatus === 'rejected' ? (
              <Button
                className="flex-1 py-3 sm:py-4 text-base sm:text-lg"
                onClick={() => navigate('/hr/verify')}
              >
                Edit Details & Resubmit
              </Button>
            ) : (
              <>
                <Button
                  className="flex-1 py-3 sm:py-4 text-base sm:text-lg"
                  onClick={() => window.location.reload()}
                >
                  Refresh Status
                </Button>
              </>
            )}
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
