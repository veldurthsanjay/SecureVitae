import React, { useState, useEffect } from 'react';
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
  X,
  Save,
  Lock,
  Sun,
  Moon,
  Info,
  Trash2
} from 'lucide-react';
import { motion } from 'motion/react';
import { useAuth } from '../Shared/context/AuthContext';
import { useToast } from '../Shared/context/ToastContext';
import { useTheme } from '../Shared/context/ThemeContext';
import { Card } from '../Shared/Card';
import { Badge } from '../Shared/Badge';
import { SignOutCard } from '../Shared/components/SignOutCard';
import { cn } from '../Shared/lib/utils';
import { uploadFile } from '../Shared/lib/cloudinaryService';

const compressAndResizeImage = (file: File, maxWidth: number, maxHeight: number): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context not available'));
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        // Compress to JPEG with 0.7 quality
        const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
        resolve(dataUrl);
      };
      img.onerror = (err) => reject(err);
    };
    reader.onerror = (err) => reject(err);
  });
};

export function HRProfile() {
  const { user, updateProfile } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { success: showToastSuccess, error: showToastError } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingLogo(true);
    try {
      // Compress to max 200x200 for logo
      const base64 = await compressAndResizeImage(file, 200, 200);
      const url = await uploadFile(base64);
      
      await updateProfile({
        companyDetails: {
          ...(user?.companyDetails || {
            companyName: '',
            cin: '',
            officialEmail: '',
            hrRole: '',
          }),
          logoImage: url
        }
      });
    } catch (err: any) {
      showToastError('Failed to upload logo: ' + err.message);
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingCover(true);
    try {
      // Compress to max 1200x400 for cover
      const base64 = await compressAndResizeImage(file, 1200, 400);
      const url = await uploadFile(base64);
      
      await updateProfile({
        companyDetails: {
          ...(user?.companyDetails || {
            companyName: '',
            cin: '',
            officialEmail: '',
            hrRole: '',
          }),
          coverImage: url
        }
      });
    } catch (err: any) {
      showToastError('Failed to upload cover: ' + err.message);
    } finally {
      setUploadingCover(false);
    }
  };

  const handleLogoDelete = async () => {
    try {
      setUploadingLogo(true);
      await updateProfile({
        companyDetails: {
          ...(user?.companyDetails || {
            companyName: '',
            cin: '',
            officialEmail: '',
            hrRole: '',
          }),
          logoImage: ''
        }
      });
      showToastSuccess('Logo removed successfully');
    } catch (err: any) {
      showToastError('Failed to remove logo: ' + err.message);
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleCoverDelete = async () => {
    try {
      setUploadingCover(true);
      await updateProfile({
        companyDetails: {
          ...(user?.companyDetails || {
            companyName: '',
            cin: '',
            officialEmail: '',
            hrRole: '',
          }),
          coverImage: ''
        }
      });
      showToastSuccess('Cover image removed successfully');
    } catch (err: any) {
      showToastError('Failed to remove cover: ' + err.message);
    } finally {
      setUploadingCover(false);
    }
  };

  const getInitialName = () => {
    if (user?.name) return user.name;
    const emailHandle = user?.email?.split('@')[0] || '';
    return emailHandle.charAt(0).toUpperCase() + emailHandle.slice(1);
  };

  const [formData, setFormData] = useState({
    name: getInitialName(),
    hrRole: user?.companyDetails?.hrRole || '',
    companyName: user?.companyDetails?.companyName || '',
    cin: user?.companyDetails?.cin || '',
    officialEmail: user?.companyDetails?.officialEmail || '',
    workEmail: user?.companyDetails?.workEmail || user?.email || '',
    website: user?.companyDetails?.website || '',
    linkedin: user?.companyDetails?.linkedin || '',
    location: user?.companyDetails?.location || '',
    about: user?.companyDetails?.about || '',
  });

  // Sync formData with user data when editing starts
  useEffect(() => {
    if (isEditing && user) {
      setFormData({
        name: user.name || getInitialName(),
        hrRole: user.companyDetails?.hrRole || '',
        companyName: user.companyDetails?.companyName || '',
        cin: user.companyDetails?.cin || '',
        officialEmail: user.companyDetails?.officialEmail || '',
        workEmail: user.companyDetails?.workEmail || user.email || '',
        website: user.companyDetails?.website || '',
        linkedin: user.companyDetails?.linkedin || '',
        location: user.companyDetails?.location || '',
        about: user.companyDetails?.about || '',
      });
    }
  }, [isEditing, user]);

  if (!user || user.role !== 'hr') return null;

  const company = user.companyDetails;

  const isFieldVerified = (fieldName: string) => {
    // Recruiter credential fields are completely locked at all times in the profile tab.
    // Unverified recruiters must submit them through the verification workflow,
    // and verified recruiters must request changes through support to maintain credibility.
    const verificationRequiredFields = ['companyName', 'cin', 'officialEmail', 'hrRole', 'website', 'linkedin', 'workEmail'];
    if (verificationRequiredFields.includes(fieldName)) {
      return true;
    }
    
    // Basic verification check for other fields (like full name)
    if (user.verifiedFields?.includes(fieldName)) return true;
    
    return false;
  };

  const handleSave = async () => {
    try {
      await updateProfile({
        name: formData.name,
        companyDetails: {
          ...(user.companyDetails || {}),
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
      showToastSuccess('Profile updated successfully!');
    } catch (err: any) {
      showToastError('Failed to update profile: ' + err.message);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 relative pb-8">
      {/* Edit Profile Modal - Screen-height-aware with sticky footer */}
      {isEditing && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm cursor-pointer"
            onClick={() => setIsEditing(false)}
          />
          <div className="relative w-full max-w-4xl max-h-[90vh] bg-white dark:bg-slate-900 rounded-3xl shadow-2xl overflow-hidden flex flex-col border border-slate-200 dark:border-slate-800 pointer-events-auto">
            {/* Modal Header */}
            <div className="p-6 md:p-8 flex justify-between items-center border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-emerald-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-emerald-600/20">
                  <Edit3 size={24} />
                </div>
                <div>
                  <h2 className="text-xl md:text-2xl font-extrabold text-slate-900 dark:text-white">Edit Profile</h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Manage your recruiter & company presence</p>
                </div>
              </div>
              <button 
                type="button"
                onClick={() => setIsEditing(false)} 
                className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X size={24} />
              </button>
            </div>

            {/* Modal Content - Independently Scrollable */}
            <div className="flex-1 overflow-y-auto p-6 md:p-10 space-y-10 custom-scrollbar">
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/30 rounded-2xl flex items-start gap-3 text-left w-full"
              >
                <div className="p-2 bg-white dark:bg-slate-900 rounded-xl text-amber-600 dark:text-amber-400 shadow-sm shrink-0">
                  <Info size={18} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-amber-900 dark:text-amber-100 flex items-center gap-2">
                    {user?.verificationStatus !== 'approved' ? 'Profile Credentials Locked' : 'Verified Information is Protected'}
                  </h4>
                  <p className="text-xs text-amber-700 dark:text-amber-300 mt-1 leading-relaxed">
                    {user?.verificationStatus !== 'approved' ? (
                      <span>Your recruiter credentials (Company Name, CIN, Official Email, Work Email, Role, Website, and LinkedIn) are locked because your profile is not yet verified. Please submit them through the official verification process or reach out to <a href="mailto:support@securevitae.in" className="font-bold underline hover:text-amber-600 transition-colors">support@securevitae.in</a> if you need manual assistance.</span>
                    ) : (
                      <span>Fields marked with a <Lock size={10} className="inline mb-0.5" /> are locked to maintain your verified corporate credibility. If you need to update these details, please contact <a href="mailto:support@securevitae.in" className="font-bold underline hover:text-amber-600 transition-colors">support@securevitae.in</a>.</span>
                    )}
                  </p>
                </div>
              </motion.div>

              {/* Personal Information */}
              <section>
                <h3 className="text-sm font-bold text-emerald-600 uppercase tracking-widest mb-6 flex items-center gap-2">
                  <User size={16} /> Personal Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2.5">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider ml-1 flex items-center gap-1.5">
                      Full Name {isFieldVerified('name') && <Lock size={10} className="text-emerald-500" />}
                    </label>
                    <input
                      type="text"
                      disabled={isFieldVerified('name')}
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white"
                      placeholder="Your full name"
                    />
                  </div>
                  <div className="space-y-2.5">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider ml-1 flex items-center gap-1.5">
                      Work Email {isFieldVerified('workEmail') && <Lock size={10} className="text-emerald-500" />}
                    </label>
                    <input
                      type="email"
                      disabled={isFieldVerified('workEmail')}
                      value={formData.workEmail}
                      onChange={(e) => setFormData({ ...formData, workEmail: e.target.value })}
                      className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white"
                      placeholder="yourname@company.com"
                    />
                  </div>
                  <div className="space-y-2.5">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider ml-1 flex items-center gap-1.5 font-bold">
                      LinkedIn Profile {isFieldVerified('linkedin') && <Lock size={10} className="text-emerald-500" />}
                    </label>
                    <div className="relative">
                      <Linkedin size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        disabled={isFieldVerified('linkedin')}
                        value={formData.linkedin}
                        onChange={(e) => setFormData({ ...formData, linkedin: e.target.value })}
                        className="w-full pl-12 pr-5 py-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white"
                        placeholder="https://linkedin.com/in/username"
                      />
                    </div>
                  </div>
                  <div className="space-y-2.5">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider ml-1 flex items-center gap-1.5 font-bold">
                      Official Email {isFieldVerified('officialEmail') && <Lock size={10} className="text-emerald-500" />}
                    </label>
                    <input
                      type="email"
                      disabled={isFieldVerified('officialEmail')}
                      value={formData.officialEmail}
                      onChange={(e) => setFormData({ ...formData, officialEmail: e.target.value })}
                      className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white"
                      placeholder="hr@company.com"
                    />
                  </div>
                </div>
              </section>

              {/* Company Information */}
              <section>
                <h3 className="text-sm font-bold text-emerald-600 uppercase tracking-widest mb-6 flex items-center gap-2">
                  <Building2 size={16} /> Company Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2.5">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider ml-1 flex items-center gap-1.5">
                      Company Name {isFieldVerified('companyName') && <Lock size={10} className="text-emerald-500" />}
                    </label>
                    <input
                      type="text"
                      disabled={isFieldVerified('companyName')}
                      value={formData.companyName}
                      onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                      className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white"
                      placeholder="Organization name"
                    />
                  </div>
                  <div className="space-y-2.5">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider ml-1 flex items-center gap-1.5">
                      HR Role {isFieldVerified('hrRole') && <Lock size={10} className="text-emerald-500" />}
                    </label>
                    <input
                      type="text"
                      disabled={isFieldVerified('hrRole')}
                      value={formData.hrRole}
                      onChange={(e) => setFormData({ ...formData, hrRole: e.target.value })}
                      className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white"
                      placeholder="e.g. Talent Acquisition Manager"
                    />
                  </div>
                  <div className="space-y-2.5">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider ml-1 flex items-center gap-1.5">
                      CIN / Registration ID {isFieldVerified('cin') && <Lock size={10} className="text-emerald-500" />}
                    </label>
                    <input
                      type="text"
                      disabled={isFieldVerified('cin')}
                      value={formData.cin}
                      onChange={(e) => setFormData({ ...formData, cin: e.target.value })}
                      className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white font-mono"
                      placeholder="Corporate Identification Number"
                    />
                  </div>
                  <div className="space-y-2.5">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider ml-1 flex items-center gap-1.5 font-bold">
                      Website {isFieldVerified('website') && <Lock size={10} className="text-emerald-500" />}
                    </label>
                    <div className="relative">
                      <Globe size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        disabled={isFieldVerified('website')}
                        value={formData.website}
                        onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                        className="w-full pl-12 pr-5 py-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white"
                        placeholder="https://www.company.com"
                      />
                    </div>
                  </div>
                  <div className="space-y-2.5 md:col-span-2">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider ml-1 flex items-center gap-1.5 font-bold">
                      Location {isFieldVerified('location') && <Lock size={10} className="text-emerald-500" />}
                    </label>
                    <div className="relative">
                      <MapPin size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        disabled={isFieldVerified('location')}
                        value={formData.location}
                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                        className="w-full pl-12 pr-5 py-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white"
                        placeholder="City, State, Country"
                      />
                    </div>
                  </div>
                </div>
              </section>

              {/* About Section */}
              <section>
                <h3 className="text-sm font-bold text-emerald-600 uppercase tracking-widest mb-6">About the Organization</h3>
                <textarea
                  value={formData.about}
                  onChange={(e) => setFormData({ ...formData, about: e.target.value })}
                  rows={4}
                  className="w-full px-6 py-5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-3xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white resize-none"
                  placeholder="Describe your company and culture..."
                />
              </section>
            </div>

            {/* Modal Footer - Sticky at bottom */}
            <div className="p-5 md:p-6 border-t border-slate-100 dark:border-slate-800 shrink-0 flex flex-col sm:flex-row gap-3 bg-white dark:bg-slate-900">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="flex-1 py-2.5 md:py-3 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl font-bold hover:bg-slate-100 dark:hover:bg-slate-700 transition-all border border-slate-200 dark:border-slate-800 shadow-sm order-2 sm:order-1"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="flex-1 py-2.5 md:py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 transition-all active:scale-95 order-1 sm:order-2"
              >
                <Save size={20} />
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header Profile Section */}
      <div className="relative">
        <div className="h-48 md:h-64 bg-gradient-to-r from-emerald-600 to-teal-700 rounded-2xl overflow-hidden shadow-lg relative">
          {company?.coverImage ? (
            <img src={company.coverImage} alt="Cover" className="w-full h-full object-cover" />
          ) : (
            <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]" />
          )}
          
          <div className="absolute top-4 right-4 flex items-center gap-2 z-20">
            <label className="flex items-center gap-2 px-4 py-2 bg-white/95 dark:bg-slate-900/95 hover:bg-white dark:hover:bg-slate-850 text-slate-700 dark:text-slate-200 rounded-xl shadow-lg border border-slate-200/50 dark:border-slate-800/50 text-xs font-bold transition-all active:scale-95 cursor-pointer backdrop-blur-sm">
              <Camera size={14} className={uploadingCover ? "animate-spin" : ""} />
              {uploadingCover ? "Uploading..." : "Change Cover"}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleCoverUpload}
                disabled={uploadingCover}
              />
            </label>
            {company?.coverImage && (
              <button
                type="button"
                onClick={handleCoverDelete}
                disabled={uploadingCover}
                className="p-2 bg-red-500 hover:bg-red-650 text-white rounded-xl shadow-lg text-xs font-bold transition-all active:scale-95 cursor-pointer backdrop-blur-sm flex items-center justify-center"
                title="Remove Cover Image"
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>
        </div>

        <div className="px-4 sm:px-8 -mt-16 md:-mt-20 flex flex-col md:flex-row items-center md:items-end gap-4 md:gap-6 text-center md:text-left">
          <div className="relative group">
            <div className="w-32 h-32 md:w-40 md:h-40 rounded-xl bg-white dark:bg-slate-900 p-1.5 shadow-2xl">
              <div className="w-full h-full rounded-lg bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 text-4xl font-bold border-4 border-white dark:border-slate-900 overflow-hidden">
                {company?.logoImage ? (
                  <img src={company.logoImage} alt="Logo" className="w-full h-full object-cover" />
                ) : (
                  (user.name || getInitialName())[0]
                )}
              </div>
            </div>
            {user.verificationStatus === 'approved' && (
              <div className="absolute -bottom-2 -right-2 w-10 h-10 md:w-12 md:h-12 bg-emerald-600 rounded-xl flex items-center justify-center border-4 border-white dark:border-slate-950 text-white shadow-xl z-20" title="Verified Recruiter">
                <ShieldCheck size={24} className="md:w-7 md:h-7" />
              </div>
            )}
            <div className="absolute top-2 right-2 flex flex-col gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-30">
              <label className="p-2 bg-white/95 dark:bg-slate-800/95 backdrop-blur-sm rounded-xl shadow-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:text-emerald-600 transition-all active:scale-95 cursor-pointer flex items-center justify-center" title="Change Logo">
                <Camera size={14} className={uploadingLogo ? "animate-spin" : ""} />
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleLogoUpload}
                  disabled={uploadingLogo}
                />
              </label>
              {company?.logoImage && (
                <button
                  type="button"
                  onClick={handleLogoDelete}
                  disabled={uploadingLogo}
                  className="p-2 bg-red-500 hover:bg-red-650 text-white rounded-xl shadow-md transition-all active:scale-95 cursor-pointer flex items-center justify-center"
                  title="Remove Logo"
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          </div>

          <div className="flex-1 pb-4">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mb-2">
              <h1 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white leading-tight">
                {user.name || getInitialName()}
              </h1>
              {user.verificationStatus === 'approved' && (
                <Badge className="bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/40 py-1 px-3 flex items-center gap-1.5 text-[10px] md:text-xs">
                  <ShieldCheck size={14} /> Verified Recruiter
                </Badge>
              )}
            </div>
            {user.verificationStatus === 'approved' ? (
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
            ) : (
              <p className="text-slate-400 dark:text-slate-500 text-sm">Verification Pending</p>
            )}
          </div>

          <div className="pb-4 w-full md:w-auto min-w-[200px]">
            <button
              onClick={() => setIsEditing(true)}
              className="w-full md:w-auto bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl px-14 py-3.5 flex items-center justify-center gap-2 font-bold shadow-lg shadow-emerald-600/30 active:scale-95 transition-all cursor-pointer relative z-10 antialiased"
              type="button"
            >
              <Edit3 size={18} />
              Edit Profile
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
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

          {user.verificationStatus === 'approved' && (
            <Card className="p-6 rounded-xl border-slate-100 dark:border-slate-800 shadow-sm bg-emerald-50/30 dark:bg-emerald-900/10">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400">
                  <ShieldCheck size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white">Verification Status</h4>
                  <p className="text-xs font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">Approved</p>
                </div>
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                Your recruiter profile and organization are officially verified by <span className="text-emerald-600 dark:text-emerald-400 font-bold">SecureVitae</span>. This status builds immediate trust with top candidates and ensures a high-integrity hiring experience.
              </p>
            </Card>
          )}

          <Card className="p-6 border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <Sun size={18} className="text-orange-500" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Appearance</h3>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => theme !== 'light' && toggleTheme()}
                className={cn(
                  "flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all",
                  theme === 'light' 
                    ? "border-emerald-500 bg-emerald-50/50 dark:bg-emerald-500/10" 
                    : "border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-200 dark:hover:border-slate-700"
                )}
              >
                <Sun size={20} className={theme === 'light' ? "text-emerald-600 dark:text-emerald-400" : "text-slate-400"} />
                <span className="text-[10px] font-bold uppercase">Light</span>
              </button>
              <button
                type="button"
                onClick={() => theme !== 'dark' && toggleTheme()}
                className={cn(
                  "flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all",
                  theme === 'dark' 
                    ? "border-emerald-500 bg-emerald-50/50 dark:bg-emerald-500/10" 
                    : "border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-200 dark:hover:border-slate-700"
                )}
              >
                <Moon size={20} className={theme === 'dark' ? "text-emerald-600 dark:text-emerald-400" : "text-slate-400"} />
                <span className="text-[10px] font-bold uppercase">Dark</span>
              </button>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <Card className="p-8 rounded-2xl border-slate-100 dark:border-slate-800 shadow-sm">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-8">
              <Building2 size={24} className="text-emerald-600" />
              Company Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-1">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Company Name</p>
                <p className="text-lg font-bold text-slate-900 dark:text-white">{company?.companyName || 'Not Verified'}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Registration ID (CIN)</p>
                <p className="text-lg font-bold text-slate-900 dark:text-white font-mono">{company?.cin || 'Not Verified'}</p>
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
                  {company?.website?.replace(/^https?:\/\//, '') || 'Not Provided'}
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
            {company?.about && (
              <div className="mt-10 p-6 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                <h4 className="font-bold text-slate-900 dark:text-white mb-2">About the Company</h4>
                <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">{company.about}</p>
              </div>
            )}
          </Card>
          <SignOutCard />
        </div>
      </div>
    </div>
  );
}
