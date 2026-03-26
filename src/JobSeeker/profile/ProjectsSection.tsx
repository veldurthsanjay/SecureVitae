import React from 'react';
import { Briefcase, Link } from 'lucide-react';
import { Card } from '../../Shared/Card';
import { UserResume } from './types';

interface ProjectsSectionProps {
  projects?: UserResume['projects'];
}

export function ProjectsSection({ projects }: ProjectsSectionProps) {
  return (
    <Card className="p-4 sm:p-6 lg:p-8 border-violet-100 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl sm:rounded-2xl">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-violet-50 dark:bg-violet-900/20 flex items-center justify-center text-violet-600">
          <Briefcase size={20} />
        </div>
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">Projects</h3>
      </div>
      <div className="space-y-8">
        {projects && projects.length > 0 ? (
          projects.map((project, idx) => (
            <div key={idx} className="relative pl-8 border-l-2 border-slate-100 dark:border-slate-800">
              <div className="absolute left-[-9px] top-0 w-4 h-4 rounded-full bg-violet-600 border-4 border-white dark:border-slate-900" />
              <div className="flex flex-col sm:flex-row justify-between items-start gap-1 mb-2">
                <h4 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">{project.title}</h4>
                <span className="text-[10px] sm:text-xs font-bold text-slate-400 shrink-0">{project.period}</span>
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed mb-3">{project.description}</p>
              
              {project.skills && project.skills.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {project.skills.map((skill, sIdx) => (
                    <span key={sIdx} className="px-2 py-0.5 bg-violet-50/50 dark:bg-violet-900/10 text-violet-600 dark:text-violet-400 border border-violet-100/50 dark:border-violet-800/30 rounded text-[10px] font-medium">
                      {skill}
                    </span>
                  ))}
                </div>
              )}

              {project.link && (
                <a 
                  href={project.link} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 dark:bg-slate-800 text-violet-600 hover:text-white hover:bg-violet-600 rounded-lg text-xs font-bold transition-all border border-violet-100 dark:border-slate-700"
                >
                  <Link size={14} /> View Project Details
                </a>
              )}
            </div>
          ))
        ) : (
          <p className="text-sm text-slate-400 italic">No projects added yet.</p>
        )}
      </div>
    </Card>
  );
}
