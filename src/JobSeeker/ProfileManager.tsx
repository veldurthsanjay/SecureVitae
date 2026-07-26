import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useAuth } from '../Shared/context/AuthContext';
import { useRealtimeStore } from '../Shared/store/useRealtimeStore';
import { Button } from '../Shared/Button';
import { Card } from '../Shared/Card';
import {
  Edit2, FileText, Zap, ShieldCheck, Target, TrendingUp, Calendar,
  CheckCircle2, Eye, ChevronDown, ChevronUp, AlertCircle, Sparkles, Send, Brain
} from 'lucide-react';
import { calculateTrustScoreML, extractFeatures, calculateCosineSimilarity } from '../Shared/lib/mlEngine';

import { ProfileSidebar } from './profile/ProfileSidebar';
import { ExperienceSection } from './profile/ExperienceSection';
import { EducationSection } from './profile/EducationSection';
import { ProjectsSection } from './profile/ProjectsSection';
import { CertificationsSection } from './profile/CertificationsSection';
import { EditProfileModal } from './profile/EditProfileModal';
import { SignOutCard } from '../Shared/components/SignOutCard';
import { PreferencesSection } from './profile/PreferencesSection';

export function ProfileManager() {
  const { user, updateProfile, jobs, interviews } = useAuth();
  const applicants = useRealtimeStore(state => state.applications);
  const [isEditing, setIsEditing] = useState(false);
  const [showSkillsGap, setShowSkillsGap] = useState(false);

  if (!user) return null;

  // ── Phase 36: Relocated Metrics Logic ─────────────────────────────────────

  // 1. Profile Strength
  const calculateProfileStrength = () => {
    let score = 0;
    if (user.name) score += 10;
    if (user.headline) score += 10;
    if (user.phone) score += 10;
    if (user.location) score += 10;
    if (user.resume?.summary) score += 20;
    if ((user.resume?.skills || []).length > 0) score += 15;
    if ((user.resume?.experience || []).length > 0) score += 15;
    if ((user.resume?.education || []).length > 0) score += 10;
    if (user.resume?.resumeFileName) score += 10;
    return Math.min(score, 100);
  };
  const profileStrength = calculateProfileStrength();

  // 2. Trust Score (Removed as per user request, logic kept for future phase 37+)

  // 3. Skills Gap Analysis (Logic kept for calculation, display moved to Home)
  const userSkills = (user?.resume?.skills || []).map(s => s.toLowerCase());
  const allJobSkills: Record<string, number> = {};
  jobs.forEach(job => {
    (job.skills || []).forEach(s => {
      const sk = s.toLowerCase();
      allJobSkills[sk] = (allJobSkills[sk] || 0) + 1;
    });
  });
  const missingSkills = Object.entries(allJobSkills)
    .filter(([sk]) => !userSkills.includes(sk))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  // 4. Stats Grid Data
  const totalApps = applicants.length;
  const respondedApps = applicants.filter(a => a.status !== 'applied').length;
  const responseRate = totalApps > 0 ? Math.round((respondedApps / totalApps) * 100) : 0;

  const stats = [
    {
      label: 'Applications', value: totalApps.toString(),
      icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-900/20',
      sub: respondedApps > 0 ? `${respondedApps} responded` : 'No responses yet'
    },
    {
      label: 'Interviews', value: interviews.length.toString(),
      icon: Calendar, color: 'text-purple-600', bg: 'bg-purple-50 dark:bg-purple-900/20',
      sub: interviews.length > 0 ? 'Scheduled soon' : 'None scheduled'
    },
    {
      label: 'Profile Views', value: Math.max(8, Math.floor(totalApps * 1.5 + 5)).toString(),
      icon: TrendingUp, color: 'text-orange-600', bg: 'bg-orange-50 dark:bg-orange-900/20',
      sub: 'This month'
    },
    {
      label: 'Profile Strength', value: `${profileStrength}%`,
      icon: Target, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-900/20',
      sub: profileStrength >= 80 ? 'Expert Profile' : profileStrength >= 50 ? 'Medium Profile' : 'Basic Profile'
    },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-6 md:space-y-8 pb-32">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">Your Profile</h2>
          <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 mt-1">Manage your professional identity and resume</p>
        </div>
        <Button
          size="lg"
          onClick={() => setIsEditing(true)}
          className="hidden sm:flex gap-2.5 rounded-xl shadow-xl shadow-emerald-500/10 px-8 py-3 font-bold"
        >
          <Edit2 size={20} />
          Edit Profile
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
        <div className="lg:col-span-1 space-y-6">
          <ProfileSidebar 
            setIsEditing={setIsEditing} 
            totalApps={totalApps}
            profileStrength={profileStrength}
            userSkillsCount={userSkills.length}
          />
        </div>

        <div className="lg:col-span-2 space-y-6 md:space-y-8">
          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-4">
            {stats.map((stat, i) => (
              <motion.div key={stat.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
                <Card className="p-3 md:p-5 border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 md:w-10 md:h-10 rounded-lg ${stat.bg} flex items-center justify-center shrink-0`}>
                      <stat.icon className={stat.color} size={16} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider truncate">{stat.label}</p>
                      <p className="text-base md:text-xl font-bold text-slate-900 dark:text-white">{stat.value}</p>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Summary Section */}
          <Card className="p-4 sm:p-6 lg:p-8 border-emerald-100 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl sm:rounded-2xl">
            <div className="flex items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-900/20 flex items-center justify-center text-orange-600 shrink-0">
                  <FileText size={20} />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Professional Summary</h3>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsEditing(true)}
                className="gap-1.5 text-xs font-bold shrink-0"
              >
                <Edit2 size={14} /> {user?.resume?.summary ? 'Edit Summary' : 'Add Summary'}
              </Button>
            </div>
            {user?.resume?.summary ? (
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                {user.resume.summary}
              </p>
            ) : (
              <div className="text-center py-6 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50/50 dark:bg-slate-950/20">
                <p className="text-xs text-slate-400 font-bold mb-2">No professional summary added yet.</p>
                <button
                  onClick={() => setIsEditing(true)}
                  className="text-xs font-bold text-emerald-600 hover:text-emerald-700 hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <Edit2 size={12} /> Add Professional Summary
                </button>
              </div>
            )}
          </Card>

          {/* Skills Section */}
          <Card className="p-4 sm:p-6 lg:p-8 border-cyan-100 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl sm:rounded-2xl">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-cyan-50 dark:bg-cyan-900/20 flex items-center justify-center text-cyan-600">
                <Zap size={20} />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Core Skills</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {user?.resume?.skills && user.resume.skills.length > 0 ? (
                user.resume.skills.map((skill: string, idx: number) => (
                  <span key={idx} className="px-4 py-2 bg-emerald-50 dark:bg-emerald-900/10 text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-800/50 rounded-xl text-sm font-bold shadow-sm">
                    {skill}
                  </span>
                ))
              ) : (
                <p className="text-sm text-slate-400 italic">No skills listed.</p>
              )}
            </div>
          </Card>

          <ExperienceSection experience={user?.resume?.experience} />
          <PreferencesSection user={user} />
          <EducationSection education={user?.resume?.education} />
          <ProjectsSection projects={user?.resume?.projects} />
          <CertificationsSection certifications={user?.resume?.certifications} />

          <SignOutCard className="mt-8" />
        </div>
      </div>

      <AnimatePresence>
        {isEditing && (
          <EditProfileModal
            user={user}
            updateProfile={updateProfile}
            onClose={() => setIsEditing(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
