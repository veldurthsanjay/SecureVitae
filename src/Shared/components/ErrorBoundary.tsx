// @ts-nocheck — TypeScript class field resolution is incompatible with
// "useDefineForClassFields": false + React 19 class component types.
// This file is infrastructure-only and has no business logic to type-check.
import React from 'react';
import { motion } from 'motion/react';
import { AlertTriangle, RefreshCw, Home, Shield } from 'lucide-react';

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
    if (import.meta.env.DEV) {
      console.error('ErrorBoundary caught:', error, info);
    }
  }

  handleReset() {
    this.setState({ hasError: false, errorMessage: '' });
    window.location.href = '/';
  }

  handleReload() {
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
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-red-950 flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/3 left-1/4 w-96 h-96 bg-red-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/3 right-1/4 w-96 h-96 bg-orange-500/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 text-center max-w-lg w-full">
        <div className="flex items-center justify-center gap-2 mb-10">
          <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
            <Shield className="w-6 h-6 text-emerald-400" />
          </div>
          <span className="text-xl font-black tracking-tighter bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">
            SecureVitae™
          </span>
        </div>

        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', bounce: 0.4 }}
          className="flex justify-center mb-6"
        >
          <div className="p-5 bg-red-500/10 border border-red-500/20 rounded-2xl">
            <AlertTriangle className="w-12 h-12 text-red-400" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-8"
        >
          <h1 className="text-2xl sm:text-3xl font-bold text-white mb-3">
            Something Went Wrong
          </h1>
          <p className="text-slate-400 text-base leading-relaxed mb-4">
            An unexpected error occurred. Your data is safe — this is just a
            display issue. Please try reloading the page.
          </p>
          {import.meta.env.DEV && errorMessage && (
            <div className="text-left bg-slate-900/80 border border-red-500/20 rounded-xl p-4 mt-4">
              <p className="text-red-400 text-xs font-mono break-all">{errorMessage}</p>
            </div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="flex flex-col sm:flex-row gap-3 justify-center"
        >
          <button
            onClick={onReload}
            className="flex items-center justify-center gap-2 px-6 py-3 bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/50 text-white rounded-xl font-medium transition-all duration-200 hover:scale-105"
          >
            <RefreshCw className="w-4 h-4" />
            Reload Page
          </button>
          <button
            onClick={onReset}
            className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white rounded-xl font-medium transition-all duration-200 hover:scale-105 shadow-lg shadow-emerald-500/25"
          >
            <Home className="w-4 h-4" />
            Back to Home
          </button>
        </motion.div>

        <p className="mt-8 text-slate-600 text-sm">
          If the problem persists,{' '}
          <a
            href="/contact"
            className="text-emerald-400 hover:text-emerald-300 underline underline-offset-2 transition-colors"
          >
            contact our support team
          </a>
        </p>
      </div>
    </div>
  );
}
