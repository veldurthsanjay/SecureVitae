import React from 'react';
import { LayoutDashboard, Users, Briefcase, Activity, ShieldCheck, Settings, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export type AdminTab = 'overview' | 'users' | 'jobs' | 'activity' | 'verifications' | 'reviews';

interface AdminSidebarProps {
  activeTab: AdminTab;
  setActiveTab: (tab: AdminTab) => void;
  pendingCount: number;
}

export function AdminSidebar({ activeTab, setActiveTab, pendingCount }: AdminSidebarProps) {
  type TabItem = {
    id: AdminTab;
    label: string;
    icon: any;
    badge?: number;
  };

  const tabs: TabItem[] = [
    { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
    { id: 'verifications', label: 'Verifications', icon: ShieldCheck, badge: pendingCount },
    { id: 'users', label: 'User Directory', icon: Users },
    { id: 'jobs', label: 'Job Registry', icon: Briefcase },
    { id: 'reviews', label: 'Platform Reviews', icon: MessageSquare },
    { id: 'activity', label: 'Audit Logs', icon: Activity },
  ];

  return (
    <aside className="w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col h-[calc(100vh-80px)] sticky top-[80px]">
      <div className="p-6">
        <h2 className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-4">
          Admin Modules
        </h2>
        <nav className="space-y-2">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as AdminTab)}
                className={`w-full flex items-center justify-between p-3 rounded-xl transition-all duration-200 ${
                  isActive 
                    ? 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 font-bold shadow-sm' 
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white font-medium'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon size={18} className={isActive ? 'text-red-500' : 'text-slate-400'} />
                  <span className="text-sm">{tab.label}</span>
                </div>
                {tab.badge !== undefined && tab.badge > 0 && (
                  <span className="bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400 px-2 py-0.5 rounded-md text-[10px] font-black">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
      
      <div className="mt-auto p-6 border-t border-slate-200 dark:border-slate-800">
        <button className="flex items-center gap-3 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors w-full p-2 rounded-lg font-medium text-sm">
          <Settings size={18} />
          Platform Settings
        </button>
      </div>
    </aside>
  );
}
