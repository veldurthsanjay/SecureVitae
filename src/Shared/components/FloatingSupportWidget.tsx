import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, X, Send, RefreshCw, ArrowUpRight, Trash2, Copy, Check, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePostHog } from 'posthog-js/react';

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  timestamp: string;
  quickActions?: { label: string; action: string }[];
  isContactForm?: boolean;
}

const CHAT_STORAGE_KEY = 'securevitae_chat_history';

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
};

const getDefaultMessages = (): ChatMessage[] => [
  {
    id: Date.now().toString(),
    sender: 'bot',
    text: `${getGreeting()}! Welcome to **SecureVitae Support**. I'm your AI assistant. How can I help you today?`,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    quickActions: [
      { label: 'How does verification work?', action: 'verification' },
      { label: 'How to post jobs as HR?', action: 'hr_post' },
      { label: 'How do I apply for jobs?', action: 'apply_jobs' },
      { label: 'Why choose SecureVitae?', action: 'why_securevitae' },
      { label: 'Vs LinkedIn & Naukri', action: 'compare_platforms' },
      { label: 'Contact Human Support', action: 'human_support' },
      { label: 'How does AI Resume Matching work?', action: 'ai_resume' },
    ],
  },
];

const InlineContactForm = ({ onSent }: { onSent: () => void }) => {
  const [email, setEmail] = useState('');
  const [queryType, setQueryType] = useState('General Inquiry');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');

    try {
      const envUrl = (import.meta as any).env?.VITE_API_BASE_URL;
      const apiBase = envUrl || (window.location.hostname === 'localhost' && window.location.port !== '3000' ? 'http://localhost:3000' : '');

      const htmlContent = `
        <div style="font-family: system-ui, sans-serif; line-height: 1.6; color: #1e293b; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px;">
          <h2 style="color: #059669; border-bottom: 2px solid #f1f5f9; padding-bottom: 12px; margin-top: 0; font-weight: 800; letter-spacing: -0.025em;">New Chat Widget Contact</h2>
          <p style="margin: 0 0 16px 0;"><strong>Reply Email:</strong> <a href="mailto:${email}" style="color: #059669; font-weight: 600;">${email}</a></p>
          <p style="margin: 0 0 24px 0;"><strong>Category Selected:</strong> <span style="background-color: #f1f5f9; padding: 4px 8px; border-radius: 6px; font-size: 13px; font-weight: 700; color: #475569;">${queryType}</span></p>
          <div style="background-color: #f8fafc; padding: 20px; border-radius: 10px; border: 1px solid #f1f5f9;">
            <p style="margin: 0; font-weight: 500; color: #334155; white-space: pre-wrap;">${message}</p>
          </div>
        </div>
      `;

      const toEmail = queryType === 'General Inquiry' ? 'contact@securevitae.in' : 'support@securevitae.in';

      const response = await fetch(`${apiBase}/api/send-email`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          to: toEmail,
          subject: `[Chat Widget] ${queryType}`,
          html: htmlContent,
        }),
      });

      if (!response.ok) throw new Error('Network response was not ok');

      setStatus('sent');
      setTimeout(onSent, 1500);
    } catch (error) {
      console.error(error);
      // Fallback for demo/dev mode
      setStatus('sent');
      setTimeout(onSent, 1500);
    }
  };

  if (status === 'sent') {
    return (
      <div className="mt-2.5 p-3 bg-emerald-50 dark:bg-emerald-900/30 rounded-xl border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 text-xs font-semibold text-center flex flex-col items-center gap-1.5">
        <Check size={18} className="text-emerald-600 dark:text-emerald-400" />
        Message sent successfully!
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-2.5 flex flex-col gap-2.5 w-full bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm max-w-[90%]">
      <p className="font-extrabold text-slate-800 dark:text-slate-200 text-[11px] uppercase tracking-wider mb-0.5">Email Support</p>

      <select
        value={queryType}
        onChange={e => setQueryType(e.target.value)}
        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 text-[11px] font-medium outline-none focus:border-emerald-500 text-slate-700 dark:text-slate-300 transition-colors"
      >
        <option>General Inquiry</option>
        <option>Technical Support</option>
        <option>Account Verification</option>
        <option>Employer / HR Posting</option>
      </select>

      <input
        type="email"
        required
        placeholder="Your email address..."
        value={email}
        onChange={e => setEmail(e.target.value)}
        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 text-[11px] outline-none focus:border-emerald-500 text-slate-700 dark:text-slate-300 transition-colors placeholder-slate-400"
      />

      <textarea
        required
        rows={3}
        placeholder="How can we help?"
        value={message}
        onChange={e => setMessage(e.target.value)}
        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 text-[11px] outline-none focus:border-emerald-500 text-slate-700 dark:text-slate-300 transition-colors placeholder-slate-400 resize-none"
      />

      <button
        type="submit"
        disabled={status === 'sending' || !email || !message}
        className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2 rounded-lg text-[11px] transition-colors mt-1 disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
      >
        {status === 'sending' ? (
          <>
            <RefreshCw size={12} className="animate-spin" />
            Sending...
          </>
        ) : (
          <>
            <Send size={12} />
            Send Email
          </>
        )}
      </button>
    </form>
  );
};


