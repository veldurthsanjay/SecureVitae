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
  const { user, notifications } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const unreadNotificationsCount = notifications ? notifications.filter(n => !n.read).length : 0;

  return (
    <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 flex items-center justify-between sticky top-0 z-30 shadow-sm transition-colors duration-200">
      <motion.div 
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="flex items-center gap-3 cursor-pointer group"
        onClick={() => setActiveTab?.('dashboard')}
      >
        <div className="w-9 h-9 flex items-center justify-center p-0 rounded-lg overflow-hidden transition-transform duration-300 group-hover:scale-105">
          <img 
            src="/assets/Vector.svg" 
            alt="SecureVitae Logo" 
            className="w-full h-full object-contain scale-[1.2]" 
          />
        </div>
        <div className="flex flex-col">
          <span className="font-black text-lg leading-none tracking-tighter bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent drop-shadow-sm">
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
          {unreadNotificationsCount > 0 && (
            <span className="absolute top-1 right-1 min-w-[14px] h-3.5 bg-red-500 rounded-full text-[8px] font-bold text-white flex items-center justify-center px-0.5 border border-white dark:border-slate-900">
              {unreadNotificationsCount}
            </span>
          )}
        </button>
        
      </div>
    </header>
  );
}
