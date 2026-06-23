import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Clock, CheckCircle2, AlertCircle, LogOut, Eye, Send, Search } from 'lucide-react';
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
      navigate('/hr/dashboard');
    }
  }, [user?.verificationStatus, navigate]);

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



  if (!user?.companyDetails) return null;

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
              <button
                onClick={() => navigate('/hr/dashboard')}
                className="mb-6 p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:border-emerald-200 dark:hover:border-emerald-800/50 transition-all shadow-sm group w-fit"
                title="Back to Dashboard"
              >
                <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                <span className="text-[10px] font-black uppercase tracking-widest">Dashboard</span>
              </button>

              <h1 className="text-2xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-3 sm:mb-4 flex items-center justify-center lg:justify-start gap-3">
                {user.verificationStatus === 'rejected' ? 'Verification Update' : 'Verification in Progress'}
                <Clock className="text-emerald-600 dark:text-emerald-400 animate-pulse" size={32} />
              </h1>
              <p className="text-slate-500 dark:text-slate-400 text-base sm:text-lg">
                {user.verificationStatus === 'rejected'
                  ? 'We were unable to verify your company details at this time.'
                  : 'We are currently verifying your company information. This process normally takes up to 5 minutes to complete'}
              </p>
            </div>

            {!user.verificationStatus || user.verificationStatus === 'pending' ? (
              <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl sm:rounded-2xl p-6 border border-slate-100 dark:border-slate-800 w-full lg:w-72 shrink-0 text-center">
                <div className="text-4xl font-mono font-bold text-emerald-600 dark:text-emerald-400 mb-1 tracking-tighter">
                  {formatTime(timeLeft)}
                </div>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider mb-2">
                  Approval Estimate
                </p>
                <div className="h-1 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden mb-3">
                  <motion.div
                    initial={{ width: "0%" }}
                    animate={{ width: `${(timeLeft / 300) * 100}%` }}
                    className="h-full bg-emerald-500"
                  />
                </div>
                <p className="text-[10px] leading-relaxed text-emerald-600 dark:text-emerald-400 font-bold px-3 mt-1">
                  You can safely return to the dashboard.Once verified, you will be notified and granted full access automatically.
                </p>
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
                <p className="font-bold text-slate-800 dark:text-slate-200 truncate">{user.companyDetails.website}</p>
              </div>
              <div className="space-y-1">
                <p className="text-slate-400 dark:text-slate-500 font-medium">Work Email</p>
                <p className="font-bold text-slate-800 dark:text-slate-200">{user.companyDetails.workEmail}</p>
              </div>
              <div className="space-y-1">
                <p className="text-slate-400 dark:text-slate-500 font-medium">LinkedIn</p>
                <p className="font-bold text-slate-800 dark:text-slate-200 truncate">{user.companyDetails.linkedin}</p>
              </div>
              <div className="space-y-1">
                <p className="text-slate-400 dark:text-slate-500 font-medium">Your Role</p>
                <p className="font-bold text-slate-800 dark:text-slate-200">{user.companyDetails.hrRole}</p>
              </div>
            </div>
          </div>

          {/* What happens while pending — removes ambiguity for recruiters */}
          {(!user.verificationStatus || user.verificationStatus === 'pending') && (
            <div className="mb-8 sm:mb-10 bg-slate-50 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 sm:p-6">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">While verification is pending…</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="flex items-start gap-3 p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                  <div className="w-7 h-7 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 flex items-center justify-center shrink-0">
                    <Eye size={14} className="text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-100">You can explore the platform</p>
                    <p className="text-[10px] text-slate-400 mt-0.5 leading-relaxed">Browse candidates and features freely.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                  <div className="w-7 h-7 rounded-lg bg-amber-50 dark:bg-amber-950/30 flex items-center justify-center shrink-0">
                    <Send size={14} className="text-amber-600 dark:text-amber-400" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-100">Posting jobs is locked</p>
                    <p className="text-[10px] text-slate-400 mt-0.5 leading-relaxed">You can publish jobs only after your company is verified.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                  <div className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                    <Search size={14} className="text-slate-500" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-100">Company not yet listed</p>
                    <p className="text-[10px] text-slate-400 mt-0.5 leading-relaxed">Your company won't appear in the candidate directory until approved.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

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
