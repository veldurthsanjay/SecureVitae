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
      <div className="space-y-6">
        {projects && projects.length > 0 ? (
          projects.map((project, idx) => (
            <div key={idx} className="space-y-2">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-1">
                <h4 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">{project.title}</h4>
                <span className="text-[10px] sm:text-xs font-bold text-slate-400">{project.period}</span>
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400">{project.description}</p>
              {project.link && (
                <a href={project.link} target="_blank" rel="noopener noreferrer" className="text-xs text-violet-600 hover:underline flex items-center gap-1">
                  <Link size={12} /> View Project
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
