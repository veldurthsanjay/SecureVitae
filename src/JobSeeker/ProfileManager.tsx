import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { User, Mail, Phone, MapPin, Briefcase, GraduationCap, Award, Settings, ShieldCheck, Edit3, LogOut, X, Save, Lock, FileText, Plus, Trash2, Link, Upload, Eye } from 'lucide-react';
import { Card } from '../Shared/Card';
import { Button } from '../Shared/Button';
import { useAuth } from '../Shared/context/AuthContext';

export function ProfileManager() {
  const { user, logout, updateProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    location: user?.location || '',
    headline: user?.headline || '',
    linkedin: (user as any)?.linkedin || '',
    github: (user as any)?.github || '',
    portfolio: (user as any)?.portfolio || '',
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

  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [resumeError, setResumeError] = useState('');

  const isFieldVerified = (fieldName: string) => {
    return user?.verifiedFields?.includes(fieldName);
  };

  const [isSaving, setIsSaving] = useState(false);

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
        resume: formData.resume,
      });
      setIsEditing(false);
      alert('Profile updated successfully!');
    } catch (err: any) {
      alert('Failed to update profile: ' + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const addExperience = () => {
    setFormData({
      ...formData,
      resume: {
        ...formData.resume,
        experience: [...formData.resume.experience, { title: '', company: '', startDate: '', endDate: '', description: '' }]
      }
    });
  };

  const removeExperience = (index: number) => {
    const newExp = [...formData.resume.experience];
    newExp.splice(index, 1);
    setFormData({
      ...formData,
      resume: { ...formData.resume, experience: newExp }
    });
  };

  const addEducation = () => {
    setFormData({
      ...formData,
      resume: {
        ...formData.resume,
        education: [...formData.resume.education, { degree: '', school: '', startDate: '', completionDate: '' }]
      }
    });
  };

  const removeEducation = (index: number) => {
    const newEdu = [...formData.resume.education];
    newEdu.splice(index, 1);
    setFormData({
      ...formData,
      resume: { ...formData.resume, education: newEdu }
    });
  };

  const addProject = () => {
    setFormData({
      ...formData,
      resume: {
        ...formData.resume,
        projects: [...(formData.resume.projects || []), { title: '', description: '', link: '', period: '' }]
      }
    });
  };

  const removeProject = (index: number) => {
    const newProjects = [...(formData.resume.projects || [])];
    newProjects.splice(index, 1);
    setFormData({
      ...formData,
      resume: { ...formData.resume, projects: newProjects }
    });
  };

  const addCertification = () => {
    setFormData({
      ...formData,
      resume: {
        ...formData.resume,
        certifications: [...(formData.resume.certifications || []), { title: '', issuer: '', year: '', link: '' }]
      }
    });
  };

  const removeCertification = (index: number) => {
    const newCerts = [...(formData.resume.certifications || [])];
    newCerts.splice(index, 1);
    setFormData({
      ...formData,
      resume: { ...formData.resume, certifications: newCerts }
    });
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
        setFormData({
          ...formData,
          resume: {
            ...formData.resume,
            resumeFileName: file.name,
            resumeBase64: reader.result as string
          }
        });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h2 className="text-2xl md:text-4xl font-bold text-slate-900 dark:text-white">My Profile</h2>
        <Button 
          variant="outline" 
          onClick={() => setIsEditing(true)}
          className="rounded-xl gap-2 dark:border-slate-800 w-full sm:w-auto justify-center"
        >
          <Edit3 size={18} />
          Edit Profile
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Sidebar */}
        <div className="space-y-6">
          <Card className="p-6 sm:p-8 text-center border-purple-100 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-[1.5rem] sm:rounded-[2rem]">
            <div className="relative w-32 h-32 mx-auto mb-6">
              <div className="w-full h-full rounded-3xl bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center text-4xl font-bold text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-800 shadow-inner">
                {user?.name?.[0]?.toUpperCase() || 'U'}
              </div>
              <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-emerald-600 rounded-2xl flex items-center justify-center border-4 border-white dark:border-slate-900 text-white shadow-lg">
                <ShieldCheck size={20} />
              </div>
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-1">{user?.name}</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">{user?.headline || <span className="italic text-slate-300">Add a headline in Edit Profile</span>}</p>
            <div className="flex flex-col gap-3 text-left">
              <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                <Mail size={14} className="text-emerald-600" />
                {user?.email}
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                <Phone size={14} className="text-emerald-600" />
                {user?.phone || <span className="italic">Not provided</span>}
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                <MapPin size={14} className="text-emerald-600" />
                {user?.location || <span className="italic">Not provided</span>}
              </div>
              {(user as any)?.linkedin && (
                <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                  <Link size={14} className="text-emerald-600" />
                  <a href={(user as any).linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-emerald-500 transition-colors truncate">LinkedIn Profile</a>
                </div>
              )}
              {(user as any)?.github && (
                <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                  <Link size={14} className="text-emerald-600" />
                  <a href={(user as any).github} target="_blank" rel="noopener noreferrer" className="hover:text-emerald-500 transition-colors truncate">GitHub Profile</a>
                </div>
              )}
              {(user as any)?.portfolio && (
                <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                  <Link size={14} className="text-emerald-600" />
                  <a href={(user as any).portfolio} target="_blank" rel="noopener noreferrer" className="hover:text-emerald-500 transition-colors truncate">Portfolio / Website</a>
                </div>
              )}
            </div>
          </Card>

          <Card className="p-6 border-purple-100 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-2xl">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-4">Verification Status</h4>
            <div className="space-y-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500">Identity</span>
                <span className="text-emerald-600 font-bold">Verified</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500">Email</span>
                <span className="text-emerald-600 font-bold">Verified</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500">Experience</span>
                <span className="text-orange-500 font-bold">Pending</span>
              </div>
            </div>
          </Card>

          <Card className="p-6 border-emerald-100 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-2xl">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-4">Professional Documents</h4>
            {user?.resume?.resumeFileName ? (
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
                    const win = window.open();
                    win?.document.write(`<iframe src="${user.resume?.resumeBase64}" frameborder="0" style="border:0; top:0px; left:0px; bottom:0px; right:0px; width:100%; height:100%;" allowfullscreen></iframe>`);
                  }}
                  className="p-2 bg-white dark:bg-slate-800 rounded-lg shadow-sm text-emerald-600 hover:bg-emerald-50 transition-colors"
                  title="View Resume"
                >
                  <Eye size={16} />
                </button>
              </div>
            ) : (
              <div className="text-center p-6 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                <FileText size={24} className="mx-auto mb-2 text-slate-300" />
                <p className="text-xs text-slate-400">No resume uploaded</p>
                <button 
                  onClick={() => setIsEditing(true)}
                  className="text-xs font-bold text-emerald-600 mt-2 hover:underline"
                >
                  Upload Now
                </button>
              </div>
            )}
          </Card>

          <Card className="p-6 border-red-50 dark:border-red-900/20 bg-red-50/20 dark:bg-red-900/5 rounded-2xl">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-4">Account Actions</h4>
            <Button 
              variant="outline" 
              onClick={logout}
              className="w-full rounded-xl border-red-200 dark:border-red-900/40 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center justify-center gap-2 font-bold"
            >
              <LogOut size={18} />
              Sign Out
            </Button>
          </Card>
        </div>

          {/* Main Content */}
        <div className="md:col-span-2 space-y-6 sm:space-y-8">
          <Card className="p-6 sm:p-8 border-emerald-100 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-[1.5rem] sm:rounded-[2rem]">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center text-emerald-600">
                <FileText size={20} />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Professional Summary</h3>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed italic">
              {user?.resume?.summary || "No summary provided. Edit your profile to add a professional summary."}
            </p>
          </Card>

          <Card className="p-6 sm:p-8 border-blue-100 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-[1.5rem] sm:rounded-[2rem]">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center text-emerald-600">
                <Briefcase size={20} />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Experience</h3>
            </div>
            <div className="space-y-8">
              {user?.resume?.experience && user.resume.experience.length > 0 ? (
                user.resume.experience.map((exp, idx) => (
                  <div key={idx} className="relative pl-8 border-l-2 border-slate-100 dark:border-slate-800">
                    <div className="absolute left-[-9px] top-0 w-4 h-4 rounded-full bg-emerald-600 border-4 border-white dark:border-slate-900" />
                    <div className="mb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                      <h4 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">{exp.title}</h4>
                      <span className="text-[10px] sm:text-xs font-bold text-slate-400">
                        {exp.startDate && exp.endDate ? `${exp.startDate} to ${exp.endDate}` : exp.period}
                      </span>
                    </div>
                    <p className="text-sm text-emerald-600 font-bold mb-2">{exp.company}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{exp.description}</p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-400 italic">No experience added yet. Click Edit Profile to add your work history.</p>
              )}
            </div>
          </Card>

          <Card className="p-6 sm:p-8 border-indigo-100 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-[1.5rem] sm:rounded-[2rem]">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-blue-600">
                <GraduationCap size={20} />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Education</h3>
            </div>
            <div className="space-y-6">
              {user?.resume?.education && user.resume.education.length > 0 ? (
                user.resume.education.map((edu, idx) => (
                  <div key={idx}>
                    <div className="flex flex-col sm:flex-row justify-between items-start gap-1">
                      <div className="min-w-0">
                        <h4 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base truncate">{edu.degree}</h4>
                        <p className="text-xs sm:text-sm text-blue-600 font-bold mb-1 truncate">{edu.school}</p>
                      </div>
                      <span className="text-[10px] sm:text-xs font-bold text-slate-400 shrink-0">
                        {edu.startDate && edu.completionDate ? `${edu.startDate} to ${edu.completionDate}` : `Class of ${edu.year}`}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-400 italic">No education added yet. Click Edit Profile to add your educational background.</p>
              )}
            </div>
          </Card>

          <Card className="p-6 sm:p-8 border-violet-100 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-[1.5rem] sm:rounded-[2rem]">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-violet-50 dark:bg-violet-900/20 flex items-center justify-center text-violet-600">
                <Briefcase size={20} />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Projects</h3>
            </div>
            <div className="space-y-6">
              {user?.resume?.projects && user.resume.projects.length > 0 ? (
                user.resume.projects.map((project, idx) => (
                  <div key={idx} className="space-y-2">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-1">
                      <h4 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">{project.title}</h4>
                      <span className="text-[10px] sm:text-xs font-bold text-slate-400">{project.period}</span>
                    </div>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{project.description}</p>
                    {project.link && (
                      <a href={project.link} target="_blank" rel="noopener noreferrer" className="text-xs text-violet-600 hover:underline flex items-center gap-1">
                        <Link size={12} /> View Project
                      </a>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-400 italic">No projects added yet.</p>
              )}
            </div>
          </Card>

          <Card className="p-6 sm:p-8 border-amber-100 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-[1.5rem] sm:rounded-[2rem]">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center text-amber-600">
                <Award size={20} />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Certifications</h3>
            </div>
            <div className="space-y-4">
              {user?.resume?.certifications && user.resume.certifications.length > 0 ? (
                user.resume.certifications.map((cert, idx) => (
                  <div key={idx} className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">{cert.title}</h4>
                      <p className="text-xs sm:text-sm text-amber-600">{cert.issuer}</p>
                    </div>
                    <div className="text-left sm:text-right shrink-0">
                      <p className="text-[10px] sm:text-xs font-bold text-slate-400">{cert.year}</p>
                      {cert.link && (
                        <a href={cert.link} target="_blank" rel="noopener noreferrer" className="text-[10px] text-emerald-600 hover:underline">Verify</a>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-400 italic">No certifications added yet.</p>
              )}
            </div>
          </Card>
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
              className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl overflow-hidden"
            >
              <div className="p-6 md:p-10">
                <div className="flex justify-between items-center mb-6 md:mb-8">
                  <h2 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white">Edit Profile</h2>
                  <button onClick={() => setIsEditing(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors">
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
                      value={formData.resume.summary}
                      onChange={(e) => setFormData({ ...formData, resume: { ...formData.resume, summary: e.target.value } })}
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
                    {formData.resume.experience.map((exp, idx) => (
                      <div key={idx} className="p-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl space-y-3 relative">
                        <button onClick={() => removeExperience(idx)} className="absolute top-2 right-2 text-red-400 hover:text-red-600">
                          <Trash2 size={16} />
                        </button>
                        <input 
                          placeholder="Job Title"
                          value={exp.title}
                          onChange={(e) => {
                            const newExp = [...formData.resume.experience];
                            newExp[idx].title = e.target.value;
                            setFormData({ ...formData, resume: { ...formData.resume, experience: newExp } });
                          }}
                          className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm"
                        />
                        <input 
                          placeholder="Company"
                          value={exp.company}
                          onChange={(e) => {
                            const newExp = [...formData.resume.experience];
                            newExp[idx].company = e.target.value;
                            setFormData({ ...formData, resume: { ...formData.resume, experience: newExp } });
                          }}
                          className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm"
                        />
                        <div className="grid grid-cols-2 gap-4">
                          <input 
                            placeholder="Start Date (DD-MM-YYYY)"
                            value={exp.startDate || ''}
                            onChange={(e) => {
                              const newExp = [...formData.resume.experience];
                              newExp[idx].startDate = e.target.value;
                              setFormData({ ...formData, resume: { ...formData.resume, experience: newExp } });
                            }}
                            className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm"
                          />
                          <input 
                            placeholder="End Date (or Present)"
                            value={exp.endDate || ''}
                            onChange={(e) => {
                              const newExp = [...formData.resume.experience];
                              newExp[idx].endDate = e.target.value;
                              setFormData({ ...formData, resume: { ...formData.resume, experience: newExp } });
                            }}
                            className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm"
                          />
                        </div>
                        <textarea 
                          placeholder="Description"
                          value={exp.description}
                          onChange={(e) => {
                            const newExp = [...formData.resume.experience];
                            newExp[idx].description = e.target.value;
                            setFormData({ ...formData, resume: { ...formData.resume, experience: newExp } });
                          }}
                          className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm min-h-[60px]"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Education</label>
                      <button onClick={addEducation} className="text-emerald-600 hover:text-emerald-700 flex items-center gap-1 text-xs font-bold">
                        <Plus size={14} /> Add Education
                      </button>
                    </div>
                    {formData.resume.education.map((edu, idx) => (
                      <div key={idx} className="p-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl space-y-3 relative">
                        <button onClick={() => removeEducation(idx)} className="absolute top-2 right-2 text-red-400 hover:text-red-600">
                          <Trash2 size={16} />
                        </button>
                        <input 
                          placeholder="Degree"
                          value={edu.degree}
                          onChange={(e) => {
                            const newEdu = [...formData.resume.education];
                            newEdu[idx].degree = e.target.value;
                            setFormData({ ...formData, resume: { ...formData.resume, education: newEdu } });
                          }}
                          className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm"
                        />
                        <input 
                          placeholder="School"
                          value={edu.school}
                          onChange={(e) => {
                            const newEdu = [...formData.resume.education];
                            newEdu[idx].school = e.target.value;
                            setFormData({ ...formData, resume: { ...formData.resume, education: newEdu } });
                          }}
                          className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm"
                        />
                        <div className="grid grid-cols-2 gap-4">
                          <input 
                            placeholder="Start Date"
                            value={edu.startDate || ''}
                            onChange={(e) => {
                              const newEdu = [...formData.resume.education];
                              newEdu[idx].startDate = e.target.value;
                              setFormData({ ...formData, resume: { ...formData.resume, education: newEdu } });
                            }}
                            className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm"
                          />
                          <input 
                            placeholder="Completion Date"
                            value={edu.completionDate || ''}
                            onChange={(e) => {
                              const newEdu = [...formData.resume.education];
                              newEdu[idx].completionDate = e.target.value;
                              setFormData({ ...formData, resume: { ...formData.resume, education: newEdu } });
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
                    {(formData.resume.projects || []).map((project, idx) => (
                      <div key={idx} className="p-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl space-y-3 relative">
                        <button onClick={() => removeProject(idx)} className="absolute top-2 right-2 text-red-400 hover:text-red-600">
                          <Trash2 size={16} />
                        </button>
                        <input 
                          placeholder="Project Title"
                          value={project.title}
                          onChange={(e) => {
                            const newProjects = [...(formData.resume.projects || [])];
                            newProjects[idx].title = e.target.value;
                            setFormData({ ...formData, resume: { ...formData.resume, projects: newProjects } });
                          }}
                          className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm"
                        />
                        <input 
                          placeholder="Period"
                          value={project.period || ''}
                          onChange={(e) => {
                            const newProjects = [...(formData.resume.projects || [])];
                            newProjects[idx].period = e.target.value;
                            setFormData({ ...formData, resume: { ...formData.resume, projects: newProjects } });
                          }}
                          className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm"
                        />
                        <input 
                          placeholder="Project Link (URL)"
                          value={project.link || ''}
                          onChange={(e) => {
                            const newProjects = [...(formData.resume.projects || [])];
                            newProjects[idx].link = e.target.value;
                            setFormData({ ...formData, resume: { ...formData.resume, projects: newProjects } });
                          }}
                          className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm"
                        />
                        <textarea 
                          placeholder="Project Description"
                          value={project.description}
                          onChange={(e) => {
                            const newProjects = [...(formData.resume.projects || [])];
                            newProjects[idx].description = e.target.value;
                            setFormData({ ...formData, resume: { ...formData.resume, projects: newProjects } });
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
                    {(formData.resume.certifications || []).map((cert, idx) => (
                      <div key={idx} className="p-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl space-y-3 relative">
                        <button onClick={() => removeCertification(idx)} className="absolute top-2 right-2 text-red-400 hover:text-red-600">
                          <Trash2 size={16} />
                        </button>
                        <input 
                          placeholder="Certification Name"
                          value={cert.title}
                          onChange={(e) => {
                            const newCerts = [...(formData.resume.certifications || [])];
                            newCerts[idx].title = e.target.value;
                            setFormData({ ...formData, resume: { ...formData.resume, certifications: newCerts } });
                          }}
                          className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm"
                        />
                        <input 
                          placeholder="Issuer"
                          value={cert.issuer}
                          onChange={(e) => {
                            const newCerts = [...(formData.resume.certifications || [])];
                            newCerts[idx].issuer = e.target.value;
                            setFormData({ ...formData, resume: { ...formData.resume, certifications: newCerts } });
                          }}
                          className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm"
                        />
                        <div className="grid grid-cols-2 gap-4">
                          <input 
                            placeholder="Year"
                            value={cert.year}
                            onChange={(e) => {
                              const newCerts = [...(formData.resume.certifications || [])];
                              newCerts[idx].year = e.target.value;
                              setFormData({ ...formData, resume: { ...formData.resume, certifications: newCerts } });
                            }}
                            className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm"
                          />
                          <input 
                            placeholder="Verification Link"
                            value={cert.link || ''}
                            onChange={(e) => {
                              const newCerts = [...(formData.resume.certifications || [])];
                              newCerts[idx].link = e.target.value;
                              setFormData({ ...formData, resume: { ...formData.resume, certifications: newCerts } });
                            }}
                            className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none dark:text-white text-sm"
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-4 py-4 border-t border-slate-100 dark:border-slate-800">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Profile Resume</label>
                    <div 
                      onClick={() => fileInputRef.current?.click()}
                      className={`border-2 border-dashed rounded-2xl p-6 cursor-pointer transition-all text-center ${
                        formData.resume.resumeFileName ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20' : 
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
                      {formData.resume.resumeFileName ? (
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
                      value={formData.resume.skills.join(', ')}
                      onChange={(e) => setFormData({ ...formData, resume: { ...formData.resume, skills: e.target.value.split(',').map(s => s.trim()) } })}
                      className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white"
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

                  <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Social & Professional Links</h4>
                    <div className="grid grid-cols-1 gap-4">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">LinkedIn URL</label>
                        <input 
                          type="text"
                          value={formData.linkedin}
                          onChange={(e) => setFormData({ ...formData, linkedin: e.target.value })}
                          placeholder="https://linkedin.com/in/username"
                          className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">GitHub URL</label>
                        <input 
                          type="text"
                          value={formData.github}
                          onChange={(e) => setFormData({ ...formData, github: e.target.value })}
                          placeholder="https://github.com/username"
                          className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Portfolio / Website</label>
                        <input 
                          type="text"
                          value={formData.portfolio}
                          onChange={(e) => setFormData({ ...formData, portfolio: e.target.value })}
                          placeholder="https://yourportfolio.com"
                          className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white"
                        />
                      </div>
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
                    loading={isSaving}
                    disabled={isSaving}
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
