import React from 'react';
import { motion } from 'motion/react';
import { X, Brain, TriangleAlert } from 'lucide-react';
import { Badge } from '../../Badge';
import { Button } from '../../Button';

interface ScreeningPopScreenProps {
  job: any;
  engine: any;
  onApplyClick: () => void;
  onClose: () => void;
}

export const ScreeningPopScreen: React.FC<ScreeningPopScreenProps> = ({
  job,
  engine,
  onApplyClick,
  onClose
}) => {
  return (
    <motion.div
      key="screening-pop-screen"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      className="min-h-full flex flex-col items-center justify-center py-4 w-full"
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/85 rounded-[2rem] p-4 pt-3 pb-4 sm:p-6 sm:pt-4 sm:pb-5 shadow-2xl w-full max-w-3xl text-left relative overflow-hidden group my-auto z-10">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-505 via-teal-505 to-emerald-505" />

        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 hover:bg-white hover:text-slate-950 dark:hover:bg-white dark:hover:text-slate-950 rounded-full transition-colors text-slate-400 hover:text-slate-655 cursor-pointer bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm border border-slate-200/60 dark:border-slate-855 shadow-sm z-20"
        >
          <X size={12} />
        </button>

        <div className="mb-3 pb-1.5 border-b border-slate-100 dark:border-slate-800/80">
          <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Brain size={16} className="text-emerald-550" /> Screening Question
          </h3>
        </div>

        {engine.error && !engine.error.includes("Please answer the mandatory screening question") && (
          <div className="mb-3.5 p-2.5 bg-red-50 dark:bg-red-950/30 border border-red-105 dark:border-red-900/30 rounded-xl flex items-start gap-2 text-red-655 dark:text-red-405 text-[10px] font-semibold">
            <TriangleAlert size={12} className="shrink-0 mt-0.5" />
            <span>{engine.error}</span>
          </div>
        )}

        <div className="space-y-3 max-h-[300px] sm:max-h-[380px] overflow-y-auto pr-1 custom-scrollbar mb-4">
          {engine.isNoticeMissing && (
            <div className="space-y-1 p-2.5 bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-xl">
              <label className="block text-[8px] font-black uppercase text-slate-500 tracking-wider">Notice Period</label>
              <select
                className="w-full px-2 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-lg text-xs outline-none cursor-pointer"
                value={engine.noticePeriod}
                onChange={e => engine.setNoticePeriod(e.target.value)}
              >
                <option value="">Select Notice Period</option>
                <option>Immediate</option>
                <option>15 Days</option>
                <option>30 Days</option>
                <option>60 Days</option>
                <option>90 Days</option>
              </select>
            </div>
          )}

          {engine.isSalaryMissing && (
            <div className="space-y-2 p-2.5 bg-slate-50 dark:bg-slate-955 border border-slate-202 dark:border-slate-800 rounded-xl">
              <label className="block text-[8px] font-black uppercase text-slate-500 tracking-wider">Salary CTC (LPA)</label>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[7.5px] font-bold uppercase text-slate-400 mb-0.5">Current CTC</label>
                  <div className="relative flex items-center">
                    <span className="absolute left-2 text-xs text-slate-400 font-semibold">₹</span>
                    <input className="w-full pl-5 pr-7 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-md text-xs outline-none" type="number" value={engine.currentCTC} onChange={e => engine.setCurrentCTC(e.target.value)} onWheel={(e) => e.currentTarget.blur()} placeholder="e.g. 8" />
                    <span className="absolute right-2 text-[8px] text-slate-400 font-bold">LPA</span>
                  </div>
                </div>
                <div>
                  <label className="block text-[7.5px] font-bold uppercase text-slate-400 mb-0.5">Expected CTC</label>
                  <div className="relative flex items-center">
                    <span className="absolute left-2 text-xs text-slate-400 font-semibold">₹</span>
                    <input className="w-full pl-5 pr-7 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-md text-xs outline-none" type="number" value={engine.expectedSalary} onChange={e => engine.setExpectedSalary(e.target.value)} onWheel={(e) => e.currentTarget.blur()} placeholder="e.g. 12" />
                    <span className="absolute right-2 text-[8px] text-slate-400 font-bold">LPA</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {job.questions && job.questions.map((q: any, idx: number) => {
            const isQuestionPending = !(engine.answers[idx] || '').trim();
            if (!isQuestionPending) return null;

            return (
              <div key={idx} className="space-y-1.5 p-2.5 bg-slate-55 dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-xl">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[11px] font-bold text-slate-800 dark:text-slate-300">{q.text}</span>
                  {q.isKnockout && <Badge className="bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-400 border-none text-[7.5px] uppercase tracking-wider font-extrabold px-1.5 py-0.5 rounded-md">Required</Badge>}
                </div>

                {q.type === 'Yes/No' && (
                  <div className="flex gap-2 pt-0.5">
                    {['Yes', 'No'].map(opt => (
                      <button
                        type="button"
                        key={opt} onClick={() => engine.setAnswers((prev: any) => ({ ...prev, [idx]: opt }))}
                        className={`flex-1 py-1.5 rounded-lg font-bold text-[11px] transition-all border cursor-pointer ${engine.answers[idx] === opt
                          ? 'border-emerald-500 bg-emerald-50/20 text-emerald-600 dark:text-emerald-400'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-505 hover:border-slate-350'
                          }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                )}
                {q.type === 'Multiple Choice' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-0.5">
                    {q.options?.map((opt: string) => (
                      <button
                        type="button"
                        key={opt} onClick={() => engine.setAnswers((prev: any) => ({ ...prev, [idx]: opt }))}
                        className={`p-2 text-left rounded-lg font-semibold text-[10px] transition-all border cursor-pointer ${engine.answers[idx] === opt
                          ? 'border-emerald-500 bg-emerald-50/20 text-emerald-600 dark:text-emerald-400'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-505 hover:border-slate-350'
                          }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                )}
                {q.type === 'Short Answer' && (
                  <textarea
                    className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-202 dark:border-slate-800 text-slate-900 dark:text-white rounded-lg text-xs outline-none"
                    value={engine.answers[idx] || ''}
                    onChange={e => engine.setAnswers((prev: any) => ({ ...prev, [idx]: e.target.value }))}
                    placeholder="Type your response..."
                  />
                )}
              </div>
            );
          })}
        </div>

        <div className="flex gap-3">
          <Button onClick={onApplyClick} disabled={engine.isApplying} className="flex-1 py-3 font-bold">
            {engine.isApplying ? 'Applying...' : 'Apply Now'}
          </Button>
        </div>
      </div>
    </motion.div>
  );
};
