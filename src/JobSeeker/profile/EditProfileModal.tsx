import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { X, Save, Lock, FileText, Plus, Trash2, Upload } from 'lucide-react';
import { Button } from '../../Shared/Button';
import { UserProfile } from './types';

interface EditProfileModalProps {
  user: any;
  updateProfile: (data: any) => Promise<void>;
  onClose: () => void;
}

export function EditProfileModal({ user, updateProfile, onClose }: EditProfileModalProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [resumeError, setResumeError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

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
    // Basic verification check
    if (user?.verifiedFields?.includes(fieldName)) return true;
    
    // Minimalist Professional verification fields (locked until approved)
    const professionalFields = ['linkedin', 'github', 'portfolio', 'education'];
    if (professionalFields.includes(fieldName) && user?.verificationStatus === 'pending') {
      return true;
    }
    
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
        resume: formData.resume,
      });
      onClose();
      alert('Profile updated successfully!');
    } catch (err: any) {
      alert('Failed to update profile: ' + err.message);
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
      if (file.size > 5 * 1024 * 1024) {
        setResumeError('Resume file must be under 5MB.');
        return;
      }
      if (!['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'].includes(file.type)) {
        setResumeError('Only PDF or Word (.doc/.docx) files are accepted.');
        return;
      }

      setResumeError('');
      const reader = new FileReader();
      reader.onload = () => {
        updateResume({
          resumeFileName: file.name,
          resumeBase64: reader.result as string
        });
      };
      reader.readAsDataURL(file);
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
        className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl shadow-2xl overflow-hidden"
      >
        <div className="p-6 md:p-10">
          <div className="flex justify-between items-center mb-6 md:mb-8">
            <h2 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white">Edit Profile</h2>
            <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors">
              <X size={24} className="text-slate-400" />
            </button>
          </div>

          <div className="space-y-6 max-h-[60vh] overflow-y-auto pr-2 no-scrollbar">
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
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Professional Summary</label>
              <textarea
                value={formData.resume?.summary || ''}
                onChange={(e) => updateResume({ summary: e.target.value })}
                className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white min-h-[100px]"
                placeholder="Write a brief professional summary..."
              />
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Experience</label>
                <button onClick={addExperience} className="text-emerald-600 hover:text-emerald-700 flex items-center gap-1 text-xs font-bold">
                  <Plus size={14} /> Add Experience
                </button>
              </div>
              {(formData.resume?.experience || []).map((exp, idx) => (
                <div key={idx} className="p-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl space-y-3 relative">
                  <button onClick={() => removeExperience(idx)} className="absolute top-2 right-2 text-red-400 hover:text-red-600">
                    <Trash2 size={16} />
                  </button>
                  <input
                    placeholder="Job Title"
                    value={exp.title}
                    onChange={(e) => {
                      const newExp = [...(formData.resume?.experience || [])];
                      newExp[idx].title = e.target.value;
                      updateResume({ experience: newExp });
                    }}
                    className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm"
                  />
                  <input
                    placeholder="Company"
                    value={exp.company}
                    onChange={(e) => {
                      const newExp = [...(formData.resume?.experience || [])];
                      newExp[idx].company = e.target.value;
                      updateResume({ experience: newExp });
                    }}
                    className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm"
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <select
                      value={exp.employmentType || 'Full-time'}
                      onChange={(e) => {
                        const newExp = [...(formData.resume?.experience || [])];
                        newExp[idx].employmentType = e.target.value;
                        updateResume({ experience: newExp });
                      }}
                      className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm appearance-none"
                    >
                      <option value="Full-time">Full-time</option>
                      <option value="Part-time">Part-time</option>
                      <option value="Internship">Internship</option>
                      <option value="Contract">Contract</option>
                      <option value="Freelance">Freelance</option>
                    </select>
                    <select
                      value={exp.locationType || 'On-site'}
                      onChange={(e) => {
                        const newExp = [...(formData.resume?.experience || [])];
                        newExp[idx].locationType = e.target.value;
                        updateResume({ experience: newExp });
                      }}
                      className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm appearance-none"
                    >
                      <option value="On-site">On-site</option>
                      <option value="Hybrid">Hybrid</option>
                      <option value="Remote">Remote</option>
                    </select>
                  </div>
                  <input
                    placeholder="Location (e.g. Bangalore, India)"
                    value={exp.location || ''}
                    onChange={(e) => {
                      const newExp = [...(formData.resume?.experience || [])];
                      newExp[idx].location = e.target.value;
                      updateResume({ experience: newExp });
                    }}
                    className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm"
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <input
                      placeholder="Start Date (DD-MM-YYYY)"
                      value={exp.startDate || ''}
                      onChange={(e) => {
                        const newExp = [...(formData.resume?.experience || [])];
                        newExp[idx].startDate = e.target.value;
                        updateResume({ experience: newExp });
                      }}
                      className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm"
                    />
                    <input
                      placeholder="End Date (or Present)"
                      value={exp.endDate || ''}
                      onChange={(e) => {
                        const newExp = [...(formData.resume?.experience || [])];
                        newExp[idx].endDate = e.target.value;
                        updateResume({ experience: newExp });
                      }}
                      className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm"
                    />
                  </div>
                  <input
                    placeholder="Skills used (comma separated)"
                    value={(exp.skills || []).join(', ')}
                    onChange={(e) => {
                      const newExp = [...(formData.resume?.experience || [])];
                    newExp[idx].skills = e.target.value.split(',').map(s => s.trim());
                      updateResume({ experience: newExp });
                    }}
                    className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm"
                  />
                  <textarea
                    placeholder="Description"
                    value={exp.description}
                    onChange={(e) => {
                      const newExp = [...(formData.resume?.experience || [])];
                      newExp[idx].description = e.target.value;
                      updateResume({ experience: newExp });
                    }}
                    className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm min-h-[60px]"
                  />
                </div>
              ))}
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1 flex items-center gap-2">
                  Education {isFieldVerified('education') && <Lock size={12} className="text-amber-500" />}
                </label>
                {!isFieldVerified('education') && (
                  <button onClick={addEducation} className="text-emerald-600 hover:text-emerald-700 flex items-center gap-1 text-xs font-bold">
                    <Plus size={14} /> Add Education
                  </button>
                )}
              </div>
              {isFieldVerified('education') && user?.verificationStatus !== 'approved' && (
                <p className="text-[10px] text-amber-600 font-medium ml-1 mt-1 italic">
                  Education is locked during professional verification.
                </p>
              )}
              {(formData.resume?.education || []).map((edu, idx) => (
                <div key={idx} className="p-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl space-y-3 relative">
                  {!isFieldVerified('education') && (
                    <button onClick={() => removeEducation(idx)} className="absolute top-2 right-2 text-red-400 hover:text-red-600">
                      <Trash2 size={16} />
                    </button>
                  )}
                  <input
                    placeholder="Degree"
                    value={edu.degree}
                    onChange={(e) => {
                      const newEdu = [...(formData.resume?.education || [])];
                      newEdu[idx].degree = e.target.value;
                      updateResume({ education: newEdu });
                    }}
                    className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm"
                  />
                  <input
                    placeholder="School"
                    value={edu.school}
                    onChange={(e) => {
                      const newEdu = [...(formData.resume?.education || [])];
                      newEdu[idx].school = e.target.value;
                      updateResume({ education: newEdu });
                    }}
                    className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm"
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <input
                      placeholder="Start Date"
                      value={edu.startDate || ''}
                      onChange={(e) => {
                        const newEdu = [...(formData.resume?.education || [])];
                        newEdu[idx].startDate = e.target.value;
                        updateResume({ education: newEdu });
                      }}
                      className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm"
                    />
                    <input
                      placeholder="Completion Date"
                      value={edu.completionDate || ''}
                      onChange={(e) => {
                        const newEdu = [...(formData.resume?.education || [])];
                        newEdu[idx].completionDate = e.target.value;
                        updateResume({ education: newEdu });
                      }}
                      className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm"
                    />
                  </div>
                </div>
              ))}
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
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Certifications</label>
                <button onClick={addCertification} className="text-emerald-600 hover:text-emerald-700 flex items-center gap-1 text-xs font-bold">
                  <Plus size={14} /> Add Certification
                </button>
              </div>
              {(formData.resume?.certifications || []).map((cert, idx) => (
                <div key={idx} className="p-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl space-y-3 relative">
                  <button onClick={() => removeCertification(idx)} className="absolute top-2 right-2 text-red-400 hover:text-red-600">
                    <Trash2 size={16} />
                  </button>
                  <input
                    placeholder="Certification Name"
                    value={cert.title}
                    onChange={(e) => {
                      const newCerts = [...(formData.resume?.certifications || [])];
                      newCerts[idx].title = e.target.value;
                      updateResume({ certifications: newCerts });
                    }}
                    className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm"
                  />
                  <input
                    placeholder="Issuer"
                    value={cert.issuer}
                    onChange={(e) => {
                      const newCerts = [...(formData.resume?.certifications || [])];
                      newCerts[idx].issuer = e.target.value;
                      updateResume({ certifications: newCerts });
                    }}
                    className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm"
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <input
                      placeholder="Year"
                      value={cert.year}
                      onChange={(e) => {
                        const newCerts = [...(formData.resume?.certifications || [])];
                        newCerts[idx].year = e.target.value;
                        updateResume({ certifications: newCerts });
                      }}
                      className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm"
                    />
                    <input
                      placeholder="Verification Link"
                      value={cert.link || ''}
                      onChange={(e) => {
                        const newCerts = [...(formData.resume?.certifications || [])];
                        newCerts[idx].link = e.target.value;
                        updateResume({ certifications: newCerts });
                      }}
                      className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm"
                    />
                  </div>
                  
                  <div className="pt-2">
                    <input 
                      type="file" 
                      id={`cert-file-${idx}`} 
                      className="hidden" 
                      accept=".pdf,.doc,.docx" 
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = () => {
                            const newCerts = [...(formData.resume?.certifications || [])];
                            newCerts[idx].fileName = file.name;
                            newCerts[idx].fileBase64 = reader.result as string;
                            updateResume({ certifications: newCerts });
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                    <label 
                      htmlFor={`cert-file-${idx}`}
                      className="flex items-center gap-2 px-3 py-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-xl text-[10px] font-bold border border-slate-200 dark:border-slate-700 cursor-pointer hover:bg-slate-200 transition-all uppercase tracking-wider"
                    >
                      <Upload size={12} />
                      {cert.fileName ? cert.fileName : "Upload Proof (PDF/DOC)"}
                    </label>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-4 py-4 border-t border-slate-100 dark:border-slate-800">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Profile Resume</label>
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
                {formData.resume?.resumeFileName ? (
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
                    <p className="text-xs text-slate-400 mt-1">PDF or Word · Max 5MB</p>
                  </>
                )}
              </div>
              {resumeError && <p className="text-xs text-red-500 mt-1 ml-1">{resumeError}</p>}
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Skills (comma separated)</label>
              <input
                type="text"
                value={formData.resume?.skills.join(', ')}
                onChange={(e) => updateResume({ skills: e.target.value.split(',').map(s => s.trim()) })}
                className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white"
                placeholder="React, TypeScript, UI Design..."
              />
            </div>
            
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

          <div className="mt-8 md:mt-10 flex flex-col sm:flex-row gap-3 md:gap-4">
            <Button
              variant="outline"
              onClick={onClose}
              className="flex-1 py-3 md:py-4 rounded-lg md:rounded-xl font-bold dark:border-slate-800 order-2 sm:order-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              loading={isSaving}
              disabled={isSaving}
              className="flex-1 py-3 md:py-4 rounded-lg md:rounded-xl font-bold shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 order-1 sm:order-2"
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
