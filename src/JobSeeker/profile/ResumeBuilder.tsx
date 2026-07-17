import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, Shield, Sparkles, FileText, Download, Save, Plus, Trash2, 
  Briefcase, GraduationCap, Code, Award, FileCode, CheckCircle, Edit, ExternalLink, AlertCircle
} from 'lucide-react';
import { useAuth } from '../../Shared/context/AuthContext';
import { useToast } from '../../Shared/context/ToastContext';
import { Button } from '../../Shared/Button';
import { Card } from '../../Shared/Card';
import { generateResumePDF, ResumeData } from '../../Shared/lib/pdfResumeGenerator';

interface ResumeBuilderProps {
  onClose: () => void;
}

export function ResumeBuilder({ onClose }: ResumeBuilderProps) {
  const { user, updateProfile } = useAuth();
  const { success: showToastSuccess, error: showToastError } = useToast();
  
  const [template, setTemplate] = useState<'classic' | 'executive' | 'modern'>('classic');
  const [isSaving, setIsSaving] = useState(false);
  const [activePreviewTab, setActivePreviewTab] = useState<'preview' | 'edit'>('edit');

  // Local editable resume state initialized from User profile
  const [resumeData, setResumeData] = useState<ResumeData>({
    fullName: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    location: user?.location || '',
    headline: user?.headline || '',
    summary: user?.resume?.summary || '',
    skills: user?.resume?.skills || [],
    experience: user?.resume?.experience || [],
    education: user?.resume?.education?.map(edu => ({
      degree: edu.degree,
      school: edu.school,
      period: edu.period || edu.year || ''
    })) || [],
    projects: user?.resume?.projects?.map(p => ({
      title: p.title,
      description: p.description,
      link: p.link || ''
    })) || [],
    certifications: user?.resume?.certifications?.map(c => c.title) || [],
    isVerified: user?.verificationStatus === 'approved',
    linkedinUrl: user?.linkedin || '',
    githubUrl: user?.github || '',
    portfolioUrl: user?.portfolio || '',
  });

  const [newSkill, setNewSkill] = useState('');
  const [newCert, setNewCert] = useState('');

  // Auto-sync resume metadata if profile details change
  useEffect(() => {
    if (user) {
      setResumeData(prev => ({
        ...prev,
        isVerified: user.verificationStatus === 'approved'
      }));
    }
  }, [user]);

  // Handle direct text updates
  const handleTextChange = (field: keyof ResumeData, value: string) => {
    setResumeData(prev => ({ ...prev, [field]: value }));
  };

  // Add a new skill chip
  const handleAddSkill = () => {
    if (newSkill.trim() && !resumeData.skills.includes(newSkill.trim())) {
      setResumeData(prev => ({
        ...prev,
        skills: [...prev.skills, newSkill.trim()]
      }));
      setNewSkill('');
    }
  };

  // Remove a skill chip
  const handleRemoveSkill = (skill: string) => {
    setResumeData(prev => ({
      ...prev,
      skills: prev.skills.filter(s => s !== skill)
    }));
  };

  // Add a new certification
  const handleAddCert = () => {
    if (newCert.trim() && !resumeData.certifications?.includes(newCert.trim())) {
      setResumeData(prev => ({
        ...prev,
        certifications: [...(prev.certifications || []), newCert.trim()]
      }));
      setNewCert('');
    }
  };

  // Remove a certification
  const handleRemoveCert = (cert: string) => {
    setResumeData(prev => ({
      ...prev,
      certifications: prev.certifications?.filter(c => c !== cert) || []
    }));
  };

  // Handle Experience list items
  const handleExperienceChange = (index: number, key: string, value: string) => {
    setResumeData(prev => {
      const exp = [...prev.experience];
      exp[index] = { ...exp[index], [key]: value };
      return { ...prev, experience: exp };
    });
  };

  const handleAddExperience = () => {
    setResumeData(prev => ({
      ...prev,
      experience: [...prev.experience, { title: '', company: '', period: '', description: '' }]
    }));
  };

  const handleRemoveExperience = (index: number) => {
    setResumeData(prev => ({
      ...prev,
      experience: prev.experience.filter((_, i) => i !== index)
    }));
  };

  // Handle Education list items
  const handleEducationChange = (index: number, key: string, value: string) => {
    setResumeData(prev => {
      const edu = [...prev.education];
      edu[index] = { ...edu[index], [key]: value };
      return { ...prev, education: edu };
    });
  };

  const handleAddEducation = () => {
    setResumeData(prev => ({
      ...prev,
      education: [...prev.education, { degree: '', school: '', period: '' }]
    }));
  };

  const handleRemoveEducation = (index: number) => {
    setResumeData(prev => ({
      ...prev,
      education: prev.education.filter((_, i) => i !== index)
    }));
  };

  // Handle Project list items
  const handleProjectChange = (index: number, key: string, value: string) => {
    setResumeData(prev => {
      const proj = [...(prev.projects || [])];
      proj[index] = { ...proj[index], [key]: value };
      return { ...prev, projects: proj };
    });
  };

  const handleAddProject = () => {
    setResumeData(prev => ({
      ...prev,
      projects: [...(prev.projects || []), { title: '', description: '', link: '' }]
    }));
  };

  const handleRemoveProject = (index: number) => {
    setResumeData(prev => ({
      ...prev,
      projects: (prev.projects || []).filter((_, i) => i !== index)
    }));
  };

  // Generate & Download PDF Resume
  const handleDownloadPDF = () => {
    try {
      const doc = generateResumePDF(resumeData, template);
      doc.save(`${resumeData.fullName.replace(/\s+/g, '_')}_Resume.pdf`);
      showToastSuccess('PDF Resume downloaded successfully!', 'success');
    } catch (err: any) {
      showToastError('Failed to generate PDF: ' + err.message, 'error');
    }
  };

  // Save changes to candidate profile
  const handleSaveToProfile = async () => {
    setIsSaving(true);
    try {
      // Re-map ResumeBuilder state structure to UserResume schema
      const updatedResume = {
        ...user?.resume,
        summary: resumeData.summary,
        skills: resumeData.skills,
        experience: resumeData.experience,
        education: resumeData.education,
        projects: resumeData.projects?.map(p => ({
          title: p.title,
          description: p.description,
          link: p.link || ''
        })) || [],
        certifications: resumeData.certifications?.map(c => ({
          title: c,
          issuer: 'Verified Issuer',
          year: ''
        })) || []
      };

      await updateProfile({
        name: resumeData.fullName,
        headline: resumeData.headline,
        phone: resumeData.phone,
        location: resumeData.location,
        linkedin: resumeData.linkedinUrl,
        github: resumeData.githubUrl,
        portfolio: resumeData.portfolioUrl,
        resume: updatedResume
      });
      
      showToastSuccess('Resume details saved to profile successfully!', 'success');
    } catch (err: any) {
      showToastError('Failed to save to profile: ' + err.message, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-md flex items-center justify-end">
      <motion.div 
        initial={{ opacity: 0, x: '100%' }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="w-full xl:w-[85vw] h-screen bg-slate-50 dark:bg-slate-950 flex flex-col shadow-2xl overflow-hidden"
      >
        {/* Header toolbar */}
        <div className="px-6 py-4 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
              <FileText className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                SecureResume™ Builder
                {resumeData.isVerified && (
                  <span className="flex items-center gap-1 text-[10px] font-black tracking-widest text-emerald-600 dark:text-emerald-400 uppercase bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                    Verified
                  </span>
                )}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Design and export your vetted background credentials</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Mobile Tab Swapper */}
            <div className="flex md:hidden bg-slate-100 dark:bg-slate-800 p-0.5 rounded-xl border border-slate-200 dark:border-slate-700 mr-2">
              <button
                onClick={() => setActivePreviewTab('edit')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${activePreviewTab === 'edit' ? 'bg-white dark:bg-slate-900 text-emerald-600 shadow' : 'text-slate-500'}`}
              >
                Edit
              </button>
              <button
                onClick={() => setActivePreviewTab('preview')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${activePreviewTab === 'preview' ? 'bg-white dark:bg-slate-900 text-emerald-600 shadow' : 'text-slate-500'}`}
              >
                Preview
              </button>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={handleSaveToProfile}
              disabled={isSaving}
              className="gap-2 rounded-xl text-xs font-bold"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isSaving ? 'Saving...' : 'Save to Profile'}</span>
            </Button>

            <Button
              size="sm"
              onClick={handleDownloadPDF}
              className="gap-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </Button>

            <button 
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors ml-2"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content body split */}
        <div className="flex-1 overflow-hidden flex flex-row">
          
          {/* LEFT: EDITING WORKSPACE PANEL */}
          <div className={`flex-1 md:flex-initial md:w-[45%] h-full overflow-y-auto p-6 space-y-8 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 no-scrollbar ${activePreviewTab === 'edit' ? 'block' : 'hidden md:block'}`}>
            {user?.verificationStatus === 'approved' && (
              <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400">
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                <div>
                  <p className="text-[10px] font-black uppercase tracking-wider mb-0.5">Vetted Account Warning</p>
                  <p className="text-[10px] leading-relaxed font-bold opacity-80">
                    Saving edits to your credentials will reset your verification status to unverified. Re-verification will be required.
                  </p>
                </div>
              </div>
            )}
            
            {/* Header selection block */}
            <div className="space-y-4">
              <h3 className="text-xs font-black text-slate-400 dark:text-slate-505 uppercase tracking-widest">Select Template Style</h3>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: 'classic', label: 'Classic', desc: 'Minimalist' },
                  { id: 'executive', label: 'Executive', desc: 'Centered' },
                  { id: 'modern', label: 'Modern', desc: 'Bold Header' },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setTemplate(item.id as any)}
                    className={`p-3 rounded-2xl border text-left transition-all ${template === item.id ? 'border-emerald-500 bg-emerald-500/5 dark:bg-emerald-500/10' : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'}`}
                  >
                    <p className={`text-xs font-black uppercase tracking-wider ${template === item.id ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-800 dark:text-slate-200'}`}>{item.label}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">{item.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Section 1: Contact Details */}
            <div className="space-y-4">
              <h3 className="text-xs font-black text-slate-400 dark:text-slate-505 uppercase tracking-widest flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-emerald-500" /> Vetted Identity Details
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Full Name</label>
                  <input
                    type="text"
                    value={resumeData.fullName}
                    onChange={(e) => handleTextChange('fullName', e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-emerald-500/40 bg-transparent text-slate-900 dark:text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Professional Headline</label>
                  <input
                    type="text"
                    value={resumeData.headline}
                    onChange={(e) => handleTextChange('headline', e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-emerald-500/40 bg-transparent text-slate-900 dark:text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Email Address</label>
                  <input
                    type="email"
                    value={resumeData.email}
                    disabled
                    className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-400 select-none"
                    title="Verified primary emails cannot be modified here."
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Phone Number</label>
                  <input
                    type="text"
                    value={resumeData.phone}
                    onChange={(e) => handleTextChange('phone', e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-emerald-500/40 bg-transparent text-slate-900 dark:text-white"
                  />
                </div>
                <div className="space-y-1 col-span-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Location / City</label>
                  <input
                    type="text"
                    value={resumeData.location}
                    onChange={(e) => handleTextChange('location', e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-emerald-500/40 bg-transparent text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              {/* Social profiles */}
              <div className="pt-2">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Social Profiles</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-slate-405 uppercase tracking-wider">LinkedIn Profile Link</label>
                    <input
                      type="text"
                      value={resumeData.linkedinUrl || ''}
                      onChange={(e) => handleTextChange('linkedinUrl', e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-emerald-500/40 bg-transparent text-slate-900 dark:text-white"
                      placeholder="linkedin.com/in/username"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-slate-405 uppercase tracking-wider">GitHub Profile Link</label>
                    <input
                      type="text"
                      value={resumeData.githubUrl || ''}
                      onChange={(e) => handleTextChange('githubUrl', e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-emerald-500/40 bg-transparent text-slate-900 dark:text-white"
                      placeholder="github.com/username"
                    />
                  </div>
                  <div className="space-y-1 col-span-2">
                    <label className="text-[9px] font-bold text-slate-405 uppercase tracking-wider">Personal Portfolio / Website Link</label>
                    <input
                      type="text"
                      value={resumeData.portfolioUrl || ''}
                      onChange={(e) => handleTextChange('portfolioUrl', e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-emerald-500/40 bg-transparent text-slate-900 dark:text-white"
                      placeholder="myportfolio.com"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Section 2: Summary */}
            <div className="space-y-2">
              <h3 className="text-xs font-black text-slate-400 dark:text-slate-505 uppercase tracking-widest">Professional Summary</h3>
              <textarea
                value={resumeData.summary}
                onChange={(e) => handleTextChange('summary', e.target.value)}
                rows={4}
                className="w-full p-3 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-emerald-500/40 bg-transparent text-slate-900 dark:text-white resize-none leading-relaxed"
                placeholder="Briefly describe your career, milestones, and core value add..."
              />
            </div>

            {/* Section 3: Experience */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-black text-slate-400 dark:text-slate-505 uppercase tracking-widest flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5 text-emerald-500" /> Work History
                </h3>
                <button
                  onClick={handleAddExperience}
                  className="flex items-center gap-1 text-[10px] font-bold uppercase text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  <Plus className="w-3 h-3" /> Add Job
                </button>
              </div>

              <div className="space-y-4">
                {resumeData.experience.map((job, idx) => (
                  <div key={idx} className="p-4 bg-slate-50/50 dark:bg-slate-800/40 rounded-2xl border border-slate-200 dark:border-slate-800/80 relative group/job">
                    <button
                      onClick={() => handleRemoveExperience(idx)}
                      className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-red-500 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      title="Delete entry"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    
                    <div className="space-y-3 pr-8">
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Job Title</label>
                          <input
                            type="text"
                            value={job.title}
                            onChange={(e) => handleExperienceChange(idx, 'title', e.target.value)}
                            className="w-full px-2.5 py-1.5 text-[11px] border border-slate-200 dark:border-slate-800 rounded-lg bg-transparent text-slate-900 dark:text-white"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Company</label>
                          <input
                            type="text"
                            value={job.company}
                            onChange={(e) => handleExperienceChange(idx, 'company', e.target.value)}
                            className="w-full px-2.5 py-1.5 text-[11px] border border-slate-200 dark:border-slate-800 rounded-lg bg-transparent text-slate-900 dark:text-white"
                          />
                        </div>
                        <div className="space-y-1 col-span-2">
                          <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Period (e.g. June 2023 - Present)</label>
                          <input
                            type="text"
                            value={job.period}
                            onChange={(e) => handleExperienceChange(idx, 'period', e.target.value)}
                            className="w-full px-2.5 py-1.5 text-[11px] border border-slate-200 dark:border-slate-800 rounded-lg bg-transparent text-slate-900 dark:text-white"
                          />
                        </div>
                      </div>
                      
                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Responsibilities</label>
                        <textarea
                          value={job.description}
                          onChange={(e) => handleExperienceChange(idx, 'description', e.target.value)}
                          rows={3}
                          className="w-full p-2.5 text-[11px] border border-slate-200 dark:border-slate-800 rounded-lg bg-transparent text-slate-900 dark:text-white resize-none"
                          placeholder="Summarize key tasks, metrics, or systems managed..."
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Section 4: Education */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-black text-slate-400 dark:text-slate-505 uppercase tracking-widest flex items-center gap-1.5">
                  <GraduationCap className="w-3.5 h-3.5 text-emerald-500" /> Academic Qualifications
                </h3>
                <button
                  onClick={handleAddEducation}
                  className="flex items-center gap-1 text-[10px] font-bold uppercase text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  <Plus className="w-3 h-3" /> Add Degree
                </button>
              </div>

              <div className="space-y-4">
                {resumeData.education.map((edu, idx) => (
                  <div key={idx} className="p-4 bg-slate-50/50 dark:bg-slate-800/40 rounded-2xl border border-slate-200 dark:border-slate-800/80 relative group/edu">
                    <button
                      onClick={() => handleRemoveEducation(idx)}
                      className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-red-500 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    
                    <div className="space-y-3 pr-8">
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Degree / Major</label>
                          <input
                            type="text"
                            value={edu.degree}
                            onChange={(e) => handleEducationChange(idx, 'degree', e.target.value)}
                            className="w-full px-2.5 py-1.5 text-[11px] border border-slate-200 dark:border-slate-800 rounded-lg bg-transparent text-slate-900 dark:text-white"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">School / University</label>
                          <input
                            type="text"
                            value={edu.school}
                            onChange={(e) => handleEducationChange(idx, 'school', e.target.value)}
                            className="w-full px-2.5 py-1.5 text-[11px] border border-slate-200 dark:border-slate-800 rounded-lg bg-transparent text-slate-900 dark:text-white"
                          />
                        </div>
                        <div className="space-y-1 col-span-2">
                          <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Graduation Period (e.g. 2019 - 2023)</label>
                          <input
                            type="text"
                            value={edu.period}
                            onChange={(e) => handleEducationChange(idx, 'period', e.target.value)}
                            className="w-full px-2.5 py-1.5 text-[11px] border border-slate-200 dark:border-slate-800 rounded-lg bg-transparent text-slate-900 dark:text-white"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Section 5: Projects */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-black text-slate-400 dark:text-slate-505 uppercase tracking-widest flex items-center gap-1.5">
                  <FileCode className="w-3.5 h-3.5 text-emerald-500" /> Featured Projects
                </h3>
                <button
                  onClick={handleAddProject}
                  className="flex items-center gap-1 text-[10px] font-bold uppercase text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  <Plus className="w-3 h-3" /> Add Project
                </button>
              </div>

              <div className="space-y-4">
                {(resumeData.projects || []).map((proj, idx) => (
                  <div key={idx} className="p-4 bg-slate-50/50 dark:bg-slate-800/40 rounded-2xl border border-slate-200 dark:border-slate-800/80 relative group/proj">
                    <button
                      onClick={() => handleRemoveProject(idx)}
                      className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-red-500 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    
                    <div className="space-y-3 pr-8">
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Project Title</label>
                          <input
                            type="text"
                            value={proj.title}
                            onChange={(e) => handleProjectChange(idx, 'title', e.target.value)}
                            className="w-full px-2.5 py-1.5 text-[11px] border border-slate-200 dark:border-slate-800 rounded-lg bg-transparent text-slate-900 dark:text-white"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Project Link (Optional)</label>
                          <input
                            type="text"
                            value={proj.link}
                            onChange={(e) => handleProjectChange(idx, 'link', e.target.value)}
                            className="w-full px-2.5 py-1.5 text-[11px] border border-slate-200 dark:border-slate-800 rounded-lg bg-transparent text-slate-900 dark:text-white"
                          />
                        </div>
                      </div>
                      
                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Description</label>
                        <textarea
                          value={proj.description}
                          onChange={(e) => handleProjectChange(idx, 'description', e.target.value)}
                          rows={2}
                          className="w-full p-2.5 text-[11px] border border-slate-200 dark:border-slate-800 rounded-lg bg-transparent text-slate-900 dark:text-white resize-none"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Section 6: Skills */}
            <div className="space-y-3">
              <h3 className="text-xs font-black text-slate-400 dark:text-slate-505 uppercase tracking-widest flex items-center gap-1.5">
                <Code className="w-3.5 h-3.5 text-emerald-500" /> Core Skills
              </h3>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddSkill()}
                  className="flex-1 px-3 py-2 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-emerald-500/40 bg-transparent text-slate-900 dark:text-white"
                  placeholder="e.g. React, Python, UI Design"
                />
                <Button onClick={handleAddSkill} size="sm" className="rounded-xl px-4 py-2 text-xs bg-emerald-600 text-white">
                  Add
                </Button>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                {resumeData.skills.map((skill, index) => (
                  <span 
                    key={index} 
                    className="flex items-center gap-1 px-2.5 py-1 bg-slate-50 dark:bg-slate-800 text-[10px] font-extrabold text-slate-700 dark:text-slate-300 rounded-full border border-slate-100 dark:border-slate-700/60 uppercase tracking-wider group/skill"
                  >
                    {skill}
                    <button 
                      onClick={() => handleRemoveSkill(skill)}
                      className="text-slate-400 hover:text-red-500 transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Section 7: Certifications */}
            <div className="space-y-3">
              <h3 className="text-xs font-black text-slate-400 dark:text-slate-505 uppercase tracking-widest flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-emerald-500" /> Certifications
              </h3>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newCert}
                  onChange={(e) => setNewCert(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddCert()}
                  className="flex-1 px-3 py-2 text-xs border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-emerald-500/40 bg-transparent text-slate-900 dark:text-white"
                  placeholder="e.g. AWS Solution Architect, GCP Cloud Associate"
                />
                <Button onClick={handleAddCert} size="sm" className="rounded-xl px-4 py-2 text-xs bg-emerald-600 text-white">
                  Add
                </Button>
              </div>

              <div className="space-y-2 pt-2">
                {(resumeData.certifications || []).map((cert, index) => (
                  <div 
                    key={index} 
                    className="flex items-center justify-between px-3 py-2 bg-slate-50/50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-800/80"
                  >
                    <span className="text-xs text-slate-700 dark:text-slate-300 font-semibold">{cert}</span>
                    <button 
                      onClick={() => handleRemoveCert(cert)}
                      className="text-slate-400 hover:text-red-500 transition-colors p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* RIGHT: INTERACTIVE HTML/CSS LAYOUT PREVIEW PANEL */}
          <div className={`flex-1 h-full overflow-y-auto p-8 bg-slate-100 dark:bg-slate-950/40 flex justify-center no-scrollbar ${activePreviewTab === 'preview' ? 'block' : 'hidden md:block'}`}>
            
            {/* Visual Paper Sheet container simulating standard A4 proportions */}
            <div className="max-w-[700px] w-full min-h-[900px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-8 rounded-2xl relative flex flex-col text-slate-800 dark:text-slate-200 text-left font-sans transition-colors duration-200">
              
              {/* Gold/Emerald Border Accents */}
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-500 to-teal-500" />
              
              {/* --- HEADER PREVIEW --- */}
              {template === 'executive' ? (
                <div className="text-center mb-8 border-b border-slate-100 dark:border-slate-800 pb-6 mt-4">
                  <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white leading-none">{resumeData.fullName || 'YOUR NAME'}</h1>
                  <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400 mt-2.5 uppercase tracking-widest">{resumeData.headline || 'Your Professional Headline'}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
                    <span>{resumeData.email}</span>
                    {resumeData.phone && <span>• {resumeData.phone}</span>}
                    {resumeData.location && <span>• {resumeData.location}</span>}
                  </p>
                  {(resumeData.linkedinUrl || resumeData.githubUrl || resumeData.portfolioUrl) && (
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
                      {resumeData.linkedinUrl && <span>LinkedIn: {resumeData.linkedinUrl}</span>}
                      {resumeData.githubUrl && <span>• GitHub: {resumeData.githubUrl}</span>}
                      {resumeData.portfolioUrl && <span>• Portfolio: {resumeData.portfolioUrl}</span>}
                    </p>
                  )}
                  {resumeData.isVerified && (
                    <div className="mt-3 flex items-center justify-center gap-1 text-[9px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      SecureVitae™ Verified Credentials Profile
                    </div>
                  )}
                </div>
              ) : template === 'modern' ? (
                <div className="bg-slate-900/10 dark:bg-slate-950/40 p-6 rounded-2xl border border-slate-100 dark:border-slate-800/80 mb-8 mt-2 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />
                  <h1 className="text-2xl font-black text-slate-900 dark:text-white leading-tight">{resumeData.fullName || 'YOUR NAME'}</h1>
                  <p className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400 mt-1 uppercase tracking-wider">{resumeData.headline || 'Your Professional Headline'}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
                    <span>Email: {resumeData.email}</span>
                    {resumeData.phone && <span>Phone: {resumeData.phone}</span>}
                    {resumeData.location && <span>Location: {resumeData.location}</span>}
                  </p>
                  {(resumeData.linkedinUrl || resumeData.githubUrl || resumeData.portfolioUrl) && (
                    <p className="text-[10px] text-slate-400 dark:text-slate-400 mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1">
                      {resumeData.linkedinUrl && <span>LinkedIn: {resumeData.linkedinUrl}</span>}
                      {resumeData.githubUrl && <span>GitHub: {resumeData.githubUrl}</span>}
                      {resumeData.portfolioUrl && <span>Portfolio: {resumeData.portfolioUrl}</span>}
                    </p>
                  )}
                  {resumeData.isVerified && (
                    <span className="inline-flex items-center gap-1 mt-4 text-[8px] font-bold text-emerald-700 dark:text-emerald-400 uppercase bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md">
                      ✓ Background Verified
                    </span>
                  )}
                </div>
              ) : (
                <div className="mb-8 mt-2">
                  <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight leading-none">{resumeData.fullName || 'YOUR NAME'}</h1>
                  <p className="text-sm font-bold text-slate-500 dark:text-slate-400 mt-1.5">{resumeData.headline || 'Your Professional Headline'}</p>
                  <p className="text-xs text-slate-400 dark:text-slate-550 mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1">
                    <span>{resumeData.email}</span>
                    {resumeData.phone && <span>| {resumeData.phone}</span>}
                    {resumeData.location && <span>| {resumeData.location}</span>}
                  </p>
                  {(resumeData.linkedinUrl || resumeData.githubUrl || resumeData.portfolioUrl) && (
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1">
                      {resumeData.linkedinUrl && <span>LinkedIn: {resumeData.linkedinUrl}</span>}
                      {resumeData.githubUrl && <span>| GitHub: {resumeData.githubUrl}</span>}
                      {resumeData.portfolioUrl && <span>| Portfolio: {resumeData.portfolioUrl}</span>}
                    </p>
                  )}
                  {resumeData.isVerified && (
                    <div className="mt-3 text-[9px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-wider flex items-center gap-1">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-500" /> Verified secure account
                    </div>
                  )}
                </div>
              )}

              {/* --- SUMMARY PREVIEW --- */}
              {resumeData.summary && (
                <div className="mb-6">
                  <h2 className="text-xs font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest border-b border-slate-100 dark:border-slate-800 pb-1 mb-2.5">
                    Summary
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">{resumeData.summary}</p>
                </div>
              )}

              {/* --- EXPERIENCE PREVIEW --- */}
              {resumeData.experience && resumeData.experience.length > 0 && (
                <div className="mb-6">
                  <h2 className="text-xs font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest border-b border-slate-100 dark:border-slate-800 pb-1 mb-3">
                    Experience
                  </h2>
                  <div className="space-y-4">
                    {resumeData.experience.map((job, i) => (
                      <div key={i} className="text-xs">
                        <div className="flex items-start justify-between font-bold text-slate-800 dark:text-slate-200">
                          <span className="font-extrabold">{job.title || 'Untitled Role'}</span>
                          <span className="text-[10px] text-slate-400 dark:text-slate-505 font-medium">{job.period || 'No Date'}</span>
                        </div>
                        <div className="font-bold text-slate-500 dark:text-slate-400 text-[10px] mt-0.5">{job.company || 'Untitled Company'}</div>
                        {job.description && (
                          <p className="text-slate-600 dark:text-slate-300 mt-2 leading-relaxed whitespace-pre-wrap font-medium pl-2 border-l border-slate-100 dark:border-slate-800">
                            {job.description}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* --- EDUCATION PREVIEW --- */}
              {resumeData.education && resumeData.education.length > 0 && (
                <div className="mb-6">
                  <h2 className="text-xs font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest border-b border-slate-100 dark:border-slate-800 pb-1 mb-3">
                    Education
                  </h2>
                  <div className="space-y-3.5">
                    {resumeData.education.map((edu, i) => (
                      <div key={i} className="text-xs">
                        <div className="flex items-start justify-between font-bold text-slate-800 dark:text-slate-200">
                          <span className="font-extrabold">{edu.degree || 'Degree/Major'}</span>
                          <span className="text-[10px] text-slate-400 dark:text-slate-505 font-medium">{edu.period || 'No Date'}</span>
                        </div>
                        <div className="text-slate-500 dark:text-slate-400 text-[10px] mt-0.5">{edu.school || 'School/University'}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* --- PROJECTS PREVIEW --- */}
              {resumeData.projects && resumeData.projects.length > 0 && (
                <div className="mb-6">
                  <h2 className="text-xs font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest border-b border-slate-100 dark:border-slate-800 pb-1 mb-3">
                    Projects
                  </h2>
                  <div className="space-y-3.5">
                    {resumeData.projects.map((proj, i) => (
                      <div key={i} className="text-xs">
                        <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-slate-200">
                          <span className="font-extrabold">{proj.title || 'Untitled Project'}</span>
                          {proj.link && (
                            <a href={proj.link} target="_blank" rel="noreferrer" className="text-emerald-500 hover:underline inline-flex items-center gap-0.5 text-[10px]">
                              Link <ExternalLink size={10} />
                            </a>
                          )}
                        </div>
                        {proj.description && (
                          <p className="text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed font-medium">
                            {proj.description}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* --- SKILLS PREVIEW --- */}
              {resumeData.skills && resumeData.skills.length > 0 && (
                <div className="mb-6">
                  <h2 className="text-xs font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest border-b border-slate-100 dark:border-slate-800 pb-1 mb-3">
                    Skills
                  </h2>
                  <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-600 dark:text-slate-300 leading-normal font-semibold">
                    {resumeData.skills.join('   |   ')}
                  </div>
                </div>
              )}

              {/* --- CERTIFICATIONS PREVIEW --- */}
              {resumeData.certifications && resumeData.certifications.length > 0 && (
                <div className="mb-6">
                  <h2 className="text-xs font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest border-b border-slate-100 dark:border-slate-800 pb-1 mb-3">
                    Certifications
                  </h2>
                  <ul className="list-disc list-inside text-xs text-slate-600 dark:text-slate-300 space-y-1.5 font-medium">
                    {resumeData.certifications.map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Footer verify seal */}
              <div className="mt-auto pt-10 text-center border-t border-slate-100 dark:border-slate-800">
                <p className="text-[9px] font-bold text-slate-400 tracking-wider uppercase">Generated via SecureVitae™ Trusted Hiring Network Profile</p>
              </div>

            </div>
          </div>

        </div>
      </motion.div>
    </div>
  );
}
