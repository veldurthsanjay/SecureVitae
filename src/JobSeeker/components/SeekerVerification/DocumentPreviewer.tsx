import React from 'react';
import { CheckCircle2, Trash2, Eye } from 'lucide-react';

interface DocumentPreviewerProps {
  urlOrBase64: string;
  fileName: string;
  onDelete: () => void;
}

export function DocumentPreviewer({ urlOrBase64, fileName, onDelete }: DocumentPreviewerProps) {
  const uploadDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric'
  });

  return (
    <div className="w-full bg-white dark:bg-slate-950 rounded-[24px] border border-slate-200/60 dark:border-slate-800/60 p-5 shadow-sm flex flex-col gap-4 relative animate-fade-in">
      {/* File Header */}
      <div className="flex items-center justify-between">
        <div className="overflow-hidden pr-2">
          <h4
            className="text-xs font-black text-slate-800 dark:text-slate-100 truncate max-w-[160px] md:max-w-[220px]"
            title={fileName}
          >
            {fileName}
          </h4>
          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold mt-0.5">
            Uploaded {uploadDate}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <CheckCircle2 size={18} className="text-emerald-500 dark:text-emerald-400 shrink-0" />
          <button
            type="button"
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); onDelete(); }}
            className="w-8 h-8 bg-red-50 dark:bg-red-950/40 border border-red-200/50 dark:border-red-900/30 rounded-full flex items-center justify-center text-red-600 dark:text-red-400 hover:bg-red-100 hover:text-red-700 shadow-sm transition-all"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* Open Link */}
      <a
        href={urlOrBase64}
        target="_blank"
        rel="noopener noreferrer"
        className="w-full py-3 bg-slate-50 hover:bg-slate-100 dark:bg-slate-900/50 dark:hover:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-600 dark:text-slate-300 flex items-center justify-center gap-2 transition-all shadow-sm"
      >
        <Eye size={14} />
        View Uploaded Document
      </a>
    </div>
  );
}
