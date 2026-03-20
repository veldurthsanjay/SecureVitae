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
      <div className="flex items-center gap-2.5">
        <div className="w-10 h-10 shrink-0">
          <img 
            src="/assets/securevitae.png" 
            alt="SecureVitae Logo" 
            className="w-full h-full object-contain rounded-xl shadow-lg shadow-emerald-600/20"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="flex flex-col">
          <span className="font-bold text-slate-900 dark:text-white text-sm leading-tight">SecureVitae</span>
          <span className="text-[8px] text-emerald-600 font-bold uppercase tracking-widest">
            {user?.role === 'hr' ? 'Enterprise' : 'Job Seeker'}
          </span>
        </div>
      </div>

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
        
        <button 
          onClick={toggleTheme}
          className="p-2 text-slate-400 dark:text-slate-500 hover:text-emerald-600 transition-colors"
          title="Toggle Theme"
        >
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>
      </div>
    </header>
  );
}
