import React from 'react';
import { motion } from 'motion/react';
import { 
  Search, 
  Bell, 
  MessageSquare, 
  ChevronDown,
  Plus,
  User,
  Shield,
  LayoutDashboard,
  Briefcase,
  Users,
  Calendar,
  Settings,
  Moon,
  Sun,
  Bookmark,
  CheckCircle2,
  Building2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Button } from '../Button';
import { cn } from '../lib/utils';

interface TopNavProps {
  onPostJob: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenMessages?: () => void;
  onOpenNotifications?: () => void;
}

const hrNavItems = [
  { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
  { id: 'jobs', label: 'Jobs', icon: Briefcase },
  { id: 'applicants', label: 'Candidates', icon: Users },
  { id: 'interviews', label: 'Interviews', icon: Calendar },
  { id: 'profile', label: 'Profile', icon: User },
];

const jobSeekerNavItems = [
  { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
  { id: 'jobs', label: 'Jobs', icon: Briefcase },
  { id: 'applications', label: 'Applications', icon: CheckCircle2 },
  { id: 'companies', label: 'Companies', icon: Building2 },
  { id: 'profile', label: 'Profile', icon: User },
];

export function TopNav({ onPostJob, activeTab, setActiveTab, onOpenMessages, onOpenNotifications }: TopNavProps) {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const navItems = user?.role === 'hr' ? hrNavItems : jobSeekerNavItems;
  const displayInitial = user?.name?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || 'S';

  return (
    <header className="h-16 md:h-20 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-3 md:px-6 lg:px-8 flex items-center justify-between fixed top-0 left-0 right-0 z-50 shadow-sm transition-all duration-200 overflow-hidden">
      {/* Left Section: Logo - Responsive width */}
      <div className="flex-shrink-0 flex items-center pr-2 md:w-48 lg:w-64">
        <div className="flex items-center gap-2 md:gap-3 cursor-pointer select-none" onClick={() => setActiveTab('dashboard')}>
          <div className="w-10 h-10 md:w-13 md:h-15 shrink-0">
            <img 
              src="/assets/securevitae.png"
              alt="SecureVitae Logo" 
              className="w-full h-full object-contain rounded-lg md:rounded-xl"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="flex flex-col min-w-0">
            <h1 className="text-xs md:text-xl font-bold text-slate-900 dark:text-white tracking-tight truncate">SecureVitae</h1>
            <p className="text-[6px] md:text-[10px] text-emerald-600 font-bold uppercase tracking-widest leading-none truncate">
              {user?.role === 'hr' ? 'Enterprise' : 'Job Seeker'}
            </p>
          </div>
        </div>
      </div>

      {/* Center Section: Navigation - Hidden on mobile, shown on desktop */}
      <nav className="hidden md:flex items-center justify-center gap-1 flex-1 overflow-x-auto no-scrollbar px-2 scroll-smooth overscroll-x-contain">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={cn(
              "flex flex-col items-center justify-center px-3 md:px-4 py-1.5 md:py-2 rounded-xl transition-all duration-200 group relative min-w-[64px] md:min-w-[80px] shrink-0",
              activeTab === item.id 
                ? "text-emerald-600" 
                : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            )}
          >
            <item.icon 
              size={18} 
              className={cn(
                "mb-0.5 md:mb-1 transition-transform group-hover:scale-110", 
                activeTab === item.id ? "text-emerald-600" : "text-slate-500 dark:text-slate-400"
              )} 
            />
            <div className="relative">
              <span className="text-[9px] md:text-[11px] font-bold tracking-tight whitespace-nowrap">{item.label}</span>
              {activeTab === item.id && (
                <motion.div 
                  layoutId="activeTabUnderline"
                  className="absolute -bottom-1 left-0 right-0 h-0.5 bg-emerald-600 rounded-full"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
            </div>
          </button>
        ))}
      </nav>

      {/* Right Section: Actions - Responsive width */}
      <div className="flex-shrink-0 flex items-center justify-end gap-2 md:gap-3 lg:gap-5 pl-2 md:w-48 lg:w-64">
        {user?.role !== 'hr' && (
          <div className="hidden xl:block w-48">
            <div className="relative group">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-emerald-600 transition-colors" size={16} />
              <input
                type="text"
                placeholder="Search..."
                className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-400 outline-none transition-all text-xs dark:text-slate-200"
              />
            </div>
          </div>
        )}

        {user?.role === 'hr' && (
          <Button 
            variant="secondary"
            onClick={onPostJob}
            className="hidden lg:flex items-center gap-2 px-4 py-2 rounded-xl font-bold shadow-lg shadow-emerald-600/20 transition-all active:scale-95 shrink-0 text-sm"
          >
            Post a Job
          </Button>
        )}

        <button 
          onClick={() => onOpenMessages?.()}
          className="p-2 text-slate-500 dark:text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-slate-800 rounded-xl transition-all"
          title="Messages"
        >
          <MessageSquare size={18} className="md:w-5 md:h-5" />
        </button>

        <button 
          onClick={() => onOpenNotifications?.()}
          className="relative p-2 text-slate-500 dark:text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-slate-800 rounded-xl transition-all"
        >
          <Bell size={18} className="md:w-5 md:h-5" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 md:w-2 md:h-2 bg-red-500 rounded-full border-2 border-white dark:border-slate-900"></span>
        </button>
        
        <button 
          onClick={toggleTheme}
          className="p-2 text-slate-500 dark:text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-slate-800 rounded-xl transition-all"
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {theme === 'dark' ? <Sun size={18} className="md:w-5 md:h-5" /> : <Moon size={18} className="md:w-5 md:h-5" />}
        </button>
      </div>
    </header>
  );
}