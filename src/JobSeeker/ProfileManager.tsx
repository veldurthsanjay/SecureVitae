import React, { useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { useAuth } from '../Shared/context/AuthContext';
import { Button } from '../Shared/Button';
import { Card } from '../Shared/Card';
import { Edit2, FileText, Zap } from 'lucide-react';

import { ProfileSidebar } from './profile/ProfileSidebar';
import { ExperienceSection } from './profile/ExperienceSection';
import { EducationSection } from './profile/EducationSection';
import { ProjectsSection } from './profile/ProjectsSection';
import { CertificationsSection } from './profile/CertificationsSection';
import { EditProfileModal } from './profile/EditProfileModal';

export function ProfileManager() {
  const { user, updateProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto space-y-6 md:space-y-8 pb-32">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">Your Profile</h2>
          <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 mt-1">Manage your professional identity and resume</p>
        </div>
        <Button
          onClick={() => setIsEditing(true)}
          className="w-full sm:w-auto gap-2 rounded-xl shadow-lg shadow-emerald-500/20 px-6"
        >
          <Edit2 size={18} />
          Edit Profile
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
        <div className="lg:col-span-1">
          <ProfileSidebar setIsEditing={setIsEditing} />
        </div>

        <div className="lg:col-span-2 space-y-6 md:space-y-8">
          {/* Summary Section */}
          <Card className="p-4 sm:p-6 lg:p-8 border-emerald-100 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl sm:rounded-2xl">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-900/20 flex items-center justify-center text-orange-600">
                <FileText size={20} />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Professional Summary</h3>
            </div>
            {user?.resume?.summary ? (
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                {user.resume.summary}
              </p>
            ) : (
              <p className="text-sm text-slate-400 italic">No summary provided. Consider adding one to stand out.</p>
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
          <EducationSection education={user?.resume?.education} />
          <ProjectsSection projects={user?.resume?.projects} />
          <CertificationsSection certifications={user?.resume?.certifications} />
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
