import React from 'react';
import { motion } from 'motion/react';
import { 
  Bell, 
  MessageSquare, 
  Plus,
  User,
  LayoutDashboard,
  Briefcase,
  Users,
  Calendar,
  Moon,
  Sun,
  CheckCircle2,
  Building2,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Button } from '../Button';
import { cn } from '../lib/utils';

interface TopNavProps {
  onPostJob?: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenMessages?: () => void;
  onOpenNotifications?: () => void;
  isGuest?: boolean;
  guestRole?: 'hr' | 'jobseeker';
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

export function TopNav({ onPostJob, activeTab, setActiveTab, onOpenMessages, onOpenNotifications, isGuest = false, guestRole }: TopNavProps) {
  const { user, notifications } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const unreadNotificationsCount = notifications ? notifications.filter(n => !n.read).length : 0;

  const navItems = isGuest 
    ? (guestRole === 'hr' ? hrNavItems : jobSeekerNavItems)
    : (user?.role === 'hr' ? hrNavItems : jobSeekerNavItems);

  const displayRole = isGuest ? guestRole : user?.role;
  const displayInitial = user?.name?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || 'S';

  return (
    <header className="h-16 md:h-[84px] lg:h-[88px] xl:h-[94px] bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-3 md:px-6 lg:px-8 xl:px-12 flex items-center justify-between fixed top-0 left-0 right-0 z-50 shadow-sm transition-all duration-300">
      {/* Left Section: Logo - Responsive width */}
      <div className="flex-shrink-0 flex items-center pr-2 md:w-48 lg:w-64">
        <div className="flex items-center gap-3 md:gap-4 cursor-pointer select-none group" onClick={() => setActiveTab('dashboard')}>
          <div className="w-10 h-10 md:w-11 md:h-11 lg:w-12 lg:h-12 xl:w-13 xl:h-13 flex items-center justify-center p-0 rounded-lg md:rounded-xl overflow-hidden transition-transform duration-300 group-hover:scale-105 shrink-0">
            <img 
              src="/assets/Vector.svg"
              alt="SecureVitae Logo" 
              className="w-full h-full object-contain scale-[1.2]" 
            />
          </div>
          <div className="flex flex-col min-w-0 ml-1">
            <h1 className="text-sm md:text-xl lg:text-2xl xl:text-[26px] font-black tracking-tighter leading-none bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent transition-all duration-300">
              SecureVitae
            </h1>
            <p className="text-[7px] md:text-[10px] lg:text-xs xl:text-[13px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-[0.25em] mt-1 flex items-center gap-1.5 transition-all duration-300">
              <span className="w-1 h-1 rounded-full bg-emerald-500" />
              {displayRole === 'hr' ? 'Employer' : 'Job Seeker'}
              {user?.verificationStatus === 'approved' && (
                <ShieldCheck size={14} className="text-emerald-500 shrink-0 ml-1" />
              )}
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
              className={cn(
                "w-4 h-4 md:w-5 md:h-5 lg:w-[22px] lg:h-[22px] xl:w-6 xl:h-6 mb-0.5 md:mb-1 transition-transform duration-300 group-hover:scale-110", 
                activeTab === item.id ? "text-emerald-600" : "text-slate-500 dark:text-slate-400"
              )} 
            />
            <div className="relative">
              <span className="text-[9px] md:text-[11px] lg:text-xs xl:text-[13px] font-bold tracking-tight whitespace-nowrap transition-all duration-300">{item.label}</span>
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
        {/* Post a Job button only for HR */}
        {!isGuest && user?.role === 'hr' && (
          <Button 
            variant="secondary"
            onClick={onPostJob}
            className="hidden lg:flex items-center gap-2 px-4 py-2 rounded-xl font-bold shadow-lg shadow-emerald-600/20 transition-all active:scale-95 shrink-0 text-sm"
          >
            Post a Job
          </Button>
        )}
 
        {isGuest ? (
          <div className="flex items-center gap-2 md:gap-3">
            <Button 
              variant="outline"
              onClick={() => window.location.href = '/login'}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold border-2 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all active:scale-95 shrink-0 text-sm md:text-base text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-800"
            >
              Sign In
            </Button>
            <Button 
              onClick={() => window.location.href = '/signup'}
              className="flex items-center gap-2 px-4 md:px-6 py-2.5 rounded-xl font-bold shadow-lg shadow-emerald-600/20 transition-all active:scale-95 shrink-0 text-sm md:text-base"
            >
              Sign Up
            </Button>
          </div>
        ) : (
          <>
            <button 
              onClick={() => onOpenMessages?.()}
              className="p-1.5 md:p-2 lg:p-2.5 xl:p-3 text-slate-500 dark:text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-slate-800 rounded-xl transition-all"
              title="Messages"
            >
              <MessageSquare className="w-[18px] h-[18px] md:w-5 md:h-5 lg:w-[22px] lg:h-[22px] xl:w-[24px] xl:h-[24px]" />
            </button>
 
            <button 
              onClick={() => onOpenNotifications?.()}
              className="relative p-1.5 md:p-2 lg:p-2.5 xl:p-3 text-slate-500 dark:text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-slate-800 rounded-xl transition-all"
            >
              <Bell className="w-[18px] h-[18px] md:w-5 md:h-5 lg:w-[22px] lg:h-[22px] xl:w-[24px] xl:h-[24px]" />
              {unreadNotificationsCount > 0 && (
                <span className="absolute top-1 right-1 md:top-1.5 md:right-1.5 min-w-[16px] h-4 bg-red-500 rounded-full text-[9px] font-bold text-white flex items-center justify-center px-1 border-2 border-white dark:border-slate-900">
                  {unreadNotificationsCount}
                </span>
              )}
            </button>
          </>
        )}
      </div>
    </header>
  );
}
