import React from 'react';
import { Upload, Trash2, ZoomIn } from 'lucide-react';
import { PdfPreviewer } from './PdfPreviewer';
import { DocumentPreviewer } from './DocumentPreviewer';
import { isPdfFile, getFriendlyFileName } from './utils';
import { isImageFile } from '../../../Shared/lib/cloudinaryService';

interface ProofUploadZoneProps {
  inputId: string;
  proofImage: string;
  fileName: string;
  isUploading: boolean;
  isFresher?: boolean;
  accentColor?: 'amber' | 'rose' | 'purple';
  emptyLabel: string;
  emptyHint: string;
  imageLoadedLabel: string;
  defaultFileName: string;
  onDelete: () => void;
  onLightbox?: (url: string) => void;
}

export function ProofUploadZone({
  inputId,
  proofImage,
  fileName,
  isUploading,
  isFresher,
  accentColor = 'amber',
  emptyLabel,
  emptyHint,
  imageLoadedLabel,
  defaultFileName,
  onDelete,
  onLightbox,
}: ProofUploadZoneProps) {
  const borderColors: Record<string, string> = {
    amber: 'hover:border-amber-400 dark:hover:border-amber-900/40',
    rose: 'hover:border-rose-400 dark:hover:border-rose-900/40',
    purple: 'hover:border-purple-400 dark:hover:border-purple-900/40',
  };

  const iconColors: Record<string, string> = {
    amber: 'bg-amber-50 dark:bg-amber-900/20 text-amber-600',
    rose: 'bg-rose-50 dark:bg-rose-900/20 text-rose-600',
    purple: 'bg-purple-50 dark:bg-purple-900/20 text-purple-600',
  };

  const resolvedAccent = isFresher !== undefined
    ? (isFresher ? 'purple' : 'amber')
    : accentColor;

  if (isUploading) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-emerald-500 bg-emerald-50/50 dark:bg-emerald-900/10 rounded-3xl h-full min-h-[220px] p-6 text-center">
        <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
        <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Uploading to Secure Storage...</span>
      </div>
    );
  }

  if (proofImage) {
    if (isImageFile(proofImage)) {
      return (
        <div className="border-2 border-dashed border-emerald-500 bg-emerald-50/50 dark:bg-emerald-900/10 rounded-3xl p-0 overflow-hidden relative w-full h-full min-h-[220px] flex flex-col items-stretch justify-stretch">
          <button
            type="button"
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); onDelete(); }}
            className="absolute top-3 right-3 w-8 h-8 bg-red-50 dark:bg-red-950/40 border border-red-200/50 dark:border-red-900/30 rounded-full flex items-center justify-center text-red-600 dark:text-red-400 hover:bg-red-100 hover:text-red-700 shadow-md transition-all z-20"
          >
            <Trash2 size={14} />
          </button>
          <div
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); onLightbox?.(proofImage); }}
            className="w-full h-full min-h-[220px] cursor-zoom-in group/preview relative flex items-stretch justify-stretch"
          >
            <img
              src={proofImage}
              alt="Proof Document"
              className="w-full h-full min-h-[220px] object-contain absolute inset-0 rounded-[22px] bg-slate-100/50 dark:bg-slate-900/60 p-2"
            />
            <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover/preview:opacity-100 flex items-center justify-center gap-1.5 transition-all duration-200 rounded-[22px]">
              <ZoomIn size={18} className="text-white" />
              <span className="text-[10px] text-white font-bold uppercase tracking-widest">Click to Zoom</span>
            </div>
          </div>
          <div className="absolute bottom-3 left-3 right-3 bg-slate-950/80 backdrop-blur-sm px-3 py-1.5 rounded-xl border border-white/10 flex items-center justify-center pointer-events-none z-10">
            <span className="text-[9px] font-black uppercase tracking-widest text-emerald-400">{imageLoadedLabel}</span>
          </div>
        </div>
      );
    }

    if (isPdfFile(proofImage)) {
      return (
        <PdfPreviewer
          urlOrBase64={proofImage}
          fileName={fileName || getFriendlyFileName(proofImage, defaultFileName)}
          onDelete={onDelete}
        />
      );
    }

    return (
      <DocumentPreviewer
        urlOrBase64={proofImage}
        fileName={fileName || getFriendlyFileName(proofImage, defaultFileName)}
        onDelete={onDelete}
      />
    );
  }

  return (
    <label
      htmlFor={inputId}
      className={`flex flex-col items-center justify-center gap-2 border-2 border-dashed rounded-3xl cursor-pointer transition-all h-full min-h-[220px] border-slate-200 dark:border-slate-800 ${borderColors[resolvedAccent]} text-slate-400 bg-white/50 dark:bg-slate-900/50 px-6 py-6`}
    >
      <div className="flex flex-col items-center gap-2 text-center p-2">
        <div className={`w-9 h-9 rounded-full flex items-center justify-center ${iconColors[resolvedAccent]}`}>
          <Upload size={20} />
        </div>
        <span className="text-[10px] font-black uppercase tracking-widest text-slate-700 dark:text-slate-200">
          {emptyLabel}
        </span>
        <span className="text-[8px] font-bold text-slate-400 max-w-xs leading-normal">
          {emptyHint}
        </span>
      </div>
    </label>
  );
}
