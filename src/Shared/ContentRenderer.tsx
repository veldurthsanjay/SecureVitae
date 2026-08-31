import React from 'react';

interface ContentRendererProps {
  content: any;
  className?: string;
}





function sanitizeHtml(html: string): string {
  if (typeof window === 'undefined') return html;
  try {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const forbiddenTags = ['SCRIPT', 'IFRAME', 'OBJECT', 'EMBED', 'STYLE', 'LINK', 'META', 'FORM', 'BASE'];

    const sanitizeElement = (el: Element) => {
      if (forbiddenTags.includes(el.tagName)) {
        el.remove();
        return;
      }

      const attrs = Array.from(el.attributes);
      for (const attr of attrs) {
        if (attr.name.toLowerCase().startsWith('on') || attr.value.trim().toLowerCase().startsWith('javascript:')) {
          el.removeAttribute(attr.name);
        }
      }

      Array.from(el.children).forEach(sanitizeElement);
    };

    Array.from(doc.body.children).forEach(sanitizeElement);
    return doc.body.innerHTML;
  } catch {
    return '';
  }
}

export function ContentRenderer({ content, className = "" }: ContentRendererProps) {
  if (!content) return null;

  let contentStr = '';
  if (typeof content === 'string') {
    contentStr = content;
  } else if (Array.isArray(content)) {
    contentStr = content.join('\n');
  } else {
    contentStr = String(content);
  }

  // If it contains HTML tags, sanitize and render safely
  if (/<[a-z][\s\S]*>/i.test(contentStr)) {
    const safeHtml = sanitizeHtml(contentStr);
    return (
      <div
        className={`prose prose-sm dark:prose-invert max-w-none text-slate-600 dark:text-slate-400 
                   [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1.5 
                   [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:space-y-1.5
                   [&_li]:leading-relaxed [&_p]:leading-relaxed [&_p]:mb-2 ${className}`}
        dangerouslySetInnerHTML={{ __html: safeHtml }}
      />
    );
  }

  // Plain text — split on newlines and render as paragraphs/bullets
  const lines = contentStr.split('\n').filter(l => l.trim());
  return (
    <ul className={`list-disc pl-5 space-y-1.5 text-slate-600 dark:text-slate-400 text-sm md:text-base ${className}`}>
      {lines.map((line, i) => (
        <li key={i} className="leading-relaxed">{line.replace(/^[•\-*]\s*/, '')}</li>
      ))}
    </ul>
  );
}
