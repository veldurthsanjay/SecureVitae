import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bell, Moon, Sun, Shield, MessageSquare } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { cn } from '../lib/utils';

interface HeaderProps {
  onAdd?: () => void;
  onOpenMessages?: () => void;
  onOpenNotifications?: () => void;
  activeTab?: string;
  setActiveTab?: (tab: string) => void;
}

export function Header({ onAdd, onOpenMessages, onOpenNotifications, activeTab, setActiveTab }: HeaderProps) {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  return (
    <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 flex items-center justify-between sticky top-0 z-30 shadow-sm transition-colors duration-200">
      <motion.div 
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="flex items-center gap-3 cursor-pointer group"
        onClick={() => setActiveTab?.('dashboard')}
      >
        <div className="w-9 h-9 bg-white dark:bg-slate-800 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/10 border border-emerald-50/50 dark:border-slate-700/50 p-0.5 transition-transform duration-300 group-hover:scale-110">
          <img 
            src="/assets/securevitae.png" 
            alt="SecureVitae Logo" 
            className="w-full h-full object-contain" 
          />
        </div>
        <div className="flex flex-col">
          <span className="font-black text-lg leading-none tracking-tight bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent drop-shadow-sm">
            SecureVitae
          </span>
          <span className="text-[9px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-[0.2em] mt-1 flex items-center gap-1">
            <span className="w-1 h-1 rounded-full bg-emerald-500" />
            {user?.role === 'hr' ? 'Enterprise' : 'Job Seeker'}
          </span>
        </div>
      </motion.div>

      <div className="flex items-center gap-1">
        <button 
          onClick={() => onOpenMessages?.()}
          className="p-2 text-slate-400 dark:text-slate-500 hover:text-emerald-600 transition-colors"
          title="Messages"
        >
          <MessageSquare size={20} />
        </button>

        <button 
          onClick={() => onOpenNotifications?.()}
          className="p-2 text-slate-400 dark:text-slate-500 hover:text-emerald-600 transition-colors relative"
        >
          <Bell size={20} />
          <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-slate-900"></span>
        </button>
        
      </div>
    </header>
  );
}
