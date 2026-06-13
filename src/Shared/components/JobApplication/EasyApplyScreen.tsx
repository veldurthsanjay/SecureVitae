import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, FileText, CheckCircle2, User, Mail, Phone, MapPin, Briefcase, 
  ChevronRight, Brain, AlertCircle, HelpCircle, Edit2, ShieldCheck, HelpCircle as HelpIcon
} from 'lucide-react';
import { Badge } from '../../Badge';
import { Button } from '../../Button';

interface EasyApplyScreenProps {
  job: any;
  engine: any;
  setStep: (step: any) => void;
  onClose: () => void;
}

export function EasyApplyScreen({
  job,
  engine,
  setStep,
  onClose
}: EasyApplyScreenProps) {
  const [showMatchTooltip, setShowMatchTooltip] = useState(false);
  const [validationError, setValidationError] = useState('');

  const screeningQuestions = job.questions || [];

  const handleEasySubmit = () => {
    setValidationError('');

    // Verify all screening questions are answered
    for (let i = 0; i < screeningQuestions.length; i++) {
      const q = screeningQuestions[i];
      if (q.isKnockout && q.type === 'Yes/No' && engine.answers[i] === 'No') {
        engine.handleApply(); // will trigger knockedOut screen
        return;
      }
      if (!(engine.answers[i] || '').trim()) {
        setValidationError(`Please answer the question: "${q.text}"`);
        return;
      }
    }

    // Verify critical fields
    if (!engine.noticePeriod?.trim()) {
      setValidationError("Please specify your Notice Period in the details.");
      return;
    }
    if (!engine.expectedSalary?.trim() || !engine.currentCTC?.trim()) {
      setValidationError("Please specify salary details.");
      return;
    }

    engine.handleApply();
  };

  return (
    <motion.div
      key="easy-apply-screen"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.3 }}
      className="max-w-4xl mx-auto py-3 px-2 sm:px-4"
    >
      {/* Header Banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-emerald-600 via-teal-605 to-emerald-500 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-emerald-500/10 mb-6">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full translate-x-20 -translate-y-20 blur-2xl" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-xs font-bold uppercase tracking-wider mb-2.5">
              <ShieldCheck size={13} className="text-emerald-300" /> Premium Easy Apply
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight">One-Click Application</h2>
            <p className="text-xs sm:text-sm text-emerald-100/90 mt-1 font-medium">
              Your profile is 100% complete. Confirm your details below and apply instantly.
            </p>
          </div>
          <button
            onClick={() => setStep('flow')}
            className="px-5 py-2.5 bg-white text-teal-800 hover:bg-teal-50 transition-colors font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-md border-none cursor-pointer self-start sm:self-auto"
          >
            <Edit2 size={12} /> Edit Details
          </button>
        </div>
      </div>

      {validationError && (
        <div className="mb-5 p-3.5 bg-red-50 dark:bg-red-950/20 border border-red-200/50 dark:border-red-900/30 rounded-2xl flex items-start gap-2.5 text-red-600 dark:text-red-400 text-xs font-bold animate-pulse">
          <AlertCircle size={15} className="shrink-0 mt-0.5" />
          <span>{validationError}</span>
        </div>
      )}

      {/* Main Content Dashboard Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left 2 Columns: Details & Questions */}
        <div className="md:col-span-2 space-y-6">
          
          {/* Candidate Summary Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 rounded-3xl p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
              <User size={13} className="text-emerald-500" /> Candidate Summary
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Full Name</span>
                <p className="text-sm font-extrabold text-slate-800 dark:text-slate-205">{engine.name}</p>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-slate-405 uppercase tracking-wider">Professional Title</span>
                <p className="text-sm font-extrabold text-slate-800 dark:text-slate-205 truncate">
                  {engine.currentJobTitle || 'Professional'}
                </p>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-slate-405 uppercase tracking-wider">Email Address</span>
                <p className="text-sm font-semibold text-slate-850 dark:text-slate-300 flex items-center gap-1">
                  <Mail size={12} className="text-slate-400" /> {engine.user?.email}
                </p>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-slate-405 uppercase tracking-wider">Phone Number</span>
                <p className="text-sm font-semibold text-slate-850 dark:text-slate-300 flex items-center gap-1">
                  <Phone size={12} className="text-slate-400" /> {engine.phone}
                </p>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-slate-405 uppercase tracking-wider">Location Preference</span>
                <p className="text-sm font-semibold text-slate-855 dark:text-slate-300 flex items-center gap-1">
                  <MapPin size={12} className="text-slate-400" /> {engine.location || 'Remote'}
                </p>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-slate-405 uppercase tracking-wider">Notice Period / Mode</span>
                <p className="text-sm font-semibold text-slate-855 dark:text-slate-300">
                  {engine.noticePeriod} Notice • {engine.workModePreference || 'Any Mode'}
                </p>
              </div>
            </div>
          </div>

          {/* Active Resume Capsule */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 rounded-3xl p-5 shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-3 min-w-0">
              <div className="p-2.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-550 shrink-0">
                <FileText size={18} />
              </div>
              <div className="text-left min-w-0">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Active Application Resume</span>
                <p className="text-xs font-black text-slate-800 dark:text-slate-200 truncate mt-0.5">
                  {engine.customResumeFile ? engine.customResumeName : (engine.user?.resume?.resumeFileName || 'Profile Resume.pdf')}
                </p>
              </div>
            </div>
            <span className="bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border border-emerald-100/50 dark:border-emerald-900/20 font-black text-[9px] px-2.5 py-1 rounded-lg shrink-0 uppercase tracking-wider">
              Ready
            </span>
          </div>

          {/* Inline Screening Questions */}
          {screeningQuestions.length > 0 && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 rounded-3xl p-5 shadow-sm space-y-4">
              <div>
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                  <Brain size={14} className="text-emerald-500" /> Screening Questions
                </h3>
                <p className="text-[10px] text-slate-500 font-medium mt-0.5">Confirm mandatory requirements requested by the recruiter.</p>
              </div>

              <div className="space-y-4">
                {screeningQuestions.map((q: any, idx: number) => (
                  <div key={idx} className="space-y-2 p-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-extrabold text-slate-800 dark:text-slate-300">{q.text}</span>
                      {q.isKnockout && <Badge className="bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 border-none text-[8px] uppercase tracking-wider font-extrabold px-1.5 py-0.5 rounded-md">Required</Badge>}
                    </div>

                    {q.type === 'Yes/No' && (
                      <div className="flex gap-3 pt-1">
                        {['Yes', 'No'].map(opt => (
                          <button
                            type="button"
                            key={opt} onClick={() => engine.setAnswers((prev: any) => ({ ...prev, [idx]: opt }))}
                            className={`flex-1 py-2 rounded-xl font-bold text-xs transition-all border-2 cursor-pointer ${engine.answers[idx] === opt
                              ? 'border-emerald-500 bg-emerald-50/20 text-emerald-600 dark:text-emerald-400'
                              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 hover:border-slate-350'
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
                              ? 'border-emerald-500 bg-emerald-50/20 text-emerald-600 dark:text-emerald-400'
                              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 hover:border-slate-350'
                              }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    )}
                    {q.type === 'Short Answer' && (
                      <textarea
                        className="w-full p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-xl text-xs outline-none leading-relaxed"
                        value={engine.answers[idx] || ''}
                        onChange={e => engine.setAnswers((prev: any) => ({ ...prev, [idx]: e.target.value }))}
                        placeholder="Type your response here..."
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right 1 Column: Match Score & Action Submit */}
        <div className="space-y-6">
          {/* Match Score Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 rounded-3xl p-5 shadow-sm text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-teal-500" />
            
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Fit Compatibility</h3>
            
            <div className="relative w-24 h-24 mx-auto mb-4 flex items-center justify-center">
              <svg className="w-24 h-24 transform -rotate-90">
                <circle cx="48" cy="48" r="42" strokeWidth="6" className="stroke-slate-100 dark:stroke-slate-800/60" fill="transparent" />
                <motion.circle
                  cx="48"
                  cy="48"
                  r="42"
                  strokeWidth="6"
                  className="stroke-emerald-500 dark:stroke-emerald-400"
                  initial={{ strokeDashoffset: 2 * Math.PI * 42 }}
                  animate={{ strokeDashoffset: 2 * Math.PI * 42 * (1 - engine.matchScore / 100) }}
                  transition={{ duration: 1.2, ease: "easeOut" }}
                  strokeDasharray={2 * Math.PI * 42}
                  fill="transparent"
                  strokeLinecap="round"
                />
              </svg>
              
              <div className="absolute flex flex-col items-center justify-center">
                <span className="text-xl font-black text-slate-900 dark:text-white leading-none">{engine.matchScore}%</span>
                <span className="text-[8px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest mt-0.5">Match</span>
              </div>
              
              <button
                type="button"
                onClick={() => setShowMatchTooltip(!showMatchTooltip)}
                className="absolute top-0 right-0 p-1.5 rounded-full bg-white dark:bg-slate-800 shadow-md border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-emerald-500 transition-colors cursor-pointer"
                aria-label="Match breakdown details"
              >
                <HelpIcon size={11} />
              </button>
            </div>

            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 px-2 leading-relaxed">
              Your profile strong factors: skills keywords, notice period availability, and work mode matching.
            </p>

            <AnimatePresence>
              {showMatchTooltip && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="absolute inset-0 bg-white/95 dark:bg-slate-900/95 p-4 rounded-3xl flex flex-col justify-center text-left border border-slate-200 dark:border-slate-800 z-10"
                >
                  <div className="flex items-center justify-between pb-1.5 border-b border-slate-100 dark:border-slate-800 mb-2">
                    <h4 className="text-[9px] font-black text-slate-800 dark:text-white uppercase tracking-wider flex items-center gap-1">
                      <Brain size={11} className="text-emerald-500" /> Match weights
                    </h4>
                    <button
                      type="button"
                      onClick={() => setShowMatchTooltip(false)}
                      className="p-0.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"
                    >
                      <X size={10} />
                    </button>
                  </div>
                  <div className="space-y-1.5 text-[9px] font-bold text-slate-600 dark:text-slate-405 leading-normal">
                    <div className="flex justify-between">
                      <span>Skills Match</span>
                      <span className="text-emerald-500">40%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Experience Fit</span>
                      <span className="text-emerald-505">30%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Title Relevance</span>
                      <span className="text-emerald-505">20%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Screening Quality</span>
                      <span className="text-emerald-505">10%</span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Submit Actions */}
          <div className="space-y-3">
            <motion.button
              whileHover={{ scale: 1.01, y: -0.5 }}
              whileTap={{ scale: 0.99 }}
              onClick={handleEasySubmit}
              disabled={engine.isApplying}
              className="w-full flex items-center justify-center gap-2 px-6 py-4 rounded-2xl transition-all cursor-pointer font-black text-sm tracking-wide bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white border-none shadow-xl shadow-emerald-500/10"
            >
              {engine.isApplying ? 'Applying...' : 'Submit Application'}
              <ChevronRight size={16} />
            </motion.button>

            <button
              onClick={() => setStep('flow')}
              className="w-full py-3 bg-slate-50 hover:bg-slate-100 dark:bg-slate-900/60 dark:hover:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl font-bold text-xs text-slate-600 dark:text-slate-400 transition-all cursor-pointer"
            >
              Modify Details & Apply
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
