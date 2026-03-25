import React from 'react';
import { Plus, Trash2, Zap, Sparkles } from 'lucide-react';
import { Button } from '../../Shared/Button';
import { Card } from '../../Shared/Card';
import { cn } from '../../Shared/lib/utils';
import { StepProps } from './types';

export const Step3Screening: React.FC<StepProps> = ({ 
  formData, 
  handleInputChange, 
  isGenerating, 
  generateScreeningQuestions 
}) => {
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
        <div className="flex items-center gap-4 w-full sm:w-auto mt-2 sm:mt-0">
          <Button
            size="sm"
            variant="outline"
            onClick={generateScreeningQuestions}
            disabled={isGenerating || !formData.title}
            className="flex-1 sm:flex-none gap-2 rounded-lg px-4 border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400 justify-center"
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
      </div>

      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <h4 className="text-base font-semibold text-slate-900 dark:text-white">Custom Questions</h4>
          <Button variant="outline" size="sm" className="w-full sm:w-auto justify-center gap-2 rounded-xl px-5 py-2 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800" onClick={() => {
            handleInputChange('questions', [...formData.questions, { type: 'Yes/No', text: '', isKnockout: false }]);
          }}>
            <Plus size={16} /> Add Question
          </Button>
        </div>

        {formData.questions.map((q, i) => (
          <Card key={i} className="p-5 border-purple-100 dark:border-slate-700 rounded-lg space-y-4">
            <div className="flex items-center justify-between">
              <select
                value={q.type}
                onChange={e => {
                  const newQs = [...formData.questions];
                  newQs[i].type = e.target.value;
                  handleInputChange('questions', newQs);
                }}
                className="text-sm font-semibold text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800 px-4 py-2 rounded-lg outline-none border border-slate-200 dark:border-slate-700"
              >
                <option>Yes/No</option>
                <option>Multiple Choice</option>
                <option>Short Answer</option>
              </select>
              <button onClick={() => handleInputChange('questions', formData.questions.filter((_, idx) => idx !== i))}>
                <Trash2 size={18} className="text-red-400 hover:text-red-600 transition-colors" />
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
              className="w-full text-base bg-transparent border-b-2 border-slate-200 dark:border-slate-700 pb-2 outline-none focus:border-emerald-500 transition-colors dark:text-slate-200"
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
                className="w-5 h-5 rounded border-slate-300 dark:border-slate-600 text-emerald-600 focus:ring-emerald-500 bg-transparent"
              />
              <label className="text-sm font-medium text-slate-600 dark:text-slate-400">Knockout Question (Auto-reject if answer is wrong)</label>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
