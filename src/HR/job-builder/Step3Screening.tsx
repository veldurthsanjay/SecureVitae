import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Trash2, Zap, Sparkles, Map, ChevronRight } from 'lucide-react';
import { Button } from '../../Shared/Button';
import { Card } from '../../Shared/Card';
import { cn } from '../../Shared/lib/utils';
import { StepProps } from './types';
import { commonInterviewSteps } from './constants';

export const Step3Screening: React.FC<StepProps> = ({ 
  formData, 
  handleInputChange, 
  isGenerating, 
  generateScreeningQuestions 
}) => {
  const [draggedIdx, setDraggedIdx] = React.useState<number | null>(null);

  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIdx(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    if (draggedIdx === null || draggedIdx === targetIndex) return;

    const newSteps = [...(formData.interviewSteps || [])];
    const [draggedItem] = newSteps.splice(draggedIdx, 1);
    newSteps.splice(targetIndex, 0, draggedItem);
    handleInputChange('interviewSteps', newSteps);
    setDraggedIdx(null);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800 rounded-xl">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-emerald-600 rounded-xl flex items-center justify-center text-white shrink-0">
            <Zap size={24} />
          </div>
          <div>
            <h4 className="text-base font-semibold text-slate-900 dark:text-white">AI Screening Assistant</h4>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">Auto-generate smart screening questions</p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1.5 w-full sm:w-auto mt-2 sm:mt-0">
          <div className="flex items-center gap-4 w-full sm:w-auto">
            <Button
              size="sm"
              variant="outline"
              onClick={generateScreeningQuestions}
              disabled={isGenerating || !formData.title}
              className="flex-1 sm:flex-none gap-2 rounded-lg px-4 border-emerald-205 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400 justify-center"
            >
              <Sparkles size={16} className={isGenerating ? "animate-pulse" : ""} />
              {isGenerating ? "Generating..." : "Generate Questions"}
            </Button>
            <button
              onClick={() => handleInputChange('aiScreening', !formData.aiScreening)}
              className={cn(
                "w-14 h-7 rounded-full transition-all relative shadow-inner shrink-0",
                formData.aiScreening ? "bg-emerald-600" : "bg-slate-200 dark:bg-slate-700"
              )}
            >
              <div className={cn(
                "absolute top-1 w-5 h-5 bg-white rounded-full transition-all shadow-md",
                formData.aiScreening ? "right-1" : "left-1"
              )} />
            </button>
          </div>
          <span className={cn(
            "text-[10px] font-bold uppercase tracking-wider",
            formData.aiScreening ? "text-emerald-600 dark:text-emerald-400" : "text-slate-400 dark:text-slate-500"
          )}>
            {formData.aiScreening ? "● Active: Candidates will be screened" : "○ Inactive: Turn on to screen candidates"}
          </span>
        </div>
      </div>

      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <h4 className="text-base font-semibold text-slate-900 dark:text-white">Custom Questions</h4>
          <Button variant="outline" size="sm" className="w-full sm:w-auto justify-center gap-2 rounded-xl px-5 py-2 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800" onClick={() => {
            handleInputChange('questions', [...formData.questions, { type: 'Yes/No', text: '', isKnockout: false }]);
            handleInputChange('aiScreening', true);
          }}>
            <Plus size={16} /> Add Question
          </Button>
        </div>

        <AnimatePresence>
          {formData.questions.map((q, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 15, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -15, scale: 0.98 }}
              transition={{ duration: 0.25, type: 'spring', stiffness: 300, damping: 25 }}
            >
              <Card className="p-5 border-slate-200 dark:border-slate-800 rounded-xl space-y-4 hover:border-emerald-300 dark:hover:border-emerald-900/40 hover:shadow-lg transition-all duration-300 bg-white dark:bg-slate-900/30">
                <div className="flex items-center justify-between">
                  <select
                    value={q.type}
                    onChange={e => {
                      const newQs = [...formData.questions];
                      newQs[i].type = e.target.value;
                      handleInputChange('questions', newQs);
                    }}
                    className="text-sm font-bold text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 px-4 py-2 rounded-lg outline-none border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  >
                    <option>Yes/No</option>
                    <option>Multiple Choice</option>
                    <option>Short Answer</option>
                  </select>
                  <button onClick={() => handleInputChange('questions', formData.questions.filter((_, idx) => idx !== i))}>
                    <Trash2 size={18} className="text-slate-400 hover:text-red-500 transition-colors" />
                  </button>
                </div>
                <input
                  placeholder="Enter your question here..."
                  value={q.text}
                  onChange={e => {
                    const newQs = [...formData.questions];
                    newQs[i].text = e.target.value;
                    handleInputChange('questions', newQs);
                  }}
                  className="w-full text-base bg-transparent border-b-2 border-slate-200 dark:border-slate-700 pb-2 outline-none focus:border-emerald-500 transition-colors dark:text-slate-200 font-medium"
                />
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={q.isKnockout}
                    onChange={e => {
                      const newQs = [...formData.questions];
                      newQs[i].isKnockout = e.target.checked;
                      handleInputChange('questions', newQs);
                    }}
                    className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 text-emerald-600 focus:ring-emerald-500 bg-transparent cursor-pointer"
                  />
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider cursor-pointer select-none">
                    Knockout Question <span className="text-[10px] text-red-500 bg-red-50 dark:bg-red-950/30 px-1.5 py-0.5 rounded-md ml-1 lowercase font-semibold">Auto-reject if answer is wrong</span>
                  </label>
                </div>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="pt-8 border-t border-slate-100 dark:border-slate-800 space-y-6">
        <div className="space-y-1">
          <h4 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <Map size={18} className="text-emerald-500 animate-pulse" />
            Interview Process Roadmap
          </h4>
          <p className="text-sm text-slate-500">Define the sequence of rounds for this position (hold and drag steps to reorder)</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {commonInterviewSteps.map(step => (
            <motion.button
              key={step}
              whileHover={{ scale: 1.05, y: -1 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                const currentSteps = formData.interviewSteps || [];
                if (!currentSteps.includes(step)) {
                  handleInputChange('interviewSteps', [...currentSteps, step]);
                }
              }}
              className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-emerald-500 hover:text-white dark:hover:bg-emerald-600 text-slate-600 dark:text-slate-400 rounded-full text-xs font-bold border border-transparent transition-all shadow-sm flex items-center gap-1"
            >
              + {step}
            </motion.button>
          ))}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-6 pt-4 scrollbar-hide">
          <AnimatePresence>
            {(formData.interviewSteps || []).map((step, idx) => (
              <React.Fragment key={idx}>
                <motion.div 
                  initial={{ opacity: 0, scale: 0.8, x: -20 }}
                  animate={{ opacity: 1, scale: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.8, x: 20 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                  className={cn(
                    "relative group min-w-[140px] cursor-grab active:cursor-grabbing select-none transition-opacity",
                    draggedIdx === idx && "opacity-40"
                  )}
                  draggable={true}
                  onDragStart={(e) => handleDragStart(e, idx)}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, idx)}
                >
                  <div className="p-4 bg-white dark:bg-slate-900 border-2 border-emerald-100 dark:border-emerald-800/50 rounded-2xl text-center shadow-lg relative z-10 transition-all hover:border-emerald-500 hover:-translate-y-1">
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-emerald-600 to-teal-600 text-[10px] text-white px-2.5 py-0.5 rounded-full font-bold shadow-md whitespace-nowrap">
                      Step {idx + 1}
                    </span>
                    <p className="text-xs font-extrabold text-slate-800 dark:text-slate-200 mt-2 truncate">{step}</p>
                    <button 
                      onClick={() => {
                        const newSteps = formData.interviewSteps.filter((_, i) => i !== idx);
                        handleInputChange('interviewSteps', newSteps);
                      }}
                      className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </motion.div>
                {idx < formData.interviewSteps.length - 1 && (
                  <motion.div 
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    className="flex-shrink-0 w-8 flex items-center justify-center origin-left"
                  >
                    <ChevronRight size={16} className="text-emerald-400 dark:text-emerald-600" />
                  </motion.div>
                )}
              </React.Fragment>
            ))}
          </AnimatePresence>
          {(formData.interviewSteps || []).length === 0 && (
            <div className="w-full h-32 flex flex-col items-center justify-center border-2 border-dashed border-slate-100 dark:border-slate-800 rounded-2xl bg-slate-50/50 dark:bg-slate-900/30">
              <span className="text-xs text-slate-400 font-medium">Click buttons above to build the roadmap</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
