import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, Check, TriangleAlert, Brain, ChevronDown, UploadCloud, GraduationCap, 
  Briefcase, Clock, Globe, Calendar, Zap, MapPin 
} from 'lucide-react';
import { Badge } from '../../Badge';
import { Button } from '../../Button';

interface FormFlowStepProps {
  job: any;
  engine: any;
  isAiParsing: boolean;
  openSections: Record<string, boolean>;
  toggleSection: (section: string) => void;
  openSection: (section: string) => void;
  showMatchBreakdown: boolean;
  setShowMatchBreakdown: (show: boolean) => void;
  showToastError: (msg: string) => void;
  updateProfile: (payload: any) => Promise<void>;
}

export function FormFlowStep({
  job,
  engine,
  isAiParsing,
  openSections,
  toggleSection,
  openSection,
  showMatchBreakdown,
  setShowMatchBreakdown,
  showToastError,
  updateProfile
}: FormFlowStepProps) {
  return (
    <motion.div
      key="flow-screen"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.2 }}
      className="space-y-4"
    >
      {/* 3a. Match Score Gauge inline & Breakdown */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3.5">
          <div className="relative w-12 h-12 flex items-center justify-center shrink-0">
            <svg className="w-12 h-12 transform -rotate-90">
              <circle cx="24" cy="24" r="20" strokeWidth="3.5" className="stroke-slate-105 dark:stroke-slate-800" fill="transparent" />
              <motion.circle
                cx="24"
                cy="24"
                r="20"
                strokeWidth="3.5"
                className="stroke-emerald-500 dark:stroke-emerald-400"
                initial={{ strokeDashoffset: 2 * Math.PI * 20 }}
                animate={{ strokeDashoffset: 2 * Math.PI * 20 * (1 - engine.matchScore / 100) }}
                transition={{ duration: 1, ease: "easeOut" }}
                strokeDasharray={2 * Math.PI * 20}
                fill="transparent"
                strokeLinecap="round"
              />
            </svg>
            <span className="absolute text-xs font-black text-slate-850 dark:text-white">{engine.matchScore}%</span>
          </div>
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white">Profile Match Rating</h3>
            <p className="text-xs text-slate-500 font-medium mt-0.5">Dynamic score computed from your current skills and experience.</p>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {/* Real-time background parser progress indicator */}
          {isAiParsing && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 text-xs font-bold text-emerald-650 dark:text-emerald-400 animate-pulse border border-emerald-100/50 dark:border-emerald-900/30">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
              <span>AI Refining details...</span>
            </div>
          )}

          {/* Match Insights Trigger */}
          <button
            type="button"
            onClick={() => setShowMatchBreakdown(!showMatchBreakdown)}
            className={`text-xs font-extrabold flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all border ${showMatchBreakdown
              ? 'bg-emerald-600 text-white border-emerald-600 shadow-lg shadow-emerald-500/20'
              : 'bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:hover:bg-emerald-900/60 text-emerald-700 dark:text-emerald-400 border-emerald-100 dark:border-emerald-850'
              }`}
          >
            <Brain size={13} />
            {showMatchBreakdown ? 'Hide Match Insights' : 'View Match Insights'}
          </button>
        </div>
      </div>

      {/* 3a-2. Real-time detailed Match Insights Popover */}
      <AnimatePresence>
        {showMatchBreakdown && (
          <motion.div
            initial={{ height: 0, opacity: 0, y: -10 }}
            animate={{ height: 'auto', opacity: 1, y: 0 }}
            exit={{ height: 0, opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="bg-slate-100/55 dark:bg-slate-900/65 border border-slate-250 dark:border-slate-800 rounded-2xl p-5 shadow-inner">
              <h4 className="text-xs font-black text-slate-850 dark:text-white uppercase tracking-widest mb-3 flex items-center gap-1.5">
                <Brain size={14} className="text-emerald-500" /> AI Compatibility Breakdown
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white dark:bg-slate-950 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800/80 shadow-sm">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-300">Technical Skills Match</span>
                    <span className="text-[10px] bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 font-extrabold px-1.5 py-0.5 rounded">40% Weight</span>
                  </div>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                    Matches your skills against core job keywords. Make sure to list all relevant technologies!
                  </p>
                </div>

                <div className="bg-white dark:bg-slate-950 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800/80 shadow-sm">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-300">Experience Alignment</span>
                    <span className="text-[10px] bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-405 font-extrabold px-1.5 py-0.5 rounded">30% Weight</span>
                  </div>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                    Measures how your total professional years matches the min/max requirements of this job.
                  </p>
                </div>

                <div className="bg-white dark:bg-slate-950 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800/80 shadow-sm">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-300">Title & Career Relevance</span>
                    <span className="text-[10px] bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-405 font-extrabold px-1.5 py-0.5 rounded">20% Weight</span>
                  </div>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                    Compares your current/past role headlines with this title. Indicates structural fit.
                  </p>
                </div>

                <div className="bg-white dark:bg-slate-950 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800/80 shadow-sm">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-300">Screening Quality</span>
                    <span className="text-[10px] bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-405 font-extrabold px-1.5 py-0.5 rounded">10% Weight</span>
                  </div>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                    Assesses completeness and correctness of all answers to recruiter's custom questions.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3b. AI Suggestions – compact inline bar */}
      {engine.skillSuggestions.length > 0 && (
        <div className="p-3 bg-indigo-550/[0.02] dark:bg-indigo-900/[0.05] border border-indigo-150 dark:border-indigo-800/40 rounded-xl flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 shrink-0">
            <Brain size={12} className="text-indigo-500" />
            <span className="text-[10px] font-bold text-indigo-950 dark:text-indigo-300">Add missing:</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {engine.skillSuggestions.slice(0, 3).map((skill: string) => (
              <button
                type="button"
                key={skill}
                onClick={() => engine.setSkills([...engine.skills, skill])}
                className="px-2 py-1 rounded-lg border border-indigo-100 hover:border-emerald-300 bg-white hover:bg-emerald-50 dark:bg-slate-900 dark:border-slate-800 text-[10px] font-bold text-indigo-700 dark:text-indigo-400 hover:text-emerald-600 transition-all flex items-center gap-0.5 shadow-sm cursor-pointer"
              >
                + <strong className="font-extrabold">{skill}</strong>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 3c. Guided Progress / Requirements List */}
      <div className="space-y-2.5">
        <h4 className="text-[10px] font-black text-slate-405 uppercase tracking-widest pl-1">Guided Requirements</h4>

        {/* 1. Screening Questions Accordion */}
        {job.questions && job.questions.length > 0 && (
          <div id="accordion-screening" className={`border border-slate-200/60 dark:border-slate-800/80 bg-white dark:bg-slate-900 rounded-2xl overflow-hidden shadow-sm transition-all duration-300 ${openSections.screening && !(engine.answers && Object.keys(engine.answers).length >= job.questions.length) ? 'ring-2 ring-amber-500/20' : ''}`}>
            <button
              type="button"
              onClick={() => toggleSection('screening')}
              className="w-full flex items-center justify-between p-4 text-left"
            >
              <div className="flex items-center gap-3">
                <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border-2 ${engine.answers && Object.keys(engine.answers).length >= job.questions.length
                  ? 'bg-emerald-500 border-emerald-500 text-white'
                  : 'border-amber-500 bg-amber-500/10 text-amber-500 animate-pulse'
                  }`}>
                  {engine.answers && Object.keys(engine.answers).length >= job.questions.length ? <Check size={10} className="stroke-[3]" /> : <TriangleAlert size={10} />}
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    Screening Questions
                    {!(engine.answers && Object.keys(engine.answers).length >= job.questions.length) && (
                      <span className="text-[9px] bg-amber-500/10 text-amber-605 dark:text-amber-400 font-bold px-1.5 py-0.5 rounded border border-amber-500/20 animate-pulse">Required</span>
                    )}
                  </p>
                  <p className="text-xs text-slate-505 font-medium mt-0.5">Answer mandatory recruiter requirements</p>
                </div>
              </div>
              <ChevronDown size={16} className={`text-slate-400 transition-transform ${openSections.screening ? 'rotate-180' : ''}`} />
            </button>

            {openSections.screening && (
              <div className="p-4 pt-1 border-t border-slate-100 dark:border-slate-800/80 mt-1 space-y-4">
                {job.questions.map((q: any, idx: number) => (
                  <div key={idx} className="space-y-2 p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-300">{q.text}</span>
                      {q.isKnockout && <Badge className="bg-red-150 text-red-700 border-none text-[8px] uppercase tracking-wider font-extrabold">Mandatory</Badge>}
                    </div>

                    {q.type === 'Yes/No' && (
                      <div className="flex gap-2.5 pt-1">
                        {['Yes', 'No'].map(opt => (
                          <button
                            type="button"
                            key={opt} onClick={() => engine.setAnswers((prev: any) => ({ ...prev, [idx]: opt }))}
                            className={`flex-1 py-2 rounded-xl font-bold text-xs transition-all border-2 cursor-pointer ${engine.answers[idx] === opt
                              ? 'border-emerald-505 bg-emerald-50/20 text-emerald-600 dark:text-emerald-400'
                              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 hover:border-slate-300'
                              }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    )}
                    {q.type === 'Multiple Choice' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                        {q.options?.map((opt: string) => (
                          <button
                            type="button"
                            key={opt} onClick={() => engine.setAnswers((prev: any) => ({ ...prev, [idx]: opt }))}
                            className={`p-2.5 text-left rounded-xl font-semibold text-xs transition-all border-2 cursor-pointer ${engine.answers[idx] === opt
                              ? 'border-emerald-505 bg-emerald-50/20 text-emerald-600 dark:text-emerald-400'
                              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 hover:border-slate-300'
                              }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    )}
                    {q.type === 'Short Answer' && (
                      <textarea
                        className="w-full p-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-xl text-xs outline-none"
                        value={engine.answers[idx] || ''}
                        onChange={e => engine.setAnswers((prev: any) => ({ ...prev, [idx]: e.target.value }))}
                        placeholder="Type your response here..."
                      />
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 2. Career Resume Accordion */}
        <div id="accordion-resume" className="border border-slate-200/60 dark:border-slate-800/80 bg-white dark:bg-slate-900 rounded-2xl overflow-hidden shadow-sm">
          <button
            type="button"
            onClick={() => toggleSection('resume')}
            className="w-full flex items-center justify-between p-4 text-left"
          >
            <div className="flex items-center gap-3">
              <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border-2 ${!engine.isResumeMissing ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-amber-500 bg-amber-500/10 text-amber-500 animate-pulse'}`}>
                {!engine.isResumeMissing ? <Check size={10} className="stroke-[3]" /> : <TriangleAlert size={10} />}
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  Career Resume
                  {engine.isResumeMissing && (
                    <span className="text-[9px] bg-amber-500/10 text-amber-605 dark:text-amber-400 font-bold px-1.5 py-0.5 rounded border border-amber-500/20 animate-pulse">Required</span>
                  )}
                </p>
                <p className="text-xs text-slate-505 font-medium mt-0.5">
                  {engine.useProfileResume ? (engine.user?.resume?.resumeFileName || 'Profile resume attached') : engine.customResumeName ? `Custom: ${engine.customResumeName}` : 'Attach a resume (+25%)'}
                </p>
              </div>
            </div>
            <ChevronDown size={16} className={`text-slate-400 transition-transform ${openSections.resume ? 'rotate-180' : ''}`} />
          </button>

          {openSections.resume && (
            <div className="p-4 pt-1 border-t border-slate-100 dark:border-slate-800/80 mt-1 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {engine.user?.resume?.resumeFileName && (
                  <button
                    type="button"
                    onClick={() => { engine.setUseProfileResume(true); }}
                    className={`p-3 rounded-xl border-2 text-left transition-all cursor-pointer ${engine.useProfileResume ? 'border-emerald-505 bg-emerald-50/20' : 'border-slate-100 dark:border-slate-800'}`}
                  >
                    <div className="text-xs font-bold text-slate-805 dark:text-slate-300">Use Profile Resume</div>
                    <div className="text-[10px] text-slate-400 mt-1 truncate">{engine.user.resume.resumeFileName}</div>
                  </button>
                )}
                <div className={`relative p-3 rounded-xl border-2 text-left transition-all ${!engine.useProfileResume && engine.customResumeName ? 'border-indigo-505 bg-indigo-50/20' : 'border-slate-100 dark:border-slate-800'}`}>
                  <input
                    type="file" accept=".pdf,.doc,.docx" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        if (file.size > 1024 * 1024) {
                          showToastError("File size exceeds 1MB limit.");
                          return;
                        }
                        engine.setUseProfileResume(false);
                        engine.setCustomResumeFile(file);
                        engine.setCustomResumeName(file.name);
                      }
                    }}
                  />
                  <div className="text-xs font-bold text-slate-805 dark:text-slate-300">Upload custom file</div>
                  <div className="text-[10px] text-slate-400 mt-1 truncate">{engine.customResumeName || 'PDF or Word under 1MB'}</div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 3. Core Skills chips Accordion */}
        <div id="accordion-skills" className="border border-slate-200/60 dark:border-slate-800/80 bg-white dark:bg-slate-900 rounded-2xl overflow-hidden shadow-sm">
          <button
            type="button"
            onClick={() => toggleSection('skills')}
            className="w-full flex items-center justify-between p-4 text-left"
          >
            <div className="flex items-center gap-3">
              <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border-2 ${!engine.isSkillsMissing ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300 text-transparent'}`}>
                <Check size={10} className="stroke-[3]" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">Core Skills</p>
                <p className="text-xs text-slate-505 font-medium mt-0.5">{!engine.isSkillsMissing ? `${engine.skills.length} skills listed` : 'Add matching skills (+15%)'}</p>
              </div>
            </div>
            <ChevronDown size={16} className={`text-slate-400 transition-transform ${openSections.skills ? 'rotate-180' : ''}`} />
          </button>

          {openSections.skills && (
            <div className="p-4 pt-1 border-t border-slate-100 dark:border-slate-800/80 mt-1 space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {engine.skills.map((skill: string) => (
                  <Badge key={skill} className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center gap-1 px-2.5 py-1 text-xs">
                    {skill}
                    <button type="button" onClick={() => engine.removeSkill(skill)} className="p-0.5 text-slate-400 hover:text-red-500 transition-colors cursor-pointer">
                      <X size={10} />
                    </button>
                  </Badge>
                ))}
              </div>
              <div className="relative">
                <input
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-xl text-xs outline-none"
                  value={engine.skillInput}
                  onChange={e => engine.setSkillInput(e.target.value)}
                  onKeyDown={engine.handleAddSkill}
                  placeholder="Type a skill & press Enter..."
                />
                {engine.skillInput.trim().length > 0 && engine.skillSuggestions.length > 0 && (
                  <div className="mt-2.5 space-y-1.5">
                    <span className="text-[9px] font-bold text-slate-400 dark:text-slate-505 uppercase tracking-widest block pl-0.5">Suggestions:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {engine.skillSuggestions.map((skill: string) => (
                        <button
                          key={skill}
                          type="button"
                          onClick={() => {
                            if (!engine.skills.includes(skill)) {
                              engine.setSkills([...engine.skills, skill]);
                            }
                            engine.setSkillInput('');
                          }}
                          className="px-2 py-1 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:hover:bg-indigo-900/60 border border-indigo-100 dark:border-indigo-800/30 text-[10px] font-black text-indigo-700 dark:text-indigo-400 rounded-lg transition-colors cursor-pointer"
                        >
                          + {skill}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* 4. Experience Level Accordion */}
        <div id="accordion-exp" className="border border-slate-200/60 dark:border-slate-800/80 bg-white dark:bg-slate-900 rounded-2xl overflow-hidden shadow-sm">
          <button
            type="button"
            onClick={() => toggleSection('exp')}
            className="w-full flex items-center justify-between p-4 text-left"
          >
            <div className="flex items-center gap-3">
              <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border-2 ${!engine.isExperienceMissing ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300 text-transparent'}`}>
                <Check size={10} className="stroke-[3]" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">Experience Level</p>
                <p className="text-xs text-slate-505 font-medium mt-0.5">{engine.isFresher ? 'Fresher (0 years)' : !engine.isExperienceMissing ? `${engine.currentJobTitle} @ ${engine.currentCompany}` : 'Required professional history (+15%)'}</p>
              </div>
            </div>
            <ChevronDown size={16} className={`text-slate-400 transition-transform ${openSections.exp ? 'rotate-180' : ''}`} />
          </button>

          {openSections.exp && (
            <div className="p-4 pt-1 border-t border-slate-100 dark:border-slate-800/80 mt-1 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-105 dark:border-slate-850 pb-2">
                <span className="text-xs text-slate-500 font-medium">Work History details</span>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox" checked={engine.isFresher}
                    onChange={(e) => {
                      engine.setIsFresher(e.target.checked);
                      if (e.target.checked) engine.setYearsOfExp('Fresher (0 yrs)');
                    }}
                    className="w-3.5 h-3.5 text-emerald-600 focus:ring-emerald-500 cursor-pointer rounded"
                  />
                  <span className="text-[10px] font-black uppercase text-slate-550 tracking-wider">I am a Fresher</span>
                </label>
              </div>

              {!engine.isFresher && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[9px] font-bold uppercase text-slate-500 mb-1">Job Title</label>
                    <input className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-lg text-xs outline-none" value={engine.currentJobTitle} onChange={e => engine.setCurrentJobTitle(e.target.value)} placeholder="e.g. Developer" />
                  </div>
                  <div>
                    <label className="block text-[9px] font-bold uppercase text-slate-500 mb-1">Company</label>
                    <input className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-lg text-xs outline-none" value={engine.currentCompany} onChange={e => engine.setCurrentCompany(e.target.value)} placeholder="e.g. Company" />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[9px] font-bold uppercase text-slate-500 mb-1">Duration / Experience Level</label>
                <select
                  className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-lg text-xs outline-none"
                  value={engine.yearsOfExp}
                  onChange={e => {
                    engine.setYearsOfExp(e.target.value);
                    if (e.target.value.includes('Fresher')) engine.setIsFresher(true);
                    else engine.setIsFresher(false);
                  }}
                >
                  <option value="">Select Level</option>
                  <option>Fresher (0 yrs)</option>
                  <option>Less than 6 months</option>
                  <option>6-12 months</option>
                  <option>1 year</option>
                  <option>2 years</option>
                  <option>3 years</option>
                  <option>4 years</option>
                  <option>5 years</option>
                  <option>6-8 years</option>
                  <option>9-12 years</option>
                  <option>12+ years</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {/* 5. Education History Accordion */}
        <div id="accordion-edu" className="border border-slate-200/60 dark:border-slate-800/80 bg-white dark:bg-slate-900 rounded-2xl overflow-hidden shadow-sm">
          <button
            type="button"
            onClick={() => toggleSection('edu')}
            className="w-full flex items-center justify-between p-4 text-left"
          >
            <div className="flex items-center gap-3">
              <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border-2 ${!engine.isEduMissing ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300 text-transparent'}`}>
                <Check size={10} className="stroke-[3]" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">Education History</p>
                <p className="text-xs text-slate-505 font-medium mt-0.5">{!engine.isEduMissing ? `${engine.educationList[0].degree} @ ${engine.educationList[0].school}` : 'Add academic degrees (+15%)'}</p>
              </div>
            </div>
            <ChevronDown size={16} className={`text-slate-400 transition-transform ${openSections.edu ? 'rotate-180' : ''}`} />
          </button>

          {openSections.edu && (
            <div className="p-4 pt-1 border-t border-slate-100 dark:border-slate-800/80 mt-1 space-y-4">
              {engine.educationList.map((edu: any, idx: number) => (
                <div key={idx} className="relative p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
                  {engine.educationList.length > 1 && (
                    <button
                      type="button"
                      onClick={() => engine.setEducationList(engine.educationList.filter((_: any, i: number) => i !== idx))}
                      className="absolute top-2 right-2 p-1 hover:text-red-500 text-slate-400 transition-colors cursor-pointer"
                    >
                      <X size={14} />
                    </button>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[9px] font-bold uppercase text-slate-500 mb-1">Degree</label>
                      <input className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-lg text-xs outline-none" value={edu.degree || ''} onChange={e => {
                        const list = [...engine.educationList];
                        list[idx].degree = e.target.value;
                        engine.setEducationList(list);
                      }} placeholder="Degree" />
                    </div>
                    <div>
                      <label className="block text-[9px] font-bold uppercase text-slate-500 mb-1">College / University</label>
                      <input className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-lg text-xs outline-none" value={edu.school || ''} onChange={e => {
                        const list = [...engine.educationList];
                        list[idx].school = e.target.value;
                        engine.setEducationList(list);
                      }} placeholder="College or University Name" />
                    </div>
                    <div>
                      <label className="block text-[9px] font-bold uppercase text-slate-500 mb-1">Graduation Year</label>
                      <input className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-lg text-xs outline-none" value={edu.year || ''} onChange={e => {
                        const list = [...engine.educationList];
                        list[idx].year = e.target.value;
                        engine.setEducationList(list);
                      }} placeholder="Year" />
                    </div>
                  </div>
                </div>
              ))}
              <div className="flex items-center gap-3 pt-2">
                <button type="button" onClick={() => engine.setEducationList([...engine.educationList, { degree: '', school: '', year: '' }])} className="text-xs font-bold text-emerald-600 hover:text-emerald-700 cursor-pointer bg-transparent border-none">
                  + Add another degree
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 6. CTC & Notice Period Accordion */}
        <div id="accordion-salary" className={`border border-slate-200/60 dark:border-slate-800/80 bg-white dark:bg-slate-900 rounded-2xl overflow-hidden shadow-sm transition-all duration-300 ${openSections.salary && (engine.isSalaryMissing || engine.isNoticeMissing) ? 'ring-2 ring-amber-500/20' : ''}`}>
          <button
            type="button"
            onClick={() => toggleSection('salary')}
            className="w-full flex items-center justify-between p-4 text-left"
          >
            <div className="flex items-center gap-3">
              <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border-2 ${!(engine.isSalaryMissing || engine.isNoticeMissing) ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-amber-500 bg-amber-500/10 text-amber-500 animate-pulse'}`}>
                {!(engine.isSalaryMissing || engine.isNoticeMissing) ? <Check size={10} className="stroke-[3]" /> : <TriangleAlert size={10} />}
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  CTC & Notice Period
                  {(engine.isSalaryMissing || engine.isNoticeMissing) && (
                    <span className="text-[9px] bg-amber-500/10 text-amber-605 dark:text-amber-400 font-bold px-1.5 py-0.5 rounded border border-amber-500/20 animate-pulse">Required</span>
                  )}
                </p>
                <p className="text-xs text-slate-505 font-medium mt-0.5">
                  {!(engine.isSalaryMissing || engine.isNoticeMissing) ? `Notice: ${engine.noticePeriod} • Expected: ₹${engine.expectedSalary} LPA` : 'Notice period and salary range (+10%)'}
                </p>
              </div>
            </div>
            <ChevronDown size={16} className={`text-slate-400 transition-transform ${openSections.salary ? 'rotate-180' : ''}`} />
          </button>

          {openSections.salary && (
            <div className="p-4 pt-1 border-t border-slate-100 dark:border-slate-800/80 mt-1 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[9px] font-bold uppercase text-slate-505 mb-1">Current CTC (in Lakhs/Year)</label>
                  <div className="relative flex items-center">
                    <span className="absolute left-2.5 text-xs text-slate-400 font-semibold">₹</span>
                    <input className="w-full pl-6 pr-10 py-1.5 bg-slate-55 dark:bg-slate-955 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-lg text-xs outline-none" type="number" value={engine.currentCTC} onChange={e => engine.setCurrentCTC(e.target.value)} onWheel={(e) => e.currentTarget.blur()} placeholder="e.g. 8" />
                    <span className="absolute right-2.5 text-xs text-slate-400 font-bold">LPA</span>
                  </div>
                </div>
                <div>
                  <label className="block text-[9px] font-bold uppercase text-slate-550 mb-1">Expected CTC (in Lakhs/Year)</label>
                  <div className="relative flex items-center">
                    <span className="absolute left-2.5 text-xs text-slate-400 font-semibold">₹</span>
                    <input className="w-full pl-6 pr-10 py-1.5 bg-slate-55 dark:bg-slate-955 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-lg text-xs outline-none" type="number" value={engine.expectedSalary} onChange={e => engine.setExpectedSalary(e.target.value)} onWheel={(e) => e.currentTarget.blur()} placeholder="e.g. 12" />
                    <span className="absolute right-2.5 text-xs text-slate-400 font-bold">LPA</span>
                  </div>
                </div>
                <div>
                  <label className="block text-[9px] font-bold uppercase text-slate-500 mb-1">Notice Period</label>
                  <select className="w-full px-2.5 py-1.5 bg-slate-55 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-lg text-xs outline-none cursor-pointer" value={engine.noticePeriod} onChange={e => engine.setNoticePeriod(e.target.value)}>
                    <option value="">Select</option>
                    <option>Immediate</option>
                    <option>15 Days</option>
                    <option>30 Days</option>
                    <option>60 Days</option>
                    <option>90 Days</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 7. Work Mode preference Accordion */}
        <div id="accordion-workmode" className="border border-slate-200/60 dark:border-slate-800/80 bg-white dark:bg-slate-900 rounded-2xl overflow-hidden shadow-sm">
          <button
            type="button"
            onClick={() => toggleSection('workmode')}
            className="w-full flex items-center justify-between p-4 text-left"
          >
            <div className="flex items-center gap-3">
              <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border-2 ${!engine.isWorkModeMissing ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300 text-transparent'}`}>
                <Check size={10} className="stroke-[3]" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">Work Preference</p>
                <p className="text-xs text-slate-505 font-medium mt-0.5">{engine.workModePreference || 'Remote / Hybrid / On-site (+5%)'}</p>
              </div>
            </div>
            <ChevronDown size={16} className={`text-slate-400 transition-transform ${openSections.workmode ? 'rotate-180' : ''}`} />
          </button>

          {openSections.workmode && (
            <div className="p-4 pt-1 border-t border-slate-100 dark:border-slate-800/80 mt-1 space-y-3">
              <div className="grid grid-cols-3 gap-3">
                {['Remote', 'Hybrid', 'Onsite'].map(mode => (
                  <button
                    type="button"
                    key={mode} onClick={() => engine.handleSaveWorkMode(mode)}
                    className={`py-2 rounded-xl font-bold text-xs transition-all border-2 cursor-pointer ${engine.workModePreference === mode
                      ? 'border-emerald-500 bg-emerald-50/20 text-emerald-600 dark:text-emerald-400'
                      : 'border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-505 hover:border-slate-200'
                      }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 8. Cover Letter Accordion */}
        <div id="accordion-cover" className="border border-dashed border-slate-200/85 dark:border-slate-800 bg-white/45 dark:bg-slate-900/45 rounded-2xl overflow-hidden shadow-sm transition-all">
          <button
            type="button"
            onClick={() => toggleSection('cover')}
            className="w-full flex items-center justify-between p-4 text-left"
          >
            <div className="flex items-center gap-3">
              <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border-2 ${engine.coverLetterText.trim() ? 'bg-indigo-500 border-indigo-500 text-white' : 'border-dashed border-slate-350 text-transparent'}`}>
                <Check size={10} className="stroke-[3]" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  Cover Letter
                  <span className="text-[9px] bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-bold px-1.5 py-0.5 rounded border border-slate-200/50 dark:border-slate-700/50">Optional</span>
                </p>
                <p className="text-xs text-slate-505 font-medium mt-0.5">{engine.coverLetterText.trim() ? 'Cover letter generated successfully' : 'Provide cover letter details'}</p>
              </div>
            </div>
            <ChevronDown size={16} className={`text-slate-400 transition-transform ${openSections.cover ? 'rotate-180' : ''}`} />
          </button>

          {openSections.cover && (
            <div className="p-4 pt-1 border-t border-slate-100 dark:border-slate-800/80 mt-1 space-y-3">
              <div className="flex justify-between items-center pb-1">
                <span className="text-xs text-slate-500 font-medium">Cover letter details</span>
                <Button
                  size="sm" variant="outline" onClick={engine.generateCoverLetter} loading={engine.isGeneratingCoverLetter}
                  className="h-8 text-[10px] border-emerald-150 bg-emerald-50/10 text-emerald-700 dark:bg-emerald-900/10 dark:text-emerald-400 flex items-center gap-1 font-bold border-none cursor-pointer"
                >
                  <Brain size={12} className="text-emerald-500" />
                  Auto-Generate AI
                </Button>
              </div>
              <textarea
                className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-xl text-xs outline-none leading-relaxed min-h-[100px]"
                value={engine.coverLetterText} onChange={e => engine.setCoverLetterText(e.target.value)}
                placeholder="Your cover letter..."
              />
            </div>
          )}
        </div>

        {/* 9. Contact Identity Accordion */}
        <div id="accordion-contact" className="border border-slate-200/60 dark:border-slate-800/80 bg-white dark:bg-slate-900 rounded-2xl overflow-hidden shadow-sm">
          <button
            type="button"
            onClick={() => toggleSection('contact')}
            className="w-full flex items-center justify-between p-4 text-left"
          >
            <div className="flex items-center gap-3">
              <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border-2 ${!engine.isNameMissing ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300 text-transparent'}`}>
                <Check size={10} className="stroke-[3]" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">Contact Identity</p>
                <p className="text-xs text-slate-505 font-medium mt-0.5">
                  {!engine.isNameMissing ? (
                    <span>
                      {engine.name} • {engine.phone}
                      {engine.location && ` • ${engine.location}`}
                      {engine.linkedinUrl && ' • LinkedIn'}
                      {engine.portfolioUrl && ' • Portfolio'}
                    </span>
                  ) : (
                    'Missing Name or Phone (+15%)'
                  )}
                </p>
              </div>
            </div>
            <ChevronDown size={16} className={`text-slate-400 transition-transform ${openSections.contact ? 'rotate-180' : ''}`} />
          </button>

          {openSections.contact && (
            <div className="p-4 pt-1 border-t border-slate-100 dark:border-slate-800/80 mt-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Full Name</label>
                  <input className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-xl text-xs outline-none" value={engine.name} onChange={e => engine.setName(e.target.value)} />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-505 uppercase tracking-widest mb-1">Phone</label>
                  <input className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-xl text-xs outline-none" value={engine.phone} onChange={e => engine.setPhone(e.target.value)} />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">LinkedIn Profile</label>
                  <input className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-xl text-xs outline-none" value={engine.linkedinUrl} onChange={e => engine.setLinkedinUrl(e.target.value)} placeholder="linkedin.com/in/username" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-505 uppercase tracking-widest mb-1">GitHub / Portfolio URL</label>
                  <input className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-xl text-xs outline-none" value={engine.portfolioUrl} onChange={e => engine.setPortfolioUrl(e.target.value)} placeholder="github.com/username or portfolio.com" />
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 mt-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Current Location</label>
                  <input className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-xl text-xs outline-none" value={engine.location} onChange={e => engine.setLocation(e.target.value)} placeholder="e.g. Bangalore, Karnataka" />
                </div>
              </div>

              {/* Willing to relocate checkbox */}
              <div className="flex items-center gap-2 mt-4 p-3 bg-slate-55 dark:bg-slate-950/60 rounded-xl border border-slate-200/50 dark:border-slate-800/50">
                <input
                  type="checkbox"
                  id="willing-relocate"
                  checked={engine.willingToRelocate}
                  onChange={(e) => {
                    engine.setWillingToRelocate(e.target.checked);
                    updateProfile({ willingToRelocate: e.target.checked });
                  }}
                  className="w-4 h-4 text-emerald-600 focus:ring-emerald-500 cursor-pointer rounded"
                />
                <label htmlFor="willing-relocate" className="text-xs text-slate-700 dark:text-slate-350 font-bold cursor-pointer select-none">
                  Willing to relocate for this role (suppresses location mismatches)
                </label>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="h-2"></div>
    </motion.div>
  );
}
