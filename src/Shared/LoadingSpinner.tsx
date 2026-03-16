import React from 'react';
import { motion } from 'motion/react';
import { cn } from './lib/utils';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'primary' | 'white' | 'dual';
  className?: string;
  label?: string;
  fullscreen?: boolean;
}

export function LoadingSpinner({ 
  size = 'md', 
  variant = 'primary', 
  className,
  label,
  fullscreen = false
}: LoadingSpinnerProps) {
  const containerSize = {
    sm: 'w-5 h-5',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16',
  }[size];

  const strokeWidth = {
    sm: 2,
    md: 2.5,
    lg: 3,
    xl: 3.5,
  }[size];

  const colors = {
    primary: 'stroke-emerald-600 dark:stroke-emerald-400',
    white: 'stroke-white',
    dual: 'stroke-white dark:stroke-emerald-400'
  }[variant];

  const spinner = (
    <div className={cn("flex flex-col items-center justify-center gap-4", className)}>
      <div className={cn("relative", containerSize)}>
        {/* Track */}
        <svg className="w-full h-full opacity-10" viewBox="0 0 50 50">
          <circle
            className={cn("fill-none", colors)}
            cx="25"
            cy="25"
            r="20"
            strokeWidth={strokeWidth}
          />
        </svg>

        {/* Animated Spinner Helix */}
        <motion.svg
          className={cn("absolute inset-0", colors)}
          viewBox="0 0 50 50"
          animate={{ rotate: 360 }}
          transition={{
            duration: 1,
            repeat: Infinity,
            ease: "linear"
          }}
        >
          <motion.circle
            className="fill-none"
            cx="25"
            cy="25"
            r="20"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            initial={{ strokeDasharray: "1, 150", strokeDashoffset: 0 }}
            animate={{
              strokeDasharray: ["1, 150", "90, 150", "90, 150"],
              strokeDashoffset: [0, -35, -124]
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
        </motion.svg>
        
        {/* Glow Effect (for larger sizes) */}
        {(size === 'lg' || size === 'xl') && (
          <motion.div 
            className="absolute inset-0 bg-emerald-500/20 blur-xl rounded-full"
            animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        )}
      </div>

      {label && (
        <motion.p 
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-sm font-bold text-slate-500 dark:text-slate-400 tracking-wide uppercase"
        >
          {label}
        </motion.p>
      )}
    </div>
  );

  if (fullscreen) {
    return (
      <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-white/80 dark:bg-slate-900/80 backdrop-blur-md">
        <div className="flex flex-col items-center gap-6">
          <div className="relative">
             {/* Logo or placeholder for center icon */}
             <motion.div 
               className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-xl shadow-emerald-500/20 mb-8"
               animate={{ scale: [0.95, 1.05, 0.95] }}
               transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
             >
               <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="w-6 h-6">
                 <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
               </svg>
             </motion.div>
             <LoadingSpinner size="lg" variant="primary" />
          </div>
          <div className="text-center space-y-1">
            <h3 className="text-xl font-bold bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-400 bg-clip-text text-transparent">
              {label || "SecureVitae is loading"}
            </h3>
            <p className="text-xs text-slate-400 font-medium tracking-widest uppercase">Initializing Secure Environment</p>
          </div>
        </div>
      </div>
    );
  }

  return spinner;
}
