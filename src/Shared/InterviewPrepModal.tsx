import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Brain, Sparkles, ChevronDown, ChevronUp, Loader2, AlertCircle, MessageSquare, CheckCircle2 } from 'lucide-react';
import { Button } from './Button';
import OpenAI from 'openai';
import { checkAiGenerationLimit } from './lib/aiLimiter';
import { PoliteLimitModal } from './components/PoliteLimitModal';

interface InterviewPrepModalProps {
  job: any;
  isOpen: boolean;
  onClose: () => void;
}

interface PrepQuestion {
  category: string;
  question: string;
  tip: string;
}

export function InterviewPrepModal({ job, isOpen, onClose }: InterviewPrepModalProps) {
  const [questions, setQuestions] = useState<PrepQuestion[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');
  const [expandedIdx, setExpandedIdx] = useState<number | null>(null);
  const [generated, setGenerated] = useState(false);
  const [isLimitModalOpen, setIsLimitModalOpen] = useState(false);
  const [limitTimeLeft, setLimitTimeLeft] = useState(0);
  const [limitMessage, setLimitMessage] = useState('');

  const generateQuestions = async () => {
    const limitCheck = checkAiGenerationLimit('interview_prep');
    if (!limitCheck.allowed) {
      setLimitTimeLeft(limitCheck.timeLeftSeconds);
      setLimitMessage(limitCheck.message);
      setIsLimitModalOpen(true);
      return;
    }

    setIsGenerating(true);
    setError('');
    try {
      const viteKey = (import.meta as any).env?.VITE_OPENROUTER_API_KEY;
      if (!viteKey || viteKey === 'undefined') {
        throw new Error('AI service is temporarily unavailable. Please try again later.');
      }

      const openai = new OpenAI({
        baseURL: 'https://securevitae-ai-proxy.veldurthsanjay.workers.dev',
        apiKey: 'secure_proxy_activated',
        dangerouslyAllowBrowser: true,
      });

      const prompt = `Generate 8 targeted interview questions for a "${job?.title || 'Software Engineer'}" role at ${job?.companyName || 'a tech company'}.
${job?.industry ? `Industry: ${job.industry}` : ''}
${job?.requirements ? `Requirements: ${job.requirements.substring(0, 300)}` : ''}

Generate a mix of: behavioral, technical, situational, and role-specific questions.

Return ONLY a raw JSON array. Each item must have keys: category (string: "Behavioral" | "Technical" | "Situational" | "Role-Specific"), question (string), tip (string: a 1-sentence interviewing tip for answering this). Do not include markdown.`;

      const response = await openai.chat.completions.create({
        model: 'google/gemini-2.5-flash',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 1000,
      });

      const content = (response.choices[0].message.content || '').trim()
        .replace(/^```(?:json)?/, '').replace(/```$/, '');
      const parsed: PrepQuestion[] = JSON.parse(content);
      setQuestions(parsed);
      setGenerated(true);
    } catch (err: any) {
      if (err?.status === 402 || err?.message?.includes('402') || err?.message?.includes('credits') || err?.message?.includes('afford')) {
        setLimitTimeLeft(60); // 1 minute cooldown
        setLimitMessage("SecureVitae is currently balancing heavy AI traffic to ensure stable, fast access for all job seekers and recruiters. ☕ Grab a sip of coffee or feel free to craft your details manually to keep your momentum going");
        setIsLimitModalOpen(true);
        return;
      }
      setError(err.message || 'Failed to generate questions. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const categoryColors: Record<string, string> = {
    'Behavioral': 'bg-purple-50 text-purple-700 dark:bg-purple-900/20 dark:text-purple-400',
    'Technical': 'bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400',
    'Situational': 'bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400',
    'Role-Specific': 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400',
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-2xl max-h-[90vh] bg-white dark:bg-slate-900 rounded-2xl shadow-2xl flex flex-col border border-slate-200 dark:border-slate-800"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-5 md:p-6 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center">
                  <Brain size={20} className="text-indigo-600 dark:text-indigo-400" />
                </div>
                <div>
                  <h2 className="text-base md:text-lg font-bold text-slate-900 dark:text-white">AI Interview Prep</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[200px] md:max-w-none">
                    {job?.title} at {job?.companyName || 'the company'}
                  </p>
                </div>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-slate-400 hover:text-slate-600 transition-colors">
                <X size={20} />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-5 md:p-6 space-y-4">
              {!generated && !isGenerating && (
                <div className="text-center py-10">
                  <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center mx-auto mb-4">
                    <Brain size={32} className="text-indigo-500" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Prepare for Your Interview</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto mb-6">
                    Our AI will generate 8 tailored interview questions based on this job's requirements — including behavioral, technical, and role-specific questions.
                  </p>
                  <Button onClick={generateQuestions} className="gap-2">
                    <Sparkles size={16} />
                    Generate Interview Questions
                  </Button>
                </div>
              )}

              {isGenerating && (
                <div className="flex flex-col items-center justify-center py-12 gap-4">
                  <Loader2 size={32} className="text-indigo-500 animate-spin" />
                  <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Analyzing job requirements...</p>
                </div>
              )}

              {error && (
                <div className="flex items-start gap-3 p-4 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/40 rounded-xl">
                  <AlertCircle size={18} className="text-red-500 shrink-0 mt-0.5" />
                  <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                </div>
              )}

              {generated && questions.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle2 size={16} className="text-emerald-500" />
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                      {questions.length} questions generated. Click each to reveal the answer tip.
                    </p>
                  </div>
                  {questions.map((q, idx) => (
                    <div key={idx} className="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
                      <button
                        onClick={() => setExpandedIdx(expandedIdx === idx ? null : idx)}
                        className="w-full flex items-start justify-between gap-3 p-4 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 mt-0.5 ${categoryColors[q.category] || 'bg-slate-100 text-slate-600'}`}>
                            {q.category}
                          </span>
                          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{q.question}</p>
                        </div>
                        {expandedIdx === idx
                          ? <ChevronUp size={16} className="text-slate-400 shrink-0 mt-0.5" />
                          : <ChevronDown size={16} className="text-slate-400 shrink-0 mt-0.5" />}
                      </button>
                      <AnimatePresence>
                        {expandedIdx === idx && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden"
                          >
                            <div className="px-4 pb-4 pt-0 border-t border-slate-100 dark:border-slate-800">
                              <div className="flex gap-2 mt-3 p-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg">
                                <MessageSquare size={14} className="text-indigo-500 shrink-0 mt-0.5" />
                                <p className="text-xs text-indigo-700 dark:text-indigo-300 leading-relaxed"><span className="font-bold">Tip: </span>{q.tip}</p>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  ))}
                  <Button variant="outline" size="sm" onClick={generateQuestions} className="w-full gap-2 mt-2">
                    <Sparkles size={14} />
                    Regenerate Questions
                  </Button>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
      <PoliteLimitModal 
        isOpen={isLimitModalOpen} 
        onClose={() => setIsLimitModalOpen(false)} 
        timeLeftSeconds={limitTimeLeft}
        message={limitMessage}
      />
    </AnimatePresence>
  );
}
