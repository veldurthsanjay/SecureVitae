import React, { useState } from 'react';
import { Mail, Phone, MapPin, Link as LinkIcon, ShieldCheck, FileText, Eye, LogOut, Sun, Moon, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../../Shared/Card';
import { Button } from '../../Shared/Button';
import { useAuth } from '../../Shared/context/AuthContext';
import { useTheme } from '../../Shared/context/ThemeContext';
import { cn } from '../../Shared/lib/utils';
import { ResumeBuilder } from './ResumeBuilder';
import { motion, AnimatePresence } from 'motion/react';

interface ProfileSidebarProps {
  setIsEditing: (val: boolean) => void;
  totalApps: number;
  profileStrength: number;
  userSkillsCount: number;
}

export function ProfileSidebar({ setIsEditing, totalApps, profileStrength, userSkillsCount }: ProfileSidebarProps) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [showBuilder, setShowBuilder] = useState(false);
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const navigate = useNavigate();

  const handleResumeAction = (action: 'upload' | 'build') => {
    if (user?.verificationStatus !== 'approved') {
      setShowVerifyModal(true);
      return;
    }
    if (action === 'upload') {
      setIsEditing(true);
    } else {
      setShowBuilder(true);
    }
  };

  const confirmNavigation = () => {
    setShowVerifyModal(false);
    const isPending = user?.verificationStatus === 'pending';
    navigate(isPending ? '/jobseeker/waiting' : '/jobseeker/verify');
  };
  
  return (
    <div className="space-y-6">
      <Card className="p-6 sm:p-8 text-center border-purple-100 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl sm:rounded-2xl">
        <div className="relative w-32 h-32 mx-auto mb-6">
          <div className="w-full h-full rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center text-4xl font-bold text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-800 shadow-inner">
            {user?.name?.[0]?.toUpperCase() || 'U'}
          </div>
          <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center border-4 border-white dark:border-slate-900 text-white shadow-lg">
            <ShieldCheck size={20} />
          </div>
        </div>
        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-1">{user?.name}</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">{user?.headline || <span className="italic text-slate-300">Add a headline in Edit Profile</span>}</p>
        <div className="flex flex-col gap-3 text-left">
          <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
            <Mail size={14} className="text-emerald-600 shrink-0" />
            <span className="truncate">{user?.email}</span>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
            <Phone size={14} className="text-emerald-600 shrink-0" />
            <span>{user?.phone || <span className="italic">Not provided</span>}</span>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
            <MapPin size={14} className="text-emerald-600 shrink-0" />
            <span className="truncate">{user?.location || <span className="italic">Not provided</span>}</span>
          </div>
          {(user as any)?.linkedin && (
            <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
              <LinkIcon size={14} className="text-emerald-600 shrink-0" />
              <a href={(user as any).linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-emerald-500 transition-colors truncate">LinkedIn Profile</a>
            </div>
          )}
          {(user as any)?.github && (
            <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
              <LinkIcon size={14} className="text-emerald-600 shrink-0" />
              <a href={(user as any).github} target="_blank" rel="noopener noreferrer" className="hover:text-emerald-500 transition-colors truncate">GitHub Profile</a>
            </div>
          )}
          {(user as any)?.portfolio && (
            <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
              <LinkIcon size={14} className="text-emerald-600 shrink-0" />
              <a href={(user as any).portfolio} target="_blank" rel="noopener noreferrer" className="hover:text-emerald-500 transition-colors truncate">Portfolio / Website</a>
            </div>
          )}
        </div>
      </Card>

      {/* Profile Insights */}
      <Card className="p-4 md:p-6 border-orange-100 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl">
        <div className="flex items-center gap-2 mb-4">
          <Eye size={18} className="text-orange-500" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Profile Insights</h3>
        </div>
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-xs text-slate-500 dark:text-slate-400">Views this month</span>
            <span className="text-sm font-bold text-orange-600">{Math.max(8, Math.floor(totalApps * 1.5 + 5))}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs text-slate-500 dark:text-slate-400">Profile completeness</span>
            <span className="text-sm font-bold text-emerald-600">{profileStrength}%</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs text-slate-500 dark:text-slate-400">Trust level</span>
            <span className="text-sm font-bold text-blue-600">
              {profileStrength >= 70 ? 'High' : profileStrength >= 40 ? 'Medium' : 'Building'}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs text-slate-500 dark:text-slate-400">Skills listed</span>
            <span className="text-sm font-bold text-indigo-600">{userSkillsCount}</span>
          </div>
        </div>
      </Card>

      <Card className="p-6 border-purple-100 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl">
        <h4 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-4">Verification Status</h4>
        <div className="space-y-4">
          {[
            { id: 'identity', label: 'Identity', verified: true }, // Simple sign-in verification
            { id: 'email', label: 'Email', verified: user?.isEmailVerified },
            { id: 'experience', label: 'Experience' },
            { id: 'education', label: 'Education' },
            { id: 'certifications', label: 'Certifications' }
          ].map(item => {
            const isVerified = item.verified || user?.verifiedFields?.includes(item.id);
            const isPending = !isVerified && user?.verificationStatus === 'pending';
            
            return (
              <div key={item.id} className="flex items-center justify-between text-sm">
                <span className="text-slate-500">{item.label}</span>
                {isVerified ? (
                  <span className="text-emerald-600 font-bold flex items-center gap-1">
                    <ShieldCheck size={14} /> Verified
                  </span>
                ) : isPending ? (
                  <span className="text-orange-500 font-bold flex items-center gap-1">
                    Pending
                  </span>
                ) : (
                  <span className="text-slate-400 font-medium">Not Verified</span>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      <Card className="p-6 border-emerald-100 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-2xl">
        <h4 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-4">Resume</h4>
        {user?.resume?.resumeFileName ? (
          <div className="space-y-3">
            <div className="group relative p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-dashed border-emerald-200 dark:border-emerald-800 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600">
                <FileText size={20} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{user.resume.resumeFileName}</p>
                <p className="text-[10px] text-slate-400">Primary Resume</p>
              </div>
              <button
                onClick={() => {
                  const resumeUrl = user.resume?.resumeUrl || user.resume?.resumeBase64;
                  if (resumeUrl) {
                    if (resumeUrl.startsWith('data:')) {
                      const win = window.open();
                      win?.document.write(`<iframe src="${resumeUrl}" frameborder="0" style="border:0; top:0px; left:0px; bottom:0px; right:0px; width:100%; height:100%;" allowfullscreen></iframe>`);
                    } else {
                      window.open(resumeUrl, '_blank');
                    }
                  }
                }}
                className="p-2 bg-white dark:bg-slate-800 rounded-lg shadow-sm text-emerald-600 hover:bg-emerald-50 transition-colors"
                title="View Resume"
              >
                <Eye size={16} />
              </button>
            </div>
            <button
              onClick={() => handleResumeAction('build')}
              className="w-full flex items-center justify-center gap-2 py-2.5 text-xs font-bold text-emerald-600 bg-emerald-500/10 hover:bg-emerald-500/15 rounded-xl border border-emerald-500/20 transition-all uppercase tracking-wider"
            >
              <Sparkles size={14} className="animate-pulse text-emerald-500" />
              Build with SecureAI
            </button>
          </div>
        ) : (
          <div className="text-center p-6 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
            <FileText size={24} className="mx-auto mb-2 text-slate-300" />
            <p className="text-xs text-slate-400">No resume uploaded</p>
            <div className="flex flex-col gap-2 mt-4">
              <button
                onClick={() => handleResumeAction('upload')}
                className="text-xs font-bold text-slate-700 dark:text-slate-300 hover:underline"
              >
                Upload Now
              </button>
              <div className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">or</div>
              <button
                onClick={() => handleResumeAction('build')}
                className="w-full flex items-center justify-center gap-2 py-2 text-xs font-bold text-emerald-600 bg-emerald-500/10 hover:bg-emerald-500/15 rounded-xl border border-emerald-500/20 transition-all uppercase tracking-wider"
              >
                <Sparkles size={14} className="animate-pulse text-emerald-500" />
                Build with SecureAI
              </button>
            </div>
          </div>
        )}
      </Card>

      <Card className="p-6 border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-2xl">
        <div className="flex items-center gap-2 mb-4">
          <Sun size={18} className="text-orange-500" />
          <h4 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">Appearance</h4>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => theme !== 'light' && toggleTheme()}
            className={cn(
              "flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all",
              theme === 'light' 
                ? "border-emerald-500 bg-emerald-50/50 dark:bg-emerald-900/10" 
                : "border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700"
            )}
          >
            <Sun size={20} className={theme === 'light' ? "text-emerald-600" : "text-slate-400"} />
            <span className={cn("text-[10px] font-bold uppercase", theme === 'light' ? "text-emerald-700" : "text-slate-500")}>Light</span>
          </button>
          <button
            onClick={() => theme !== 'dark' && toggleTheme()}
            className={cn(
              "flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all",
              theme === 'dark' 
                ? "border-emerald-500 bg-emerald-50/50 dark:bg-emerald-900/10" 
                : "border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700"
            )}
          >
            <Moon size={20} className={theme === 'dark' ? "text-emerald-600" : "text-slate-400"} />
            <span className={cn("text-[10px] font-bold uppercase", theme === 'dark' ? "text-emerald-700" : "text-slate-500")}>Dark</span>
          </button>
        </div>
      </Card>

      <AnimatePresence>
        {showBuilder && (
          <ResumeBuilder onClose={() => setShowBuilder(false)} />
        )}
      </AnimatePresence>

      {/* Verification Warning Modal */}
      <AnimatePresence>
        {showVerifyModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative max-w-sm w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl p-6 text-center"
            >
              {/* Shield Icon Accent */}
              <div className="mx-auto w-12 h-12 bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-800/30 rounded-2xl flex items-center justify-center mb-4">
                <ShieldCheck className="w-6 h-6 text-amber-500" />
              </div>

              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                Verification Required
              </h3>
              <p className="text-xs text-slate-550 dark:text-slate-400 mb-6 leading-relaxed">
                To build your resume or upload document files, we must first verify your professional background. This ensures absolute credential trust for employers.
              </p>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => setShowVerifyModal(false)}
                  className="flex-1 rounded-xl py-2.5 text-xs font-bold dark:border-slate-800 h-10"
                >
                  Cancel
                </Button>
                <Button
                  onClick={confirmNavigation}
                  className="flex-1 rounded-xl py-2.5 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white border-none h-10"
                >
                  {user?.verificationStatus === 'pending' ? 'Check Progress' : 'Verify Now'}
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
