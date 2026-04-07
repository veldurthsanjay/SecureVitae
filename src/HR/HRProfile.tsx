import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  User,
  Building2,
  Mail,
  Globe,
  Linkedin,
  ShieldCheck,
  MapPin,
  Edit3,
  Camera,
  ExternalLink,
  Briefcase,
  Users,
  LogOut,
  X,
  Save,
  Lock,
  Sun,
  Moon
} from 'lucide-react';
import { useAuth } from '../Shared/context/AuthContext';
import { useTheme } from '../Shared/context/ThemeContext';
import { Card } from '../Shared/Card';
import { Button } from '../Shared/Button';
import { Badge } from '../Shared/Badge';
import { SignOutCard } from '../Shared/components/SignOutCard';
import { cn } from '../Shared/lib/utils';

export function HRProfile() {
  const { user, logout, updateProfile } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    hrRole: user?.companyDetails?.hrRole || '',
    companyName: user?.companyDetails?.companyName || '',
    cin: user?.companyDetails?.cin || '',
    officialEmail: user?.companyDetails?.officialEmail || '',
    website: user?.companyDetails?.website || '',
    linkedin: user?.companyDetails?.linkedin || '',
    location: user?.companyDetails?.location || '',
    about: user?.companyDetails?.about || '',
  });

  if (!user || user.role !== 'hr') return null;

  const company = user.companyDetails;

  const isFieldVerified = (fieldName: string) => {
    return user.verifiedFields?.includes(fieldName);
  };

  const handleSave = async () => {
    try {
      await updateProfile({
        name: formData.name,
        companyDetails: {
          ...user.companyDetails!,
          hrRole: formData.hrRole,
          companyName: formData.companyName,
          cin: formData.cin,
          website: formData.website,
          linkedin: formData.linkedin,
          workEmail: formData.workEmail,
          officialEmail: formData.officialEmail,
          location: formData.location,
          about: formData.about,
        }
      });
      setIsEditing(false);
      alert('Profile updated successfully!');
    } catch (err: any) {
      alert('Failed to update profile: ' + err.message);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header Profile Section */}
      <div className="relative">
        <div className="h-48 md:h-64 bg-gradient-to-r from-emerald-600 to-teal-700 rounded-2xl overflow-hidden shadow-lg">
          <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]" />
        </div>

        <div className="px-4 sm:px-8 -mt-16 md:-mt-20 flex flex-col md:flex-row items-center md:items-end gap-4 md:gap-6 text-center md:text-left">
          <div className="relative group">
            <div className="w-32 h-32 md:w-40 md:h-40 rounded-xl bg-white dark:bg-slate-900 p-1.5 shadow-2xl">
              <div className="w-full h-full rounded-lg bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 text-4xl font-bold border-4 border-white dark:border-slate-900">
                {user.name?.[0] || user.email?.[0]}
              </div>
            </div>
            <button className="absolute bottom-2 right-2 p-2.5 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-100 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-emerald-600 transition-all active:scale-95">
              <Camera size={20} />
            </button>
          </div>

          <div className="flex-1 pb-4">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mb-2">
              <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white">{user.name}</h1>
              <Badge className="bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/40 py-1 px-3 flex items-center gap-1.5 text-[10px] md:text-xs">
                <ShieldCheck size={14} /> Verified Recruiter
              </Badge>
            </div>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-slate-500 dark:text-slate-400 font-medium text-sm md:text-base">
              <div className="flex items-center gap-1.5">
                <Briefcase size={16} />
                {company?.hrRole || 'Talent Acquisition'}
              </div>
              <div className="flex items-center gap-1.5">
                <Building2 size={16} />
                {company?.companyName}
              </div>
            </div>
          </div>

          <div className="pb-4 w-full md:w-auto">
            <Button
              onClick={() => setIsEditing(true)}
              className="w-full md:w-auto rounded-xl px-6 py-2.5 flex items-center justify-center gap-2 font-bold shadow-lg shadow-emerald-600/20"
            >
              <Edit3 size={18} />
              Edit Profile
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Personal & Contact Info */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="p-6 rounded-xl border-slate-100 dark:border-slate-800 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
              <User size={20} className="text-emerald-600" />
              Contact Information
            </h3>

            <div className="space-y-5">
              <div className="group">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Work Email</p>
                <div className="flex items-center gap-3 text-slate-700 dark:text-slate-300">
                  <Mail size={18} className="text-slate-400 group-hover:text-emerald-600 transition-colors" />
                  <span className="font-medium truncate">{company?.workEmail || user.email}</span>
                </div>
              </div>

              <div className="group">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Official Email</p>
                <div className="flex items-center gap-3 text-slate-700 dark:text-slate-300">
                  <Building2 size={18} className="text-slate-400 group-hover:text-emerald-600 transition-colors" />
                  <span className="font-medium truncate">{company?.officialEmail}</span>
                </div>
              </div>

              <div className="group">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">LinkedIn Profile</p>
                <a
                  href={company?.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-emerald-600 hover:text-emerald-700 transition-colors"
                >
                  <Linkedin size={18} />
                  <span className="font-medium truncate">View Profile</span>
                  <ExternalLink size={14} className="ml-auto" />
                </a>
              </div>
            </div>
          </Card>

          <Card className="p-6 rounded-xl border-slate-100 dark:border-slate-800 shadow-sm bg-emerald-50/30 dark:bg-emerald-900/10">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                <ShieldCheck size={24} />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 dark:text-white">Verification Status</h4>
                <p className="text-xs text-emerald-600 dark:text-emerald-400 font-bold uppercase tracking-widest">Active & Approved</p>
              </div>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Your account is verified against official corporate records. This badge increases trust with potential candidates.
            </p>
          </Card>

          {/* New Appearance Card */}
          <Card className="p-6 border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <Sun size={18} className="text-orange-500" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">Appearance</h3>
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
                <span className={cn("text-[10px] font-bold uppercase", theme === 'light' ? "text-emerald-700" : "text-slate-500")}>Light Mode</span>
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
                <span className={cn("text-[10px] font-bold uppercase", theme === 'dark' ? "text-emerald-700" : "text-slate-500")}>Dark Mode</span>
              </button>
            </div>
          </Card>

        </div>

        {/* Right Column: Company Details */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-8 rounded-2xl border-slate-100 dark:border-slate-800 shadow-sm">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Building2 size={24} className="text-emerald-600" />
                Company Details
              </h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsEditing(true)}
                className="text-emerald-600 font-bold"
              >
                Edit Details
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-1">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Company Name</p>
                <p className="text-lg font-bold text-slate-900 dark:text-white">{company?.companyName}</p>
              </div>

              <div className="space-y-1">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Registration ID (CIN)</p>
                <p className="text-lg font-bold text-slate-900 dark:text-white font-mono">{company?.cin}</p>
              </div>

              <div className="space-y-1">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Website</p>
                <a
                  href={company?.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-lg font-bold text-emerald-600 flex items-center gap-2 hover:underline"
                >
                  <Globe size={18} />
                  {company?.website?.replace(/^https?:\/\//, '')}
                  <ExternalLink size={14} />
                </a>
              </div>

              <div className="space-y-1">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Location</p>
                <div className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
                  <MapPin size={18} className="text-slate-400" />
                  {company?.location || 'Not specified'}
                </div>
              </div>
            </div>

            <div className="mt-10 p-6 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
              <h4 className="font-bold text-slate-900 dark:text-white mb-2">About the Company</h4>
              <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                {company?.about || `${company?.companyName} is a verified organization on SecureVitae. As a verified recruiter, you have access to post jobs and interact with candidates across our trusted network.`}
              </p>
            </div>
          </Card>

          {/* Active Session Card */}
          <div className="mt-6">
            <SignOutCard />
          </div>
        </div>

      </div>

      {/* Edit Profile Modal */}
      <AnimatePresence>
        {isEditing && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsEditing(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-xl shadow-2xl overflow-hidden flex flex-col border border-slate-200 dark:border-slate-800"
            >
              <div className="p-6 md:p-10">
                <div className="flex justify-between items-center mb-6 md:mb-8">
                  <h2 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white">Edit Profile</h2>
                  <button onClick={() => setIsEditing(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors">
                    <X size={24} className="text-slate-400" />
                  </button>
                </div>

                <div className="space-y-6 max-h-[60vh] overflow-y-auto pr-2 no-scrollbar">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1 flex items-center gap-2">
                        Full Name {isFieldVerified('name') && <Lock size={12} className="text-emerald-500" />}
                      </label>
                      <input
                        type="text"
                        disabled={isFieldVerified('name')}
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1 flex items-center gap-2">
                        HR Role {isFieldVerified('hrRole') && <Lock size={12} className="text-emerald-500" />}
                      </label>
                      <input
                        type="text"
                        disabled={isFieldVerified('hrRole')}
                        value={formData.hrRole}
                        onChange={(e) => setFormData({ ...formData, hrRole: e.target.value })}
                        className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1 flex items-center gap-2">
                        Company Name {isFieldVerified('companyName') && <Lock size={12} className="text-emerald-500" />}
                      </label>
                      <input
                        type="text"
                        disabled={isFieldVerified('companyName')}
                        value={formData.companyName}
                        onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                        className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1 flex items-center gap-2">
                        CIN {isFieldVerified('cin') && <Lock size={12} className="text-emerald-500" />}
                      </label>
                      <input
                        type="text"
                        disabled={isFieldVerified('cin')}
                        value={formData.cin}
                        onChange={(e) => setFormData({ ...formData, cin: e.target.value })}
                        className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white disabled:opacity-50 disabled:cursor-not-allowed font-mono"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1 flex items-center gap-2">
                        Work Email {isFieldVerified('workEmail') && <Lock size={12} className="text-emerald-500" />}
                      </label>
                      <input
                        type="email"
                        disabled={isFieldVerified('workEmail')}
                        value={formData.workEmail}
                        onChange={(e) => setFormData({ ...formData, workEmail: e.target.value })}
                        className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1 flex items-center gap-2">
                        Official Email {isFieldVerified('officialEmail') && <Lock size={12} className="text-emerald-500" />}
                      </label>
                      <input
                        type="email"
                        disabled={isFieldVerified('officialEmail')}
                        value={formData.officialEmail}
                        onChange={(e) => setFormData({ ...formData, officialEmail: e.target.value })}
                        className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1 flex items-center gap-2">
                        Website {isFieldVerified('website') && <Lock size={12} className="text-emerald-500" />}
                      </label>
                      <input
                        type="text"
                        disabled={isFieldVerified('website')}
                        value={formData.website}
                        onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                        className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1 flex items-center gap-2">
                        LinkedIn {isFieldVerified('linkedin') && <Lock size={12} className="text-emerald-500" />}
                      </label>
                      <input
                        type="text"
                        disabled={isFieldVerified('linkedin')}
                        value={formData.linkedin}
                        onChange={(e) => setFormData({ ...formData, linkedin: e.target.value })}
                        className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1 flex items-center gap-2">
                        Location {isFieldVerified('location') && <Lock size={12} className="text-emerald-500" />}
                      </label>
                      <input
                        type="text"
                        disabled={isFieldVerified('location')}
                        value={formData.location}
                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                        className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                      />
                    </div>
                    <div className="md:col-span-2 space-y-2">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1 flex items-center gap-2">
                        About the Company {isFieldVerified('about') && <Lock size={12} className="text-emerald-500" />}
                      </label>
                      <textarea
                        disabled={isFieldVerified('about')}
                        value={formData.about}
                        onChange={(e) => setFormData({ ...formData, about: e.target.value })}
                        rows={4}
                        className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white disabled:opacity-50 disabled:cursor-not-allowed resize-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-8 md:mt-10 flex flex-col sm:flex-row gap-3 md:gap-4">
                  <Button
                    variant="outline"
                    onClick={() => setIsEditing(false)}
                    className="flex-1 py-3 md:py-4 rounded-xl md:rounded-2xl font-bold dark:border-slate-800 order-2 sm:order-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSave}
                    className="flex-1 py-3 md:py-4 rounded-xl md:rounded-2xl font-bold shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 order-1 sm:order-2"
                  >
                    <Save size={20} />
                    Save Changes
                  </Button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
