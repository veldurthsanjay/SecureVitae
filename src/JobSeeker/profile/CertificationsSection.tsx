import React from 'react';
import { Award } from 'lucide-react';
import { Card } from '../../Shared/Card';
import { UserResume } from './types';

interface CertificationsSectionProps {
  certifications?: UserResume['certifications'];
}

export function CertificationsSection({ certifications }: CertificationsSectionProps) {
  return (
    <Card className="p-4 sm:p-6 lg:p-8 border-amber-100 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl sm:rounded-2xl">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center text-amber-600">
          <Award size={20} />
        </div>
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">Certifications</h3>
      </div>
      <div className="space-y-8">
        {certifications && certifications.length > 0 ? (
          certifications.map((cert, idx) => (
            <div key={idx} className="relative pl-8 border-l-2 border-slate-100 dark:border-slate-800">
              <div className="absolute left-[-9px] top-0 w-4 h-4 rounded-full bg-amber-600 border-4 border-white dark:border-slate-900" />
              <div className="flex flex-col sm:flex-row justify-between items-start gap-1 mb-1">
                <h4 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">{cert.title}</h4>
                <p className="text-[10px] sm:text-xs font-bold text-slate-400 shrink-0">{cert.year}</p>
              </div>
              <p className="text-sm text-amber-600 font-bold mb-3">{cert.issuer}</p>
              
              <div className="flex flex-wrap gap-2 mt-4">
                {cert.link && (
                  <a 
                    href={cert.link} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 dark:bg-slate-800 text-emerald-600 hover:text-white hover:bg-emerald-600 rounded-lg text-[10px] font-bold transition-all border border-emerald-100 dark:border-slate-700 uppercase tracking-wider"
                  >
                    Verify Credential
                  </a>
                )}
                
                {cert.fileBase64 && (
                  <a 
                    href={cert.fileBase64} 
                    download={cert.fileName || 'certificate.pdf'}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 dark:bg-slate-800 text-indigo-600 hover:text-white hover:bg-indigo-600 rounded-lg text-[10px] font-bold transition-all border border-indigo-100 dark:border-slate-700 uppercase tracking-wider"
                  >
                    View Document
                  </a>
                )}
              </div>
            </div>
          ))
        ) : (
          <p className="text-sm text-slate-400 italic">No certifications added yet.</p>
        )}
      </div>
    </Card>
  );
}
