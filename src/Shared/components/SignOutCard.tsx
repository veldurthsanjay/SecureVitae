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
    <Card className={`p-6 border-red-50 dark:border-red-900/20 bg-red-50/20 dark:bg-red-900/5 rounded-xl sm:rounded-2xl transition-all duration-300 ${showConfirm ? 'ring-2 ring-red-500/20' : ''} ${className}`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-1">
            {showConfirm ? 'Are you sure you want to exit?' : 'Session Management'}
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {showConfirm ? 'Your current session will be ended immediately.' : 'Ready to leave? Sign out of your account securely.'}
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          {showConfirm ? (
            <>
              <Button
                variant="ghost"
                onClick={() => setShowConfirm(false)}
                className="rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold px-4 h-11 transition-all"
              >
                Cancel
              </Button>
              <Button
                onClick={logout}
                className="rounded-xl bg-red-600 hover:bg-red-700 text-white flex items-center justify-center gap-2 font-bold px-6 h-11 shadow-lg shadow-red-600/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                <LogOut size={16} />
                Yes, Sign Out
              </Button>
            </>
          ) : (
            <Button
              variant="outline"
              onClick={() => setShowConfirm(true)}
              className="rounded-xl border-red-200 dark:border-red-900/40 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center justify-center gap-2 font-bold px-8 h-12 shrink-0 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <LogOut size={18} />
              Sign Out
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