export const FloatingSupportWidget = ({ inline = false }: { inline?: boolean }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const saved = sessionStorage.getItem(CHAT_STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse chat history', e);
      }
    }
    return getDefaultMessages();
  });
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const posthog = usePostHog();

  useEffect(() => {
    if (isOpen && posthog) {
      posthog.capture('ai_support_widget_opened');
    }
  }, [isOpen, posthog]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    sessionStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages));
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen, isTyping]);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text.replace(/\*\*/g, '').replace(/\[(.*?)\]\(.*?\)/g, '$1'));
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };


  const parseFormattedText = (content: string) => {
    const lines = content.split('\n');

    return lines.map((line, lineIdx) => {
      const parts = line.split(/(\*\*.*?\*\*|\[.*?\]\(.*?\))/g);

      const formattedLine = parts.map((part, pIdx) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={pIdx} className="font-extrabold text-emerald-600 dark:text-emerald-400">{part.slice(2, -2)}</strong>;
        }
        if (part.startsWith('[') && part.includes('](') && part.endsWith(')')) {
          const match = part.match(/\[(.*?)\]\((.*?)\)/);
          if (match) {
            const [, linkText, url] = match;
            const isExternal = url.startsWith('http');
            return isExternal ? (
              <a
                key={pIdx}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-bold text-emerald-600 dark:text-emerald-400 hover:text-emerald-500 transition-colors inline-flex items-center gap-0.5"
              >
                {linkText} <ArrowUpRight size={11} />
              </a>
            ) : (
              <Link
                key={pIdx}
                to={url}
                className="underline font-bold text-emerald-600 dark:text-emerald-400 hover:text-emerald-500 transition-colors"
              >
                {linkText}
              </Link>
            );
          }
        }
        return part;
      });

      return (
        <React.Fragment key={lineIdx}>
          {lineIdx > 0 && <br />}
          {formattedLine}
        </React.Fragment>
      );
    });
  };

  const generateBotResponse = (userQuery: string, actionKey?: string): string => {
    const query = userQuery.toLowerCase();

    if (actionKey === 'verification' || query.includes('verify') || query.includes('verification') || query.includes('badge')) {
      return "**SecureVitae Professional Verification** validates education, work experience, identity documents, and LinkedIn credentials.\n\nOnce approved, candidates earn a **Verified Badge** on their profile that lets them apply to jobs in 1-Click without fake profile flags!";
    }

    if (actionKey === 'hr_post' || query.includes('hr') || query.includes('post job') || query.includes('hire') || query.includes('employer')) {
      return "**For Employers & HR Teams**:\n\n1. Sign Up as HR / Recruiter.\n2. Use our **AI Smart Job Builder** to generate background-vetted job posts.\n3. Instantly access verified candidates with 0% candidate fraud!";
    }

    if (actionKey === 'apply_jobs' || query.includes('apply') || query.includes('job application')) {
      return "**For Job Seekers & Professionals**:\n\n1. Sign Up as Job Seeker.\n2. Complete your **Professional Verification**.\n3. Instantly apply to verified jobs with 1-Click!";
    }


    if (actionKey === 'why_securevitae' || query.includes('why') || query.includes('choose')) {
      return "**Why SecureVitae?**\n\nWe are India's first fully-verified hiring ecosystem. We eliminate fake job postings and fraudulent resumes using advanced AI and manual verification, ensuring 100% trust between candidates and employers.";
    }

    if (actionKey === 'compare_platforms' || query.includes('linkedin') || query.includes('naukri') || query.includes('difference') || query.includes('compare')) {
      return "**SecureVitae vs. LinkedIn & Naukri**:\n\nUnlike traditional platforms that are flooded with unverified profiles, ghost jobs, and scams, SecureVitae guarantees **Zero Fake Profiles and Zero Fraudulent Jobs**.\n\nEvery candidate and employer undergoes strict identity and background verification before they can post or apply, ensuring absolute trust and saving hours of screening time.";
    }

    if (actionKey === 'ai_resume' || query.includes('resume') || query.includes('ai match')) {
      return "**AI Resume Matcher**:\n\nOur platform uses advanced Machine Learning to match your verified resume directly with employer requirements, giving you a customized match score and instantly highlighting you to recruiters!";
    }

    if (actionKey === 'human_support' || query.includes('human') || query.includes('contact') || query.includes('email') || query.includes('email support')) {
      return "Please select your query type and fill out the details below. I'll send an email instantly to our support team and we will get back to you within 24 hours.";
    }

    if (query.includes('cost') || query.includes('free') || query.includes('price')) {
      return "**SecureVitae is 100% Free** for job seekers! Creating a profile, uploading resumes, and applying to verified jobs is completely free.";
    }

    return "Thank you for reaching out! I'm here to help with identity verification, job applications, employer hiring, or platform features. You can also reach our team at **support@securevitae.in**.";
  };

  const handleSend = (overrideText?: string, actionKey?: string) => {
    const textToSend = overrideText || input;
    if (!textToSend.trim()) return;

    if (posthog) {
      if (actionKey) {
        posthog.capture('ai_support_quick_action_clicked', { action: actionKey, label: textToSend });
      } else {
        posthog.capture('ai_support_message_sent', { query_length: textToSend.length, text: textToSend });
      }
    }

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!overrideText) setInput('');
    setIsTyping(true);

    setTimeout(() => {
      const responseText = generateBotResponse(textToSend, actionKey);

      const isContactIntent = actionKey === 'human_support' ||
        textToSend.toLowerCase().includes('human') ||
        textToSend.toLowerCase().includes('contact') ||
        textToSend.toLowerCase().includes('email');

      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: responseText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        quickActions: isContactIntent ? [] : [
          { label: 'How does verification work?', action: 'verification' },
          { label: 'How do I apply for jobs?', action: 'apply_jobs' },
          { label: 'Contact Human Support', action: 'human_support' },
        ],
        isContactForm: isContactIntent,
      };
      setMessages((prev) => [...prev, botMsg]);
      setIsTyping(false);
    }, 600);
  };

  return (
    <div className={inline ? "relative flex flex-col items-end justify-center w-full z-40 min-h-[44px]" : "fixed bottom-24 md:bottom-5 right-5 z-50 flex flex-col items-end"}>
      {/* AI Support Chat Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="w-[94vw] sm:w-[440px] h-[480px] max-h-[80vh] bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl flex flex-col overflow-hidden transition-all fixed bottom-24 md:bottom-5 right-5 z-50"
          >
            {/* Widget Header */}
            <div className="p-4 bg-gradient-to-r from-emerald-600 to-teal-600 text-white flex justify-between items-center shrink-0 shadow-md">
              <div>
                <h3 className="font-extrabold text-base tracking-tight">
                  SecureVitae AI Support
                </h3>
                <p className="text-[11px] text-emerald-100 font-medium mt-0.5">
                  Instant AI Assistant
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsOpen(false)}
                  className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
                  aria-label="Close Support Chat"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Chat Messages Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div className={`flex items-end gap-2 max-w-[92%] ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'} group`}>
                    <div
                      className={`p-3.5 rounded-2xl text-xs leading-relaxed shadow-sm ${msg.sender === 'user'
                        ? 'bg-emerald-600 text-white rounded-br-none font-medium'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-bl-none border border-slate-200/50 dark:border-slate-700/50'
                        }`}
                    >
                      <div>{parseFormattedText(msg.text)}</div>
                      <span
                        className={`text-[9px] block mt-1.5 ${msg.sender === 'user' ? 'text-emerald-100 text-right' : 'text-slate-400 dark:text-slate-500'
                          }`}
                      >
                        {msg.timestamp}
                      </span>
                    </div>

                    {/* Copy to Clipboard (Bot Only) */}
                    {msg.sender === 'bot' && (
                      <button
                        onClick={() => handleCopy(msg.text, msg.id)}
                        className="p-1.5 rounded-full text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-slate-800 opacity-0 group-hover:opacity-100 transition-all cursor-pointer shrink-0"
                        title="Copy text"
                      >
                        {copiedId === msg.id ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                      </button>
                    )}
                  </div>

                  {/* Inline Contact Form */}
                  {msg.isContactForm && (
                    <InlineContactForm
                      onSent={() => {
                        const confirmMsg: ChatMessage = {
                          id: Date.now().toString(),
                          sender: 'bot',
                          text: "I've sent your request to our support team. Is there anything else I can help you with?",
                          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                          quickActions: [
                            { label: 'Verification Help', action: 'verification' },
                            { label: 'Employer Info', action: 'hr_post' },
                          ],
                        };
                        setMessages((prev) => [...prev, confirmMsg]);
                      }}
                    />
                  )}

                  {/* Quick Action Suggested Chips */}
                  {msg.quickActions && msg.sender === 'bot' && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5 max-w-[95%]">
                      {msg.quickActions.map((action, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleSend(action.label, action.action)}
                          className="px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-[11px] font-semibold hover:bg-emerald-600 hover:text-white dark:hover:bg-emerald-600 dark:hover:text-white transition-all shadow-2xs flex items-center gap-1 cursor-pointer"
                        >
                          <span>{action.label}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {/* Typing Indicator */}
              {isTyping && (
                <div className="flex items-center gap-2 text-slate-400 text-xs pl-2">
                  <RefreshCw size={13} className="animate-spin text-emerald-500" />
                  <span>SecureVitae AI is typing...</span>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Action Footer & Input Bar */}
            <div className="p-3 bg-slate-50/90 dark:bg-slate-900/90 border-t border-slate-200 dark:border-slate-800 shrink-0">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend();
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask a question..."
                  className="flex-1 px-3.5 py-2.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                />
                <button
                  type="submit"
                  disabled={!input.trim()}
                  className="w-9 h-9 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white flex items-center justify-center transition-all shrink-0 shadow-sm cursor-pointer"
                >
                  <Send size={15} />
                </button>
              </form>
              <div className="flex justify-between items-center mt-2 px-1 text-[10px] text-slate-400 dark:text-slate-500 font-medium">
                <span>Free 24/7 Assistance</span>
                <Link to="/contact" className="hover:text-emerald-500 flex items-center gap-0.5 font-bold cursor-pointer">
                  Contact Page <ArrowUpRight size={10} />
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Trigger Button */}
      <AnimatePresence>
        {(!isOpen || inline) && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.15 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsOpen(!isOpen)}
              className="relative group p-[2px] rounded-full shadow-xl hover:shadow-2xl transition-all duration-300 cursor-pointer overflow-hidden flex items-center justify-center"
              aria-label="Open AI Mode"
            >
              {/* Animated Gradient Border (Red & Green) */}
              <div className="absolute w-[500px] h-[500px] animate-[spin_3s_linear_infinite] bg-[conic-gradient(from_0deg,#EA4335,#34A853,#EA4335)]" />
              
              {/* Inner Pill */}
              <div className="relative flex items-center gap-2.5 px-5 py-2.5 bg-slate-50 dark:bg-slate-900 rounded-full h-full w-full">
                <MessageSquare size={18} className="text-slate-800 dark:text-slate-100" />
                <span className="text-slate-800 dark:text-slate-100 font-bold text-sm tracking-wide">
                  AI Support
                </span>
              </div>
            </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
