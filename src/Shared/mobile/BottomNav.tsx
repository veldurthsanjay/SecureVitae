import React from 'react';
import { 
  LayoutDashboard, 
  Briefcase, 
  Users, 
  Calendar, 
  CheckCircle2,
  Building2,
  User
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { cn } from '../lib/utils';

interface BottomNavProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenMessages?: () => void;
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

export function BottomNav({ activeTab, setActiveTab, onOpenMessages, isGuest = false, guestRole }: BottomNavProps) {
  const { user } = useAuth();
  const navItems = isGuest 
    ? (guestRole === 'hr' ? hrNavItems : jobSeekerNavItems)
    : (user?.role === 'hr' ? hrNavItems : jobSeekerNavItems);

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/85 dark:bg-slate-900/85 backdrop-blur-lg border-t border-slate-200/60 dark:border-slate-800/60 px-4 py-2 flex items-center justify-around z-50 pb-safe shadow-[0_-8px_30px_rgba(0,0,0,0.03)] dark:shadow-[0_-8px_30px_rgba(0,0,0,0.25)] transition-all duration-200">
      {navItems.map((item) => (
        <button
          key={item.id}
          onClick={() => setActiveTab(item.id)}
          className={cn(
            "flex flex-col items-center justify-center py-1.5 px-3 rounded-2xl transition-all duration-200 relative min-w-[64px] active:scale-95 active:bg-slate-100/50 dark:active:bg-slate-800/50",
            activeTab === item.id 
              ? "text-emerald-600 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20" 
              : "text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-400"
          )}
        >
          <item.icon 
            size={20} 
            className={cn(
              "mb-1 transition-transform duration-200", 
              activeTab === item.id ? "scale-105 text-emerald-600 dark:text-emerald-400" : "text-slate-400 dark:text-slate-500"
            )} 
          />
          <span className="text-[9px] font-bold tracking-wider uppercase">{item.label}</span>
          {activeTab === item.id && (
            <div className="absolute bottom-0.5 w-1 h-1 bg-emerald-600 dark:bg-emerald-400 rounded-full" />
          )}
        </button>
      ))}
    </nav>
  );
}
