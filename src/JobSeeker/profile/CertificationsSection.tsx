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
      <div className="space-y-4">
        {certifications && certifications.length > 0 ? (
          certifications.map((cert, idx) => (
            <div key={idx} className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
              <div>
                <h4 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">{cert.title}</h4>
                <p className="text-xs sm:text-sm text-amber-600">{cert.issuer}</p>
              </div>
              <div className="text-left sm:text-right shrink-0">
                <p className="text-[10px] sm:text-xs font-bold text-slate-400">{cert.year}</p>
                {cert.link && (
                  <a href={cert.link} target="_blank" rel="noopener noreferrer" className="text-[10px] text-emerald-600 hover:underline">Verify</a>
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
