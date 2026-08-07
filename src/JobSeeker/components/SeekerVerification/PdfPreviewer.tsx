import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Trash2, FileText, Eye } from 'lucide-react';
import { CheckCircle2 } from 'lucide-react';

interface PdfPreviewerProps {
  urlOrBase64: string;
  fileName: string;
  onDelete: () => void;
}

export function PdfPreviewer({ urlOrBase64, fileName, onDelete }: PdfPreviewerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [pdf, setPdf] = useState<any>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [numPages, setNumPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const uploadDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric'
  });

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    const loadPdf = async () => {
      try {
        const pdfjsLib = await import('pdfjs-dist');
        const version = pdfjsLib.version || '4.0.263';
        pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${version}/build/pdf.worker.min.mjs`;

        let loadingTask;
        if (urlOrBase64.startsWith('data:')) {
          const base64Data = urlOrBase64.split(',')[1];
          const binaryString = window.atob(base64Data);
          const bytes = new Uint8Array(binaryString.length);
          for (let i = 0; i < binaryString.length; i++) {
            bytes[i] = binaryString.charCodeAt(i);
          }
          loadingTask = pdfjsLib.getDocument({ data: bytes });
        } else {
          loadingTask = pdfjsLib.getDocument({ url: urlOrBase64 });
        }

        const loadedPdf = await loadingTask.promise;
        if (active) {
          setPdf(loadedPdf);
          setNumPages(loadedPdf.numPages);
          setCurrentPage(1);
          setLoading(false);
        }
      } catch (err: any) {
        console.error('Error loading PDF preview:', err);
        if (active) {
          setError(err.message || 'Failed to render PDF');
          setLoading(false);
        }
      }
    };

    loadPdf();
    return () => { active = false; };
  }, [urlOrBase64]);

  useEffect(() => {
    if (!pdf || !canvasRef.current) return;

    let active = true;
    let renderTask: any = null;

    const renderPage = async () => {
      try {
        const page = await pdf.getPage(currentPage);
        if (!active) return;

        const canvas = canvasRef.current;
        if (!canvas) return;

        const context = canvas.getContext('2d');
        if (!context) return;

        const viewport = page.getViewport({ scale: 1.5 });
        canvas.width = viewport.width;
        canvas.height = viewport.height;

        renderTask = page.render({ canvasContext: context, viewport });
        await renderTask.promise;
      } catch (err: any) {
        if (err.name !== 'RenderingCancelledException') {
          console.error('Error rendering page:', err);
        }
      }
    };

    renderPage();
    return () => {
      active = false;
      if (renderTask) renderTask.cancel();
    };
  }, [pdf, currentPage]);

  if (loading) {
    return (
      <div className="w-full h-full min-h-[220px] flex flex-col items-center justify-center gap-2 bg-slate-50 dark:bg-slate-900 rounded-[22px] p-6">
        <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
        <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Rendering Preview...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full h-full min-h-[220px] flex flex-col items-center justify-center p-6 bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 rounded-[22px] text-center gap-2 relative">
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); onDelete(); }}
          className="absolute top-3 right-3 w-8 h-8 bg-red-50 dark:bg-red-950/40 border border-red-200/50 dark:border-red-900/30 rounded-full flex items-center justify-center text-red-600 dark:text-red-400 hover:bg-red-100 hover:text-red-700 shadow-md transition-all z-20"
        >
          <Trash2 size={14} />
        </button>
        <FileText size={32} />
        <span className="text-xs font-bold">Preview Unavailable</span>
        <a
          href={urlOrBase64}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[10px] underline text-emerald-600 dark:text-emerald-400 font-bold hover:text-emerald-500"
        >
          Open File Directly
        </a>
      </div>
    );
  }

  return (
    <div className="w-full bg-white dark:bg-slate-950 rounded-[24px] border border-slate-200/60 dark:border-slate-800/60 p-4 shadow-sm flex flex-col gap-4 relative animate-fade-in">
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

      {/* Canvas */}
      <div className="relative w-full flex items-center justify-center bg-slate-50 dark:bg-slate-900/40 rounded-2xl p-2 border border-slate-100 dark:border-slate-800/50 min-h-[220px]">
        <canvas
          ref={canvasRef}
          className="w-full h-auto rounded-xl shadow-md border border-slate-200/30 dark:border-slate-800/30 max-h-[280px] object-contain"
        />
        {numPages > 1 && (
          <>
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); setCurrentPage(p => Math.max(p - 1, 1)); }}
              className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 shadow-md hover:bg-slate-50 transition-all disabled:opacity-40 disabled:cursor-not-allowed z-10"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              disabled={currentPage >= numPages}
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); setCurrentPage(p => Math.min(p + 1, numPages)); }}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 shadow-md hover:bg-slate-50 transition-all disabled:opacity-40 disabled:cursor-not-allowed z-10"
            >
              <ChevronRight size={16} />
            </button>
          </>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between gap-4 border-t border-slate-100 dark:border-slate-800/50 pt-3">
        {numPages > 1 ? (
          <div className="flex items-center gap-1.5">
            <span className="px-2.5 py-1 text-[11px] font-black bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-300">
              {currentPage}
            </span>
            <span className="text-[11px] text-slate-400 dark:text-slate-500 font-bold">/ {numPages}</span>
          </div>
        ) : (
          <div className="text-[10px] text-slate-400 dark:text-slate-500 font-bold">Single Page Document</div>
        )}
        <a
          href={urlOrBase64}
          target="_blank"
          rel="noopener noreferrer"
          className="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 dark:bg-slate-900/50 dark:hover:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-[10px] font-black uppercase tracking-widest text-slate-600 dark:text-slate-300 flex items-center gap-1.5 transition-all shadow-sm shrink-0"
        >
          <Eye size={12} />
          Open PDF
        </a>
      </div>
    </div>
  );
}
