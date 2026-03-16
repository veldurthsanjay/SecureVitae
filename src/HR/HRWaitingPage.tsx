import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Clock, CheckCircle2, AlertCircle, LogOut } from 'lucide-react';
import { useAuth } from '../Shared/context/AuthContext';
import { Card } from '../Shared/Card';
import { Button } from '../Shared/Button';

export default function HRWaitingPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [timeLeft, setTimeLeft] = useState(600); 

  useEffect(() => {
    if (user?.verificationStatus === 'approved') {
      navigate('/hr/dashboard');
    }
  }, [user?.verificationStatus, navigate]);

  useEffect(() => {
    if (timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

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
        className="w-full max-w-3xl lg:max-w-4xl"
      >
        <Card className="relative p-6 sm:p-8 lg:p-12 text-center shadow-xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl transition-colors duration-200">
          {/* Top Actions */}
          <div className="absolute top-5 left-5 right-5 sm:top-8 sm:left-8 sm:right-8 flex justify-between items-center">
            <button
              onClick={() => navigate('/hr/verify')}
              className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title="Edit Details"
            >
              <ArrowLeft size={24} className="text-slate-600 dark:text-slate-300" />
            </button>

          </div>


        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-3 sm:mb-4 flex items-center justify-center gap-3">
  {user.verificationStatus === 'rejected' ? 'Verification Update' : 'Verification in Progress'}
    <Clock className="text-emerald-600 dark:text-emerald-400 animate-pulse" size={40} />
</h1>
          <p className="text-slate-500 dark:text-slate-400 mb-8 sm:mb-10 text-base sm:text-lg max-w-md mx-auto">
            {user.verificationStatus === 'rejected' 
              ? 'We were unable to verify your company details at this time.'
              :'We are currently verifying your company information. This process normally takes up to 10 minutes to complete'}
          </p>

          {!user.verificationStatus || user.verificationStatus === 'pending' ? (
            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl sm:rounded-3xl p-6 sm:p-10 mb-8 sm:mb-10 border border-slate-100 dark:border-slate-800 mx-auto max-w-xs sm:max-w-md">
              <div className="text-5xl sm:text-6xl font-mono font-bold text-emerald-600 dark:text-emerald-400 mb-2 sm:mb-3 tracking-tighter">
                {formatTime(timeLeft)}
              </div>
              <p className="text-xs sm:text-sm text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider mb-2">
                Estimated Approval Time
              </p>
              <p className="text-[10px] text-slate-400 dark:text-slate-500">
                You can safely close the app. Once your company details are verified and approved, you will be notified and automatically granted access to the dashboard.
              </p>
            </div>
          ) : null}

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
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8 text-sm sm:text-base">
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
                <p className="text-slate-400 dark:text-slate-500 font-medium">Work Email</p>
                <p className="font-bold text-slate-800 dark:text-slate-200">{user.companyDetails.workEmail}</p>
              </div>
              <div className="space-y-1">
                <p className="text-slate-400 dark:text-slate-500 font-medium">Website</p>
                <p className="font-bold text-slate-800 dark:text-slate-200">{user.companyDetails.website}</p>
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