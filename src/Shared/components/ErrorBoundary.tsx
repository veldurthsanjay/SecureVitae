// @ts-nocheck — TypeScript class field resolution is incompatible with
// "useDefineForClassFields": false + React 19 class component types.
// This file is infrastructure-only and has no business logic to type-check.
import React from 'react';
import { motion } from 'motion/react';
import { AlertTriangle, RefreshCw, Home, Shield } from 'lucide-react';
import { Card } from '../Card';
import { Button } from '../Button';

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
    this.handleReset = this.handleReset.bind(this);
    this.handleReload = this.handleReload.bind(this);
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message ?? 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error, info) {
    try {
      localStorage.setItem('sv_last_error', JSON.stringify({
        message: error?.message || 'Unknown error',
        stack: error?.stack || '',
        componentStack: info?.componentStack || ''
      }));
    } catch (e) {
      // Ignore storage errors
    }
    if (import.meta.env.DEV) {
      console.error('ErrorBoundary caught:', error, info);
    }
  }

  handleReset() {
    this.setState({ hasError: false, errorMessage: '' });
    localStorage.removeItem('sv_posting_type');
    localStorage.removeItem('sv_walkin_builder_data');
    localStorage.removeItem('sv_job_builder_step');
    localStorage.removeItem('sv_job_builder_data');
    window.location.href = '/';
  }

  handleReload() {
    localStorage.removeItem('sv_posting_type');
    localStorage.removeItem('sv_walkin_builder_data');
    localStorage.removeItem('sv_job_builder_step');
    localStorage.removeItem('sv_job_builder_data');
    window.location.reload();
  }

  render() {
    if (this.state.hasError) {
      return (
        <ErrorFallback
          errorMessage={this.state.errorMessage}
          onReset={this.handleReset}
          onReload={this.handleReload}
        />
      );
    }
    return this.props.children;
  }
}

function ErrorFallback({ errorMessage, onReset, onReload }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50/20 via-white to-orange-50/20 dark:from-slate-950 dark:via-slate-900 dark:to-red-950/20 flex items-center justify-center p-4 sm:p-6 relative overflow-hidden transition-colors duration-200">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/3 left-1/4 w-96 h-96 bg-red-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/3 right-1/4 w-96 h-96 bg-orange-500/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-md w-full animate-fade-in">
        <Card className="bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800/80 backdrop-blur-md p-8 rounded-[2rem] shadow-2xl text-center flex flex-col items-center">
          {/* Logo */}
          <div className="flex items-center gap-2 mb-8">
            <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
              <Shield className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <span className="text-lg font-black tracking-tighter bg-gradient-to-r from-emerald-600 to-teal-500 dark:from-emerald-400 dark:to-teal-400 bg-clip-text text-transparent">
              SecureVitae™
            </span>
          </div>

          {/* Warning Icon */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', bounce: 0.4 }}
            className="flex justify-center mb-6"
          >
            <div className="p-4.5 bg-red-50 dark:bg-red-950/30 border border-red-100 dark:border-red-900/30 rounded-2xl">
              <AlertTriangle className="w-8 h-8 text-red-500 dark:text-red-400 animate-pulse" />
            </div>
          </motion.div>

          {/* Message */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2.5">
              Something Went Wrong
            </h1>
            <p className="text-slate-505 dark:text-slate-450 text-sm leading-relaxed max-w-sm">
              An unexpected display issue occurred. Your profile data and active sessions remain fully safe.
            </p>
            {import.meta.env.DEV && errorMessage && (
              <div className="text-left bg-red-50/50 dark:bg-slate-950 border border-red-100 dark:border-red-950 rounded-xl p-3.5 mt-4 max-h-32 overflow-y-auto">
                <p className="text-red-600 dark:text-red-400 text-xs font-mono break-all">{errorMessage}</p>
              </div>
            )}
          </motion.div>

          {/* Actions */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col sm:flex-row gap-3 w-full justify-center"
          >
            <Button
              variant="outline"
              onClick={onReload}
              className="flex-1 gap-2 rounded-xl py-3 dark:border-slate-800 font-bold text-sm h-11"
            >
              <RefreshCw className="w-4 h-4" />
              Reload Page
            </Button>
            <Button
              onClick={onReset}
              className="flex-1 gap-2 rounded-xl py-3 font-bold text-sm bg-emerald-600 hover:bg-emerald-700 text-white shadow-xl shadow-emerald-500/10 border-none h-11"
            >
              <Home className="w-4 h-4" />
              Go Home
            </Button>
          </motion.div>

          {/* Help link */}
          <p className="mt-8 text-slate-400 dark:text-slate-500 text-xs">
            If this keeps happening, please{' '}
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
