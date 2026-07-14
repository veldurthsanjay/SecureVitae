import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { cn } from '../../lib/utils';

export function Badge({ children, className, icon, ...props }: { children: React.ReactNode; className?: string; icon?: React.ReactNode | null; [key: string]: any }) {
  return (
    <span 
      className={cn('inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-800 transition-colors duration-200', className)}
      {...props}
    >
      {icon === undefined ? <CheckCircle2 size={10} /> : icon}
      {children}
    </span>
  );
}
