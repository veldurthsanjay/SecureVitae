import React from 'react';
import { cn } from '../../../../Shared/lib/utils';
import { RealtimeApplication } from '../../../../Shared/context/RealtimeContext';
import { User } from '../../../../Shared/context/AuthContext';
import { ApplicantCard } from './ApplicantCard';

interface KanbanColumnProps {
  key?: any;
  col: {
    id: RealtimeApplication['status'];
    label: string;
    color: string;
  };
  colApplicants: RealtimeApplication[];
  allUsers: User[];
  draggedOverColumn: string | null;
  onDragOver: (e: React.DragEvent, status: RealtimeApplication['status']) => void;
  onDrop: (e: React.DragEvent, status: RealtimeApplication['status']) => void;
  onDragLeave: () => void;
  onDragStart: (e: React.DragEvent, id: string) => void;
  onSelect: (id: string) => void;
  onPromote: (applicant: RealtimeApplication) => void;
  onReject: (applicant: RealtimeApplication) => void;
}

export function KanbanColumn({
  col,
  colApplicants,
  allUsers,
  draggedOverColumn,
  onDragOver,
  onDrop,
  onDragLeave,
  onDragStart,
  onSelect,
  onPromote,
  onReject
}: KanbanColumnProps) {
  const avgMatch = colApplicants.length > 0
    ? Math.round(colApplicants.reduce((acc, curr) => acc + curr.matchScore, 0) / colApplicants.length)
    : 0;

  return (
    <div
      onDragOver={(e) => onDragOver(e, col.id)}
      onDrop={(e) => onDrop(e, col.id)}
      onDragLeave={onDragLeave}
      className={cn(
        "w-72 shrink-0 bg-slate-100/50 dark:bg-slate-900/40 border border-slate-200/40 dark:border-slate-800/40 rounded-2xl p-4 flex flex-col max-h-[70vh] transition-all duration-200 select-none",
        draggedOverColumn === col.id && "bg-slate-200/50 dark:bg-slate-800/50 scale-[1.01] ring-2 ring-emerald-500/20 border-emerald-500/30"
      )}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between mb-4 shrink-0 px-1">
        <div>
          <div className="flex items-center gap-2">
            <div className={cn("w-2 h-2 rounded-full", col.color)} />
            <span className="font-extrabold text-sm text-slate-800 dark:text-white uppercase tracking-wider">{col.label}</span>
          </div>
          {colApplicants.length > 1 && (
            <p className="text-[10px] text-slate-400 font-bold mt-1">Avg Match: {avgMatch}%</p>
          )}
        </div>
        <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-slate-200/60 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
          {colApplicants.length}
        </span>
      </div>

      {/* Candidate Cards Stream */}
      <div className="flex-1 overflow-y-auto space-y-3 pr-1 custom-scrollbar min-h-[250px]">
        {colApplicants.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 px-4 border border-dashed border-slate-200 dark:border-slate-800/80 rounded-xl text-slate-400 text-center text-xs font-bold bg-white/40 dark:bg-slate-900/10">
            Drag candidates here
          </div>
        ) : (
          colApplicants.map((applicant) => (
            <ApplicantCard
              key={applicant.id}
              applicant={applicant}
              allUsers={allUsers}
              onSelect={onSelect}
              onPromote={onPromote}
              onReject={onReject}
              onDragStart={onDragStart}
            />
          ))
        )}
      </div>
    </div>
  );
}
