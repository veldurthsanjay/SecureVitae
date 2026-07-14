import React from 'react';
import { motion } from 'motion/react';
import { Trash2, GraduationCap, Sparkles, Check, Clock, Users, Globe, Calendar } from 'lucide-react';
import { cn } from '../../Shared/lib/utils';
import { StepProps } from './types';
import { educationOptions, COMMON_SKILLS, shiftOptions, interviewTypes, joiningTimelines, proficiencyLevels, genderOptions } from './constants';
import { ROLES } from '../../Shared/data/searchData';

const ALL_SKILL_SUGGESTIONS = Array.from(new Set([...COMMON_SKILLS, ...ROLES]));

export const Step2Requirements: React.FC<StepProps> = ({ formData, handleInputChange }) => {
  const [skillInput, setSkillInput] = React.useState('');
  const [showSkillSugs, setShowSkillSugs] = React.useState(false);
  const [otherEduInput, setOtherEduInput] = React.useState('');
  const [showOtherEdu, setShowOtherEdu] = React.useState(false);

  const filteredSkills = ALL_SKILL_SUGGESTIONS
    .filter(s => s.toLowerCase().includes(skillInput.toLowerCase()) && !formData.requiredSkills.includes(s))
    .slice(0, 8);

  return (
    <div className="space-y-10">
      <div className="space-y-4">
        <label className="text-sm font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-2">
          <Sparkles size={16} className="text-emerald-500" />
          Required Skills (Mandatory)
        </label>
        
        <div className="relative">
          <div className="flex flex-wrap gap-2 p-3 bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 rounded-2xl min-h-[80px] shadow-inner focus-within:border-emerald-500 transition-all">
            {formData.requiredSkills.map((skill, i) => (
              <motion.span 
                key={i} 
                initial={{ scale: 0.9, opacity: 0 }} 
                animate={{ scale: 1, opacity: 1 }} 
                whileHover={{ scale: 1.05 }}
                className="px-2.5 py-1 bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/40 dark:to-teal-950/40 text-emerald-700 dark:text-emerald-400 text-[11px] font-bold rounded-lg flex items-center gap-1.5 border border-emerald-100 dark:border-emerald-800/50 shadow-sm"
              >
                {skill}
                <button 
                  onClick={() => handleInputChange('requiredSkills', formData.requiredSkills.filter((_, idx) => idx !== i))}
                  className="hover:text-red-500 transition-colors"
                >
                  <Trash2 size={10} />
                </button>
              </motion.span>
            ))}
            <input
              value={skillInput}
              onChange={e => {
                setSkillInput(e.target.value);
                setShowSkillSugs(e.target.value.length > 0);
              }}
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  const val = skillInput.trim();
                  if (val && !formData.requiredSkills.includes(val)) {
                    handleInputChange('requiredSkills', [...formData.requiredSkills, val]);
                    setSkillInput('');
                    setShowSkillSugs(false);
                  }
                }
              }}
              className="bg-transparent outline-none text-xs flex-1 min-w-[140px] dark:text-slate-200 font-medium"
              placeholder="e.g. React, Python..."
            />
          </div>

          {showSkillSugs && filteredSkills.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className="absolute left-0 right-0 top-full mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl z-50 overflow-hidden max-h-[240px] overflow-y-auto"
            >
              {filteredSkills.map(skill => (
                <button
                  key={skill}
                  onClick={() => {
                    handleInputChange('requiredSkills', [...formData.requiredSkills, skill]);
                    setSkillInput('');
                    setShowSkillSugs(false);
                  }}
                  className="w-full text-left px-5 py-3 text-sm font-bold text-slate-600 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 hover:text-emerald-600 transition-all border-b last:border-0 border-slate-50 dark:border-slate-800"
                >
                  {skill}
                </button>
              ))}
            </motion.div>
          )}
        </div>
      </div>

      <div className="space-y-4">
        <label className="text-sm font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-2">
          <GraduationCap size={16} className="text-emerald-500" />
          Target Education Levels (Mandatory)
        </label>
        
        <div className="flex flex-wrap gap-2 p-3 bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 rounded-2xl min-h-[60px] shadow-inner transition-all">
          {formData.education.map((edu, i) => (
            <span key={i} className="px-2.5 py-1 bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/40 dark:to-teal-950/40 text-emerald-700 dark:text-emerald-400 text-[11px] font-bold rounded-lg flex items-center gap-1.5 border border-emerald-100 dark:border-emerald-800/50 shadow-sm animate-in zoom-in-95 duration-200">
              {edu}
              <button 
                onClick={() => handleInputChange('education', formData.education.filter((_, idx) => idx !== i))}
                className="hover:text-red-500 transition-colors"
              >
                <Trash2 size={10} />
              </button>
            </span>
          ))}

          {showOtherEdu ? (
            <div className="flex items-center gap-2 flex-1 min-w-[240px] animate-in slide-in-from-left-2 duration-300">
              <input
                autoFocus
                value={otherEduInput}
                onChange={e => setOtherEduInput(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    if (otherEduInput.trim()) {
                      handleInputChange('education', [...formData.education, otherEduInput.trim()]);
                      setOtherEduInput('');
                      setShowOtherEdu(false);
                    }
                  }
                  if (e.key === 'Escape') setShowOtherEdu(false);
                }}
                className="flex-1 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 rounded-lg outline-none border border-emerald-200 dark:border-emerald-800 text-sm font-bold dark:text-slate-200"
                placeholder="Type custom education..."
              />
              <button 
                onClick={() => {
                  if (otherEduInput.trim()) {
                    handleInputChange('education', [...formData.education, otherEduInput.trim()]);
                    setOtherEduInput('');
                    setShowOtherEdu(false);
                  }
                }}
                className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-bold hover:bg-emerald-700"
              >
                Add
              </button>
              <button 
                onClick={() => setShowOtherEdu(false)}
                className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-500 rounded-lg text-xs font-bold hover:bg-slate-200 dark:hover:bg-slate-700"
              >
                Cancel
              </button>
            </div>
          ) : (
            <select
              onChange={e => {
                const val = e.target.value;
                if (val === 'CUSTOM_OTHER') {
                  setShowOtherEdu(true);
                } else if (val && !formData.education.includes(val)) {
                  handleInputChange('education', [...formData.education, val]);
                }
                e.target.value = '';
              }}
              className="bg-transparent outline-none text-sm flex-1 min-w-[200px] dark:text-slate-200 cursor-pointer font-bold text-slate-400"
            >
              <option value="" className="dark:bg-slate-900">+ Add Education Requirement...</option>
              {educationOptions.map(opt => <option key={opt} value={opt} className="dark:bg-slate-900">{opt}</option>)}
              <option value="CUSTOM_OTHER" className="dark:bg-slate-900 font-bold text-emerald-600">Other / Not Listed...</option>
            </select>
          )}
        </div>
      </div>

      <div className="space-y-4">
        <label className="text-sm font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-2">
          <Calendar size={16} className="text-emerald-500" />
          Target Graduation Batches (Optional)
        </label>
        
        <div className="flex flex-wrap gap-2 p-3 bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 rounded-2xl min-h-[60px] shadow-inner transition-all">
          {(formData.targetGraduationYears || []).map((year, i) => (
            <span key={i} className="px-2.5 py-1 bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/40 dark:to-teal-950/40 text-emerald-700 dark:text-emerald-400 text-[11px] font-bold rounded-lg flex items-center gap-1.5 border border-emerald-100 dark:border-emerald-800/50 shadow-sm animate-in zoom-in-95 duration-200">
              {year} Batch
              <button 
                onClick={() => handleInputChange('targetGraduationYears', formData.targetGraduationYears.filter((_, idx) => idx !== i))}
                className="hover:text-red-500 transition-colors"
              >
                <Trash2 size={10} />
              </button>
            </span>
          ))}

          <select
            onChange={e => {
              const val = e.target.value;
              const currentYears = formData.targetGraduationYears || [];
              if (val && !currentYears.includes(val)) {
                handleInputChange('targetGraduationYears', [...currentYears, val]);
              }
              e.target.value = '';
            }}
            className="bg-transparent outline-none text-sm flex-1 min-w-[200px] dark:text-slate-200 cursor-pointer font-bold text-slate-400"
          >
            <option value="" className="dark:bg-slate-900">+ Add Target Graduation Batch...</option>
            {(() => {
              const current = new Date().getFullYear();
              return [
                current.toString(),
                (current - 1).toString(),
                (current - 2).toString(),
                (current - 3).toString(),
                (current + 1).toString(),
                (current + 2).toString(),
                (current + 3).toString()
              ].map(year => (
                <option key={year} value={year} className="dark:bg-slate-900">{year} Batch</option>
              ));
            })()}
          </select>
        </div>
        <p className="text-[10px] md:text-xs text-slate-400 dark:text-slate-500 font-medium leading-relaxed">
          Specify target graduation batches to filter applicants. If no batch is selected, the job will be open to all graduation years.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-3">
          <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
            Shift Timing
          </label>
          <select
            value={formData.shiftTiming}
            onChange={e => handleInputChange('shiftTiming', e.target.value)}
            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 appearance-none transition-all dark:text-slate-200 font-bold"
          >
            <option value="">Select Shift</option>
            {shiftOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
          </select>
        </div>

        <div className="space-y-3">
          <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
            Interview Type
          </label>
          <select
            value={formData.interviewType}
            onChange={e => handleInputChange('interviewType', e.target.value)}
            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 appearance-none transition-all dark:text-slate-200 font-bold"
          >
            <option value="">Select Mode</option>
            {interviewTypes.map(opt => <option key={opt} value={opt}>{opt}</option>)}
          </select>
        </div>

        <div className="space-y-3">
          <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
            Gender Preference (Optional)
          </label>
          <select
            value={formData.genderPreference}
            onChange={e => handleInputChange('genderPreference', e.target.value)}
            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 appearance-none transition-all dark:text-slate-200 font-bold"
          >
            {genderOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
          </select>
        </div>

        <div className="space-y-3">
          <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
            Age Range (Optional)
          </label>
          <div className="flex items-center gap-2">
            <input
              type="number"
              placeholder="Min Age"
              value={formData.ageMin || ''}
              onChange={e => handleInputChange('ageMin', e.target.value)}
              onWheel={e => e.currentTarget.blur()}
              className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all dark:text-slate-200 font-bold text-sm"
            />
            <span className="text-slate-400">—</span>
            <input
              type="number"
              placeholder="Max Age"
              value={formData.ageMax || ''}
              onChange={e => handleInputChange('ageMax', e.target.value)}
              onWheel={e => e.currentTarget.blur()}
              className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all dark:text-slate-200 font-bold text-sm"
            />
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
            Language Proficiency
          </label>
          <button 
            onClick={() => {
              const currentLangs = formData.languages || [];
              handleInputChange('languages', [...currentLangs, { name: '', proficiency: 'Fluent' }]);
            }}
            className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
          >
            + Add Language
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(formData.languages || []).map((lang, index) => (
            <div key={index} className="flex items-center gap-3 p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl">
              <input
                value={lang.name}
                onChange={e => {
                  const newLangs = [...formData.languages];
                  newLangs[index].name = e.target.value;
                  handleInputChange('languages', newLangs);
                }}
                className="flex-1 bg-transparent border-none outline-none text-sm font-bold placeholder:text-slate-400"
                placeholder="e.g. English"
              />
              <select
                value={lang.proficiency}
                onChange={e => {
                  const newLangs = [...formData.languages];
                  newLangs[index].proficiency = e.target.value;
                  handleInputChange('languages', newLangs);
                }}
                className="bg-slate-50 dark:bg-slate-800 text-[10px] font-bold px-2 py-1 rounded-lg border-none outline-none"
              >
                {proficiencyLevels.map(lvl => <option key={lvl} value={lvl}>{lvl}</option>)}
              </select>
              <button 
                onClick={() => {
                  const newLangs = formData.languages.filter((_, i) => i !== index);
                  handleInputChange('languages', newLangs);
                }}
                className="p-1 hover:text-red-500 transition-colors"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
          {(formData.languages || []).length === 0 && (
            <div className="col-span-full py-4 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
              <p className="text-xs text-slate-400">No language requirements added yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
