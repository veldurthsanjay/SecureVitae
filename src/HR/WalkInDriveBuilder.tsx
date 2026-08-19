import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  MapPin,
  Clock,
  Link as LinkIcon,
  Briefcase,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Building,
  ShieldCheck,
  Building2,
  Phone,
  User,
  Globe,
  Linkedin
} from 'lucide-react';
import { useAuth } from '../Shared/context/AuthContext';
import { Card } from '../Shared/Card';
import { Button } from '../Shared/Button';
import { motion, AnimatePresence } from 'motion/react';
import { detectFraudPattern } from '../Shared/lib/mlEngine';
import { useNavigate } from 'react-router-dom';
import { ROLES, LOCATIONS } from '../Shared/data/searchData';
import { COMMON_SKILLS } from './job-builder/constants';

interface WalkInDriveBuilderProps {
  onClose: () => void;
  onPublish?: (jobData: any) => Promise<void>;
}

const ALL_SKILL_SUGGESTIONS = Array.from(new Set([...COMMON_SKILLS, ...ROLES]));

export function WalkInDriveBuilder({ onClose }: WalkInDriveBuilderProps) {
  const { addJob, user } = useAuth();
  const navigate = useNavigate();

  const [isPublishing, setIsPublishing] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [unverifiedModal, setUnverifiedModal] = useState<'none' | 'pending' | 'rejected' | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);

  // Suggestions Dropdown States
  const [showTitleSugs, setShowTitleSugs] = useState(false);
  const [showCitySugs, setShowCitySugs] = useState(false);
  const [showSkillSugs, setShowSkillSugs] = useState(false);

  const titleRef = useRef<HTMLDivElement>(null);
  const cityRef = useRef<HTMLDivElement>(null);
  const skillRef = useRef<HTMLDivElement>(null);

  const [formData, setFormData] = useState(() => {
    const defaultData = {
      title: '',
      companyType: 'Corporate / Product',
      companyName: user?.companyDetails?.companyName || '',
      companyWebsite: user?.companyDetails?.website || '',
      companyLinkedin: user?.companyDetails?.linkedin || '',
      companyLogo: user?.companyDetails?.logoImage || '',
      experienceMin: '0',
      experienceMax: '2',
      salaryMin: '3',
      salaryMax: '6',
      salaryCurrency: 'INR (₹)',
      workMode: 'On-site',
      city: 'Bangalore',
      openings: '5',
      requiredSkills: [] as string[],
      skillInput: '',
      walkInAddress: user?.companyDetails?.hqAddress || '',
      walkInGoogleMapsLink: '',
      walkInDate: new Date().toISOString().split('T')[0],
      walkInStartTime: '10:00',
      walkInEndTime: '16:00',
      walkInContactPerson: user?.name || '',
      walkInContactPhone: user?.phone || '',
      responsibilities: '',
      requirements: '',
    };

    const savedData = localStorage.getItem('sv_walkin_builder_data');
    if (savedData) {
      try {
        const parsed = JSON.parse(savedData);
        if (parsed && typeof parsed === 'object') {
          return {
            ...defaultData,
            ...parsed,
            companyName: parsed.companyName || defaultData.companyName,
            companyWebsite: parsed.companyWebsite || defaultData.companyWebsite,
            companyLinkedin: parsed.companyLinkedin || defaultData.companyLinkedin,
            walkInContactPerson: parsed.walkInContactPerson || defaultData.walkInContactPerson,
            walkInContactPhone: parsed.walkInContactPhone || defaultData.walkInContactPhone,
          };
        }
      } catch (e) {
        console.error("Error restoring walkin draft:", e);
      }
    }
    return defaultData;
  });

  useEffect(() => {
    localStorage.setItem('sv_walkin_builder_data', JSON.stringify(formData));
  }, [formData]);

  const handleExplicitClose = () => {
    localStorage.removeItem('sv_posting_type');
    localStorage.removeItem('sv_walkin_builder_data');
    onClose();
  };

  const showToast = (message: string, type: 'success' | 'error' = 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleInputChange = (field: string, value: any) => {
    const numericFields = ['salaryMin', 'salaryMax', 'openings', 'experienceMin', 'experienceMax'];
    if (numericFields.includes(field)) {
      const sanitized = typeof value === 'string' ? value.replace(/[^0-9]/g, '') : value;
      setFormData(prev => ({ ...prev, [field]: sanitized }));
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
    }
  };

  // Filtered Suggestions
  const filteredRoles = ROLES
    .filter(r => r.toLowerCase().includes((formData.title || '').toLowerCase()) && r.toLowerCase() !== (formData.title || '').toLowerCase())
    .slice(0, 8);

  const filteredCities = LOCATIONS
    .filter(l => l.toLowerCase().includes((formData.city || '').toLowerCase()) && l.toLowerCase() !== (formData.city || '').toLowerCase())
    .slice(0, 8);

  const filteredSkills = ALL_SKILL_SUGGESTIONS
    .filter(s => s.toLowerCase().includes((formData.skillInput || '').toLowerCase()) && !formData.requiredSkills.includes(s))
    .slice(0, 8);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (titleRef.current && !titleRef.current.contains(e.target as Node)) {
        setShowTitleSugs(false);
      }
      if (cityRef.current && !cityRef.current.contains(e.target as Node)) {
        setShowCitySugs(false);
      }
      if (skillRef.current && !skillRef.current.contains(e.target as Node)) {
        setShowSkillSugs(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleAddSkill = (skillToAdd?: string) => {
    const val = String(skillToAdd || formData.skillInput || '').trim();
    if (val && !formData.requiredSkills.includes(val)) {
      setFormData(prev => ({
        ...prev,
        requiredSkills: [...prev.requiredSkills, val],
        skillInput: ''
      }));
      setShowSkillSugs(false);
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      requiredSkills: prev.requiredSkills.filter(s => s !== skillToRemove)
    }));
  };

  React.useEffect(() => {
    let timer: NodeJS.Timeout;
    let interval: NodeJS.Timeout;
    if (unverifiedModal === 'none') {
      setCountdown(20);
      interval = setInterval(() => {
        setCountdown(prev => (prev !== null && prev > 1 ? prev - 1 : 0));
      }, 1000);

      timer = setTimeout(() => {
        setUnverifiedModal(null);
        onClose();
        navigate('/hr/verify');
      }, 20000);
    }
    return () => {
      clearTimeout(timer);
      clearInterval(interval);
    };
  }, [unverifiedModal, onClose, navigate]);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validations
    if (!String(formData.title || '').trim()) return showToast('Please enter the Job Title.');
    if (!String(formData.city || '').trim()) return showToast('Please enter the Drive Location / City.');
    if (formData.requiredSkills.length === 0) return showToast('Please add at least one Required Skill.');
    if (!String(formData.walkInAddress || '').trim()) return showToast('Please enter the Exact Interview Venue Address.');
    if (!String(formData.walkInDate || '').trim()) return showToast('Please select the Walk-in Date.');
    if (!String(formData.walkInStartTime || '').trim() || !String(formData.walkInEndTime || '').trim()) {
      return showToast('Please set the Start and End Time for the Walk-in slot.');
    }
    if (!String(formData.walkInContactPerson || '').trim()) return showToast('Please enter the HR Contact Person Name.');
    if (!String(formData.walkInContactPhone || '').trim()) return showToast('Please enter the HR Contact Phone Number.');

    // Fraud Detection Check
    const combinedContent = `${formData.title} ${formData.walkInAddress} ${formData.responsibilities}`;
    const fraudResult = detectFraudPattern(combinedContent);
    if (fraudResult.isSuspicious && !confirm(`SECURITY WARNING: Potential issue detected: "${fraudResult.reason}". Are you sure you want to publish?`)) {
      return;
    }

    const jobDataPayload = {
      ...formData,
      type: 'Full-time',
      experienceLevel: `${formData.experienceMin}-${formData.experienceMax} Years`,
      isWalkIn: true,
      department: 'Engineering',
      industry: 'IT & Software',
      shiftTiming: 'Day Shift',
      interviewType: 'Face-to-Face',
      noticePeriod: 'Immediately',
      joiningTimeline: 'Immediately',
      contactMethod: 'Phone',
      contactPhone: formData.walkInContactPhone,
      contactVisibility: 'Public',
      createdAt: new Date().toISOString(),
    };

    try {
      setIsPublishing(true);
      await addJob(jobDataPayload);
      localStorage.removeItem('sv_posting_type');
      localStorage.removeItem('sv_walkin_builder_data');

      const vStatus = user?.verificationStatus || 'none';
      if (vStatus === 'approved') {
        setShowSuccessModal(true);
      } else {
        setUnverifiedModal(vStatus);
      }
    } catch (err: any) {
      showToast('Failed to publish Walk-in Drive: ' + (err.message || 'Unknown error'), 'error');
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto py-4">
      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-6 right-6 z-[100] px-5 py-3.5 rounded-2xl shadow-2xl font-bold text-sm flex items-center gap-2 border ${toast.type === 'error'
              ? 'bg-rose-900 text-rose-100 border-rose-700'
              : 'bg-emerald-900 text-emerald-100 border-emerald-700'
              }`}
          >
            {toast.type === 'error' ? <AlertTriangle size={18} /> : <CheckCircle2 size={18} />}
            <span>{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <Card className="p-6 md:p-10 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl rounded-3xl relative">
        {/* Ambient Top Glow */}
        <div className="absolute -right-16 -top-16 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between gap-4 mb-8 pb-6 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shadow-inner">
              <Building size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                  Post Walk-in Interview Drive
                </h2>
                <span className="px-2.5 py-0.5 text-[10px] font-black uppercase bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 rounded-full border border-emerald-200 dark:border-emerald-800">
                  Fast
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                Set up an on-the-spot walk-in drive for physical office interviews in under 60 seconds.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleExplicitClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handlePublish} className="space-y-8">
          {/* Section 1: Role Overview */}
          <div className="space-y-6">
            <h3 className="text-sm font-black uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <Briefcase size={16} className="text-emerald-500" /> Job Role & Compensation
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Job Title with Autocomplete Suggestions */}
              <div className="space-y-2 relative" ref={titleRef}>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Job Title / Designation <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={e => {
                    handleInputChange('title', e.target.value);
                    setShowTitleSugs(e.target.value.length > 0);
                  }}
                  onFocus={() => { if ((formData.title || '').length > 0) setShowTitleSugs(true); }}
                  placeholder="e.g. Senior Java Developer Walk-in Drive"
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-bold dark:text-slate-200 text-sm"
                  autoComplete="off"
                />

                {showTitleSugs && filteredRoles.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    className="absolute left-0 right-0 top-full mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl z-50 overflow-hidden max-h-[220px] overflow-y-auto"
                  >
                    {filteredRoles.map(role => (
                      <button
                        type="button"
                        key={role}
                        onClick={() => {
                          handleInputChange('title', role);
                          setShowTitleSugs(false);
                        }}
                        className="w-full text-left px-4 py-2.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 hover:text-emerald-600 transition-all border-b last:border-0 border-slate-50 dark:border-slate-800"
                      >
                        {role}
                      </button>
                    ))}
                  </motion.div>
                )}
              </div>

              {/* City / Location with Autocomplete Suggestions */}
              <div className="space-y-2 relative" ref={cityRef}>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  City / Location <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.city}
                  onChange={e => {
                    handleInputChange('city', e.target.value);
                    setShowCitySugs(e.target.value.length > 0);
                  }}
                  onFocus={() => { if ((formData.city || '').length > 0) setShowCitySugs(true); }}
                  placeholder="e.g. Bangalore, Whitefield"
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-bold dark:text-slate-200 text-sm"
                  autoComplete="off"
                />

                {showCitySugs && filteredCities.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    className="absolute left-0 right-0 top-full mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl z-50 overflow-hidden max-h-[220px] overflow-y-auto"
                  >
                    {filteredCities.map(city => (
                      <button
                        type="button"
                        key={city}
                        onClick={() => {
                          handleInputChange('city', city);
                          setShowCitySugs(false);
                        }}
                        className="w-full text-left px-4 py-2.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 hover:text-emerald-600 transition-all border-b last:border-0 border-slate-50 dark:border-slate-800"
                      >
                        {city}
                      </button>
                    ))}
                  </motion.div>
                )}
              </div>
            </div>

            {/* Optional Website & LinkedIn Links */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Globe size={14} className="text-emerald-500" /> Company Website URL (Optional)
                </label>
                <input
                  type="text"
                  value={formData.companyWebsite}
                  onChange={e => handleInputChange('companyWebsite', e.target.value)}
                  placeholder="https://yourcompany.com"
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-bold dark:text-slate-200 text-sm"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Linkedin size={14} className="text-blue-500" /> LinkedIn Company Page (Optional)
                </label>
                <input
                  type="text"
                  value={formData.companyLinkedin}
                  onChange={e => handleInputChange('companyLinkedin', e.target.value)}
                  placeholder="https://linkedin.com/company/yourcompany"
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-bold dark:text-slate-200 text-sm"
                />
              </div>
            </div>

            {/* Experience & Salary & Openings Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Experience Range (Years)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={formData.experienceMin}
                    onChange={e => handleInputChange('experienceMin', e.target.value)}
                    placeholder="Min"
                    className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl text-center font-bold text-sm dark:text-slate-200"
                  />
                  <span className="text-slate-400 font-bold text-xs">to</span>
                  <input
                    type="text"
                    value={formData.experienceMax}
                    onChange={e => handleInputChange('experienceMax', e.target.value)}
                    placeholder="Max"
                    className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl text-center font-bold text-sm dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Salary Budget (LPA)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={formData.salaryMin}
                    onChange={e => handleInputChange('salaryMin', e.target.value)}
                    placeholder="Min"
                    className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl text-center font-bold text-sm dark:text-slate-200"
                  />
                  <span className="text-slate-400 font-bold text-xs">to</span>
                  <input
                    type="text"
                    value={formData.salaryMax}
                    onChange={e => handleInputChange('salaryMax', e.target.value)}
                    placeholder="Max"
                    className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl text-center font-bold text-sm dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Number of Openings
                </label>
                <input
                  type="text"
                  value={formData.openings}
                  onChange={e => handleInputChange('openings', e.target.value)}
                  placeholder="e.g. 5"
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-sm dark:text-slate-200"
                />
              </div>
            </div>

            {/* Required Skills with Autocomplete Dropdown */}
            <div className="space-y-2 relative" ref={skillRef}>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Required Skills <span className="text-rose-500">*</span>
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={formData.skillInput}
                  onChange={e => {
                    handleInputChange('skillInput', e.target.value);
                    setShowSkillSugs(e.target.value.length > 0);
                  }}
                  onFocus={() => { if ((formData.skillInput || '').length > 0) setShowSkillSugs(true); }}
                  onKeyDown={e => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddSkill();
                    }
                  }}
                  placeholder="Type skill (e.g. React, Java, Sales) & press Enter"
                  className="flex-1 px-4 py-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-sm font-bold dark:text-slate-200"
                  autoComplete="off"
                />
                <Button type="button" onClick={() => handleAddSkill()} variant="outline" className="px-5 font-bold">
                  Add
                </Button>
              </div>

              {showSkillSugs && filteredSkills.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  className="absolute left-0 right-0 top-full mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl z-50 overflow-hidden max-h-[220px] overflow-y-auto"
                >
                  {filteredSkills.map(skill => (
                    <button
                      type="button"
                      key={skill}
                      onClick={() => handleAddSkill(skill)}
                      className="w-full text-left px-4 py-2.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 hover:text-emerald-600 transition-all border-b last:border-0 border-slate-50 dark:border-slate-800 flex items-center justify-between"
                    >
                      <span>{skill}</span>
                      <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">+ Add</span>
                    </button>
                  ))}
                </motion.div>
              )}

              {formData.requiredSkills.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {formData.requiredSkills.map(skill => (
                    <span
                      key={skill}
                      className="px-3 py-1 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 rounded-lg text-xs font-bold flex items-center gap-1.5"
                    >
                      {skill}
                      <button type="button" onClick={() => handleRemoveSkill(skill)} className="hover:text-rose-500">
                        <X size={12} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Section 2: Walk-in Venue & Timing Details */}
          <div className="p-6 bg-emerald-50/40 dark:bg-emerald-950/20 rounded-2xl border border-emerald-100 dark:border-emerald-800/30 space-y-6">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                <MapPin size={20} />
                <h3 className="text-sm font-black uppercase tracking-wider">
                  Exact Interview Venue & Timings
                </h3>
              </div>

              {user?.companyDetails?.hqAddress && (
                <button
                  type="button"
                  onClick={() => handleInputChange('walkInAddress', user.companyDetails?.hqAddress || '')}
                  className="px-3 py-1 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold rounded-lg border border-emerald-500/30 transition-all flex items-center gap-1"
                >
                  <Building2 size={12} />
                  <span>Use Corporate HQ Address</span>
                </button>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Exact Office Address / Landmark <span className="text-rose-500">*</span>
              </label>
              <textarea
                value={formData.walkInAddress}
                onChange={e => handleInputChange('walkInAddress', e.target.value)}
                placeholder="Full Office Address, Building Name, Floor, Landmark..."
                className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 font-bold dark:text-slate-200 text-sm min-h-[80px]"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <LinkIcon size={14} className="text-emerald-500" /> Google Maps Link (Optional)
                </label>
                <input
                  type="text"
                  value={formData.walkInGoogleMapsLink}
                  onChange={e => handleInputChange('walkInGoogleMapsLink', e.target.value)}
                  placeholder="https://maps.google.com/..."
                  className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 font-bold dark:text-slate-200 text-sm"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Clock size={14} className="text-emerald-500" /> Walk-in Date <span className="text-rose-500">*</span>
                </label>
                <input
                  type="date"
                  value={formData.walkInDate}
                  onChange={e => handleInputChange('walkInDate', e.target.value)}
                  className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 font-bold dark:text-slate-200 text-sm cursor-pointer"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Walk-in Time Slot <span className="text-rose-500">*</span>
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="time"
                    value={formData.walkInStartTime}
                    onChange={e => handleInputChange('walkInStartTime', e.target.value)}
                    className="w-full px-3 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-sm dark:text-slate-200"
                  />
                  <span className="text-slate-400 font-bold text-xs">to</span>
                  <input
                    type="time"
                    value={formData.walkInEndTime}
                    onChange={e => handleInputChange('walkInEndTime', e.target.value)}
                    className="w-full px-3 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-sm dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Contact Person & Phone <span className="text-rose-500">*</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={formData.walkInContactPerson}
                    onChange={e => handleInputChange('walkInContactPerson', e.target.value)}
                    placeholder="Contact HR Name"
                    className="w-1/2 px-3 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-sm dark:text-slate-200"
                  />
                  <input
                    type="text"
                    value={formData.walkInContactPhone}
                    onChange={e => handleInputChange('walkInContactPhone', e.target.value)}
                    placeholder="Phone Number"
                    className="w-1/2 px-3 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-sm dark:text-slate-200"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Brief Job Notes / Requirements */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
              Brief Description / Documents Candidates Should Bring (Optional)
            </label>
            <textarea
              value={formData.responsibilities}
              onChange={e => handleInputChange('responsibilities', e.target.value)}
              placeholder="e.g. Please bring 2 printed copies of your resume, Passport size photo, Govt ID proof..."
              className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-bold dark:text-slate-200 text-sm min-h-[80px]"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-end gap-4 pt-6 border-t border-slate-100 dark:border-slate-800">
            <Button
              type="button"
              variant="outline"
              onClick={handleExplicitClose}
              className="w-full sm:w-auto px-6 py-3 font-bold rounded-xl"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              loading={isPublishing}
              className="w-full sm:w-auto px-8 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-black rounded-xl shadow-lg shadow-emerald-600/30 tracking-wide text-sm flex items-center justify-center gap-2"
            >

              Publish Walk-in Drive
            </Button>
          </div>
        </form>
      </Card>

      {/* SUCCESS CELEBRATION MODAL */}
      <AnimatePresence>
        {showSuccessModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 max-w-md w-full text-center shadow-2xl relative overflow-hidden"
            >
              <div className="w-20 h-20 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm border border-emerald-100 dark:border-emerald-900/30">
                <Sparkles size={36} className="animate-pulse" />
              </div>

              <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-3">
                Walk-in Drive is Live! 🚀
              </h3>

              <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400 mb-6 uppercase tracking-wider">
                ✓ Official Verified Recruiter Profile Active
              </p>

              <p className="text-xs text-slate-500 dark:text-slate-400 mb-8 leading-relaxed">
                Your Walk-in Interview Drive is now published. Job seekers can view venue directions, date, time slots, and contact details directly on the portal.
              </p>

              <Button
                onClick={() => {
                  setShowSuccessModal(false);
                  onClose();
                }}
                className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-lg shadow-emerald-600/20"
              >
                Go to Dashboard
              </Button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* UNVERIFIED RECRUITER MODAL (SAME VERIFICATION CHECK AS STANDARD BUILDER) */}
      <AnimatePresence>
        {unverifiedModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/85 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 max-w-md w-full text-center shadow-2xl relative overflow-hidden"
            >
              <div className="w-16 h-16 bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 rounded-full flex items-center justify-center mx-auto mb-6 border border-amber-100 dark:border-amber-900/30">
                <ShieldCheck size={32} />
              </div>

              <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2">
                {unverifiedModal === 'pending'
                  ? 'Verification in Progress'
                  : unverifiedModal === 'rejected'
                    ? 'Verification Update Required'
                    : 'Company Verification Required'}
              </h3>

              <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">
                {unverifiedModal === 'pending'
                  ? 'Your Walk-in Drive has been saved. Once our team approves your company profile, your listing will become visible to job seekers.'
                  : 'To publish Walk-in Drives and display venue contact numbers to candidates, please complete a quick one-time corporate verification.'}
              </p>

              {countdown !== null && (
                <p className="text-xs font-bold text-amber-600 dark:text-amber-400 mb-6">
                  Redirecting to verification page in {countdown} seconds...
                </p>
              )}

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => {
                    setUnverifiedModal(null);
                    onClose();
                  }}
                  className="flex-1 py-3 font-bold rounded-xl"
                >
                  Close
                </Button>
                <Button
                  onClick={() => {
                    setUnverifiedModal(null);
                    onClose();
                    navigate(unverifiedModal === 'pending' ? '/hr/waiting' : '/hr/verify');
                  }}
                  className="flex-1 py-3 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl shadow-lg shadow-amber-600/20"
                >
                  {unverifiedModal === 'pending' ? 'View Status' : 'Verify Now'}
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
