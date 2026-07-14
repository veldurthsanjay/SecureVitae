import React from 'react';
import { motion } from 'motion/react';
import { cn } from '../../lib/utils';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'primary' | 'white' | 'dual';
  className?: string;
  label?: string;
  fullscreen?: boolean;
  showLogo?: boolean;
}

export function LoadingSpinner({
  size = 'md',
  variant = 'primary',
  className,
  label,
  fullscreen = false,
  showLogo = true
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
        {/* Center Logo Badge (for md, lg, xl sizes) */}
        {showLogo && size !== 'sm' && (
          <motion.div
            className="absolute inset-[12%] rounded-full overflow-hidden flex items-center justify-center bg-[#04A875]"
            animate={{ scale: [0.97, 1.03, 0.97] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          >
            <img 
              src="/assets/Vector.svg" 
              alt="SecureVitae" 
              className="w-full h-full object-cover rounded-full" 
            />
          </motion.div>
        )}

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
          <div className="relative flex items-center justify-center w-24 h-24 mb-6">
            <LoadingSpinner size="xl" variant="primary" className="absolute inset-0 w-full h-full scale-[1.5]" showLogo={true} />
          </div>
          <div className="text-center space-y-1">
            <h3 className="text-3xl font-black tracking-tight bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">
              {label || "SecureVitae"}
            </h3>
            {!label && (
              <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest">is loading...</p>
            )}
            <p className="text-xs text-slate-400 font-medium tracking-widest uppercase mt-2">Initializing Secure Environment</p>
          </div>
        </div>
      </div>
    );
  }

  return spinner;
}
