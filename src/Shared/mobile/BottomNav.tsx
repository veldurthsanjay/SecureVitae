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
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 px-2 py-1 flex items-center justify-around z-50 pb-safe shadow-[0_-4px_12px_rgba(0,0,0,0.05)] transition-all duration-200">
      {navItems.map((item) => (
        <button
          key={item.id}
          onClick={() => setActiveTab(item.id)}
          className={cn(
            "flex flex-col items-center justify-center p-2 rounded-xl transition-all duration-200 relative min-w-[60px]",
            activeTab === item.id 
              ? "text-emerald-600" 
              : "text-slate-400 dark:text-slate-500"
          )}
        >
          <item.icon size={20} className={cn("mb-0.5", activeTab === item.id ? "text-emerald-600" : "text-slate-400 dark:text-slate-500")} />
          <span className="text-[9px] font-bold tracking-tight">{item.label}</span>
          {activeTab === item.id && (
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-6 h-0.5 bg-emerald-600 rounded-full" />
          )}
        </button>
      ))}
    </nav>
  );
}
