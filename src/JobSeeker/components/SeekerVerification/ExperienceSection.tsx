import React from 'react';
import { Briefcase, AlertCircle } from 'lucide-react';
import { VerificationFormData } from './types';
import { ProofUploadZone } from './ProofUploadZone';
import { uploadFile } from '../../../Shared/lib/cloudinaryService';
import { useToast } from '../../../Shared/context/ToastContext';

const inputClass =
  'w-full px-4 py-3 bg-white dark:bg-slate-950 border border-emerald-500/30 dark:border-emerald-500/20 rounded-xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all dark:text-white';

interface ExperienceSectionProps {
  formData: VerificationFormData;
  setFormData: React.Dispatch<React.SetStateAction<VerificationFormData>>;
  experienceFileName: string;
  setExperienceFileName: React.Dispatch<React.SetStateAction<string>>;
  isUploading: boolean;
  setIsUploading: React.Dispatch<React.SetStateAction<boolean>>;
  onLightbox: (url: string) => void;
}

export function ExperienceSection({
  formData,
  setFormData,
  experienceFileName,
  setExperienceFileName,
  isUploading,
  setIsUploading,
  onLightbox,
}: ExperienceSectionProps) {
  const { error: showToastError } = useToast();
  const exp = formData.latestExperience;

  const setExp = (patch: Partial<typeof exp>) =>
    setFormData((prev) => ({ ...prev, latestExperience: { ...prev.latestExperience, ...patch } }));

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showToastError(`File too large: ${Math.round(file.size / (1024 * 1024))}MB. Maximum allowed is 2MB.`);
      e.target.value = '';
      return;
    }
    setExperienceFileName(file.name);
    setIsUploading(true);
    try {
      const url = await uploadFile(file);
      setExp({ proofImage: url });
    } catch (err: any) {
      showToastError('Failed to upload proof file: ' + err.message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = () => {
    setExp({ proofImage: '' });
    setExperienceFileName('');
    const input = document.getElementById('experience-proof') as HTMLInputElement;
    if (input) input.value = '';
  };

  return (
    <div className="space-y-6 bg-slate-50/50 dark:bg-slate-800/50 p-6 sm:p-8 rounded-3xl border border-slate-100 dark:border-slate-800 md:col-span-2">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full sm:w-auto">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1 flex items-center gap-2">
            <Briefcase size={16} className={exp.isFresher ? 'text-purple-600' : 'text-amber-600'} />
            {exp.isFresher ? 'Educational Verification' : 'Latest Professional Experience'}
          </label>
          <label className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl cursor-pointer hover:border-emerald-400/50 transition-all group">
            <input
              type="checkbox"
              checked={exp.isFresher}
              onChange={() =>
                setExp({ isFresher: !exp.isFresher, title: '', company: '', duration: '', startDate: '', endDate: '', isCurrentlyWorking: false })
              }
              className="w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
            />
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 group-hover:text-emerald-600 transition-colors">
              I am a Fresher
            </span>
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch pt-2">
        {/* Left: Fields */}
        <div className="lg:col-span-7 space-y-5 flex flex-col justify-between">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Title */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">
                {exp.isFresher ? 'Highest Degree / Qualification' : 'Job Title'}
              </label>
              <input
                required
                placeholder={exp.isFresher ? 'e.g. Master of Computer Applications' : 'e.g. Lead Developer'}
                value={exp.title}
                onChange={(e) => setExp({ title: e.target.value })}
                className={inputClass}
              />
            </div>

            {/* Company / Institution */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">
                {exp.isFresher ? 'Institution / University' : 'Company'}
              </label>
              <input
                required
                placeholder={exp.isFresher ? 'e.g. Stanford University' : 'e.g. Google'}
                value={exp.company}
                onChange={(e) => setExp({ company: e.target.value })}
                className={inputClass}
              />
            </div>

            {/* Employment Type / Year of Graduation */}
            {!exp.isFresher ? (
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Employment Type</label>
                <select
                  value={exp.employmentType}
                  onChange={(e) => setExp({ employmentType: e.target.value })}
                  className={inputClass + ' appearance-none'}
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
                  value={exp.duration}
                  onChange={(e) => setExp({ duration: e.target.value })}
                  onWheel={(e) => e.currentTarget.blur()}
                  className={inputClass}
                />
              </div>
            )}

            {/* Start / End Date */}
            {!exp.isFresher && (
              <>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Start Date</label>
                  <input
                    required
                    type="date"
                    value={exp.startDate}
                    onChange={(e) => setExp({ startDate: e.target.value })}
                    className={inputClass}
                  />
                </div>

                <div className="space-y-1.5 relative">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">End Date</label>
                  <input
                    disabled={exp.isCurrentlyWorking}
                    required={!exp.isCurrentlyWorking}
                    type="date"
                    value={exp.endDate}
                    onChange={(e) => setExp({ endDate: e.target.value })}
                    className={inputClass + ' disabled:opacity-30 disabled:cursor-not-allowed'}
                  />
                </div>

                <div className="flex items-center gap-3 pt-6 px-2">
                  <input
                    type="checkbox"
                    id="isCurrentlyWorking"
                    checked={exp.isCurrentlyWorking}
                    onChange={(e) =>
                      setExp({ isCurrentlyWorking: e.target.checked, endDate: e.target.checked ? '' : exp.endDate })
                    }
                    className="w-5 h-5 rounded border-slate-300 text-amber-600 focus:ring-amber-500 cursor-pointer"
                  />
                  <label htmlFor="isCurrentlyWorking" className="text-xs font-bold text-slate-600 dark:text-slate-300 cursor-pointer select-none">
                    Currently working here
                  </label>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Right: Upload */}
        <div className="lg:col-span-5 flex flex-col justify-stretch">
          <input
            type="file"
            id="experience-proof"
            className="hidden"
            accept=".pdf,.doc,.docx,image/*"
            disabled={isUploading}
            onChange={handleFileChange}
          />
          <ProofUploadZone
            inputId="experience-proof"
            proofImage={exp.proofImage}
            fileName={experienceFileName}
            isUploading={isUploading}
            isFresher={exp.isFresher}
            emptyLabel={exp.isFresher ? 'Mandatory Educational Proof' : 'Mandatory Experience Proof'}
            emptyHint={exp.isFresher ? 'Degree, Marksheet, or College ID • Max 2MB' : 'ID, Contract, or Certificate • Max 2MB'}
            imageLoadedLabel={exp.isFresher ? 'Academic Proof Loaded' : 'Experience Proof Loaded'}
            defaultFileName={exp.isFresher ? 'Academic_Proof.pdf' : 'Experience_Proof.pdf'}
            onDelete={handleDelete}
            onLightbox={onLightbox}
          />
        </div>
      </div>
    </div>
  );
}
