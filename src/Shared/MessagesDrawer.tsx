import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, MessageSquare, ArrowLeft, Send, Search, CheckCheck } from 'lucide-react';

interface MessagesDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Message {
  sender: 'user' | 'candidate';
  text: string;
  time: string;
}

interface ChatThread {
  id: string;
  name: string;
  avatar: string;
  role: string;
  status: 'Interview' | 'Applied' | 'Offered' | 'Reviewing';
  statusColor: string;
  lastMessage: string;
  timestamp: string;
  unread: boolean;
  messages: Message[];
}

const INITIAL_THREADS: ChatThread[] = [
  {
    id: 'rahul',
    name: 'Rahul Sharma',
    avatar: 'RS',
    role: 'Senior React Developer',
    status: 'Interview',
    statusColor: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
    lastMessage: 'Yes, tomorrow 3 PM works perfectly for me!',
    timestamp: '12:40 PM',
    unread: true,
    messages: [
      { sender: 'candidate', text: 'Hi, I wanted to follow up on my application status.', time: '12:30 PM' },
      { sender: 'user', text: 'Hello Rahul! Your technical evaluation looks great. Can we schedule a brief Google Meet interview?', time: '12:35 PM' },
      { sender: 'candidate', text: 'Yes, tomorrow 3 PM works perfectly for me!', time: '12:40 PM' }
    ]
  },
  {
    id: 'priya',
    name: 'Priya Patel',
    avatar: 'PP',
    role: 'Product Designer',
    status: 'Reviewing',
    statusColor: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
    lastMessage: 'I have attached my updated Figma portfolio link.',
    timestamp: '10:15 AM',
    unread: false,
    messages: [
      { sender: 'user', text: 'Hi Priya, could you share some mobile app design case studies from your portfolio?', time: '10:02 AM' },
      { sender: 'candidate', text: 'I have attached my updated Figma portfolio link.', time: '10:15 AM' }
    ]
  },
  {
    id: 'david',
    name: 'David Kim',
    avatar: 'DK',
    role: 'Backend Architect',
    status: 'Offered',
    statusColor: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
    lastMessage: 'Thank you! I am reviewing the offer letter details.',
    timestamp: 'Yesterday',
    unread: false,
    messages: [
      { sender: 'user', text: 'Hi David, we have sent over the formal offer letter to your email. Excited to have you join us!', time: 'Yesterday' },
      { sender: 'candidate', text: 'Thank you! I am reviewing the offer letter details.', time: 'Yesterday' }
    ]
  }
];

