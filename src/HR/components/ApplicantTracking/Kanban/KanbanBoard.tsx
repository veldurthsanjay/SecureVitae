import React from 'react';
import { RealtimeApplication } from '../../../../Shared/context/RealtimeContext';
import { User } from '../../../../Shared/context/AuthContext';
import { KanbanColumn } from './KanbanColumn';

interface KanbanBoardProps {
  key?: any;
  filteredApplicants: RealtimeApplication[];
  allUsers: User[];
  sortBy: 'matchScore' | 'experience' | 'appliedDate';
  draggedOverColumn: string | null;
  onDragOver: (e: React.DragEvent, status: RealtimeApplication['status']) => void;
  onDrop: (e: React.DragEvent, status: RealtimeApplication['status']) => void;
  onDragLeave: () => void;
  onDragStart: (e: React.DragEvent, id: string) => void;
  onSelect: (id: string) => void;
  onPromote: (applicant: RealtimeApplication) => void;
  onReject: (applicant: RealtimeApplication) => void;
}

export function KanbanBoard({
  filteredApplicants,
  allUsers,
  sortBy,
  draggedOverColumn,
  onDragOver,
  onDrop,
  onDragLeave,
  onDragStart,
  onSelect,
  onPromote,
  onReject
}: KanbanBoardProps) {
  const columns: { id: RealtimeApplication['status']; label: string; color: string }[] = [
    { id: 'applied', label: 'Applied', color: 'bg-blue-500' },
    { id: 'viewed', label: 'Viewed', color: 'bg-indigo-500' },
    { id: 'shortlisted', label: 'Shortlisted', color: 'bg-emerald-500' },
    { id: 'assignment', label: 'Assignment', color: 'bg-orange-500' },
    { id: 'interview', label: 'Interview', color: 'bg-amber-500' },
    { id: 'offer', label: 'Offer', color: 'bg-teal-500' },
    { id: 'rejected', label: 'Rejected', color: 'bg-rose-500' }
  ];

  return (
    <div className="flex items-start gap-4 overflow-x-auto pb-6 pt-2 scroll-smooth select-none min-h-[500px]">
      {columns.map((col) => {
        let colApplicants = filteredApplicants.filter(a => a.status === col.id);

        // Apply sorting rules
        colApplicants = [...colApplicants].sort((a, b) => {
          if (sortBy === 'matchScore') {
            return b.matchScore - a.matchScore;
          }
          if (sortBy === 'experience') {
            const getExpVal = (app: any) => {
              const u = allUsers.find(usr => usr.id === app.userId);
              return (u as any)?.yearsOfExperience || (app as any)?.yearsOfExperience || 0;
            };
            return getExpVal(b) - getExpVal(a);
          }
          if (sortBy === 'appliedDate') {
            const getSec = (app: any) => {
              const raw = app.appliedAt;
              if (!raw) return 0;
              return raw?.seconds ? raw.seconds * 1000 : new Date(raw).getTime();
            };
            return getSec(b) - getSec(a);
          }
          return 0;
        });

        return (
          <KanbanColumn
            key={col.id}
            col={col}
            colApplicants={colApplicants}
            allUsers={allUsers}
            draggedOverColumn={draggedOverColumn}
            onDragOver={onDragOver}
            onDrop={onDrop}
            onDragLeave={onDragLeave}
            onDragStart={onDragStart}
            onSelect={onSelect}
            onPromote={onPromote}
            onReject={onReject}
          />
        );
      })}
    </div>
  );
}
