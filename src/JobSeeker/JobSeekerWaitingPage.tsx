import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ShieldCheck, Clock, ArrowLeft, CheckCircle, RefreshCcw, Sparkles, Linkedin } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../Shared/context/AuthContext';
import { Button } from '../Shared/Button';
import { Card } from '../Shared/Card';

export default function JobSeekerWaitingPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes default

  useEffect(() => {
    const savedTime = localStorage.getItem('seekerVerificationTimer');
    const now = Math.floor(Date.now() / 1000);
    
    if (savedTime) {
      const remaining = parseInt(savedTime) - now;
      if (remaining > 0) {
        setTimeLeft(remaining);
      } else {
        const nextTime = now + 600;
        localStorage.setItem('seekerVerificationTimer', nextTime.toString());
        setTimeLeft(600);
      }
    } else {
      const firstTime = now + 600;
      localStorage.setItem('seekerVerificationTimer', firstTime.toString());
      setTimeLeft(600);
    }
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          const now = Math.floor(Date.now() / 1000);
          const nextTime = now + 600;
          localStorage.setItem('seekerVerificationTimer', nextTime.toString());
          return 600;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4 sm:p-6 lg:p-8 transition-colors duration-200">
      <motion.div 
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-4xl"
      >
        <Card className="relative p-6 sm:p-10 lg:p-14 text-center border-t-4 border-t-emerald-500 dark:border-t-emerald-600 bg-white dark:bg-slate-900 rounded-3xl shadow-2xl shadow-slate-200/50 dark:shadow-none transition-all">
          <div className="flex flex-col items-center">
            <button
              onClick={() => navigate('/job-seeker/dashboard')}
              className="mb-8 p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-all group"
            >
              <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
            </button>

            <div className="relative mb-8">
              <div className="w-40 h-40 rounded-full border-8 border-slate-50 dark:border-slate-800 flex items-center justify-center flex-col relative">
                <motion.div 
                  initial={{ rotate: 0 }}
                  animate={{ rotate: 360 }}
                  transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-0 border-t-8 border-emerald-500 rounded-full"
                />
                <span className="text-4xl font-black text-slate-900 dark:text-white tabular-nums tracking-tighter">
                  {formatTime(timeLeft)}
                </span>
                <span className="text-[10px] font-black text-emerald-600 dark:text-emerald-500 uppercase tracking-widest mt-1">Trust Check</span>
              </div>
              <motion.div 
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute -top-2 -right-2 bg-emerald-500 text-white p-3 rounded-2xl shadow-lg"
              >
                <ShieldCheck size={28} />
              </motion.div>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-4">
              Building Your Professional Shield
            </h1>
            
            <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 max-w-xl mx-auto leading-relaxed font-medium">
              We are currently validating your professional networks and academic details. This high-trust verification typically takes about 10 minutes.
            </p>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4 w-full">
              <div className="p-4 bg-emerald-50/50 dark:bg-emerald-900/10 border border-emerald-100/50 dark:border-emerald-800/30 rounded-2xl flex flex-col items-center gap-3">
                <Linkedin size={20} className="text-emerald-600" />
                <p className="text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-widest">Network Audit</p>
              </div>
              <div className="p-4 bg-emerald-50/50 dark:bg-emerald-900/10 border border-emerald-100/50 dark:border-emerald-800/30 rounded-2xl flex flex-col items-center gap-3">
                <CheckCircle size={20} className="text-emerald-600" />
                <p className="text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-widest">Profile Safe</p>
              </div>
              <div className="p-4 bg-emerald-50/50 dark:bg-emerald-900/10 border border-emerald-100/50 dark:border-emerald-800/30 rounded-2xl flex flex-col items-center gap-3">
                <RefreshCcw size={20} className="text-emerald-600" />
                <p className="text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-widest">Auto-Merge</p>
              </div>
            </div>

            <div className="mt-10 pt-10 border-t border-slate-100 dark:border-slate-800 w-full flex flex-col items-center">
              <div className="flex items-center gap-2 mb-6">
                <Sparkles size={16} className="text-amber-500 animate-pulse" />
                <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400">You will be notified once your profile is live.</p>
              </div>
              <div className="flex gap-4 w-full sm:w-auto">
                <Button
                  onClick={() => navigate('/job-seeker/dashboard')}
                  className="flex-1 sm:flex-none px-12 py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-black uppercase tracking-widest shadow-xl shadow-emerald-500/20 rounded-2xl"
                >
                  Return to Dashboard
                </Button>
              </div>
            </div>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
