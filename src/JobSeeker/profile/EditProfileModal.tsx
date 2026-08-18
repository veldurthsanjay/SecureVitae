import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Save, Lock, FileText, Plus, Trash2, Upload, ChevronDown, Info } from 'lucide-react';
import { Button } from '../../Shared/Button';
import { useToast } from '../../Shared/context/ToastContext';
import { uploadFile } from '../../Shared/lib/cloudinaryService';
import { UserProfile } from './types';
import { COMMON_SKILLS } from '../../HR/job-builder/constants';

interface EditProfileModalProps {
  user: any;
  updateProfile: (data: any) => Promise<void>;
  onClose: () => void;
}

export function EditProfileModal({ user, updateProfile, onClose }: EditProfileModalProps) {
  const { error: showToastError } = useToast();
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [resumeError, setResumeError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploadingResume, setIsUploadingResume] = useState(false);
  const [uploadingCerts, setUploadingCerts] = useState<Record<number, boolean>>({});

  // Initial counts to lock existing verified data
  const initialExpCount = useRef(user?.resume?.experience?.length || 0);
  const initialEduCount = useRef(user?.resume?.education?.length || 0);
  const initialCertCount = useRef(user?.resume?.certifications?.length || 0);

  // Skill Suggestion States
  const [skillInput, setSkillInput] = useState(user?.resume?.skills?.join(', ') || '');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [suggestionIndex, setSuggestionIndex] = useState(-1);

  // Skill Parsing Logic
  const handleSkillInputChange = (val: string) => {
    setSkillInput(val);
    
    // Parse the entire comma-separated input and immediately update the form state
    // so that any custom, unlisted, or manually typed skills are saved successfully.
    const parsedSkills = val.split(',').map(s => s.trim()).filter(Boolean);
    updateResume({ skills: parsedSkills });

    const parts = val.split(',');
    const lastPart = parts[parts.length - 1].trim();
    
    if (lastPart.length > 0) {
      const filtered = COMMON_SKILLS.filter(skill => 
        skill.toLowerCase().includes(lastPart.toLowerCase()) && 
        !parts.slice(0, -1).map(p => p.trim().toLowerCase()).includes(skill.toLowerCase())
      ).slice(0, 5);
      setSuggestions(filtered);
    } else {
      setSuggestions([]);
    }
  };

  const handleSkillSelect = (skill: string) => {
    const parts = skillInput.split(',');
    parts[parts.length - 1] = ` ${skill}`;
    const newVal = parts.join(',').trim();
    
    updateResume({ skills: newVal.split(',').map(s => s.trim()).filter(Boolean) });
    setSkillInput(newVal + ', ');
    setSuggestions([]);
    setSuggestionIndex(-1);
  };

  const [formData, setFormData] = useState<UserProfile>({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    location: user?.location || '',
    headline: user?.headline || '',
    linkedin: user?.linkedin || '',
    github: user?.github || '',
    portfolio: user?.portfolio || '',
    preferredLocation: user?.preferredLocation || '',
    preferredWorkMode: user?.preferredWorkMode || '',
    expectedSalary: user?.expectedSalary || '',
    currentSalary: user?.currentSalary || '',
    noticePeriod: user?.noticePeriod || '',
    languageProficiency: user?.languageProficiency || '',
    verifiedFields: user?.verifiedFields || [],
    resume: user?.resume || {
      summary: '',
      skills: [],
      experience: [],
      education: [],
      projects: [],
      certifications: [],
      resumeFileName: '',
      resumeBase64: ''
    }
  });

  const isFieldVerified = (fieldName: string) => {
    // Core professional social fields are locked ONLY after verification approval
    if (user?.verificationStatus === 'approved') {
      const professionalFields = ['linkedin', 'github', 'portfolio'];
      if (professionalFields.includes(fieldName)) {
        return true;
      }
    }
    
    // Basic check for other fields explicitly marked as verified (e.g. name, phone)
    if (user?.verifiedFields?.includes(fieldName)) return true;
    
    return false;
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateProfile({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        location: formData.location,
        headline: formData.headline,
        linkedin: formData.linkedin,
        github: formData.github,
        portfolio: formData.portfolio,
        preferredLocation: formData.preferredLocation,
        preferredWorkMode: formData.preferredWorkMode,
        expectedSalary: formData.expectedSalary,
        currentSalary: formData.currentSalary,
        noticePeriod: formData.noticePeriod,
        languageProficiency: formData.languageProficiency,
        resume: formData.resume,
      });
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        onClose();
      }, 1500);
    } catch (err: any) {
      showToastError('Failed to update profile: ' + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const updateResume = (updates: any) => {
    setFormData(prev => ({
      ...prev,
      resume: { ...prev.resume, ...updates }
    }));
  };

  const addExperience = () => updateResume({ experience: [...(formData.resume?.experience || []), { title: '', company: '', employmentType: 'Full-time', location: '', locationType: 'On-site', skills: [], startDate: '', endDate: '', description: '' }] });
  const removeExperience = (index: number) => {
    const newExp = [...(formData.resume?.experience || [])];
    newExp.splice(index, 1);
    updateResume({ experience: newExp });
  };

  const addEducation = () => updateResume({ education: [...(formData.resume?.education || []), { degree: '', school: '', startDate: '', completionDate: '' }] });
  const removeEducation = (index: number) => {
    const newEdu = [...(formData.resume?.education || [])];
    newEdu.splice(index, 1);
    updateResume({ education: newEdu });
  };

  const addProject = () => updateResume({ projects: [...(formData.resume?.projects || []), { title: '', description: '', link: '', period: '', skills: [] }] });
  const removeProject = (index: number) => {
    const newProj = [...(formData.resume?.projects || [])];
    newProj.splice(index, 1);
    updateResume({ projects: newProj });
  };

  const addCertification = () => updateResume({ certifications: [...(formData.resume?.certifications || []), { title: '', issuer: '', year: '', link: '' }] });
  const removeCertification = (index: number) => {
    const newCerts = [...(formData.resume?.certifications || [])];
    newCerts.splice(index, 1);
    updateResume({ certifications: newCerts });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setResumeError('Resume file must be under 2MB.');
        return;
      }

      setResumeError('');
      setIsUploadingResume(true);
      try {
        const url = await uploadFile(file);
        updateResume({
          resumeFileName: file.name,
          resumeUrl: url,
          resumeBase64: url
        });
      } catch (err: any) {
        setResumeError('Upload failed: ' + err.message);
      } finally {
        setIsUploadingResume(false);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
      />
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="relative w-full max-w-4xl max-h-[95vh] sm:max-h-[90vh] bg-white dark:bg-slate-900 rounded-3xl shadow-2xl overflow-hidden flex flex-col"
      >
        <AnimatePresence>
          {showSuccess && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="absolute inset-x-0 top-0 z-[60] p-4 flex justify-center pointer-events-none"
            >
              <div className="bg-emerald-500 text-white px-6 py-3 rounded-2xl shadow-xl flex items-center gap-2 font-bold text-sm">
                <Save size={18} />
                Profile Updated Successfully!
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex flex-col h-full max-h-[90vh]">
          {/* Header */}
          <div className="p-5 md:p-6 pb-2 flex justify-between items-center shrink-0">
            <h2 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white leading-tight">Edit Profile</h2>
            <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors">
              <X size={24} className="text-slate-400" />
            </button>
          </div>

          {/* Scrollable Content */}
          <div className="flex-1 overflow-y-auto px-4 sm:px-6 md:px-10 space-y-6 py-2 min-h-0 custom-scrollbar">
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 bg-amber-50/50 dark:bg-amber-900/10 border border-amber-100/50 dark:border-amber-800/30 rounded-2xl flex items-start gap-3 mt-2"
            >
              <div className="mt-0.5 text-amber-600 dark:text-amber-400">
                <Info size={18} />
              </div>
              <div>
                <h4 className="text-sm font-bold text-amber-900 dark:text-amber-100 flex items-center gap-2">
                  {user?.verificationStatus !== 'approved' ? 'Profile Credentials Locked' : 'Verified Information is Protected'}
                </h4>
                <p className="text-xs text-amber-700 dark:text-amber-300 mt-1 leading-relaxed">
                  {user?.verificationStatus !== 'approved' ? (
                    <span>Your professional credentials (experience, education, certifications, and social links) are locked because your profile is not yet verified. Please complete the verification process or contact <a href="mailto:support@securevitae.in" className="font-bold underline hover:text-amber-600 transition-colors">support@securevitae.in</a> for manual assistance.</span>
                  ) : (
                    <span>Fields marked with a <Lock size={10} className="inline mb-0.5" /> are locked to maintain your verified credibility. If you need to update these details, please contact <a href="mailto:support@securevitae.in" className="font-bold underline hover:text-amber-600 transition-colors">support@securevitae.in</a>.</span>
                  )}
                </p>
              </div>
            </motion.div>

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
                  className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1 flex items-center gap-2">
                  Headline {isFieldVerified('headline') && <Lock size={12} className="text-emerald-500" />}
                </label>
                <input
                  type="text"
                  disabled={isFieldVerified('headline')}
                  value={formData.headline}
                  onChange={(e) => setFormData({ ...formData, headline: e.target.value })}
                  className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1 flex items-center gap-2">
                  Email Address {isFieldVerified('email') && <Lock size={12} className="text-emerald-500" />}
                </label>
                <input
                  type="email"
                  disabled={isFieldVerified('email')}
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1 flex items-center gap-2">
                  Phone Number {isFieldVerified('phone') && <Lock size={12} className="text-emerald-500" />}
                </label>
                <input
                  type="text"
                  disabled={isFieldVerified('phone')}
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1 flex items-center gap-2">
                  Location {isFieldVerified('location') && <Lock size={12} className="text-emerald-500" />}
                </label>
                <input
                  type="text"
                  disabled={isFieldVerified('location')}
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Preferred Location</label>
                <input
                  type="text"
                  value={formData.preferredLocation}
                  onChange={(e) => setFormData({ ...formData, preferredLocation: e.target.value })}
                  placeholder="e.g. Bangalore, Remote, etc."
                  className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white"
                />
              </div>
            </div>

            {/* Professional Essence - Pitch & Skills */}
            <div className="space-y-6 pt-4 border-t border-slate-100 dark:border-slate-800">
               <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Professional Summary</label>
                <textarea
                  value={formData.resume?.summary || ''}
                  onChange={(e) => updateResume({ summary: e.target.value })}
                  className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white min-h-[100px]"
                  placeholder="Tell us about your professional journey and key achievements..."
                />
              </div>

              <div className="space-y-2 relative">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Core Skills (comma separated)</label>
                <input
                  type="text"
                  value={skillInput}
                  onChange={(e) => handleSkillInputChange(e.target.value)}
                  className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white"
                  placeholder="React, TypeScript, UI Design, AWS..."
                />
                
                <AnimatePresence>
                  {suggestions.length > 0 && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute left-0 right-0 top-full mt-2 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl shadow-xl z-[70] overflow-hidden"
                    >
                      {suggestions.map((skill, i) => (
                        <button
                          key={skill}
                          onClick={() => handleSkillSelect(skill)}
                          className={`w-full text-left px-5 py-3 text-sm transition-colors hover:bg-emerald-50 dark:hover:bg-emerald-900/20 dark:text-white border-b border-slate-50 dark:border-slate-700 last:border-0 ${
                            suggestionIndex === i ? 'bg-emerald-50 dark:bg-emerald-900/20' : ''
                          }`}
                        >
                          {skill}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="space-y-4 pt-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Resume</label>
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-2xl p-6 cursor-pointer transition-all text-center ${formData.resume?.resumeFileName ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20' :
                    'border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                    }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    className="hidden"
                    accept=".pdf,.doc,.docx"
                    onChange={handleFileChange}
                  />
                  {isUploadingResume ? (
                    <div className="flex flex-col items-center justify-center gap-2">
                      <div className="w-6 h-6 border-3 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                      <p className="text-xs text-slate-500">Uploading resume to Cloudinary...</p>
                    </div>
                  ) : formData.resume?.resumeFileName ? (
                    <div className="flex items-center justify-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                        <FileText size={20} className="text-emerald-600" />
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">{formData.resume.resumeFileName}</p>
                        <p className="text-xs text-slate-400 truncate max-w-[200px]">Click to replace your resume</p>
                      </div>
                    </div>
                  ) : (
                    <>
                      <Upload size={24} className="mx-auto mb-2 text-slate-300" />
                      <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">Upload New Resume</p>
                      <p className="text-xs text-slate-400 mt-1">PDF or Word · Max 2MB</p>
                    </>
                  )}
                </div>
                {resumeError && <p className="text-xs text-red-500 mt-1 ml-1">{resumeError}</p>}
              </div>
            </div>

            <div className="space-y-4 pt-4">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1 flex items-center gap-2">
                  Experience {isFieldVerified('experience') && <Lock size={12} className="text-emerald-500" />}
                </label>
                <button onClick={addExperience} className="text-emerald-600 hover:text-emerald-700 flex items-center gap-1 text-xs font-bold">
                  <Plus size={14} /> Add Experience
                </button>
              </div>
              {(formData.resume?.experience || []).map((exp, idx) => {
                const isExistingAndVerified = idx < initialExpCount.current && user?.verificationStatus === 'approved';
                
                return (
                  <div key={idx} className={`p-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl space-y-3 relative ${isExistingAndVerified ? 'opacity-75 grayscale-[0.2]' : ''}`}>
                    {!isExistingAndVerified && (
                      <button onClick={() => removeExperience(idx)} className="absolute top-2 right-2 text-red-400 hover:text-red-600">
                        <Trash2 size={16} />
                      </button>
                    )}
                    {isExistingAndVerified && <div className="absolute top-2 right-2"><Lock size={14} className="text-emerald-500" /></div>}
                    
                    <input
                      placeholder="Job Title"
                      disabled={isExistingAndVerified && Boolean(exp.title && exp.title.trim())}
                      value={exp.title}
                      onChange={(e) => {
                        const newExp = [...(formData.resume?.experience || [])];
                        newExp[idx].title = e.target.value;
                        updateResume({ experience: newExp });
                      }}
                      className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm disabled:cursor-not-allowed"
                    />
                    <input
                      placeholder="Company"
                      disabled={isExistingAndVerified && Boolean(exp.company && exp.company.trim())}
                      value={exp.company}
                      onChange={(e) => {
                        const newExp = [...(formData.resume?.experience || [])];
                        newExp[idx].company = e.target.value;
                        updateResume({ experience: newExp });
                      }}
                      className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm disabled:cursor-not-allowed"
                    />
                    <div className="grid grid-cols-2 gap-4">
                      <select
                        disabled={isExistingAndVerified && Boolean(exp.employmentType && exp.employmentType.trim())}
                        value={exp.employmentType || 'Full-time'}
                        onChange={(e) => {
                          const newExp = [...(formData.resume?.experience || [])];
                          newExp[idx].employmentType = e.target.value;
                          updateResume({ experience: newExp });
                        }}
                        className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm appearance-none disabled:cursor-not-allowed"
                      >
                        <option value="Full-time">Full-time</option>
                        <option value="Part-time">Part-time</option>
                        <option value="Internship">Internship</option>
                        <option value="Contract">Contract</option>
                        <option value="Freelance">Freelance</option>
                      </select>
                      <select
                        disabled={false}
                        value={exp.locationType || 'On-site'}
                        onChange={(e) => {
                          const newExp = [...(formData.resume?.experience || [])];
                          newExp[idx].locationType = e.target.value;
                          updateResume({ experience: newExp });
                        }}
                        className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm appearance-none disabled:cursor-not-allowed"
                      >
                        <option value="On-site">On-site</option>
                        <option value="Hybrid">Hybrid</option>
                        <option value="Remote">Remote</option>
                      </select>
                    </div>
                    <input
                      placeholder="Location (e.g. Bangalore, India)"
                      disabled={false}
                      value={exp.location || ''}
                      onChange={(e) => {
                        const newExp = [...(formData.resume?.experience || [])];
                        newExp[idx].location = e.target.value;
                        updateResume({ experience: newExp });
                      }}
                      className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm disabled:cursor-not-allowed"
                    />
                    <div className="grid grid-cols-2 gap-4">
                      <input
                        placeholder="Start Date (DD-MM-YYYY)"
                        disabled={isExistingAndVerified && Boolean(exp.startDate && exp.startDate.trim())}
                        value={exp.startDate || ''}
                        onChange={(e) => {
                          const newExp = [...(formData.resume?.experience || [])];
                          newExp[idx].startDate = e.target.value;
                          updateResume({ experience: newExp });
                        }}
                        className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm disabled:cursor-not-allowed"
                      />
                      <input
                        placeholder="End Date (or Present)"
                        disabled={isExistingAndVerified && Boolean(exp.endDate && exp.endDate.trim())}
                        value={exp.endDate || ''}
                        onChange={(e) => {
                          const newExp = [...(formData.resume?.experience || [])];
                          newExp[idx].endDate = e.target.value;
                          updateResume({ experience: newExp });
                        }}
                        className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm disabled:cursor-not-allowed"
                      />
                    </div>
                    <input
                      placeholder="Skills used (comma separated)"
                      disabled={false}
                      value={(exp.skills || []).join(', ')}
                      onChange={(e) => {
                        const newExp = [...(formData.resume?.experience || [])];
                        newExp[idx].skills = e.target.value.split(',').map(s => s.trim());
                        updateResume({ experience: newExp });
                      }}
                      className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm disabled:cursor-not-allowed"
                    />
                    <textarea
                      placeholder="Description"
                      disabled={false}
                      value={exp.description}
                      onChange={(e) => {
                        const newExp = [...(formData.resume?.experience || [])];
                        newExp[idx].description = e.target.value;
                        updateResume({ experience: newExp });
                      }}
                      className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm min-h-[60px] disabled:cursor-not-allowed"
                    />
                  </div>
                );
              })}
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1 flex items-center gap-2">
                  Education {isFieldVerified('education') && <Lock size={12} className="text-emerald-500" />}
                </label>
                <button onClick={addEducation} className="text-emerald-600 hover:text-emerald-700 flex items-center gap-1 text-xs font-bold">
                  <Plus size={14} /> Add Education
                </button>
              </div>
              {(formData.resume?.education || []).map((edu, idx) => {
                const isExistingAndVerified = idx < initialEduCount.current && user?.verificationStatus === 'approved';
                
                return (
                  <div key={idx} className={`p-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl space-y-3 relative ${isExistingAndVerified ? 'opacity-75 grayscale-[0.2]' : ''}`}>
                    {!isExistingAndVerified && (
                      <button onClick={() => removeEducation(idx)} className="absolute top-2 right-2 text-red-400 hover:text-red-600">
                        <Trash2 size={16} />
                      </button>
                    )}
                    {isExistingAndVerified && <div className="absolute top-2 right-2"><Lock size={14} className="text-emerald-500" /></div>}
                    
                    <input
                      placeholder="Degree"
                      disabled={isExistingAndVerified && Boolean(edu.degree && edu.degree.trim())}
                      value={edu.degree}
                      onChange={(e) => {
                        const newEdu = [...(formData.resume?.education || [])];
                        newEdu[idx].degree = e.target.value;
                        updateResume({ education: newEdu });
                      }}
                      className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm disabled:cursor-not-allowed"
                    />
                    <input
                      placeholder="College / University"
                      disabled={isExistingAndVerified && Boolean(edu.school && edu.school.trim())}
                      value={edu.school}
                      onChange={(e) => {
                        const newEdu = [...(formData.resume?.education || [])];
                        newEdu[idx].school = e.target.value;
                        updateResume({ education: newEdu });
                      }}
                      className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm disabled:cursor-not-allowed"
                    />
                    <div className="grid grid-cols-2 gap-4">
                      <input
                        placeholder="Start Date"
                        disabled={isExistingAndVerified && Boolean(edu.startDate && edu.startDate.trim())}
                        value={edu.startDate || ''}
                        onChange={(e) => {
                          const newEdu = [...(formData.resume?.education || [])];
                          newEdu[idx].startDate = e.target.value;
                          updateResume({ education: newEdu });
                        }}
                        className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm disabled:cursor-not-allowed"
                      />
                      <input
                        placeholder="Completion Date"
                        disabled={isExistingAndVerified && Boolean(edu.completionDate && edu.completionDate.trim())}
                        value={edu.completionDate || ''}
                        onChange={(e) => {
                          const newEdu = [...(formData.resume?.education || [])];
                          newEdu[idx].completionDate = e.target.value;
                          updateResume({ education: newEdu });
                        }}
                        className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm disabled:cursor-not-allowed"
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Projects</label>
                <button onClick={addProject} className="text-emerald-600 hover:text-emerald-700 flex items-center gap-1 text-xs font-bold">
                  <Plus size={14} /> Add Project
                </button>
              </div>
              {(formData.resume?.projects || []).map((project, idx) => (
                <div key={idx} className="p-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl space-y-3 relative">
                  <button onClick={() => removeProject(idx)} className="absolute top-2 right-2 text-red-400 hover:text-red-600">
                    <Trash2 size={16} />
                  </button>
                  <input
                    placeholder="Project Title"
                    value={project.title}
                    onChange={(e) => {
                      const newProjects = [...(formData.resume?.projects || [])];
                      newProjects[idx].title = e.target.value;
                      updateResume({ projects: newProjects });
                    }}
                    className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm"
                  />
                  <input
                    placeholder="Period"
                    value={project.period || ''}
                    onChange={(e) => {
                      const newProjects = [...(formData.resume?.projects || [])];
                      newProjects[idx].period = e.target.value;
                      updateResume({ projects: newProjects });
                    }}
                    className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm"
                  />
                  <input
                    placeholder="Project Link (URL)"
                    value={project.link || ''}
                    onChange={(e) => {
                      const newProjects = [...(formData.resume?.projects || [])];
                      newProjects[idx].link = e.target.value;
                      updateResume({ projects: newProjects });
                    }}
                    className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm"
                  />
                  <input
                    placeholder="Tech Stack / Skills (comma separated)"
                    value={(project.skills || []).join(', ')}
                    onChange={(e) => {
                      const newProjects = [...(formData.resume?.projects || [])];
                      newProjects[idx].skills = e.target.value.split(',').map(s => s.trim());
                      updateResume({ projects: newProjects });
                    }}
                    className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm"
                  />
                  <textarea
                    placeholder="Project Description"
                    value={project.description}
                    onChange={(e) => {
                      const newProjects = [...(formData.resume?.projects || [])];
                      newProjects[idx].description = e.target.value;
                      updateResume({ projects: newProjects });
                    }}
                    className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm min-h-[60px]"
                  />
                </div>
              ))}
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1 flex items-center gap-2">
                  Certifications {isFieldVerified('certifications') && <Lock size={12} className="text-emerald-500" />}
                </label>
                <button onClick={addCertification} className="text-emerald-600 hover:text-emerald-700 flex items-center gap-1 text-xs font-bold">
                  <Plus size={14} /> Add Certification
                </button>
              </div>
              {(formData.resume?.certifications || []).map((cert, idx) => {
                const isExistingAndVerified = idx < initialCertCount.current && user?.verificationStatus === 'approved';
                
                return (
                  <div key={idx} className={`p-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl space-y-3 relative ${isExistingAndVerified ? 'opacity-75 grayscale-[0.2]' : ''}`}>
                    {!isExistingAndVerified && (
                      <button onClick={() => removeCertification(idx)} className="absolute top-2 right-2 text-red-400 hover:text-red-600">
                        <Trash2 size={16} />
                      </button>
                    )}
                    {isExistingAndVerified && <div className="absolute top-2 right-2"><Lock size={14} className="text-emerald-500" /></div>}
                    
                    <input
                      placeholder="Certification Name"
                      disabled={isExistingAndVerified}
                      value={cert.title}
                      onChange={(e) => {
                        const newCerts = [...(formData.resume?.certifications || [])];
                        newCerts[idx].title = e.target.value;
                        updateResume({ certifications: newCerts });
                      }}
                      className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm disabled:cursor-not-allowed"
                    />
                    <input
                      placeholder="Issuer"
                      disabled={isExistingAndVerified}
                      value={cert.issuer}
                      onChange={(e) => {
                        const newCerts = [...(formData.resume?.certifications || [])];
                        newCerts[idx].issuer = e.target.value;
                        updateResume({ certifications: newCerts });
                      }}
                      className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm disabled:cursor-not-allowed"
                    />
                    <div className="grid grid-cols-2 gap-4">
                      <input
                        placeholder="Year"
                        disabled={isExistingAndVerified}
                        value={cert.year}
                        onChange={(e) => {
                          const newCerts = [...(formData.resume?.certifications || [])];
                          newCerts[idx].year = e.target.value;
                          updateResume({ certifications: newCerts });
                        }}
                        className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm disabled:cursor-not-allowed"
                      />
                      <input
                        placeholder="Verification Link"
                        disabled={isExistingAndVerified}
                        value={cert.link || ''}
                        onChange={(e) => {
                          const newCerts = [...(formData.resume?.certifications || [])];
                          newCerts[idx].link = e.target.value;
                          updateResume({ certifications: newCerts });
                        }}
                        className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm disabled:cursor-not-allowed"
                      />
                    </div>
                    
                    <div className="pt-2">
                      <input 
                        type="file" 
                        id={`cert-file-${idx}`} 
                        className="hidden" 
                        disabled={isExistingAndVerified || uploadingCerts[idx]}
                        accept=".pdf,.doc,.docx" 
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            if (file.size > 2 * 1024 * 1024) {
                              showToastError('Certification file must be under 2MB.');
                              return;
                            }
                            setUploadingCerts(prev => ({ ...prev, [idx]: true }));
                            try {
                              const url = await uploadFile(file);
                              const newCerts = [...(formData.resume?.certifications || [])];
                              newCerts[idx].fileName = file.name;
                              newCerts[idx].fileBase64 = url;
                              newCerts[idx].fileUrl = url;
                              updateResume({ certifications: newCerts });
                            } catch (err: any) {
                              showToastError('Failed to upload certification: ' + err.message);
                            } finally {
                              setUploadingCerts(prev => ({ ...prev, [idx]: false }));
                            }
                          }
                        }}
                      />
                      <label 
                        htmlFor={`cert-file-${idx}`}
                        className={`flex items-center gap-2 px-3 py-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-xl text-[10px] font-bold border border-slate-200 dark:border-slate-700 ${isExistingAndVerified || uploadingCerts[idx] ? 'cursor-not-allowed opacity-50' : 'cursor-pointer hover:bg-slate-200'} transition-all uppercase tracking-wider`}
                      >
                        {uploadingCerts[idx] ? (
                          <div className="w-3 h-3 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                        ) : (
                          <Upload size={12} />
                        )}
                        {uploadingCerts[idx] ? "Uploading..." : (cert.fileName ? cert.fileName : "Upload Proof (PDF/DOC)")}
                      </label>
                    </div>
                  </div>
                );
              })}
            </div>





            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Work Mode Preference</label>
                <select
                  value={formData.preferredWorkMode}
                  onChange={(e) => setFormData({ ...formData, preferredWorkMode: e.target.value as any })}
                  className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white"
                >
                  <option value="">No Preference</option>
                  <option value="Remote">Remote</option>
                  <option value="Onsite">Onsite</option>
                  <option value="Hybrid">Hybrid</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Language Proficiency</label>
                <select
                  value={formData.languageProficiency}
                  onChange={(e) => setFormData({ ...formData, languageProficiency: e.target.value })}
                  className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white"
                >
                  <option value="">Select Language</option>
                  <option value="English">English</option>
                  <option value="English + Hindi">English + Hindi</option>
                  <option value="English + Tamil">English + Tamil</option>
                  <option value="English + Telugu">English + Telugu</option>
                  <option value="English + Kannada">English + Kannada</option>
                  <option value="English + Malayalam">English + Malayalam</option>
                  <option value="Hindi">Hindi</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Current Salary (CTC)</label>
                <input
                  type="text"
                  value={formData.currentSalary}
                  onChange={(e) => setFormData({ ...formData, currentSalary: e.target.value })}
                  placeholder="e.g. 12 LPA"
                  className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Expected Salary</label>
                <input
                  type="text"
                  value={formData.expectedSalary}
                  onChange={(e) => setFormData({ ...formData, expectedSalary: e.target.value })}
                  placeholder="e.g. 15-18 LPA"
                  className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white"
                />
              </div>
            </div>

            <div className="space-y-2 mt-4">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Notice Period</label>
              <input
                type="text"
                value={formData.noticePeriod}
                onChange={(e) => setFormData({ ...formData, noticePeriod: e.target.value })}
                placeholder="e.g. Immediate, 30 Days"
                className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white"
              />
            </div>
            
            <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Social & Professional Links</h4>
              <div className="grid grid-cols-1 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1 flex items-center gap-2">
                    LinkedIn URL {isFieldVerified('linkedin') && <Lock size={12} className="text-amber-500" />}
                  </label>
                  <input
                    type="text"
                    disabled={isFieldVerified('linkedin')}
                    value={formData.linkedin}
                    onChange={(e) => setFormData({ ...formData, linkedin: e.target.value })}
                    placeholder="https://linkedin.com/in/username"
                    className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white disabled:opacity-50"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1 flex items-center gap-2">
                    GitHub URL {isFieldVerified('github') && <Lock size={12} className="text-amber-500" />}
                  </label>
                  <input
                    type="text"
                    disabled={isFieldVerified('github')}
                    value={formData.github}
                    onChange={(e) => setFormData({ ...formData, github: e.target.value })}
                    placeholder="https://github.com/username"
                    className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white disabled:opacity-50"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1 flex items-center gap-2">
                    Portfolio / Website {isFieldVerified('portfolio') && <Lock size={12} className="text-amber-500" />}
                  </label>
                  <input
                    type="text"
                    disabled={isFieldVerified('portfolio')}
                    value={formData.portfolio}
                    onChange={(e) => setFormData({ ...formData, portfolio: e.target.value })}
                    placeholder="https://yourportfolio.com"
                    className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white disabled:opacity-50"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="p-5 md:p-6 pt-3 border-t border-slate-100 dark:border-slate-800 shrink-0 flex flex-col sm:flex-row gap-3 bg-white dark:bg-slate-900">
            <Button
              variant="outline"
              onClick={onClose}
              className="flex-1 py-2.5 md:py-3 rounded-xl font-bold dark:border-slate-800 order-2 sm:order-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              loading={isSaving}
              disabled={isSaving}
              className="flex-1 py-2.5 md:py-3 rounded-xl font-bold shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 order-1 sm:order-2"
            >
              <Save size={20} />
              Save Changes
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
