import React, { ReactNode } from 'react';
import { cn } from '../../lib/utils';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  className?: string;
  onClick?: React.MouseEventHandler<HTMLDivElement>;
  key?: any;
}

export function Card({ children, className, ...props }: CardProps) {
  return (
    <div className={cn('bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-xl shadow-[0_2px_12px_-3px_rgba(0,0,0,0.07)] dark:shadow-none p-6 transition-colors duration-200', className)} {...props}>
      {children}
    </div>
  );
}
