import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, BookOpen, Cpu, ArrowRight, CheckCircle2, Send, Bot, User, Loader2 } from 'lucide-react';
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

interface Message {
  role: 'user' | 'assistant';
  content: string;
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
  
  // Chat States
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: `Hello! I'm SecureAI, your recruitment copilot. I can see you're drafting a **${formData.title || 'new role'}** job posting. Ask me anything to help refine the requirements, draft descriptions, or suggest screening questions!`
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleTemplateClick = (key: string, data: any) => {
    onApplyTemplate(data);
    setCopiedTemplate(key);
    setTimeout(() => setCopiedTemplate(null), 3000);
    
    // Update AI Assistant context when template is applied
    setMessages(prev => [
      ...prev,
      {
        role: 'assistant',
        content: `Applied the **${data.title}** template! Let me know if you want me to write a job description or screening questions for this configuration.`
      }
    ]);
  };

  const getLocalAIResponse = (userQuery: string): string => {
    const query = userQuery.toLowerCase();
    const title = formData.title || "the role";
    const dept = formData.department || "Engineering";
    const mode = formData.workMode || "Remote/Hybrid";
    
    if (query.includes('question') || query.includes('screening') || query.includes('knockout')) {
      return `### 📋 Suggested Screening Questions for **${title}** (${dept}):

1. **Yes/No:** Do you have at least 2 years of professional experience in this stack? *(Knockout)*
2. **Multiple Choice:** What is your proficiency with core backend/frontend frameworks?
   * A) Expert (3+ years)
   * B) Intermediate (1-2 years)
   * C) Beginner (<1 year)
3. **Short Answer:** Briefly describe a complex feature or system you built recently.`;
    }
    
    if (query.includes('description') || query.includes('about') || query.includes('write') || query.includes('responsibilities') || query.includes('draft')) {
      return `### 📝 Suggested Job Description for **${title}** (${dept}):

**Role Overview:**
We are looking for a skilled **${title}** to join our team. You will be responsible for developing high-quality applications, collaborating with product designers, and ensuring system performance.

**Key Responsibilities:**
* Design, build, and maintain efficient, reusable, and reliable code.
* Collaborate with cross-functional teams to define and ship new features.
* Identify bottlenecks and bugs, and devise solutions to mitigate these issues.
* Help maintain code quality, organization, and automatization.`;
    }
    
    if (query.includes('remote') || query.includes('hybrid') || query.includes('onsite') || query.includes('work mode')) {
      return `### 🏠 Work Mode Guidance for **${title}**:

Currently, your job is configured as **${mode}**. 
* **Hybrid Tip:** Requiring 2 days in-office and 3 days remote is the sweet spot that attracts the most candidate sign-ups in tech.
* **Remote Tip:** Make sure to clarify timezone requirements (e.g., IST overlap) and communication norms in the description.`;
    }

    if (query.includes('salary') || query.includes('lpa') || query.includes('budget') || query.includes('benchmark')) {
      const salMin = formData.salaryMin || '12';
      const salMax = formData.salaryMax || '24';
      const currency = formData.salaryCurrency || 'INR (₹)';
      return `### 💰 Salary & Compensation Benchmark:

Your budget is set to **${salMin} - ${salMax} ${currency} LPA**.
* For a **${title}**, this is **highly competitive** and ranks in the top 20% of job listings, which should drive high applicant volume.
* We recommend highlighting this transparently to increase application conversion rate by up to 35%.`;
    }

    if (query.includes('notice') || query.includes('join')) {
      return `### ⚡ Notice Period Recommendation:

* Tech candidates with a **<30 days** notice period have a **4x higher onboarding rate**.
* Consider enabling buyout options or offering joining bonuses if you need immediate joiners.`;
    }

    if (query.includes('skill') || query.includes('tech') || query.includes('stack')) {
      const skills = formData.requiredSkills?.join(', ') || 'none specified yet';
      return `### 🛠️ Required Skills & Tech Stack:

Current required skills: **${skills}**.
* Make sure you have at least 3 core technical skills listed so that our AI matching algorithm can successfully rank applicant profiles with high accuracy.`;
    }

    if (query.includes('benefit') || query.includes('insurance') || query.includes('perk')) {
      return `### 🏥 Recommended Benefits:

To stand out, we suggest adding these benefits in Step 5:
* Comprehensive health insurance for employees & dependents.
* Flexible working hours / Core hours system.
* Annual learning and development allowance.`;
    }

    return `I am here to help you build your **${title}** posting!

You can ask me questions like:
* *"Suggest screening questions"*
* *"Draft job description"*
* *"Verify salary benchmark"*
* *"Work mode guidelines"*

Alternatively, you can switch to the **Templates** tab at the top to apply pre-made templates instantly!`;
  };

