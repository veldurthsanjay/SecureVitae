import React from 'react';
import { Globe, Linkedin, Github } from 'lucide-react';
import { VerificationFormData } from './types';

interface PersonalInfoFieldsProps {
  formData: VerificationFormData;
  setFormData: React.Dispatch<React.SetStateAction<VerificationFormData>>;
}

const inputClass =
  'w-full px-4 py-3 bg-white dark:bg-slate-950 border border-emerald-500/30 dark:border-emerald-500/20 rounded-xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white';

export function PersonalInfoFields({ formData, setFormData }: PersonalInfoFieldsProps) {
  return (
    <>
      {/* Full Name */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Full Legal Name</label>
        <input
          required
          type="text"
          value={formData.fullName}
          onChange={(e) => setFormData((prev) => ({ ...prev, fullName: e.target.value }))}
          placeholder="Verification matches your ID"
          className={inputClass}
        />
      </div>

      {/* Portfolio */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1 flex items-center gap-2 text-slate-600 dark:text-slate-200">
          <Globe size={14} /> Portfolio / Personal Website
        </label>
        <input
          required
          type="url"
          value={formData.portfolio}
          onChange={(e) => setFormData((prev) => ({ ...prev, portfolio: e.target.value }))}
          placeholder="https://yourwork.com"
          className={inputClass}
        />
      </div>

      {/* LinkedIn */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1 flex items-center gap-2 text-slate-600 dark:text-slate-200">
          <Linkedin size={14} /> LinkedIn Profile URL
        </label>
        <input
          required
          type="url"
          value={formData.linkedin}
          onChange={(e) => setFormData((prev) => ({ ...prev, linkedin: e.target.value }))}
          placeholder="https://linkedin.com/in/..."
          className={inputClass}
        />
      </div>

      {/* GitHub */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1 flex items-center gap-2 text-slate-600 dark:text-slate-200">
          <Github size={14} /> GitHub Profile URL (Optional)
        </label>
        <input
          type="url"
          value={formData.github}
          onChange={(e) => setFormData((prev) => ({ ...prev, github: e.target.value }))}
          placeholder="https://github.com/... (Optional)"
          className={inputClass}
        />
      </div>
    </>
  );
}
