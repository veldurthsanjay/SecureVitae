import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, BookOpen, Command, Cpu, RefreshCw, Check, ArrowRight, Lightbulb, Zap, CheckCircle2 } from 'lucide-react';
import { Button } from '../../Shared/Button';
import { JobFormData } from './types';
import { ROLES_TEMPLATES } from './constants';

interface AICopilotSidebarProps {
  currentStep: number;
  formData: JobFormData;
  onApplyTemplate: (templateData: Partial<JobFormData>) => void;
  onQuickCommand: (field: keyof JobFormData, value: any) => void;
  isGenerating: boolean;
  onStartAIGenerate: () => void;
}

export function AICopilotSidebar({
  currentStep,
  formData,
  onApplyTemplate,
  onQuickCommand,
  isGenerating,
  onStartAIGenerate,
}: AICopilotSidebarProps) {
  const [activeTab, setActiveTab] = useState<'copilot' | 'templates'>('copilot');
  const [copiedTemplate, setCopiedTemplate] = useState<string | null>(null);

  const handleTemplateClick = (key: string, data: any) => {
    onApplyTemplate(data);
    setCopiedTemplate(key);
    setTimeout(() => setCopiedTemplate(null), 3000);
  };

  const getStepTips = () => {
    switch (currentStep) {
      case 1:
        return [
          { text: "Target experience min/max keeps the applicant list clean and filters unqualified candidates.", type: "tip" },
          { text: "Hybrid and Remote options attract up to 3x more talent compared to purely On-site roles.", type: "stat" },
          { text: "Highlighting a specific Department and Industry helps index the job in standard category searches.", type: "tip" }
        ];
      case 2:
        return [
          { text: "Define at least 4 core skills to enable accurate AI candidate matching.", type: "tip" },
          { text: "Select target graduation batches to filter qualified college cohorts.", type: "new" },
          { text: "Specify education levels clearly; 72% of applicants check this first to avoid mismatch rejections.", type: "stat" },
          { text: "Day shift and flexible shift timings reduce candidate drop-off during scheduling by 25%.", type: "tip" }
        ];
      case 3:
        return [
          { text: "Use knockout questions to automatically filter unqualified profiles.", type: "tip" },
          { text: "Enable AI screening to pre-evaluate candidate match scores and save up to 10 hours per week.", type: "stat" },
          { text: "Adding 2-3 specific behavioral questions filters candidates who are truly interested in the role.", type: "tip" },
          { text: "Set custom passing criteria to automatically flag top-tier applicants.", type: "new" }
        ];
      case 4:
        return [
          { text: "Adding a company website boosts application rates by 35%.", type: "stat" },
          { text: "AI-generated descriptions increase visibility by containing rich keywords.", type: "tip" },
          { text: "Keep responsibilities concise (5-8 bullet points is optimal for mobile readability).", type: "stat" },
          { text: "Introduce your company's core values to boost alignment with inbound applicants.", type: "tip" }
        ];
      case 5:
        return [
          { text: "Top candidates look for Health Insurance and Work from Home perks.", type: "stat" },
          { text: "Set a clear deadline to create urgency for job seekers.", type: "tip" },
          { text: "Adding 3 or more benefits increases your job's application conversion rate by 18%.", type: "stat" },
          { text: "Urgent jobs receive high-priority badge listings on the candidate feed.", type: "new" }
        ];
      default:
        return [
          { text: "Review all details carefully. The draft will be saved securely upon clicking publish.", type: "tip" },
          { text: "Ensure the interview stages are accurately mapped out so candidates know what to expect.", type: "tip" }
        ];
    }
  };

  return (
    <div className="h-full flex flex-col bg-transparent w-full min-h-0">
      {/* Header */}
      <div className="py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <div className="w-9 h-9 bg-emerald-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-emerald-500/10">
              <Cpu size={18} className="animate-pulse" />
            </div>
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white dark:border-slate-900 rounded-full" />
          </div>
          <div>
            <h3 className="font-extrabold text-sm text-slate-800 dark:text-white uppercase tracking-wider">SecureAI</h3>
            <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">Active Listening</p>
          </div>
        </div>
        <div className="flex gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl relative">
          <button
            onClick={() => setActiveTab('copilot')}
            className={`px-3 py-1.5 rounded-lg text-xs font-black relative flex items-center gap-1 z-10 transition-colors duration-200 ${
              activeTab === 'copilot'
                ? 'text-slate-900 dark:text-white'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
            }`}
          >
            {activeTab === 'copilot' && (
              <motion.span
                layoutId="activeTabPill"
                className="absolute inset-0 bg-white dark:bg-slate-900 rounded-lg shadow-sm z-[-1]"
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              />
            )}
            <Command size={12} />
            SecureAI
          </button>
          <button
            onClick={() => setActiveTab('templates')}
            className={`px-3 py-1.5 rounded-lg text-xs font-black relative flex items-center gap-1 z-10 transition-colors duration-200 ${
              activeTab === 'templates'
                ? 'text-slate-900 dark:text-white'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
            }`}
          >
            {activeTab === 'templates' && (
              <motion.span
                layoutId="activeTabPill"
                className="absolute inset-0 bg-white dark:bg-slate-900 rounded-lg shadow-sm z-[-1]"
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              />
            )}
            <BookOpen size={12} />
            Templates
          </button>
        </div>
      </div>

      {/* Main Content Areas */}
      <div className="flex-1 overflow-y-auto py-5 pr-2 space-y-6 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800 scrollbar-track-transparent">
        <AnimatePresence mode="wait">
          {activeTab === 'copilot' ? (
            <motion.div
              key="copilot-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              {/* Dynamic Suggestions based on active step */}
              <div className="space-y-3">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
                  <Lightbulb size={12} className="text-amber-500" />
                  Recommendations for Step {currentStep}
                </p>
                <div className="space-y-2.5">
                  {getStepTips().map((tip, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 bg-emerald-50/40 dark:bg-emerald-950/10 border border-emerald-100/50 dark:border-emerald-900/20 rounded-2xl flex items-start gap-2.5"
                    >
                      <Zap size={14} className="text-emerald-500 shrink-0 mt-0.5" />
                      <p className="text-[11px] font-medium text-slate-600 dark:text-slate-300 leading-relaxed">
                        {tip.text}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Center - Quick Commands */}
              <div className="space-y-3">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
                  <Zap size={12} className="text-emerald-500" />
                  Quick Commands
                </p>
                <div className="flex flex-wrap gap-2">
                  {currentStep === 1 && (
                    <>
                      <button
                        onClick={() => {
                          onQuickCommand('workMode', 'Remote');
                          onQuickCommand('city', 'Remote / Work from Home');
                        }}
                        className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 text-xs font-bold border border-slate-100 dark:border-slate-800 hover:border-emerald-200 rounded-xl transition-all"
                      >
                        🏠 Make it Remote
                      </button>
                      <button
                        onClick={() => {
                          onQuickCommand('workMode', 'Hybrid');
                        }}
                        className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 text-xs font-bold border border-slate-100 dark:border-slate-800 hover:border-emerald-200 rounded-xl transition-all"
                      >
                        🏢 Make it Hybrid
                      </button>
                      <button
                        onClick={() => {
                          onQuickCommand('isUrgent', true);
                        }}
                        className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 text-xs font-bold border border-slate-100 dark:border-slate-800 hover:border-emerald-200 rounded-xl transition-all"
                      >
                        🔥 Flag as Urgent
                      </button>
                      <button
                        onClick={() => {
                          onQuickCommand('salaryCurrency', 'INR (₹)');
                          onQuickCommand('salaryMin', '12');
                          onQuickCommand('salaryMax', '24');
                        }}
                        className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 text-xs font-bold border border-slate-100 dark:border-slate-800 hover:border-emerald-200 rounded-xl transition-all"
                      >
                        💰 Budget ₹12-24LPA
                      </button>
                      <button
                        onClick={() => {
                          onQuickCommand('experienceLevel', '0-1 Year');
                          onQuickCommand('experienceMin', '0');
                          onQuickCommand('experienceMax', '1');
                        }}
                        className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 text-xs font-bold border border-slate-100 dark:border-slate-800 hover:border-emerald-200 rounded-xl transition-all"
                      >
                        👶 Entry Level (0-1 Yrs)
                      </button>
                      <button
                        onClick={() => {
                          onQuickCommand('experienceLevel', '5-8 Years');
                          onQuickCommand('experienceMin', '5');
                          onQuickCommand('experienceMax', '8');
                        }}
                        className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 text-xs font-bold border border-slate-100 dark:border-slate-800 hover:border-emerald-200 rounded-xl transition-all"
                      >
                        🧓 Senior Level (5-8 Yrs)
                      </button>
                    </>
                  )}

                  {currentStep === 2 && (
                    <>
                      <button
                        onClick={() => {
                          onQuickCommand('shiftTiming', 'Day Shift');
                        }}
                        className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 text-xs font-bold border border-slate-100 dark:border-slate-800 hover:border-emerald-200 rounded-xl transition-all"
                      >
                        ☀️ Shift: Day Shift
                      </button>
                      <button
                        onClick={() => {
                          onQuickCommand('shiftTiming', 'Night Shift');
                        }}
                        className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 text-xs font-bold border border-slate-100 dark:border-slate-800 hover:border-emerald-200 rounded-xl transition-all"
                      >
                        🌙 Shift: Night Shift
                      </button>
                      <button
                        onClick={() => {
                          onQuickCommand('education', ['B.Tech/B.E.', 'MCA']);
                        }}
                        className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 text-xs font-bold border border-slate-100 dark:border-slate-800 hover:border-emerald-200 rounded-xl transition-all"
                      >
                        🎓 Require B.Tech/MCA
                      </button>
                      <button
                        onClick={() => {
                          onQuickCommand('noticePeriod', 'Immediately');
                        }}
                        className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 text-xs font-bold border border-slate-100 dark:border-slate-800 hover:border-emerald-200 rounded-xl transition-all"
                      >
                        ⚡ Joining: Immediate
                      </button>
                      <button
                        onClick={() => {
                          const current = new Date().getFullYear();
                          const batchList = [
                            (current - 2).toString(),
                            (current - 1).toString(),
                            current.toString()
                          ];
                          onQuickCommand('targetGraduationYears', batchList);
                        }}
                        className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 text-xs font-bold border border-slate-100 dark:border-slate-800 hover:border-emerald-200 rounded-xl transition-all"
                      >
                        🎓 Target {(() => {
                          const current = new Date().getFullYear();
                          const y1 = (current - 2).toString().slice(-2);
                          const y2 = (current - 1).toString().slice(-2);
                          const y3 = current.toString().slice(-2);
                          return `${y1}/${y2}/${y3}`;
                        })()} batches
                      </button>
                    </>
                  )}

                  {currentStep === 3 && (
                    <>
                      <button
                        onClick={() => {
                          onQuickCommand('aiScreening', true);
                        }}
                        className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 text-xs font-bold border border-slate-100 dark:border-slate-800 hover:border-emerald-200 rounded-xl transition-all"
                      >
                        🤖 Enable AI Screening
                      </button>
                      <button
                        onClick={() => {
                          const customQuestions = [
                            { text: 'Do you have relevant experience in the core technologies mentioned?', type: 'Yes/No', isKnockout: true },
                            { text: 'What is your current notice period?', type: 'Text', isKnockout: false }
                          ];
                          onQuickCommand('questions', customQuestions);
                        }}
                        className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 text-xs font-bold border border-slate-100 dark:border-slate-800 hover:border-emerald-200 rounded-xl transition-all"
                      >
                        ❓ Add Standard Questions
                      </button>
                    </>
                  )}

                  {currentStep === 4 && (
                    <>
                      <button
                        onClick={() => {
                          onQuickCommand('aboutCompany', 'We are a fast-growing tech team focusing on building secure, scalable, and modern AI platforms.');
                        }}
                        className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 text-xs font-bold border border-slate-100 dark:border-slate-800 hover:border-emerald-200 rounded-xl transition-all"
                      >
                        🏢 Populate About Company
                      </button>
                    </>
                  )}

                  {currentStep === 5 && (
                    <>
                      <button
                        onClick={() => {
                          onQuickCommand('benefits', ['Health Insurance', 'Paid Time Off', 'Flexible Hours']);
                        }}
                        className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 text-xs font-bold border border-slate-100 dark:border-slate-800 hover:border-emerald-200 rounded-xl transition-all"
                      >
                        🏥 Standard Benefits
                      </button>
                      <button
                        onClick={() => {
                          onQuickCommand('contactMethod', 'Platform');
                        }}
                        className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 text-xs font-bold border border-slate-100 dark:border-slate-800 hover:border-emerald-200 rounded-xl transition-all"
                      >
                        📧 Contact via Platform
                      </button>
                    </>
                  )}

                  {currentStep > 5 && (
                    <p className="text-xs italic text-slate-400 dark:text-slate-500">
                      No quick commands needed for review.
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="templates-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
                Apply Pre-configured templates
              </p>
              <div className="grid grid-cols-1 gap-3">
                {Object.entries(ROLES_TEMPLATES).map(([key, item]: [string, any]) => (
                  <button
                    key={key}
                    onClick={() => handleTemplateClick(key, item)}
                    className="p-4 bg-slate-50/50 dark:bg-slate-800/30 hover:bg-emerald-50/20 dark:hover:bg-emerald-950/10 border border-slate-100 dark:border-slate-800 hover:border-emerald-500/30 rounded-2xl transition-all text-left flex items-center justify-between group"
                  >
                    <div>
                      <h4 className="font-extrabold text-xs text-slate-800 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                        {item.title}
                      </h4>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">
                        {item.department} • {item.experienceLevel} • {item.requiredSkills?.slice(0, 3).join(', ')}...
                      </p>
                    </div>
                    <div className="w-8 h-8 rounded-xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-800 flex items-center justify-center text-slate-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 group-hover:border-emerald-200 shadow-sm shrink-0">
                      {copiedTemplate === key ? <CheckCircle2 size={16} className="text-emerald-500" /> : <ArrowRight size={14} />}
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