  const handleSendMessage = (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    const userMessage = textToSend.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    // Simulate typing delay for a natural local AI feel without API requests
    setTimeout(() => {
      const responseText = getLocalAIResponse(userMessage);
      setMessages(prev => [...prev, { role: 'assistant', content: responseText }]);
      setIsLoading(false);
    }, 600);
  };



  return (
    <div className="h-full flex flex-col bg-transparent w-full min-h-0">
      {/* Header */}
      <div className="pt-0 pb-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-center shrink-0">
        <div className="flex gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl relative shrink-0">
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
            <Sparkles size={12} />
            Secure AI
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
            Template
          </button>
        </div>
      </div>

      {/* Main Content Areas */}
      <div className="flex-1 min-h-0 flex flex-col py-4 pr-1">
        <AnimatePresence mode="wait">
          {activeTab === 'copilot' ? (
            <motion.div
              key="copilot-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex-1 flex flex-col min-h-0"
            >
              {/* Message History */}
              <div className="flex-1 overflow-y-auto space-y-3.5 pr-2 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800 scrollbar-track-transparent">
                {messages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex items-start gap-2.5 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
                  >
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] shrink-0 font-bold ${
                      msg.role === 'user'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-emerald-400 border border-slate-250 dark:border-slate-700'
                    }`}>
                      {msg.role === 'user' ? <User size={12} /> : <Bot size={12} />}
                    </div>
                    <div className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-emerald-600 text-white rounded-tr-none'
                        : 'bg-slate-50 dark:bg-slate-800/40 text-slate-700 dark:text-slate-200 border border-slate-100 dark:border-slate-800/60 rounded-tl-none'
                    }`}>
                      <p className="whitespace-pre-line font-medium">{msg.content}</p>
                    </div>
                  </div>
                ))}

                {isLoading && (
                  <div className="flex items-start gap-2.5">
                    <div className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 text-emerald-400 flex items-center justify-center shrink-0 border border-slate-250 dark:border-slate-700">
                      <Bot size={12} />
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/60 rounded-2xl rounded-tl-none px-4 py-3 flex items-center gap-2">
                      <Loader2 className="animate-spin text-emerald-500" size={14} />
                      <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">AI is thinking...</span>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>



              {/* Chat Input Bar */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 shrink-0">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSendMessage(input);
                  }}
                  className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-2xl p-1.5 focus-within:border-emerald-500/50 transition-colors"
                >
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask AI about this job details..."
                    disabled={isLoading}
                    className="flex-1 bg-transparent border-none outline-none pl-3 text-xs text-slate-800 dark:text-slate-100 placeholder-slate-450 dark:placeholder-slate-500"
                  />
                  <button
                    type="submit"
                    disabled={!input.trim() || isLoading}
                    className="w-8 h-8 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 disabled:hover:bg-emerald-600 text-white flex items-center justify-center transition-all shrink-0 shadow-md shadow-emerald-600/10"
                  >
                    <Send size={12} />
                  </button>
                </form>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="templates-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex-1 flex flex-col min-h-0"
            >
              <div className="flex-1 overflow-y-auto space-y-4 pr-1 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800 scrollbar-track-transparent">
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
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
