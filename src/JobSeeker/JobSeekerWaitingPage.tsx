import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ShieldCheck, Clock, ArrowLeft, CheckCircle, RefreshCcw, Sparkles, Linkedin, Github, Globe, AlertCircle, Briefcase, GraduationCap, Award, User, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../Shared/context/AuthContext';
import { Button } from '../Shared/Button';
import { Card } from '../Shared/Card';

export default function JobSeekerWaitingPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  // Persist timer across refreshes
  const [timeLeft, setTimeLeft] = useState(600);

  useEffect(() => {
    if (user?.verificationStatus === 'approved') {
      localStorage.removeItem('seekerVerificationExpiry');
      navigate('/job-seeker/dashboard');
    }
  }, [user?.verificationStatus, navigate]);

  useEffect(() => {
    let expiry = localStorage.getItem('seekerVerificationExpiry');
    let targetTime = expiry ? parseInt(expiry, 10) : 0;
    let now = Math.floor(Date.now() / 1000);

    // Start from 10:00 when entering fresh or expired
    if (!targetTime || targetTime <= now) {
      targetTime = now + 600;
      localStorage.setItem('seekerVerificationExpiry', targetTime.toString());
    }

    const updateTimer = () => {
      const currentNow = Math.floor(Date.now() / 1000);
      let remaining = targetTime - currentNow;

      if (remaining <= 0) {
        targetTime = currentNow + 600;
        localStorage.setItem('seekerVerificationExpiry', targetTime.toString());
        remaining = 600;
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

  if (!user?.seekerVerificationDetails) return null;

  const details = user.seekerVerificationDetails;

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
                onClick={() => navigate('/job-seeker/dashboard')}
                className="mb-6 p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:border-emerald-200 dark:hover:border-emerald-800/50 transition-all shadow-sm group w-fit"
                title="Back to Dashboard"
              >
                <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                <span className="text-[10px] font-black uppercase tracking-widest ml-2">Dashboard</span>
              </button>

              <h1 className="text-2xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-3 sm:mb-4 flex items-center justify-center lg:justify-start gap-3">
                {user.verificationStatus === 'rejected' ? 'Verification Update' : 'Building Your Shield'}
                <ShieldCheck className="text-emerald-600 dark:text-emerald-400 animate-pulse" size={32} />
              </h1>
              <p className="text-slate-500 dark:text-slate-400 text-base sm:text-lg">
                {user.verificationStatus === 'rejected'
                  ? 'We were unable to approve your candidate profile at this time.'
                  : 'We are currently validating your professional networks and academic details. This high-trust verification typically takes about 10 minutes.'}
              </p>
            </div>

            {!user.verificationStatus || user.verificationStatus === 'pending' ? (
              <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl sm:rounded-2xl p-6 border border-slate-100 dark:border-slate-800 w-full lg:w-72 shrink-0 text-center">
                <div className="text-4xl font-mono font-bold text-emerald-600 dark:text-emerald-400 mb-1 tracking-tighter">
                  {formatTime(timeLeft)}
                </div>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider mb-2">
                  Audit Estimate
                </p>
                <div className="h-1 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden mb-3">
                  <motion.div
                    initial={{ width: "0%" }}
                    animate={{ width: `${(timeLeft / 600) * 100}%` }}
                    className="h-full bg-emerald-500"
                  />
                </div>
                <p className="text-[10px] leading-relaxed text-emerald-600 dark:text-emerald-400 font-bold px-3 mt-1 flex items-center justify-center gap-1">
                  <Sparkles size={12} className="text-emerald-500" />
                  Your profile is being safely merged.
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
                  Your application for a verified candidate profile was not approved. This typically happens due to:
                </p>
                <ul className="list-disc pl-5 space-y-2">
                  <li>Invalid or unreadable document proofs (Experience/Education).</li>
                  <li>Inconsistencies between your LinkedIn profile and submitted resume details.</li>
                  <li>Incomplete certification URLs or expired credentials.</li>
                </ul>
                <div className="pt-4">
                  <p className="font-semibold text-slate-900 dark:text-white mb-3">Next Steps:</p>
                  <p className="mb-4">Please review your submitted details and ensure all documents and links are valid. You can re-submit the form with corrected information below.</p>
                  <Button
                    className="w-full sm:w-auto px-8 py-3 bg-red-600 hover:bg-red-700 text-white border-none shadow-lg shadow-red-600/20"
                    onClick={() => navigate('/jobseeker/verify')}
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
                Submitted Professional Details
              </h3>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 text-sm sm:text-base text-left">
              <div className="space-y-1">
                <p className="text-slate-400 dark:text-slate-500 font-medium flex items-center gap-2"><User size={14}/> Full Name</p>
                <p className="font-bold text-slate-800 dark:text-slate-200">{details.fullName}</p>
              </div>
              <div className="space-y-1">
                <p className="text-slate-400 dark:text-slate-500 font-medium">Headline</p>
                <p className="font-bold text-slate-800 dark:text-slate-200 truncate">{details.headline}</p>
              </div>
              <div className="space-y-1">
                <p className="text-slate-400 dark:text-slate-500 font-medium flex items-center gap-2"><Linkedin size={14}/> LinkedIn</p>
                <p className="font-bold text-slate-800 dark:text-slate-200 truncate">
                  <a href={details.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-emerald-500 flex items-center gap-1">View Profile <ExternalLink size={12}/></a>
                </p>
              </div>

              <div className="space-y-1">
                <p className="text-slate-400 dark:text-slate-500 font-medium flex items-center gap-2"><Github size={14}/> GitHub</p>
                <p className="font-bold text-slate-800 dark:text-slate-200 truncate">
                  <a href={details.github} target="_blank" rel="noopener noreferrer" className="hover:text-emerald-500 flex items-center gap-1">Open Repo <ExternalLink size={12}/></a>
                </p>
              </div>

              {details.portfolio && (
                <div className="space-y-1">
                  <p className="text-slate-400 dark:text-slate-500 font-medium flex items-center gap-2"><Globe size={14}/> Portfolio</p>
                  <p className="font-bold text-slate-800 dark:text-slate-200 truncate">
                    <a href={details.portfolio} target="_blank" rel="noopener noreferrer" className="hover:text-emerald-500 flex items-center gap-1">Visit Site <ExternalLink size={12}/></a>
                  </p>
                </div>
              )}
              
              <div className="space-y-1">
                <p className="text-slate-400 dark:text-slate-500 font-medium flex items-center gap-2"><Briefcase size={14}/> Latest Role</p>
                <p className="font-bold text-slate-800 dark:text-slate-200">{details.latestExperience?.title || 'Fresher'}</p>
                {details.latestExperience?.company && (
                  <p className="text-xs text-slate-500">{details.latestExperience.company}</p>
                )}
              </div>

              {details.education && details.education.degree && (
                <div className="space-y-1">
                  <p className="text-slate-400 dark:text-slate-500 font-medium flex items-center gap-2"><GraduationCap size={14}/> Education</p>
                  <p className="font-bold text-slate-800 dark:text-slate-200">{details.education.degree}</p>
                  <p className="text-xs text-slate-500">{details.education.school} ({details.education.year})</p>
                </div>
              )}

              {details.certification && details.certification.title && (
                <div className="space-y-1">
                  <p className="text-slate-400 dark:text-slate-500 font-medium flex items-center gap-2"><Award size={14}/> Top Certification</p>
                  <p className="font-bold text-slate-800 dark:text-slate-200">{details.certification.title}</p>
                  <p className="text-xs text-slate-500">{details.certification.issuer}</p>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            {user.verificationStatus === 'rejected' ? (
              <Button
                className="flex-1 py-3 sm:py-4 text-base sm:text-lg"
                onClick={() => navigate('/jobseeker/verify')}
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
