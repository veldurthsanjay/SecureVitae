import React from 'react';
import { LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Card } from '../Card';
import { Button } from '../Button';

interface SignOutCardProps {
  className?: string;
}

export function SignOutCard({ className = "" }: SignOutCardProps) {
  const { logout } = useAuth();
  const [showConfirm, setShowConfirm] = React.useState(false);

  return (
    <Card className={`p-4 sm:p-6 border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 rounded-xl sm:rounded-2xl transition-all duration-300 ${showConfirm ? 'ring-2 ring-slate-500/20' : ''} ${className}`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-1">
            {showConfirm ? 'Sign Out Confirmation' : 'Active Session'}
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {showConfirm ? 'Your current session will be ended immediately.' : 'You are currently securely signed in to your account.'}
          </p>
        </div>
        
        <div className="flex items-center gap-2.5 shrink-0">
          {showConfirm ? (
            <>
              <button
                type="button"
                onClick={logout}
                className="rounded-xl text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-500/10 flex items-center justify-center gap-1.5 font-bold px-3.5 h-9 text-xs transition-all cursor-pointer"
              >
                <LogOut size={13} />
                Yes, Sign Out
              </button>
              <Button
                type="button"
                onClick={() => setShowConfirm(false)}
                className="rounded-xl bg-red-600 hover:bg-red-700 text-white flex items-center justify-center font-bold px-4.5 h-9 text-xs shadow-lg shadow-red-600/15 transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                Cancel
              </Button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setShowConfirm(true)}
              className="rounded-xl border border-slate-200 dark:border-slate-800/80 bg-slate-100/50 dark:bg-slate-800/30 text-slate-650 dark:text-slate-400 hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-400 hover:border-red-500/30 dark:hover:border-red-500/30 flex items-center justify-center gap-1.5 font-bold px-4 h-9 text-xs shrink-0 transition-all hover:scale-[1.02] active:scale-[0.98] hover:shadow-[0_0_12px_rgba(239,68,68,0.12)] cursor-pointer"
            >
              <LogOut size={13} />
              Sign Out
            </button>
          )}
        </div>
      </div>
    </Card>
  );
}
