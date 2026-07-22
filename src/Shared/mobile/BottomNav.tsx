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
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-lg border-t border-slate-200/50 dark:border-slate-800/50 px-3 py-2 flex items-center justify-around z-50 pb-safe shadow-[0_-8px_30px_rgb(0,0,0,0.03)] dark:shadow-[0_-8px_30px_rgba(0,0,0,0.3)] transition-all duration-300">
      {navItems.map((item) => (
        <button
          key={item.id}
          onClick={() => setActiveTab(item.id)}
          className={cn(
            "flex flex-col items-center justify-center py-1.5 px-3 rounded-2xl transition-all duration-200 active:scale-90 relative min-w-[64px] gap-0.5",
            activeTab === item.id 
              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-extrabold" 
              : "text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-400 font-medium"
          )}
        >
          <item.icon 
            size={18} 
            className={cn(
              "transition-transform duration-200", 
              activeTab === item.id ? "scale-105 text-emerald-600 dark:text-emerald-400" : "text-slate-400 dark:text-slate-500"
            )} 
          />
          <span className="text-[10px] tracking-tight">{item.label}</span>
        </button>
      ))}
    </nav>
  );
}
