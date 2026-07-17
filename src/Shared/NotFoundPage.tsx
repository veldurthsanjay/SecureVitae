import React from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { Home, ArrowLeft, Shield, Search } from 'lucide-react';
import { useAuth } from './context/AuthContext';
import { Button } from './Button';
import { Card } from './Card';

export default function NotFoundPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleGoHome = () => {
    if (user?.role === 'hr') navigate('/hr/dashboard');
    else if (user?.role === 'jobseeker') navigate('/job-seeker/dashboard');
    else if (user?.role === 'admin') navigate('/admin/dashboard');
    else navigate('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50/30 via-white to-teal-50/20 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 flex items-center justify-center p-4 sm:p-6 relative overflow-hidden transition-colors duration-200">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-teal-500/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-md w-full">
        <Card className="bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800/80 backdrop-blur-md p-8 rounded-[2rem] shadow-2xl text-center flex flex-col items-center">
          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex items-center gap-2 mb-8"
          >
            <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
              <Shield className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <span className="text-lg font-black tracking-tighter bg-gradient-to-r from-emerald-600 to-teal-500 dark:from-emerald-400 dark:to-teal-400 bg-clip-text text-transparent">
              SecureVitae™
            </span>
          </motion.div>

          {/* 404 Text */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-8xl font-black leading-none bg-gradient-to-b from-emerald-600 via-teal-500 to-emerald-700 dark:from-emerald-400 dark:via-teal-400 dark:to-emerald-600 bg-clip-text text-transparent mb-4"
          >
            404
          </motion.div>

          {/* Icon */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-center mb-6"
          >
            <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/50 rounded-2xl">
              <Search className="w-6 h-6 text-slate-500 dark:text-slate-400" />
            </div>
          </motion.div>

          {/* Message */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2.5">
              Page Not Found
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-sm">
              The page you're looking for doesn't exist, was removed, or has been moved.
            </p>
          </motion.div>

          {/* Actions */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col sm:flex-row gap-3 w-full justify-center"
          >
            <Button
              variant="outline"
              onClick={() => navigate(-1)}
              className="flex-1 gap-2 rounded-xl py-3 dark:border-slate-800 font-bold text-sm h-11"
            >
              <ArrowLeft className="w-4 h-4" />
              Go Back
            </Button>
            <Button
              onClick={handleGoHome}
              className="flex-1 gap-2 rounded-xl py-3 font-bold text-sm bg-emerald-600 hover:bg-emerald-700 text-white shadow-xl shadow-emerald-500/10 border-none h-11"
            >
              <Home className="w-4 h-4" />
              Dashboard
            </Button>
          </motion.div>

          {/* Help link */}
          <p className="mt-8 text-slate-400 dark:text-slate-500 text-xs">
            Need help?{' '}
            <a
              href="/contact"
              className="text-emerald-600 dark:text-emerald-400 hover:underline font-bold"
            >
              Contact Support
            </a>
          </p>
        </Card>
      </div>
    </div>
  );
}
