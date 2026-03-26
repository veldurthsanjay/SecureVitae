import { Mail, Phone, MapPin, Link as LinkIcon, ShieldCheck, FileText, Eye, LogOut, Sun, Moon } from 'lucide-react';
import { Card } from '../../Shared/Card';
import { Button } from '../../Shared/Button';
import { useAuth } from '../../Shared/context/AuthContext';
import { useTheme } from '../../Shared/context/ThemeContext';
import { cn } from '../../Shared/lib/utils';

interface ProfileSidebarProps {
  setIsEditing: (val: boolean) => void;
}

export function ProfileSidebar({ setIsEditing }: ProfileSidebarProps) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  
  return (
    <div className="space-y-6">
      <Card className="p-6 sm:p-8 text-center border-purple-100 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl sm:rounded-2xl">
        <div className="relative w-32 h-32 mx-auto mb-6">
          <div className="w-full h-full rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center text-4xl font-bold text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-800 shadow-inner">
            {user?.name?.[0]?.toUpperCase() || 'U'}
          </div>
          <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center border-4 border-white dark:border-slate-900 text-white shadow-lg">
            <ShieldCheck size={20} />
          </div>
        </div>
        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-1">{user?.name}</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">{user?.headline || <span className="italic text-slate-300">Add a headline in Edit Profile</span>}</p>
        <div className="flex flex-col gap-3 text-left">
          <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
            <Mail size={14} className="text-emerald-600 shrink-0" />
            <span className="truncate">{user?.email}</span>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
            <Phone size={14} className="text-emerald-600 shrink-0" />
            <span>{user?.phone || <span className="italic">Not provided</span>}</span>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
            <MapPin size={14} className="text-emerald-600 shrink-0" />
            <span className="truncate">{user?.location || <span className="italic">Not provided</span>}</span>
          </div>
          {(user as any)?.linkedin && (
            <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
              <LinkIcon size={14} className="text-emerald-600 shrink-0" />
              <a href={(user as any).linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-emerald-500 transition-colors truncate">LinkedIn Profile</a>
            </div>
          )}
          {(user as any)?.github && (
            <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
              <LinkIcon size={14} className="text-emerald-600 shrink-0" />
              <a href={(user as any).github} target="_blank" rel="noopener noreferrer" className="hover:text-emerald-500 transition-colors truncate">GitHub Profile</a>
            </div>
          )}
          {(user as any)?.portfolio && (
            <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
              <LinkIcon size={14} className="text-emerald-600 shrink-0" />
              <a href={(user as any).portfolio} target="_blank" rel="noopener noreferrer" className="hover:text-emerald-500 transition-colors truncate">Portfolio / Website</a>
            </div>
          )}
        </div>
      </Card>

      <Card className="p-6 border-purple-100 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl">
        <h4 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-4">Verification Status</h4>
        <div className="space-y-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-500">Identity</span>
            <span className="text-emerald-600 font-bold">Verified</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-500">Email</span>
            <span className="text-emerald-600 font-bold">Verified</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-500">Experience</span>
            <span className="text-orange-500 font-bold">Pending</span>
          </div>
        </div>
      </Card>

      <Card className="p-6 border-emerald-100 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-2xl">
        <h4 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-4">Professional Documents</h4>
        {user?.resume?.resumeFileName ? (
          <div className="group relative p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-dashed border-emerald-200 dark:border-emerald-800 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600">
              <FileText size={20} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{user.resume.resumeFileName}</p>
              <p className="text-[10px] text-slate-400">Primary Resume</p>
            </div>
            <button
              onClick={() => {
                const win = window.open();
                win?.document.write(`<iframe src="${user.resume?.resumeBase64}" frameborder="0" style="border:0; top:0px; left:0px; bottom:0px; right:0px; width:100%; height:100%;" allowfullscreen></iframe>`);
              }}
              className="p-2 bg-white dark:bg-slate-800 rounded-lg shadow-sm text-emerald-600 hover:bg-emerald-50 transition-colors"
              title="View Resume"
            >
              <Eye size={16} />
            </button>
          </div>
        ) : (
          <div className="text-center p-6 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
            <FileText size={24} className="mx-auto mb-2 text-slate-300" />
            <p className="text-xs text-slate-400">No resume uploaded</p>
            <button
              onClick={() => setIsEditing(true)}
              className="text-xs font-bold text-emerald-600 mt-2 hover:underline"
            >
              Upload Now
            </button>
          </div>
        )}
      </Card>

      <Card className="p-6 border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-2xl">
        <div className="flex items-center gap-2 mb-4">
          <Sun size={18} className="text-orange-500" />
          <h4 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">Appearance</h4>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => theme !== 'light' && toggleTheme()}
            className={cn(
              "flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all",
              theme === 'light' 
                ? "border-emerald-500 bg-emerald-50/50 dark:bg-emerald-900/10" 
                : "border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700"
            )}
          >
            <Sun size={20} className={theme === 'light' ? "text-emerald-600" : "text-slate-400"} />
            <span className={cn("text-[10px] font-bold uppercase", theme === 'light' ? "text-emerald-700" : "text-slate-500")}>Light</span>
          </button>
          <button
            onClick={() => theme !== 'dark' && toggleTheme()}
            className={cn(
              "flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all",
              theme === 'dark' 
                ? "border-emerald-500 bg-emerald-50/50 dark:bg-emerald-900/10" 
                : "border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700"
            )}
          >
            <Moon size={20} className={theme === 'dark' ? "text-emerald-600" : "text-slate-400"} />
            <span className={cn("text-[10px] font-bold uppercase", theme === 'dark' ? "text-emerald-700" : "text-slate-500")}>Dark</span>
          </button>
        </div>
      </Card>
    </div>
  );
}
