import React from 'react';

interface ContentRendererProps {
  content: string;
  className?: string;
}

/**
 * Robust component to render content that may be either raw HTML (from AI/Rich Text)
 * or plain text with newlines.
 */
export function ContentRenderer({ content, className = "" }: ContentRendererProps) {
  if (!content) return null;

  // If it already contains HTML tags, render as HTML
  if (/<[a-z][\s\S]*>/i.test(content)) {
    return (
      <div
        className={`prose prose-sm dark:prose-invert max-w-none text-slate-600 dark:text-slate-400 
                   [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1.5 
                   [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:space-y-1.5
                   [&_li]:leading-relaxed [&_p]:leading-relaxed [&_p]:mb-2 ${className}`}
        dangerouslySetInnerHTML={{ __html: content }}
      />
    );
  }

  // Plain text — split on newlines and render as paragraphs/bullets
  const lines = content.split('\n').filter(l => l.trim());
  return (
    <ul className={`list-disc pl-5 space-y-1.5 text-slate-600 dark:text-slate-400 text-sm md:text-base ${className}`}>
      {lines.map((line, i) => (
        <li key={i} className="leading-relaxed">{line.replace(/^[•\-*]\s*/, '')}</li>
      ))}
    </ul>
  );
}
