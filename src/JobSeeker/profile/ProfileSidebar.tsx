import React, { useState } from 'react';
import { Mail, Phone, MapPin, Link as LinkIcon, ShieldCheck, FileText, Eye, LogOut, Sun, Moon, Sparkles, Edit2, Camera, Loader2, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../../Shared/Card';
import { Button } from '../../Shared/Button';
import { useAuth } from '../../Shared/context/AuthContext';
import { useTheme } from '../../Shared/context/ThemeContext';
import { useToast } from '../../Shared/context/ToastContext';
import { uploadFile } from '../../Shared/lib/cloudinaryService';
import { cn } from '../../Shared/lib/utils';
import { ResumeBuilder } from './ResumeBuilder';
import { VerifiedFlexModal } from '../components/VerifiedFlexModal';
import { motion, AnimatePresence } from 'motion/react';

interface ProfileSidebarProps {
  setIsEditing: (val: boolean) => void;
  totalApps: number;
  profileStrength: number;
  userSkillsCount: number;
}

export function ProfileSidebar({ setIsEditing, totalApps, profileStrength, userSkillsCount }: ProfileSidebarProps) {
  const { user, logout, updateProfile } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { success: showToastSuccess, error: showToastError } = useToast();
  const [showBuilder, setShowBuilder] = useState(false);
  const [showBadgeModal, setShowBadgeModal] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const navigate = useNavigate();

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      showToastError('File too large. Maximum allowed size is 2MB.');
      return;
    }

    setUploadingPhoto(true);
    try {
      const url = await uploadFile(file);
      await updateProfile({ photoUrl: url });
      showToastSuccess('Profile photo updated successfully!');
    } catch (err: any) {
      showToastError('Failed to upload profile photo: ' + err.message);
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleRemovePhoto = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await updateProfile({ photoUrl: '' });
      showToastSuccess('Profile photo removed!');
    } catch (err: any) {
      showToastError('Failed to remove photo: ' + err.message);
    }
  };

  const handleResumeAction = (action: 'upload' | 'build') => {
    if (user?.verificationStatus !== 'approved') {
      const isPending = user?.verificationStatus === 'pending';
      navigate(isPending ? '/jobseeker/waiting' : '/jobseeker/verify');
      return;
    }
    if (action === 'upload') {
      setIsEditing(true);
    } else {
      setShowBuilder(true);
    }
  };
  
  const hasPhoto = Boolean(user?.photoUrl || (user as any)?.profileImage);

  return (
    <div className="space-y-6">
      <Card className="p-6 sm:p-8 text-center border-purple-100 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl sm:rounded-2xl">
        <div className="relative w-32 h-32 mx-auto mb-6 group">
          <div className="w-full h-full rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center text-4xl font-bold text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-800 shadow-inner overflow-hidden">
            {hasPhoto ? (
              <img 
                src={user.photoUrl || (user as any).profileImage} 
                alt={user?.name || 'Profile'} 
                className="w-full h-full object-cover"
              />
            ) : (
              user?.name?.[0]?.toUpperCase() || 'U'
            )}
          </div>

          {/* Verified Shield Badge - ONLY AFTER VERIFICATION IS APPROVED */}
          {user?.verificationStatus === 'approved' && (
            <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center border-4 border-white dark:border-slate-900 text-white shadow-lg z-20" title="Verified Professional">
              <ShieldCheck size={20} />
            </div>
          )}

          {/* Upload / Remove Profile Photo Overlay */}
          <div className="absolute inset-0 bg-slate-900/60 rounded-2xl flex flex-col items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity z-10 backdrop-blur-[2px] p-2 gap-2">
            {uploadingPhoto ? (
              <Loader2 className="animate-spin text-white" size={24} />
            ) : (
              <>
                <label className="flex items-center gap-1.5 px-3 py-1.5 bg-white/20 hover:bg-white/30 rounded-lg text-xs font-bold transition-all cursor-pointer w-full justify-center">
                  <Camera size={14} />
                  <span>{hasPhoto ? 'Change' : 'Upload Photo'}</span>
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={handlePhotoUpload} 
                    className="hidden" 
                    disabled={uploadingPhoto}
                  />
                </label>

                {hasPhoto && (
                  <button
                    onClick={handleRemovePhoto}
                    className="flex items-center gap-1.5 px-3 py-1 bg-red-500/30 hover:bg-red-500/50 text-red-200 rounded-lg text-[10px] font-bold transition-all w-full justify-center cursor-pointer"
                    title="Remove Photo"
                  >
                    <Trash2 size={12} />
                    <span>Remove</span>
                  </button>
                )}
              </>
            )}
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

      {/* Edit Profile Button - Mobile Only (Before Profile Insights) */}
      <div className="sm:hidden">
        <Button
          onClick={() => setIsEditing(true)}
          className="w-full gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 shadow-md shadow-emerald-600/20 flex items-center justify-center text-sm"
        >
          <Edit2 size={16} />
          Edit Profile
        </Button>
      </div>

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

      {user?.verificationStatus === 'approved' && (
        <Card className="p-5 border-emerald-100 dark:border-slate-800/80 bg-emerald-50/20 dark:bg-emerald-950/20 rounded-xl text-center">
          <div className="w-10 h-10 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl flex items-center justify-center mx-auto mb-3 text-emerald-600 dark:text-emerald-400">
            <ShieldCheck size={20} />
          </div>
          <h4 className="text-xs font-black text-emerald-700 dark:text-emerald-400 uppercase tracking-wider mb-1">Credentials Badge</h4>
          <p className="text-[10px] text-slate-505 dark:text-slate-400 mb-3 leading-relaxed">
            Your profile credentials are fully verified. View and share your verification badge & QR code.
          </p>
          <Button 
            size="sm" 
            className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-bold uppercase tracking-wider border-none shadow-sm"
            onClick={() => setShowBadgeModal(true)}
          >
            Share Badge / QR Code
          </Button>
        </Card>
      )}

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

      {showBadgeModal && (
        <VerifiedFlexModal 
          user={user} 
          onClose={() => setShowBadgeModal(false)}
          onNavigateJobs={() => { setShowBadgeModal(false); navigate('/job-seeker/dashboard/jobs'); }}
        />
      )}
    </div>
  );
}
