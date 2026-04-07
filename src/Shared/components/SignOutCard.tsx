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
        
        <div className="flex items-center gap-2">
          {showConfirm ? (
            <>
              <Button
                variant="ghost"
                onClick={() => setShowConfirm(false)}
                className="rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold px-3 h-9 text-xs transition-all"
              >
                Cancel
              </Button>
              <Button
                onClick={logout}
                className="rounded-xl bg-red-600 hover:bg-red-700 text-white flex items-center justify-center gap-1.5 font-bold px-4 h-9 text-xs shadow-lg shadow-red-600/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                <LogOut size={14} />
                Yes, Sign Out
              </Button>
            </>
          ) : (
            <Button
              variant="outline"
              onClick={() => setShowConfirm(true)}
              className="rounded-xl border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-center gap-1.5 font-bold px-4 h-9 text-xs shrink-0 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <LogOut size={14} />
              Sign Out
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
