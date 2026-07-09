import React from 'react';
import { motion } from 'motion/react';
import { BadgeCheck, Sparkles, CheckCheck, XCircle } from 'lucide-react';
import { cn } from '../../../../Shared/lib/utils';
import { RealtimeApplication } from '../../../../Shared/context/RealtimeContext';
import { User } from '../../../../Shared/context/AuthContext';

interface ApplicantCardProps {
  key?: any;
  applicant: RealtimeApplication;
  allUsers: User[];
  onSelect: (id: string) => void;
  onPromote: (applicant: RealtimeApplication) => void;
  onReject: (applicant: RealtimeApplication) => void;
  onDragStart: (e: React.DragEvent, id: string) => void;
}

export function ApplicantCard({
  applicant,
  allUsers,
  onSelect,
  onPromote,
  onReject,
  onDragStart
}: ApplicantCardProps) {
  const cardUser = allUsers.find(u => u.id === applicant.userId);
  const notice = cardUser?.noticePeriod || applicant.noticePeriod || '';
  const skills = cardUser?.resume?.skills || (applicant as any).skills || [];
  const isVerified = cardUser?.verificationStatus === 'approved';

  return (
    <motion.div
      draggable
      onDragStart={(e) => onDragStart(e as any, applicant.id)}
      onClick={() => onSelect(applicant.id)}
      className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-xl p-4 shadow-sm hover:shadow-md cursor-grab active:cursor-grabbing transition-all hover:border-emerald-500/50 dark:hover:border-emerald-500/50 group relative select-none"
    >
      <div className="flex justify-between items-start gap-2 mb-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 min-w-0">
            <h5 className="font-bold text-slate-800 dark:text-white group-hover:text-emerald-600 transition-colors truncate text-sm">
              {applicant.name}
            </h5>
            {isVerified && (
              <BadgeCheck size={14} className="text-blue-500 fill-blue-500/10 shrink-0" title="Verified Professional" />
            )}
          </div>
          <p className="text-[10px] text-slate-500 truncate mt-0.5">
            {cardUser?.headline || applicant.jobTitle || 'Professional'}
          </p>
        </div>
        <div className="flex items-center gap-1 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 text-[9px] font-bold px-1.5 py-0.5 rounded-md border border-emerald-100 dark:border-emerald-800/40 shrink-0">
          <Sparkles size={9} className="text-emerald-500 fill-emerald-500/20 shrink-0" />
          {applicant.matchScore}%
        </div>
      </div>

      {/* Fast Joiner Notice Badge */}
      {notice && (notice.toLowerCase().includes('immediate') || notice.toLowerCase().includes('15') || notice.toLowerCase().includes('0') || notice.toLowerCase().includes('10')) && (
        <div className="mt-2">
          <span className="px-1.5 py-0.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[8px] font-black rounded border border-emerald-500/20 uppercase tracking-wider">
            Fast Joiner
          </span>
        </div>
      )}

      {/* Top 3 Skills Chips */}
      {skills && skills.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-3">
          {skills.slice(0, 3).map((skill: string, idx: number) => (
            <span key={idx} className="px-1.5 py-0.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700/60 text-[9px] font-bold text-slate-500 dark:text-slate-400 rounded">
              {skill}
            </span>
          ))}
          {skills.length > 3 && (
            <span className="text-[9px] font-bold text-slate-450 self-center pl-0.5">+{skills.length - 3}</span>
          )}
        </div>
      )}

      <div className="flex justify-between items-center text-[10px] font-bold text-slate-400 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
        <span className="truncate max-w-[120px]">{applicant.location || 'Remote'}</span>
        
        <div className="relative h-5 flex items-center justify-end min-w-[50px] overflow-hidden">
          {/* Applied Date - hidden on hover */}
          <span className="transition-opacity duration-200 group-hover:opacity-0 whitespace-nowrap">
            {(() => {
              const raw = applicant.appliedAt;
              if (!raw) return 'Recently';
              const d = (raw as any)?.seconds ? new Date((raw as any).seconds * 1000) : new Date(raw);
              return isNaN(d.getTime()) ? 'Recently' : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
            })()}
          </span>

          {/* Quick Actions - visible on hover */}
          <div className="absolute right-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center gap-1 z-10">
            {applicant.status !== 'rejected' && applicant.status !== 'offer' && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onPromote(applicant);
                }}
                className="w-5 h-5 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center border border-emerald-200 dark:border-emerald-800/40 hover:bg-emerald-600 hover:text-white dark:hover:bg-emerald-500 dark:hover:text-slate-950 transition-colors shadow-sm cursor-pointer"
                title={applicant.status === 'shortlisted' ? "Send Technical Assignment" : "Promote Candidate"}
              >
                <CheckCheck size={10} />
              </button>
            )}
            
            {applicant.status !== 'rejected' && applicant.status !== 'offer' && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onReject(applicant);
                }}
                className="w-5 h-5 rounded-full bg-red-50 dark:bg-red-955 text-red-600 dark:text-red-400 flex items-center justify-center border border-red-200 dark:border-red-900/40 hover:bg-red-600 hover:text-white dark:hover:bg-red-500 dark:hover:text-slate-950 transition-colors shadow-sm cursor-pointer"
                title="Reject Candidate"
              >
                <XCircle size={10} />
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
