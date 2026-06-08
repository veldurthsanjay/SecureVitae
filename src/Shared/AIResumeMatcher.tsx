import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Brain, CheckCircle2, AlertCircle, Loader2, Target, TrendingUp, Info } from 'lucide-react';
import { Button } from './Button';
import OpenAI from 'openai';
import { extractFeatures, calculateCosineSimilarity } from './lib/mlEngine';

interface AIResumeMatcherProps {
  user: any;
  job: any;
}

interface MatchResult {
  score: number;
  matchingSkills: string[];
  missingSkills: string[];
  improvementTips: string[];
  summary: string;
}

export function AIResumeMatcher({ user, job }: AIResumeMatcherProps) {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<MatchResult | null>(null);
  const [error, setError] = useState('');

  // ── Phase 35: Real-time ML Quick Match ─────────────────────────────────────
  const userFeatures = extractFeatures([
    user?.headline || '',
    user?.resume?.summary || '',
    ...(user?.resume?.skills || [])
  ]);
  const jobFeatures = extractFeatures([
    job?.title || '',
    job?.description || '',
    job?.requirements || '',
    ...(job?.skills || [])
  ]);
  const quickMatchScore = calculateCosineSimilarity(userFeatures, jobFeatures);

  const analyzeMatch = async () => {
    setIsAnalyzing(true);
    setError('');
    try {
      const viteKey = (import.meta as any).env?.VITE_OPENROUTER_API_KEY;
      if (!viteKey || viteKey === 'undefined') {
        throw new Error('AI service is temporarily unavailable. Please try again later.');
      }

      const openai = new OpenAI({
        baseURL: 'https://openrouter.ai/api/v1',
        apiKey: viteKey,
        dangerouslyAllowBrowser: true,
      });

      const userProfile = {
        name: user?.name,
        headline: user?.headline,
        summary: user?.resume?.summary,
        skills: user?.resume?.skills || [],
        experience: user?.resume?.experience || [],
        education: user?.resume?.education || [],
      };

      const jobDetails = {
        title: job?.title,
        company: job?.companyName,
        description: job?.description,
        requirements: job?.requirements,
        skills: job?.requiredSkills || [],
      };

      const prompt = `Act as an expert technical recruiter. Analyze the match between this Job Seeker and this Job Posting.
      
      JOB SEEKER PROFILE:
      ${JSON.stringify(userProfile)}
      
      JOB POSTING:
      ${JSON.stringify(jobDetails)}
      
      Return a JSON object with:
      - score: number (0-100)
      - matchingSkills: string[] (skills found in both)
      - missingSkills: string[] (skills required by job but missing in seeker)
      - improvementTips: string[] (3 specific tips to improve profile/resume for this job)
      - summary: string (2-sentence professional summary of the match)
      
      Return ONLY raw JSON. No markdown.`;

      const response = await openai.chat.completions.create({
        model: 'google/gemini-2.5-flash',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 1000,
      });

      const content = (response.choices[0].message.content || '').trim()
        .replace(/^```(?:json)?/, '').replace(/```$/, '');
      const parsed: MatchResult = JSON.parse(content);
      setResult(parsed);
    } catch (err: any) {
      setError(err.message || 'Failed to analyze match.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (!user?.resume?.resumeFileName && (user?.resume?.skills?.length || 0) === 0) {
    return (
      <div className="p-4 bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-900/30 rounded-xl flex items-start gap-3 mt-6">
        <AlertCircle size={18} className="text-amber-600 shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-bold text-amber-800 dark:text-amber-400">Profile Incomplete</p>
          <p className="text-xs text-amber-700 dark:text-amber-500 mt-1">Please add your skills and summary to your profile to enable AI Match Analysis.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-8 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Brain size={20} className="text-indigo-600 dark:text-indigo-400" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">AI Match Score</h3>
        </div>
        {!result && !isAnalyzing && (
          <div className="flex items-center gap-4">
            {quickMatchScore > 0 && (
              <div className="flex items-center gap-1.5 px-3 py-1 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-100 dark:border-slate-700">
                <Target size={14} className="text-emerald-500" />
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300">{Math.round(quickMatchScore * 100)}% Quick Match</span>
              </div>
            )}
            <Button 
              size="sm" 
              onClick={analyzeMatch}
              className="gap-2 bg-gradient-to-r from-indigo-600 to-emerald-600 border-none hover:shadow-lg hover:grow"
            >
              <Sparkles size={14} /> Analyze Match
            </Button>
          </div>
        )}
      </div>

      <AnimatePresence mode="wait">
        {isAnalyzing && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-8 bg-slate-50 dark:bg-slate-800/50 rounded-2xl flex flex-col items-center justify-center text-center gap-4"
          >
            <div className="relative">
              <Loader2 size={40} className="text-indigo-500 animate-spin" />
              <Sparkles size={20} className="text-emerald-500 absolute -top-1 -right-1 animate-pulse" />
            </div>
            <div>
              <p className="font-bold text-slate-900 dark:text-white">Analyzing Match...</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Comparing your skills with {job?.title} requirements</p>
            </div>
          </motion.div>
        )}

        {error && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/40 rounded-xl flex items-start gap-3"
          >
            <AlertCircle size={18} className="text-red-500 shrink-0 mt-0.5" />
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          </motion.div>
        )}

        {result && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Score Card */}
              <div className="p-6 bg-gradient-to-br from-indigo-50 to-emerald-50 dark:from-indigo-900/20 dark:to-emerald-900/20 border border-indigo-100/50 dark:border-indigo-800/30 rounded-2xl flex flex-col items-center justify-center text-center">
                <div className="relative w-24 h-24 mb-3">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle
                      cx="48" cy="48" r="40"
                      stroke="currentColor" strokeWidth="8" fill="transparent"
                      className="text-slate-200 dark:text-slate-800"
                    />
                    <circle
                      cx="48" cy="48" r="40"
                      stroke="currentColor" strokeWidth="8" fill="transparent"
                      strokeDasharray={251.2}
                      strokeDashoffset={251.2 * (1 - result.score / 100)}
                      className="text-emerald-500 transition-all duration-1000"
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-2xl font-black text-slate-900 dark:text-white">{result.score}%</span>
                    <span className="text-[10px] uppercase font-bold text-slate-500 tracking-tighter">Match</span>
                  </div>
                </div>
                <p className="text-xs font-medium text-slate-600 dark:text-slate-400 leading-relaxed max-w-xs">
                  {result.summary}
                </p>
              </div>

              {/* Skills Analysis */}
              <div className="p-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl space-y-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle2 size={14} className="text-emerald-500" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Matching Skills</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {result.matchingSkills.map(s => (
                      <span key={s} className="px-2 py-1 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-[10px] font-bold rounded-lg border border-emerald-100 dark:border-emerald-800/50 capitalize">
                        {s}
                      </span>
                    ))}
                    {result.matchingSkills.length === 0 && <span className="text-[10px] text-slate-400 italic">None found</span>}
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <AlertCircle size={14} className="text-orange-500" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Missing Key Skills</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {result.missingSkills.map(s => (
                      <span key={s} className="px-2 py-1 bg-orange-50 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 text-[10px] font-bold rounded-lg border border-orange-100 dark:border-orange-800/50 capitalize">
                        {s}
                      </span>
                    ))}
                    {result.missingSkills.length === 0 && <span className="text-[10px] text-slate-400 italic">Perfect match!</span>}
                  </div>
                </div>
              </div>
            </div>

            {/* Improvement Tips */}
            <div className="p-5 bg-blue-50/50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/30 rounded-2xl">
              <div className="flex items-center gap-2 mb-3">
                <Target size={16} className="text-blue-600" />
                <span className="text-xs font-bold text-slate-900 dark:text-white">AI Strategy for Success</span>
              </div>
              <ul className="space-y-2">
                {result.improvementTips.map((tip, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0" />
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-normal">{tip}</p>
                  </li>
                ))}
              </ul>
            </div>
            
            <div className="flex justify-center pt-2">
               <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setResult(null)}
                className="text-[10px] h-8"
              >
                Re-analyze
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
