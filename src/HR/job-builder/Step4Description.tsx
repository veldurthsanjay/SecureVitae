import React from 'react';
import { Sparkles, Upload, X, Building2 } from 'lucide-react';
import { motion } from 'motion/react';
import { Button } from '../../Shared/Button';
import { cn } from '../../Shared/lib/utils';
import { StepProps } from './types';
import { companyTypes } from './constants';
import { useToast } from '../../Shared/context/ToastContext';
import { uploadFile } from '../../Shared/lib/cloudinaryService';

export const Step4Description: React.FC<StepProps> = ({ 
  formData, 
  handleInputChange, 
  isGenerating, 
  generateWithAI 
}) => {
  const { error: showToastError } = useToast();
  const [isUploadingLogo, setIsUploadingLogo] = React.useState(false);
  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 bg-emerald-50/50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-800 rounded-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white dark:bg-slate-800 rounded-lg flex items-center justify-center shadow-sm shrink-0">
            <Sparkles className="text-emerald-600 dark:text-emerald-400 animate-pulse" size={20} />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900 dark:text-white">AI Assistant</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Let AI help you write the perfect job description.</p>
          </div>
        </div>
        <Button
          size="sm"
          onClick={generateWithAI}
          disabled={isGenerating || !formData.title}
          className="w-full sm:w-auto justify-center gap-2 rounded-lg px-4 transition-all duration-200 hover:-translate-y-0.5"
        >
          {isGenerating ? "Generating..." : "Regenerate Content"}
        </Button>
      </div>

      <div className="space-y-3 relative">
        <div className="flex justify-between items-center">
          <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Job Responsibilities</label>
          <span className="text-[10px] font-bold text-slate-400 uppercase">
            {(formData.responsibilities || '').length} characters
          </span>
        </div>
        <textarea
          value={formData.responsibilities}
          onChange={e => handleInputChange('responsibilities', e.target.value)}
          className="w-full h-40 px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white dark:focus:bg-slate-900/50 focus:shadow-lg focus:shadow-emerald-500/5 transition-all text-base resize-none dark:text-slate-200 font-medium"
          placeholder="List the key responsibilities..."
        />
      </div>

      <div className="space-y-3 relative">
        <div className="flex justify-between items-center">
          <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Job Requirements</label>
          <span className="text-[10px] font-bold text-slate-400 uppercase">
            {(formData.requirements || '').length} characters
          </span>
        </div>
        <textarea
          value={formData.requirements}
          onChange={e => handleInputChange('requirements', e.target.value)}
          className="w-full h-40 px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white dark:focus:bg-slate-900/50 focus:shadow-lg focus:shadow-emerald-500/5 transition-all text-base resize-none dark:text-slate-200 font-medium"
          placeholder="List the required qualifications and skills..."
        />
      </div>

      <div className="p-6 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-6">
        <div className="flex flex-col sm:flex-row gap-6">
          <div className="space-y-3 shrink-0">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <Building2 size={12} />
              Company Logo
            </label>
            <div className="relative group">
              <motion.div 
                whileHover={{ scale: 1.02 }}
                className={cn(
                  "w-20 h-20 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center transition-all overflow-hidden bg-white dark:bg-slate-900 shadow-sm",
                  formData.companyLogo ? "border-emerald-500 bg-emerald-50/5" : "border-slate-200 dark:border-slate-700 hover:border-emerald-400"
                )}
              >
                {isUploadingLogo ? (
                  <div className="flex flex-col items-center justify-center p-2 gap-1 w-full h-full">
                    <div className="w-5 h-5 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                    <span className="text-[7px] text-slate-400 font-bold uppercase">Uploading...</span>
                  </div>
                ) : formData.companyLogo ? (
                  <div className="relative w-full h-full">
                    <img src={formData.companyLogo} alt="Logo" className="w-full h-full object-contain p-2 animate-in zoom-in-95 duration-200" />
                    <button
                      onClick={() => handleInputChange('companyLogo', '')}
                      className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-md"
                    >
                      <X size={10} />
                    </button>
                  </div>
                ) : (
                  <label className="cursor-pointer flex flex-col items-center gap-1 p-2 w-full h-full justify-center">
                    <Upload size={18} className="text-slate-400 group-hover:text-emerald-500 transition-colors" />
                    <span className="text-[8px] font-extrabold text-slate-500 uppercase tracking-wider">Logo</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      disabled={isUploadingLogo}
                      onChange={async e => {
                        const file = e.target.files?.[0];
                        if (file) {
                          if (file.size > 5 * 1024 * 1024) {
                            showToastError('Logo must be < 5MB');
                            return;
                          }
                          setIsUploadingLogo(true);
                          try {
                            const url = await uploadFile(file);
                            handleInputChange('companyLogo', url);
                          } catch (err: any) {
                            showToastError('Failed to upload logo: ' + err.message);
                          } finally {
                            setIsUploadingLogo(false);
                          }
                        }
                      }}
                    />
                  </label>
                )}
              </motion.div>
            </div>
          </div>

          <div className="flex-1 flex flex-col justify-center gap-4">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Company Type</label>
              <div className="flex flex-wrap gap-2">
                {companyTypes.map(type => (
                  <motion.button
                    key={type}
                    type="button"
                    whileHover={{ scale: 1.04, y: -0.5 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleInputChange('companyType', type)}
                    className={cn(
                      "px-4 py-2 rounded-lg border text-xs font-bold transition-all shadow-sm",
                      formData.companyType === type
                        ? "bg-gradient-to-r from-emerald-600 to-teal-600 border-emerald-600 text-white"
                        : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600"
                    )}
                  >
                    {type}
                  </motion.button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-3 relative">
        <div className="flex justify-between items-center">
          <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">About Company</label>
          <span className="text-[10px] font-bold text-slate-400 uppercase">
            {(formData.aboutCompany || '').length} characters
          </span>
        </div>
        <textarea
          value={formData.aboutCompany}
          onChange={e => handleInputChange('aboutCompany', e.target.value)}
          className="w-full h-32 px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white dark:focus:bg-slate-900/50 focus:shadow-lg focus:shadow-emerald-500/5 transition-all text-base resize-none dark:text-slate-200 font-medium"
          placeholder="Briefly describe your company culture and mission..."
        />
      </div>
    </div>
  );
};
