import React, { useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';

interface NotesTabProps {
  selectedApplicant: any;
  noteText: string;
  setNoteText: (text: string) => void;
  onSaveNote: () => Promise<void>;
  onUpdateNote: (index: number, text: string) => Promise<void>;
  onDeleteNote: (index: number) => Promise<void>;
}

export function NotesTab({
  selectedApplicant,
  noteText,
  setNoteText,
  onSaveNote,
  onUpdateNote,
  onDeleteNote
}: NotesTabProps) {
  const [editingNoteIndex, setEditingNoteIndex] = useState<number | null>(null);
  const [editingNoteText, setEditingNoteText] = useState('');

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Display existing notes */}
      {selectedApplicant.notes && Array.isArray(selectedApplicant.notes) && selectedApplicant.notes.length > 0 ? (
        <div className="space-y-3">
          {selectedApplicant.notes.map((note: any, index: number) => (
            <div key={index} className="p-4 bg-emerald-50/30 dark:bg-emerald-900/10 border border-emerald-100/50 dark:border-emerald-800/20 rounded-2xl group relative">
              {editingNoteIndex === index ? (
                <div className="space-y-3">
                  <textarea
                    className="w-full p-3 bg-white dark:bg-slate-800 border border-emerald-200 dark:border-emerald-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 min-h-[80px] text-xs dark:text-slate-200 resize-y"
                    value={editingNoteText}
                    onChange={(e) => setEditingNoteText(e.target.value)}
                  />
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => {
                        setEditingNoteIndex(null);
                        setEditingNoteText('');
                      }}
                      className="px-3 py-1.5 text-[10px] font-bold text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={async () => {
                        await onUpdateNote(index, editingNoteText);
                        setEditingNoteIndex(null);
                        setEditingNoteText('');
                      }}
                      disabled={!editingNoteText.trim()}
                      className="px-3 py-1.5 text-[10px] font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg disabled:opacity-50 transition-colors cursor-pointer"
                    >
                      Save Changes
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <p className="text-xs text-slate-700 dark:text-slate-300 whitespace-pre-wrap">{note.text}</p>
                  <div className="flex items-center justify-between mt-3">
                    <span className="text-[9px] font-bold text-emerald-600 dark:text-emerald-500 uppercase tracking-wider flex items-center gap-1">
                      {note.authorName} {note.editedAt && <span className="opacity-60 lowercase font-normal">(edited)</span>}
                    </span>
                    <span className="text-[9px] text-slate-400">
                      {note.editedAt?.toDate
                        ? new Date(note.editedAt.toDate()).toLocaleDateString()
                        : note.createdAt?.toDate
                          ? new Date(note.createdAt.toDate()).toLocaleDateString()
                          : 'Just now'}
                    </span>
                  </div>
                  <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-0.5">
                    <button
                      onClick={() => {
                        setEditingNoteIndex(index);
                        setEditingNoteText(note.text);
                      }}
                      className="p-1 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-md transition-colors cursor-pointer"
                      title="Edit Note"
                    >
                      <Pencil size={12} />
                    </button>
                    <button
                      onClick={() => onDeleteNote(index)}
                      className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition-colors cursor-pointer"
                      title="Delete Note"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-6 text-slate-400 text-xs italic">
          No evaluations notes saved yet
        </div>
      )}

      <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
        <p className="text-xs text-slate-500 font-bold mb-2">Write evaluation note</p>
        <textarea
          className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 min-h-[100px] text-xs dark:text-slate-200 resize-y"
          placeholder="Add core notes about background checks, behavioral matches..."
          value={noteText}
          onChange={(e) => setNoteText(e.target.value)}
        />
        <div className="flex justify-end mt-3">
          <button
            onClick={onSaveNote}
            disabled={!noteText.trim()}
            className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            Save Note
          </button>
        </div>
      </div>
    </div>
  );
}
