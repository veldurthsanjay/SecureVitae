import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  ShieldCheck, 
  ArrowLeft, 
  Linkedin, 
  Github, 
  Globe, 
  Info,
  ChevronRight,
  UserCheck,
  Briefcase,
  Award,
  Upload,
  FileImage,
  Trash2,
  AlertCircle,
  FileText
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../Shared/context/AuthContext';
import { useToast } from '../Shared/context/ToastContext';
import { Button } from '../Shared/Button';
import { Card } from '../Shared/Card';
import { uploadFile, isImageFile } from '../Shared/lib/cloudinaryService';

export default function JobSeekerVerificationPage() {
  const navigate = useNavigate();
  const { user, submitSeekerVerification } = useAuth();
  const { error: showToastError } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploadingExperience, setIsUploadingExperience] = useState(false);
  const [isUploadingCertification, setIsUploadingCertification] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);

  const [formData, setFormData] = useState({
    fullName: user?.name || '',
    linkedin: user?.linkedin || '',
    github: user?.github || '',
    portfolio: user?.portfolio || '',
    latestExperience: {
      title: '',
      company: '',
      duration: '',
      employmentType: 'Full-time',
      startDate: '',
      endDate: '',
      isCurrentlyWorking: false,
      isFresher: false,
      proofImage: ''
    },
    certification: {
      title: '',
      issuer: '',
      issueDate: '',
      expirationDate: '',
      doesNotExpire: false,
      credentialId: '',
      credentialUrl: '',
      proofImage: ''
    }
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.linkedin || !formData.portfolio) {
      showToastError('LinkedIn and Portfolio URL are required for professional verification.');
      return;
    }

    if (!formData.latestExperience.proofImage) {
      showToastError('Official proof of your ' + (formData.latestExperience.isFresher ? 'Educational Qualification' : 'Latest Experience') + ' is MANDATORY. Please upload a document or image to continue.');
      return;
    }

    if (!formData.certification.proofImage) {
      showToastError('Official proof of your Top Professional Certification is MANDATORY. Please upload a relevant document or certificate image.');
      return;
    }

    if (formData.certification.credentialUrl && !formData.certification.credentialUrl.startsWith('http')) {
       showToastError('Please provide a valid Credential URL (starting with http:// or https://).');
       return;
    }

    setIsSubmitting(true);
    try {
      await submitSeekerVerification({
        ...formData,
        submittedAt: new Date()
      });
      navigate('/jobseeker/waiting');
    } catch (err: any) {
      showToastError('Failed to submit verification: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!hasStarted) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4 sm:p-6 relative overflow-hidden transition-colors duration-200">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-teal-500/5 rounded-full blur-3xl" />
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', duration: 0.5 }}
          className="relative z-10 max-w-lg w-full animate-fade-in"
        >
          <Card className="bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800/80 backdrop-blur-md p-8 sm:p-10 rounded-[2rem] shadow-2xl flex flex-col items-center">
            {/* Shield Check Icon */}
            <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-3xl mb-6">
              <ShieldCheck className="w-10 h-10 text-emerald-600 dark:text-emerald-400" />
            </div>

            <h1 className="text-2xl font-black text-slate-900 dark:text-white mb-2.5 text-center tracking-tight leading-none uppercase">
              Unlock Verified Talent Status
            </h1>
            <p className="text-xs text-slate-505 dark:text-slate-405 text-center max-w-sm leading-relaxed mb-8 font-medium">
              Verify your professional credentials to join our High-Trust Talent Network. Build credibility with recruiters and get priority visibility.
            </p>

            {/* Why Verify list */}
            <div className="space-y-4 w-full mb-8">
              {[
                { 
                  title: 'Recruiter Verified Badge', 
                  desc: 'Vetted profiles receive the emerald checkmark next to their name and on exports.', 
                  icon: ShieldCheck, 
                  iconColor: 'text-emerald-500' 
                },
                { 
                  title: '3x Hiring Priority Visibility', 
                  desc: 'Verified candidate cards appear higher in recruiter dashboard matching alerts.', 
                  icon: UserCheck, 
                  iconColor: 'text-blue-500' 
                },
                { 
                  title: 'Timeline Locking & Protection', 
                  desc: 'Vetted jobs/degrees are secured, preventing changes without re-verification.', 
                  icon: Briefcase, 
                  iconColor: 'text-amber-500' 
                }
              ].map((item, idx) => (
                <div key={idx} className="flex gap-3">
                  <div className={`p-2 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700/50 h-9 w-9 shrink-0 flex items-center justify-center ${item.iconColor}`}>
                    <item.icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-slate-900 dark:text-white leading-tight uppercase tracking-wider">{item.title}</h4>
                    <p className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug font-medium">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* What you need notice */}
            <div className="w-full p-4 bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 rounded-2xl mb-8 flex gap-3">
              <Info className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <h5 className="text-[10px] font-black text-slate-950 dark:text-white uppercase tracking-wider">What you will need:</h5>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 leading-snug font-semibold">
                  • Professional LinkedIn link<br />
                  • Vetted certification URL or Degree proof<br />
                  • Document proof of experience (Offer letter / Paystub)
                </p>
              </div>
            </div>

            {/* Two CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 w-full">
              <Button
                variant="outline"
                onClick={() => navigate('/job-seeker/dashboard')}
                className="flex-1 py-3 rounded-xl font-bold text-xs h-11 dark:border-slate-800"
              >
                Skip for Now
              </Button>
              <Button
                onClick={() => setHasStarted(true)}
                className="flex-1 py-3 rounded-xl font-bold text-xs h-11 bg-emerald-600 hover:bg-emerald-700 text-white shadow-xl shadow-emerald-500/10 border-none animate-pulse-subtle"
              >
                Start Verification
              </Button>
            </div>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center p-4 sm:p-6 lg:p-8 pt-20 pb-20">
      <motion.div 
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-4xl"
      >
        <div className="mb-8 flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-6 text-center sm:text-left">
          <button
            onClick={() => navigate('/job-seeker/dashboard')}
            className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:border-emerald-200 dark:hover:border-emerald-800/50 transition-all shadow-sm group shrink-0"
          >
            <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
          </button>

          <div className="flex-1">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white flex items-center justify-center sm:justify-start gap-3 tracking-tight">
              Professional Verification
              <ShieldCheck className="text-emerald-600 dark:text-emerald-400 shrink-0" size={28} />
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-xl">
              Verify your professional identity to build trust with top recruiters and unlock verified job opportunities.
            </p>
          </div>
        </div>

        <Card className="px-6 py-6 sm:px-10 sm:py-10 border-slate-200 dark:border-slate-800 shadow-xl bg-white dark:bg-slate-900 rounded-3xl overflow-hidden relative">
          {/* Transparency Block - Styled Like HR Page */}
          <div className="mb-8 -mt-2 p-5 sm:p-6 bg-emerald-50/50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-800/30 rounded-2xl relative overflow-hidden group">
            <div className="flex gap-4 mb-4 relative z-10">
              <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center shrink-0">
                <UserCheck size={24} className="text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Why do we request these details?</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed max-w-2xl">
                  To maintain our <strong>High-Trust Talent Network</strong>, we verify every candidate's professional presence. LinkedIn and GitHub links help recruiters validate your history and technical contributions, ensuring a <strong>Secure & Brand-Safe</strong> environment for all.
                </p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-emerald-100 dark:border-emerald-800/50 pt-4 relative z-10">
              <div className="space-y-1">
                <p className="text-[10px] font-black text-emerald-600 dark:text-emerald-500 uppercase tracking-widest">Profile Shield</p>
                <p className="text-[11px] leading-snug text-slate-600 dark:text-slate-400 font-medium">Verified badges attract up to 3x more recruiter interest.</p>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-black text-emerald-600 dark:text-emerald-500 uppercase tracking-widest">Global Standards</p>
                <p className="text-[11px] leading-snug text-slate-600 dark:text-slate-400 font-medium">Consistent professional data helps us match you with verified global roles.</p>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-black text-emerald-600 dark:text-emerald-500 uppercase tracking-widest">Priority Exposure</p>
                <p className="text-[11px] leading-snug text-slate-600 dark:text-slate-400 font-medium">Trust-approved profiles appear higher in search results for recruiters.</p>
              </div>
            </div>

            <div className="mt-4 pt-3 flex items-center gap-2 border-t border-emerald-50/50 border-dashed dark:border-emerald-800/20 relative z-10">
              <Info size={14} className="text-emerald-500" />
              <p className="text-[10px] font-bold text-emerald-600/80 dark:text-emerald-500/80">Your data is stored securely and used only for identity verification.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Essential Fields */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Full Legal Name</label>
                <input
                  required
                  type="text"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  placeholder="Verification matches your ID"
                  className="w-full px-4 py-3 bg-white dark:bg-slate-950 border border-emerald-500/30 dark:border-emerald-500/20 rounded-xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1 flex items-center gap-2 text-slate-600 dark:text-slate-200">
                  <Globe size={14} /> Portfolio / Personal Website
                </label>
                <input
                  required
                  type="url"
                  value={formData.portfolio}
                  onChange={(e) => setFormData({ ...formData, portfolio: e.target.value })}
                  placeholder="https://yourwork.com"
                  className="w-full px-4 py-3 bg-white dark:bg-slate-950 border border-emerald-500/30 dark:border-emerald-500/20 rounded-xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white"
                />
              </div>

              {/* Social Proof */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1 flex items-center gap-2 text-slate-600 dark:text-slate-200">
                  <Linkedin size={14} /> LinkedIn Profile URL
                </label>
                <input
                  required
                  type="url"
                  value={formData.linkedin}
                  onChange={(e) => setFormData({ ...formData, linkedin: e.target.value })}
                  placeholder="https://linkedin.com/in/..."
                  className="w-full px-4 py-3 bg-white dark:bg-slate-950 border border-emerald-500/30 dark:border-emerald-500/20 rounded-xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1 flex items-center gap-2 text-slate-600 dark:text-slate-200">
                  <Github size={14} /> GitHub Profile URL (Optional)
                </label>
                <input
                  type="url"
                  value={formData.github}
                  onChange={(e) => setFormData({ ...formData, github: e.target.value })}
                  placeholder="https://github.com/... (Optional)"
                  className="w-full px-4 py-3 bg-white dark:bg-slate-950 border border-emerald-500/30 dark:border-emerald-500/20 rounded-xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white"
                />
              </div>
              
              {/* Experience Grouped / Fresher Pathway */}
              <div className="space-y-6 bg-slate-50/50 dark:bg-slate-800/50 p-6 sm:p-8 rounded-3xl border border-slate-100 dark:border-slate-800 md:col-span-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1 flex items-center gap-2">
                      <Briefcase size={16} className={formData.latestExperience.isFresher ? 'text-purple-600' : 'text-amber-600'} /> 
                      {formData.latestExperience.isFresher ? 'Educational Verification' : 'Latest Professional Experience'}
                    </label>
                    <label className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl cursor-pointer hover:border-emerald-400/50 transition-all group">
                      <input 
                        type="checkbox"
                        checked={formData.latestExperience.isFresher}
                        onChange={() => setFormData({ 
                          ...formData, 
                          latestExperience: { 
                            ...formData.latestExperience, 
                            isFresher: !formData.latestExperience.isFresher,
                            title: '', company: '', duration: '', startDate: '', endDate: '', isCurrentlyWorking: false
                          } 
                        })}
                        className="w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                      />
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 group-hover:text-emerald-600 transition-colors">I am a Fresher</span>
                    </label>
                  </div>
                  {formData.latestExperience.proofImage && (
                    <button 
                      type="button"
                      onClick={() => setFormData({ ...formData, latestExperience: { ...formData.latestExperience, proofImage: '' } })}
                      className="text-rose-500 hover:text-rose-600 flex items-center gap-1 text-[10px] font-black uppercase tracking-widest"
                    >
                      <Trash2 size={12} /> Remove Proof
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">
                      {formData.latestExperience.isFresher ? 'Highest Degree / Qualification' : 'Job Title'}
                    </label>
                    <input
                      required
                      placeholder={formData.latestExperience.isFresher ? 'e.g. Master of Computer Applications' : 'e.g. Lead Developer'}
                      value={formData.latestExperience.title}
                      onChange={(e) => setFormData({ ...formData, latestExperience: { ...formData.latestExperience, title: e.target.value } })}
                      className="w-full px-4 py-3 bg-white dark:bg-slate-950 border border-emerald-500/30 dark:border-emerald-500/20 rounded-xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">
                      {formData.latestExperience.isFresher ? 'Institution / University' : 'Company'}
                    </label>
                    <input
                      required
                      placeholder={formData.latestExperience.isFresher ? 'e.g. Stanford University' : 'e.g. Google'}
                      value={formData.latestExperience.company}
                      onChange={(e) => setFormData({ ...formData, latestExperience: { ...formData.latestExperience, company: e.target.value } })}
                      className="w-full px-4 py-3 bg-white dark:bg-slate-950 border border-emerald-500/30 dark:border-emerald-500/20 rounded-xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white"
                    />
                  </div>
                  
                  {!formData.latestExperience.isFresher ? (
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Employment Type</label>
                      <select
                        value={formData.latestExperience.employmentType}
                        onChange={(e) => setFormData({ ...formData, latestExperience: { ...formData.latestExperience, employmentType: e.target.value } })}
                        className="w-full px-4 py-3 bg-white dark:bg-slate-950 border border-emerald-500/30 dark:border-emerald-500/20 rounded-xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white appearance-none"
                      >
                        <option value="Full-time">Full-time</option>
                        <option value="Part-time">Part-time</option>
                        <option value="Contract">Contract</option>
                        <option value="Freelance">Freelance</option>
                        <option value="Internship">Internship</option>
                      </select>
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Year of Graduation</label>
                      <input
                        required
                        type="number"
                        placeholder="e.g. 2023"
                        min="1990"
                        max="2030"
                        value={formData.latestExperience.duration}
                        onChange={(e) => setFormData({ ...formData, latestExperience: { ...formData.latestExperience, duration: e.target.value } })}
                        onWheel={e => e.currentTarget.blur()}
                        className="w-full px-4 py-3 bg-white dark:bg-slate-950 border border-emerald-500/30 dark:border-emerald-500/20 rounded-xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white"
                      />
                    </div>
                  )}

                  {!formData.latestExperience.isFresher && (
                    <>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Start Date</label>
                        <input
                          required
                          type="date"
                          value={formData.latestExperience.startDate}
                          onChange={(e) => setFormData({ ...formData, latestExperience: { ...formData.latestExperience, startDate: e.target.value } })}
                          className="w-full px-4 py-3 bg-white dark:bg-slate-950 border border-emerald-500/30 dark:border-emerald-500/20 rounded-xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white"
                        />
                      </div>

                      <div className="space-y-1.5 relative">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">End Date</label>
                        <input
                          disabled={formData.latestExperience.isCurrentlyWorking}
                          required={!formData.latestExperience.isCurrentlyWorking}
                          type="date"
                          value={formData.latestExperience.endDate}
                          onChange={(e) => setFormData({ ...formData, latestExperience: { ...formData.latestExperience, endDate: e.target.value } })}
                          className="w-full px-4 py-3 bg-white dark:bg-slate-950 border border-emerald-500/30 dark:border-emerald-500/20 rounded-xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white disabled:opacity-30 disabled:cursor-not-allowed"
                        />
                      </div>

                      <div className="flex items-center gap-3 pt-6 px-2 md:col-span-1 lg:col-span-1">
                        <input 
                          type="checkbox"
                          id="isCurrentlyWorking"
                          checked={formData.latestExperience.isCurrentlyWorking}
                          onChange={(e) => setFormData({ 
                            ...formData, 
                            latestExperience: { 
                              ...formData.latestExperience, 
                              isCurrentlyWorking: e.target.checked,
                              endDate: e.target.checked ? '' : formData.latestExperience.endDate
                            } 
                          })}
                          className="w-5 h-5 rounded-md border-slate-300 text-amber-600 focus:ring-amber-500 cursor-pointer"
                        />
                        <label htmlFor="isCurrentlyWorking" className="text-xs font-bold text-slate-600 dark:text-slate-300 cursor-pointer select-none">
                          Currently working here
                        </label>
                      </div>
                    </>
                  )}
                </div>
                
                <div className="pt-2">
                  <input 
                    type="file" 
                    id="experience-proof" 
                    className="hidden" 
                    accept=".pdf,.doc,.docx,image/*" 
                    disabled={isUploadingExperience}
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        // 5MB Limit Check
                        if (file.size > 5 * 1024 * 1024) {
                          showToastError(`File too large: ${Math.round(file.size / (1024 * 1024))}MB. Maximum allowed is 5MB.`);
                          e.target.value = '';
                          return;
                        }
                        
                        setIsUploadingExperience(true);
                        try {
                          const url = await uploadFile(file);
                          setFormData({ ...formData, latestExperience: { ...formData.latestExperience, proofImage: url } });
                        } catch (err: any) {
                          showToastError('Failed to upload proof file: ' + err.message);
                        } finally {
                          setIsUploadingExperience(false);
                        }
                      }
                    }}
                  />
                  <label 
                    htmlFor="experience-proof"
                    className={`flex flex-col items-center justify-center gap-2 px-6 py-8 border-2 border-dashed rounded-3xl cursor-pointer transition-all ${
                      formData.latestExperience.proofImage 
                        ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-900/10 text-emerald-700 dark:text-emerald-400' 
                        : 'border-slate-200 dark:border-slate-800 hover:border-amber-400 dark:hover:border-amber-900/40 text-slate-400 bg-white/50 dark:bg-slate-900/50'
                    }`}
                  >
                    {isUploadingExperience ? (
                      <div className="flex flex-col items-center gap-2">
                        <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                        <span className="text-xs font-black uppercase tracking-widest text-slate-500">Uploading to Secure Storage...</span>
                      </div>
                    ) : formData.latestExperience.proofImage ? (
                      <div className="flex flex-col items-center gap-3">
                        {isImageFile(formData.latestExperience.proofImage) ? (
                          <img 
                            src={formData.latestExperience.proofImage} 
                            alt="Experience Proof" 
                            className="max-w-[240px] max-h-[140px] object-contain rounded-2xl border border-emerald-200 dark:border-emerald-800/30 shadow-md bg-white dark:bg-slate-900 p-1"
                          />
                        ) : (
                          <div className="flex items-center gap-3 p-3 bg-emerald-100/50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800/30 rounded-xl text-emerald-700 dark:text-emerald-400">
                            <FileText size={32} />
                            <div className="text-left">
                              <p className="text-xs font-bold uppercase tracking-wider">Document Uploaded</p>
                              <p className="text-[10px] opacity-75">PDF / Word Document</p>
                            </div>
                          </div>
                        )}
                        <span className="text-xs font-black uppercase tracking-widest text-emerald-700 dark:text-emerald-400 mt-1">
                           {formData.latestExperience.isFresher ? 'Academic Proof Loaded' : 'Experience Proof Loaded'}
                        </span>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${formData.latestExperience.isFresher ? 'bg-purple-50 dark:bg-purple-900/20 text-purple-600' : 'bg-amber-50 dark:bg-amber-900/20 text-amber-600'}`}>
                           <Upload size={24} />
                        </div>
                        <span className="text-xs font-black uppercase tracking-widest text-slate-700 dark:text-slate-200">
                           {formData.latestExperience.isFresher ? 'Mandatory Educational Proof' : 'Mandatory Experience Proof'}
                        </span>
                        <span className="text-[10px] font-bold text-slate-400 text-center max-w-xs">
                          {formData.latestExperience.isFresher 
                            ? 'Degree, Marksheet, or College ID · Max 5MB' 
                            : 'ID, Contract, or Certificate · Max 5MB'}
                        </span>
                      </div>
                    )}
                  </label>
                </div>
              </div>





              {/* Certifications Grouped */}
              <div className="space-y-6 bg-slate-50/50 dark:bg-slate-800/50 p-6 sm:p-8 rounded-3xl border border-slate-100 dark:border-slate-800 md:col-span-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1 flex items-center gap-2">
                      <Award size={16} className="text-rose-600" /> Top Professional Certification
                    </label>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium mt-0.5 ml-7">
                      Any professional or online certificate (Coursera, Udemy, LinkedIn Learning, etc.) is accepted.
                    </p>
                  </div>
                  <div className="px-3 py-1 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/50 rounded-lg flex items-center gap-2 w-fit">
                    <AlertCircle size={12} className="text-amber-600 dark:text-amber-500" />
                    <span className="text-[10px] font-bold text-amber-600 dark:text-amber-500 uppercase tracking-tight">Proof is Mandatory</span>
                  </div>
                  {formData.certification.proofImage && (
                    <button 
                      type="button"
                      onClick={() => setFormData({ ...formData, certification: { ...formData.certification, proofImage: '' } })}
                      className="text-rose-500 hover:text-rose-600 flex items-center gap-1 text-[10px] font-black uppercase tracking-widest"
                    >
                      <Trash2 size={12} /> Remove Proof
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Certification Title</label>
                    <input
                      required
                      placeholder="e.g. AWS Solutions Architect"
                      value={formData.certification.title}
                      onChange={(e) => setFormData({ ...formData, certification: { ...formData.certification, title: e.target.value } })}
                      className="w-full px-4 py-3 bg-white dark:bg-slate-950 border border-emerald-500/30 dark:border-emerald-500/20 rounded-xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Issuing Organization</label>
                    <input
                      required
                      placeholder="e.g. Amazon Web Services"
                      value={formData.certification.issuer}
                      onChange={(e) => setFormData({ ...formData, certification: { ...formData.certification, issuer: e.target.value } })}
                      className="w-full px-4 py-3 bg-white dark:bg-slate-950 border border-emerald-500/30 dark:border-emerald-500/20 rounded-xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white"
                    />
                  </div>
                  
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Issue Date</label>
                    <input
                      required
                      type="date"
                      value={formData.certification.issueDate}
                      onChange={(e) => setFormData({ ...formData, certification: { ...formData.certification, issueDate: e.target.value } })}
                      className="w-full px-4 py-3 bg-white dark:bg-slate-950 border border-emerald-500/30 dark:border-emerald-500/20 rounded-xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white"
                    />
                  </div>

                  <div className="space-y-1.5 relative">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Expiration Date</label>
                    <input
                      disabled={formData.certification.doesNotExpire}
                      required={!formData.certification.doesNotExpire}
                      type="date"
                      value={formData.certification.expirationDate}
                      onChange={(e) => setFormData({ ...formData, certification: { ...formData.certification, expirationDate: e.target.value } })}
                      className="w-full px-4 py-3 bg-white dark:bg-slate-950 border border-emerald-500/30 dark:border-emerald-500/20 rounded-xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white disabled:opacity-30 disabled:cursor-not-allowed"
                    />
                  </div>

                  <div className="flex items-center gap-3 pt-6 px-2">
                    <input 
                      type="checkbox"
                      id="doesNotExpire"
                      checked={formData.certification.doesNotExpire}
                      onChange={(e) => setFormData({ 
                        ...formData, 
                        certification: { 
                          ...formData.certification, 
                          doesNotExpire: e.target.checked,
                          expirationDate: e.target.checked ? '' : formData.certification.expirationDate
                        } 
                      })}
                      className="w-5 h-5 rounded-md border-slate-300 text-rose-600 focus:ring-rose-500 cursor-pointer"
                    />
                    <label htmlFor="doesNotExpire" className="text-xs font-bold text-slate-600 dark:text-slate-300 cursor-pointer select-none">
                      Does not expire
                    </label>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Credential ID</label>
                    <input
                      placeholder="e.g. CERT-12345 (Optional)"
                      value={formData.certification.credentialId}
                      onChange={(e) => setFormData({ ...formData, certification: { ...formData.certification, credentialId: e.target.value } })}
                      className="w-full px-4 py-3 bg-white dark:bg-slate-950 border border-emerald-500/30 dark:border-emerald-500/20 rounded-xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white"
                    />
                  </div>

                  <div className="space-y-1.5 md:col-span-2 lg:col-span-3">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Credential URL</label>
                    <input
                      type="url"
                      placeholder="https://verify.org/id/..."
                      value={formData.certification.credentialUrl}
                      onChange={(e) => setFormData({ ...formData, certification: { ...formData.certification, credentialUrl: e.target.value } })}
                      className="w-full px-4 py-3 bg-white dark:bg-slate-950 border border-emerald-500/30 dark:border-emerald-500/20 rounded-xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white"
                    />
                  </div>
                </div>
                
                <div className="pt-2">
                  <input 
                    type="file" 
                    id="cert-proof" 
                    className="hidden" 
                    accept=".pdf,.doc,.docx,image/*" 
                    disabled={isUploadingCertification}
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        // 5MB Limit Check
                        if (file.size > 5 * 1024 * 1024) {
                          showToastError(`File too large: ${Math.round(file.size / (1024 * 1024))}MB. Maximum allowed is 5MB.`);
                          e.target.value = '';
                          return;
                        }

                        setIsUploadingCertification(true);
                        try {
                          const url = await uploadFile(file);
                          setFormData({ ...formData, certification: { ...formData.certification, proofImage: url } });
                        } catch (err: any) {
                          showToastError('Failed to upload certification proof: ' + err.message);
                        } finally {
                          setIsUploadingCertification(false);
                        }
                      }
                    }}
                  />
                  <label 
                    htmlFor="cert-proof"
                    className={`flex flex-col items-center justify-center gap-2 px-6 py-8 border-2 border-dashed rounded-3xl cursor-pointer transition-all ${
                      formData.certification.proofImage 
                        ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-900/10 text-emerald-700 dark:text-emerald-400' 
                        : 'border-slate-200 dark:border-slate-800 hover:border-amber-400 dark:hover:border-amber-900/40 text-slate-400 bg-white/50 dark:bg-slate-900/50'
                    }`}
                  >
                    {isUploadingCertification ? (
                      <div className="flex flex-col items-center gap-2">
                        <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                        <span className="text-xs font-black uppercase tracking-widest text-slate-500">Uploading to Secure Storage...</span>
                      </div>
                    ) : formData.certification.proofImage ? (
                      <div className="flex flex-col items-center gap-3">
                        {isImageFile(formData.certification.proofImage) ? (
                          <img 
                            src={formData.certification.proofImage} 
                            alt="Certification Proof" 
                            className="max-w-[240px] max-h-[140px] object-contain rounded-2xl border border-emerald-200 dark:border-emerald-800/30 shadow-md bg-white dark:bg-slate-900 p-1"
                          />
                        ) : (
                          <div className="flex items-center gap-3 p-3 bg-emerald-100/50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800/30 rounded-xl text-emerald-700 dark:text-emerald-400">
                            <FileText size={32} />
                            <div className="text-left">
                              <p className="text-xs font-bold uppercase tracking-wider">Document Uploaded</p>
                              <p className="text-[10px] opacity-75">PDF / Word Document</p>
                            </div>
                          </div>
                        )}
                        <span className="text-xs font-black uppercase tracking-widest text-emerald-700 dark:text-emerald-400 mt-1">Certification Badge Loaded</span>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2">
                        <div className="w-10 h-10 rounded-full bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center text-amber-600">
                           <Upload size={24} />
                        </div>
                        <span className="text-xs font-black uppercase tracking-widest text-slate-700 dark:text-slate-200">Mandatory Certification Proof</span>
                        <span className="text-[10px] font-bold text-slate-400">PDF, DOC, or Image · Max 5MB</span>
                      </div>
                    )}
                  </label>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row gap-4 items-center justify-between">
              <p className="text-xs text-slate-400 italic">
                Fields marked will be locked once submitted.
              </p>
              <Button
                type="submit"
                loading={isSubmitting}
                disabled={isSubmitting || isUploadingExperience || isUploadingCertification}
                className="w-full sm:w-auto px-10 py-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold uppercase tracking-widest shadow-lg shadow-emerald-500/10 flex items-center justify-center gap-3 transition-all text-sm"
              >
                Submit Professional Verification
                <ChevronRight size={18} />
              </Button>
            </div>
          </form>
        </Card>
      </motion.div>
    </div>
  );
}
