import React, { ReactNode } from 'react';
import { cn } from './lib/utils';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  className?: string;
  key?: any;
}

export function Card({ children, className, ...props }: CardProps) {
  return (
    <div className={cn('bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-sm p-6 transition-colors duration-200', className)} {...props}>
      {children}
    </div>
  );
}
