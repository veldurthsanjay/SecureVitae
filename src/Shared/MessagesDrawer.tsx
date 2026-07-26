import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, MessageSquare, ArrowLeft, Send, Search, CheckCheck } from 'lucide-react';
import { useAuth } from './context/AuthContext';
import { useRealtimeStore } from './store/useRealtimeStore';

interface MessagesDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ChatThread {
  id: string;
  name: string;
  avatar: string;
  role: string;
  status: string;
  statusColor: string;
  lastMessage: string;
  timestamp: string;
  unread: boolean;
  messages: any[];
}

export function MessagesDrawer({ isOpen, onClose }: MessagesDrawerProps) {
  const { user, messages, sendMessage } = useAuth();
  const { applications } = useRealtimeStore();
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [inputValue, setInputValue] = useState('');
  const [activeSourcedThread, setActiveSourcedThread] = useState<ChatThread | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Handle opening drawer directly focused on a sourced candidate
  useEffect(() => {
    const handleOpenWithCandidate = (e: Event) => {
      const customEvent = e as CustomEvent<{ candidateId: string; name: string; role: string }>;
      if (customEvent.detail && customEvent.detail.candidateId) {
        const { candidateId, name, role } = customEvent.detail;
        
        const realThreads = getThreads();
        const exists = realThreads.some(t => t.id === candidateId);
        
        if (!exists) {
          setActiveSourcedThread({
            id: candidateId,
            name: name,
            avatar: name.substring(0, 2).toUpperCase(),
            role: role || 'Sourced Match',
            status: 'sourced',
            statusColor: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20',
            lastMessage: 'Starting a new conversation...',
            timestamp: 'Now',
            unread: false,
            messages: []
          });
        } else {
          setActiveSourcedThread(null);
        }
        
        setActiveThreadId(candidateId);
      }
    };

    window.addEventListener('open-messages-drawer-candidate', handleOpenWithCandidate);
    return () => window.removeEventListener('open-messages-drawer-candidate', handleOpenWithCandidate);
  }, [applications, messages]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'interview':
        return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20';
      case 'reviewing':
      case 'viewed':
      case 'shortlisted':
        return 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20';
      case 'offer':
        return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20';
      default:
        return 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20';
    }
  };

  const getThreads = (): ChatThread[] => {
    if (!user) return [];
    
    if (user.role === 'hr') {
      const uniqueContactIds = new Set<string>();
      const appMap = new Map<string, any>();
      
      applications.forEach(app => {
        if (app.userId) {
          uniqueContactIds.add(app.userId);
          appMap.set(app.userId, app);
        }
      });
      
      messages.forEach(m => {
        if (m.senderId === user.id && m.receiverId && m.receiverId !== 'welcome-support') {
          uniqueContactIds.add(m.receiverId);
        } else if (m.receiverId === user.id && m.senderId && m.senderId !== 'welcome-support') {
          uniqueContactIds.add(m.senderId);
        }
      });
      
      const mockSourcedCandidates: Record<string, { name: string; role: string; avatar: string }> = {
        'rec-1': { name: 'Aarav Mehta', role: 'Senior React Developer', avatar: 'AM' },
        'rec-2': { name: 'Neha Gupta', role: 'UI/UX Product Designer', avatar: 'NG' },
        'rec-3': { name: 'Amit Patel', role: 'Node.js Backend Architect', avatar: 'AP' },
      };

      return Array.from(uniqueContactIds).map(contactId => {
        const app = appMap.get(contactId);
        const mockCandidate = mockSourcedCandidates[contactId];
        
        const threadMessages = messages
          .filter(m => 
            (m.senderId === user.id && m.receiverId === contactId) ||
            (m.senderId === contactId && m.receiverId === user.id)
          )
          .sort((a, b) => {
            const timeA = a.timestamp?.toMillis ? a.timestamp.toMillis() : (a.timestamp?.seconds ? a.timestamp.seconds * 1000 : 0);
            const timeB = b.timestamp?.toMillis ? b.timestamp.toMillis() : (b.timestamp?.seconds ? b.timestamp.seconds * 1000 : 0);
            return timeA - timeB;
          });
          
        const lastMsg = threadMessages[threadMessages.length - 1];
        const lastMsgTime = lastMsg?.timestamp?.toDate 
          ? lastMsg.timestamp.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          : '';
          
        let name = 'Candidate';
        let role = 'Sourced Match';
        let avatar = 'C';
        let status = 'sourced';
        let statusColor = 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20';

        if (app) {
          name = app.name || 'Candidate';
          role = app.jobTitle || 'Applicant';
          avatar = (app.name || 'C').substring(0, 2).toUpperCase();
          status = app.status || 'applied';
          statusColor = getStatusColor(app.status || 'applied');
        } else if (mockCandidate) {
          name = mockCandidate.name;
          role = mockCandidate.role;
          avatar = mockCandidate.avatar;
        }

        return {
          id: contactId,
          name,
          avatar,
          role,
          status,
          statusColor,
          lastMessage: lastMsg?.content || 'No messages yet. Say hello!',
          timestamp: lastMsgTime || 'New',
          unread: lastMsg ? (!lastMsg.read && lastMsg.senderId === contactId) : false,
          messages: threadMessages
        };
      });
    } else if (user.role === 'jobseeker') {
      const uniqueContactIds = new Set<string>();
      const appMap = new Map<string, any>();
      
      applications.forEach(app => {
        if (app.hrId) {
          uniqueContactIds.add(app.hrId);
          appMap.set(app.hrId, app);
        }
      });
      
      messages.forEach(m => {
        if (m.senderId === user.id && m.receiverId && m.receiverId !== 'welcome-support') {
          uniqueContactIds.add(m.receiverId);
        } else if (m.receiverId === user.id && m.senderId && m.senderId !== 'welcome-support') {
          uniqueContactIds.add(m.senderId);
        }
      });

      return Array.from(uniqueContactIds).map(contactId => {
        const app = appMap.get(contactId);
        
        const threadMessages = messages
          .filter(m => 
            (m.senderId === user.id && m.receiverId === contactId) ||
            (m.senderId === contactId && m.receiverId === user.id)
          )
          .sort((a, b) => {
            const timeA = a.timestamp?.toMillis ? a.timestamp.toMillis() : (a.timestamp?.seconds ? a.timestamp.seconds * 1000 : 0);
            const timeB = b.timestamp?.toMillis ? b.timestamp.toMillis() : (b.timestamp?.seconds ? b.timestamp.seconds * 1000 : 0);
            return timeA - timeB;
          });
          
        const lastMsg = threadMessages[threadMessages.length - 1];
        const lastMsgTime = lastMsg?.timestamp?.toDate 
          ? lastMsg.timestamp.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          : '';
          
        let name = 'Hiring Manager';
        let role = 'Application Support';
        let avatar = 'HM';
        let status = 'applied';
        let statusColor = getStatusColor('applied');

        if (app) {
          name = app.companyName || 'Hiring Manager';
          role = app.jobTitle || 'Application Support';
          avatar = (app.companyName || 'HM').substring(0, 2).toUpperCase();
          status = app.status || 'applied';
          statusColor = getStatusColor(app.status || 'applied');
        }

        return {
          id: contactId,
          name,
          avatar,
          role,
          status,
          statusColor,
          lastMessage: lastMsg?.content || 'No messages yet. Say hello!',
          timestamp: lastMsgTime || 'New',
          unread: lastMsg ? (!lastMsg.read && lastMsg.senderId === contactId) : false,
          messages: threadMessages
        };
      });
    }
    
    return [];
  };

  const [supportMessages, setSupportMessages] = useState<any[]>([
    {
      id: 'welcome-1',
      senderId: 'welcome-support',
      receiverId: 'user',
      content: 'Hello! 👋 Welcome to SecureVitae Support. How can I assist you today with applications, profile verification, or recruitment?',
      timestamp: { toDate: () => new Date() },
      read: true
    }
  ]);

  const getBotResponse = (userMsg: string): string => {
    const text = userMsg.toLowerCase().trim();
    if (text.includes('hi') || text.includes('hello') || text.includes('hey') || text.includes('hii')) {
      return "Hello! 👋 I'm the SecureVitae AI Assistant. How can I assist you with your applications, verification, or recruitment today?";
    }
    if (text.includes('verif')) {
      return "To get verified, click on 'Verify Now' on your dashboard banner or navigate to Profile section. Upload your credentials for quick admin review!";
    }
    if (text.includes('apply') || text.includes('job')) {
      return "You can apply to jobs using 1-Click Apply on the Jobs Search page. Real-time chat feeds with employers activate as soon as you apply!";
    }
    if (text.includes('resume')) {
      return "Upload your resume in PDF format or use our built-in AI Resume Builder in your Profile page to auto-generate verified skill profiles!";
    }
    if (text.includes('who') || text.includes('help') || text.includes('support')) {
      return "I am SecureVitae Support Bot! I can guide you through job applications, account verification, resume creation, and employer messaging.";
    }
    return `Thank you for your message! Our support system has received your query: "${userMsg}". Real employer and candidate messages will appear in this inbox in real time!`;
  };

  const supportThread: ChatThread = {
    id: 'welcome-support',
    name: 'SecureVitae Support',
    avatar: 'SV',
    role: 'Support Bot',
    status: 'online',
    statusColor: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
    lastMessage: supportMessages[supportMessages.length - 1]?.content || 'Online Support Assistant',
    timestamp: 'Online',
    unread: false,
    messages: supportMessages
  };

  const realThreads = getThreads();
  let threads = [supportThread, ...realThreads];

  if (activeSourcedThread && !threads.some(t => t.id === activeSourcedThread.id)) {
    threads = [activeSourcedThread, ...threads];
  }

  const activeThread = threads.find(t => t.id === activeThreadId);

  // Auto scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeThread?.messages, supportMessages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || !activeThreadId || !user) return;

    const userText = inputValue.trim();
    setInputValue('');

    if (activeThreadId === 'welcome-support') {
      const userMsg = {
        id: `user-msg-${Date.now()}`,
        senderId: user.id,
        receiverId: 'welcome-support',
        content: userText,
        timestamp: { toDate: () => new Date() },
        read: true
      };

      setSupportMessages(prev => [...prev, userMsg]);

      setTimeout(() => {
        const botReply = {
          id: `bot-msg-${Date.now()}`,
          senderId: 'welcome-support',
          receiverId: user.id,
          content: getBotResponse(userText),
          timestamp: { toDate: () => new Date() },
          read: true
        };
        setSupportMessages(prev => [...prev, botReply]);
      }, 500);
      return;
    }

    try {
      await sendMessage({
        senderId: user.id,
        receiverId: activeThreadId,
        content: userText,
        read: false
      });
    } catch (err) {
      console.error("Failed to send real-time message:", err);
    }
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
                        className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-2 pl-9 pr-4 text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 outline-none focus:border-emerald-500/50 transition-colors"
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
                              <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-350 flex items-center justify-center font-black text-xs relative shrink-0 border border-slate-200/40 dark:border-slate-800">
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
                      {activeThread.messages.map((msg, index) => {
                        const isSenderUser = msg.senderId === user?.id;
                        const msgTime = msg.timestamp?.toDate 
                          ? msg.timestamp.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                          : '';

                        return (
                          <div
                            key={msg.id || index}
                            className={`flex items-end gap-2.5 ${isSenderUser ? 'flex-row-reverse' : ''}`}
                          >
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-black shrink-0 ${
                              isSenderUser
                                ? 'bg-emerald-600 text-white'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-350 border border-slate-200/40 dark:border-slate-800'
                            }`}>
                              {isSenderUser ? 'You' : activeThread.avatar}
                            </div>
                            <div className="flex flex-col gap-1 max-w-[78%]">
                              <div className={`rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                                isSenderUser
                                  ? 'bg-emerald-600 text-white rounded-br-none'
                                  : 'bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-200 border border-slate-200/10 dark:border-slate-900 rounded-bl-none'
                              }`}>
                                <p className="whitespace-pre-line font-medium">{msg.content}</p>
                              </div>
                              <span className={`text-[8px] text-slate-400 dark:text-slate-500 font-bold flex items-center gap-1 ${isSenderUser ? 'justify-end' : ''}`}>
                                {msgTime}
                                {isSenderUser && <CheckCheck size={10} className="text-emerald-500" />}
                              </span>
                            </div>
                          </div>
                        );
                      })}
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
                          disabled={!inputValue.trim()}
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