export function MessagesDrawer({ isOpen, onClose }: MessagesDrawerProps) {
  const [threads, setThreads] = useState<ChatThread[]>(INITIAL_THREADS);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeThread = threads.find(t => t.id === activeThreadId);

  // Auto scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeThread?.messages, isTyping]);

  // Mark read when thread is opened
  useEffect(() => {
    if (activeThreadId) {
      setThreads(prev => prev.map(t => t.id === activeThreadId ? { ...t, unread: false } : t));
    }
  }, [activeThreadId]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || !activeThreadId) return;

    const userText = inputValue.trim();
    const currentTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    // Append user message
    setThreads(prev => prev.map(t => {
      if (t.id === activeThreadId) {
        return {
          ...t,
          lastMessage: userText,
          timestamp: 'Just now',
          messages: [...t.messages, { sender: 'user', text: userText, time: currentTime }]
        };
      }
      return t;
    }));
    setInputValue('');

    // Simulate candidate reply
    setIsTyping(true);
    setTimeout(() => {
      let replyText = 'Thanks for reaching out! I will look into this and get back to you shortly.';
      if (activeThreadId === 'rahul') {
        replyText = 'Awesome, sounds good! I will look forward to the Google Meet calendar invite.';
      } else if (activeThreadId === 'priya') {
        replyText = 'Great! Please let me know if you would like me to present my portfolio prototypes on a quick call.';
      } else if (activeThreadId === 'david') {
        replyText = 'I have reviewed the offer details and they look perfect. I am signing and sending it back now!';
      }

      setThreads(prev => prev.map(t => {
        if (t.id === activeThreadId) {
          return {
            ...t,
            lastMessage: replyText,
            timestamp: 'Just now',
            messages: [...t.messages, { sender: 'candidate', text: replyText, time: currentTime }]
          };
        }
        return t;
      }));
      setIsTyping(false);
    }, 1500);
  };

  const filteredThreads = threads.filter(t => 
    t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[60]"
          />
          
          {/* Drawer Container */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className="fixed top-0 right-0 h-full w-full max-w-md bg-white dark:bg-slate-950 shadow-2xl z-[70] flex flex-col"
          >
            {/* Header */}
            <div className="p-5 border-b border-slate-100 dark:border-slate-900 flex items-center justify-between shrink-0">
              {activeThread ? (
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => setActiveThreadId(null)}
                    className="p-1.5 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-lg transition-colors text-slate-500 hover:text-slate-700 dark:hover:text-slate-200"
                  >
                    <ArrowLeft size={18} />
                  </button>
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center text-white font-extrabold text-xs shadow-md shadow-emerald-500/10">
                      {activeThread.avatar}
                    </div>
                    <div>
                      <h3 className="font-extrabold text-sm text-slate-800 dark:text-white leading-tight">
                        {activeThread.name}
                      </h3>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">
                        {activeThread.role}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-600/10 dark:bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                    <MessageSquare size={16} />
                  </div>
                  <div>
                    <h2 className="text-base font-black text-slate-800 dark:text-white uppercase tracking-wider">Messaging</h2>
                    <p className="text-[9px] text-emerald-600 dark:text-emerald-400 font-black uppercase tracking-widest">Candidate Inbox</p>
                  </div>
                </div>
              )}
              
              <button 
                onClick={onClose}
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-xl transition-colors text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X size={20} />
              </button>
            </div>

            {/* Main Interactive Views */}
            <div className="flex-1 min-h-0 flex flex-col relative">
              <AnimatePresence mode="wait">
                {!activeThread ? (
                  // Thread List View
                  <motion.div
                    key="list"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    className="flex-1 flex flex-col min-h-0 p-4"
                  >
                    {/* Search Bar */}
                    <div className="relative mb-4 shrink-0">
                      <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={14} />
                      <input
                        type="text"
                        placeholder="Search candidate or role..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-2 pl-9 pr-4 text-xs text-slate-850 dark:text-slate-105 placeholder-slate-400 dark:placeholder-slate-500 outline-none focus:border-emerald-500/50 transition-colors"
                      />
                    </div>

                    {/* Scrollable list */}
                    <div className="flex-1 overflow-y-auto space-y-2 pr-1 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800 scrollbar-track-transparent">
                      {filteredThreads.length > 0 ? (
                        filteredThreads.map(thread => (
                          <button
                            key={thread.id}
                            onClick={() => setActiveThreadId(thread.id)}
                            className={`w-full p-3.5 rounded-2xl border text-left flex items-start justify-between gap-3 transition-all relative ${
                              thread.unread 
                                ? 'bg-emerald-50/20 dark:bg-emerald-950/10 border-emerald-500/25 dark:border-emerald-500/15'
                                : 'bg-slate-50/50 dark:bg-slate-900/30 hover:bg-slate-50 dark:hover:bg-slate-900/60 border-slate-100 dark:border-slate-900 hover:border-slate-200'
                            }`}
                          >
                            <div className="flex items-start gap-3 min-w-0">
                              <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-655 dark:text-slate-350 flex items-center justify-center font-black text-xs relative shrink-0 border border-slate-200/40 dark:border-slate-800">
                                {thread.avatar}
                                {thread.unread && (
                                  <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 border-2 border-white dark:border-slate-950 rounded-full" />
                                )}
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <h4 className="font-extrabold text-xs text-slate-800 dark:text-white leading-none">
                                    {thread.name}
                                  </h4>
                                  <span className={`text-[8px] font-black uppercase px-1.5 py-0.5 rounded border ${thread.statusColor}`}>
                                    {thread.status}
                                  </span>
                                </div>
                                <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold mt-1">
                                  {thread.role}
                                </p>
                                <p className="text-xs text-slate-600 dark:text-slate-300 font-medium truncate mt-1.5 max-w-[220px]">
                                  {thread.lastMessage}
                                </p>
                              </div>
                            </div>
                            <span className="text-[9px] text-slate-400 dark:text-slate-500 font-bold shrink-0">
                              {thread.timestamp}
                            </span>
                          </button>
                        ))
                      ) : (
                        <div className="h-full flex flex-col items-center justify-center text-center py-20">
                          <MessageSquare className="text-slate-200 dark:text-slate-800 mb-3" size={32} />
                          <p className="text-xs text-slate-400 dark:text-slate-500 font-bold">No conversations found</p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ) : (
                  // Active Chat Conversation View
                  <motion.div
                    key="chat"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="flex-1 flex flex-col min-h-0"
                  >
                    {/* Chat Bubble Container */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-3.5 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800 scrollbar-track-transparent">
                      {activeThread.messages.map((msg, index) => (
                        <div
                          key={index}
                          className={`flex items-end gap-2.5 ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}
                        >
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-black shrink-0 ${
                            msg.sender === 'user'
                              ? 'bg-emerald-600 text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/40 dark:border-slate-800'
                          }`}>
                            {msg.sender === 'user' ? 'HR' : activeThread.avatar}
                          </div>
                          <div className="flex flex-col gap-1 max-w-[78%]">
                            <div className={`rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                              msg.sender === 'user'
                                ? 'bg-emerald-600 text-white rounded-br-none'
                                : 'bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-200 border border-slate-200/10 dark:border-slate-900 rounded-bl-none'
                            }`}>
                              <p className="whitespace-pre-line font-medium">{msg.text}</p>
                            </div>
                            <span className={`text-[8px] text-slate-400 dark:text-slate-500 font-bold flex items-center gap-1 ${msg.sender === 'user' ? 'justify-end' : ''}`}>
                              {msg.time}
                              {msg.sender === 'user' && <CheckCheck size={10} className="text-emerald-500" />}
                            </span>
                          </div>
                        </div>
                      ))}

                      {isTyping && (
                        <div className="flex items-end gap-2.5">
                          <div className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center text-[9px] font-black border border-slate-200/40 dark:border-slate-800 shrink-0">
                            {activeThread.avatar}
                          </div>
                          <div className="bg-slate-100 dark:bg-slate-900 border border-slate-200/10 dark:border-slate-900 rounded-2xl rounded-bl-none px-4 py-2.5 flex items-center gap-1.5">
                            <div className="w-1.5 h-1.5 bg-slate-400 dark:bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                            <div className="w-1.5 h-1.5 bg-slate-400 dark:bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                            <div className="w-1.5 h-1.5 bg-slate-400 dark:bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                          </div>
                        </div>
                      )}
                      <div ref={messagesEndRef} />
                    </div>

                    {/* Chat Send Input Box */}
                    <div className="p-4 border-t border-slate-100 dark:border-slate-900 shrink-0 bg-white dark:bg-slate-950">
                      <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                        <input
                          type="text"
                          value={inputValue}
                          onChange={(e) => setInputValue(e.target.value)}
                          placeholder={`Message ${activeThread.name}...`}
                          className="flex-1 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl py-2.5 px-4 text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 outline-none focus:border-emerald-500/50 transition-colors"
                        />
                        <button
                          type="submit"
                          disabled={!inputValue.trim() || isTyping}
                          className="w-9 h-9 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 disabled:hover:bg-emerald-600 text-white flex items-center justify-center transition-all shrink-0 shadow-md shadow-emerald-600/10"
                        >
                          <Send size={14} />
                        </button>
                      </form>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
