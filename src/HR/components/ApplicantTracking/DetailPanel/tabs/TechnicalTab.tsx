import React from 'react';
import { ClipboardList, Clock, Briefcase, Link, Send, ExternalLink, CheckCheck, Calendar } from 'lucide-react';
import { Card } from '../../../../../Shared/Card';

interface TechnicalTabProps {
  selectedApplicant: any;
  onSendAssignmentClick: () => void;
  onMarkReviewed: () => Promise<void>;
}

export function TechnicalTab({
  selectedApplicant,
  onSendAssignmentClick,
  onMarkReviewed
}: TechnicalTabProps) {
  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Technical Assignment section */}
      <Card className="p-4 sm:p-6 border-orange-100 dark:border-orange-900/30 bg-orange-50/30 dark:bg-orange-900/10 rounded-2xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xs font-black text-orange-700 dark:text-orange-400 uppercase tracking-widest flex items-center gap-2">
            <ClipboardList size={16} /> Technical Assignment Task
          </h3>
          {selectedApplicant.assignment ? (
            <span className={`text-[10px] font-black uppercase px-2 py-1 rounded-full ${selectedApplicant.assignment.status === 'submitted' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
              selectedApplicant.assignment.status === 'reviewed' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' :
                'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'
              }`}>
              {selectedApplicant.assignment.status === 'submitted' ? '✓ Submitted' :
                selectedApplicant.assignment.status === 'reviewed' ? '✓ Reviewed' : '⏳ Pending'}
            </span>
          ) : null}
        </div>

        {selectedApplicant.assignment ? (
          <div className="space-y-3">
            <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-orange-100 dark:border-orange-900/20">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Title</p>
              <p className="text-sm font-bold text-slate-800 dark:text-white">{selectedApplicant.assignment.title}</p>
            </div>
            <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-orange-100 dark:border-orange-900/20">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Description</p>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{selectedApplicant.assignment.description}</p>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-[11px] font-bold text-slate-500">
              {selectedApplicant.assignment.dueDate && (
                <div className="flex items-center gap-1">
                  <Clock size={12} className="text-orange-500" />
                  <span>Due: {selectedApplicant.assignment.dueDate}</span>
                </div>
              )}
              {selectedApplicant.assignment.estimatedTime && (
                <div className="flex items-center gap-1">
                  <Briefcase size={12} className="text-emerald-500" />
                  <span>Time: {selectedApplicant.assignment.estimatedTime}</span>
                </div>
              )}
            </div>
            {selectedApplicant.assignment.resourceLink && (
              <div className="pt-1">
                <a
                  href={selectedApplicant.assignment.resourceLink.startsWith('http') ? selectedApplicant.assignment.resourceLink : `https://${selectedApplicant.assignment.resourceLink}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-bold text-emerald-600 hover:underline flex items-center gap-1.5"
                >
                  <Link size={12} /> Starter Resource Link
                </a>
              </div>
            )}
            {selectedApplicant.assignment.submissionUrl && (
              <div className="p-4 bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-900/30 rounded-xl mt-4">
                <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider mb-2 flex items-center gap-1.5"><Send size={12} /> Candidate Submitted Work</p>
                <a href={selectedApplicant.assignment.submissionUrl.startsWith('http') ? selectedApplicant.assignment.submissionUrl : `https://${selectedApplicant.submissionUrl}`} target="_blank" rel="noreferrer" className="text-xs text-emerald-700 dark:text-emerald-400 hover:underline font-bold break-all flex items-center gap-2">
                  <ExternalLink size={13} /> View Candidate Solution
                </a>
                {selectedApplicant.assignment.status === 'submitted' && (
                  <button
                    onClick={onMarkReviewed}
                    className="mt-2.5 flex items-center gap-1.5 text-[9px] font-black uppercase text-emerald-700 bg-emerald-100 px-3 py-1.5 rounded-lg hover:bg-emerald-200 transition-colors cursor-pointer"
                  >
                    <CheckCheck size={12} /> Mark as Reviewed
                  </button>
                )}
              </div>
            )}
          </div>
        ) : (
          <button
            onClick={onSendAssignmentClick}
            className="w-full py-3 border-2 border-dashed border-orange-200 dark:border-orange-850 rounded-xl text-orange-500 hover:border-orange-400 hover:bg-orange-50 dark:hover:bg-orange-900/10 transition-all text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            <ClipboardList size={16} /> Send Technical Assignment
          </button>
        )}
      </Card>

      {/* Interview Phase active details */}
      {selectedApplicant.status === 'interview' && (
        <div className="p-4 bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-900/30 rounded-2xl flex items-start gap-3">
          <div className="w-8 h-8 rounded-full bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-sm mt-0.5">
            <Calendar size={16} />
          </div>
          <div>
            <h5 className="text-xs font-black text-slate-800 dark:text-white uppercase tracking-wider">Interview Scheduled</h5>
            <p className="text-xs text-amber-700 dark:text-amber-400 font-bold mt-1 leading-relaxed">
              Schedule dates, set meeting rooms, and write interviewer evaluation feedback notes in the dedicated "Interviews" dashboard accessed from the top navigation menu.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
