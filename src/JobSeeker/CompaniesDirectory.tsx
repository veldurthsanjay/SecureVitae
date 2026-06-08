import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Building2, Shield, MapPin, Users, ArrowUpRight, Search, Filter, Briefcase } from 'lucide-react';
import { Card } from '../Shared/Card';
import { Badge } from '../Shared/Badge';
import { Button } from '../Shared/Button';
import { useAuth } from '../Shared/context/AuthContext';
import { CompanyLogo } from '../Shared/components/CompanyLogo';

export function CompaniesDirectory() {
  const { jobs } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');

  // Build a real companies list from actual HR-posted jobs in Firestore
  const companies = useMemo(() => {
    const map = new Map<string, {
      name: string;
      industry: string;
      location: string;
      openJobs: number;
      website?: string;
      companyId?: string;
      fallbackLogo?: string;
    }>();

    jobs.forEach(job => {
      const companyName = job.companyName || 'Unknown Company';
      if (!map.has(companyName)) {
        map.set(companyName, {
          name: companyName,
          industry: job.industry || 'IT & Software',
          location: job.location || job.city || 'India',
          openJobs: 0,
          website: job.companyWebsite,
          companyId: job.companyId,
          fallbackLogo: job.companyLogo,
        });
      }
      const entry = map.get(companyName)!;
      entry.openJobs += 1;
      if (job.companyId) entry.companyId = job.companyId;
      if (job.companyLogo) entry.fallbackLogo = job.companyLogo;
      // Update industry/location to the latest available
      if (job.industry) entry.industry = job.industry;
      if (job.location || job.city) entry.location = job.location || job.city;
    });

    return Array.from(map.values()).sort((a, b) => b.openJobs - a.openJobs);
  }, [jobs]);

  const filtered = useMemo(() => {
    if (!searchQuery.trim()) return companies;
    const q = searchQuery.toLowerCase();
    return companies.filter(
      c => c.name.toLowerCase().includes(q) || c.industry.toLowerCase().includes(q) || c.location.toLowerCase().includes(q)
    );
  }, [companies, searchQuery]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="text-2xl md:text-4xl font-bold text-slate-900 dark:text-white mb-2">Verified Companies</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm md:text-lg">
            {companies.length > 0
              ? `${companies.length} compan${companies.length === 1 ? 'y' : 'ies'} actively hiring on SecureVitae.`
              : 'Research organizations verified through official corporate records.'}
          </p>
        </div>

        <div className="flex gap-3">
          <div className="relative flex-1 md:flex-none">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={18} />
            <input
              type="text"
              placeholder="Search companies..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full md:w-72 pl-11 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none text-sm transition-all text-slate-900 dark:text-white placeholder-slate-400"
            />
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4">
            <Building2 size={28} className="text-slate-400" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
            {searchQuery ? 'No companies found' : 'No companies hiring yet'}
          </h3>
          <p className="text-sm text-slate-400 max-w-xs">
            {searchQuery
              ? `No results for "${searchQuery}". Try a different keyword.`
              : 'Once HR partners post jobs on SecureVitae, their companies will appear here.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {filtered.map((company, i) => (
            <motion.div
              key={company.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card className="p-6 md:p-8 border-indigo-100 dark:border-slate-800 bg-white dark:bg-slate-900 hover:shadow-xl transition-all duration-300 rounded-2xl group cursor-pointer">
                <div className="flex justify-between items-start mb-8">
                  <CompanyLogo
                    companyId={company.companyId}
                    fallbackLogo={company.fallbackLogo}
                    className="w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center group-hover:bg-emerald-50 dark:group-hover:bg-emerald-900/20 transition-colors overflow-hidden"
                    imageClassName="w-full h-full object-contain p-2"
                    fallbackIcon={<Building2 size={32} className="text-slate-400 group-hover:text-emerald-600 transition-colors" />}
                  />
                  <Badge className="bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/40 text-[10px] font-bold uppercase tracking-wider py-1 px-3 flex items-center gap-1">
                    <Shield size={10} /> Verified
                  </Badge>
                </div>

                <div className="mb-6">
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-1 group-hover:text-emerald-600 transition-colors truncate">{company.name}</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 font-medium truncate">{company.industry}</p>
                </div>

                <div className="space-y-3 mb-8">
                  <div className="flex items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
                    <MapPin size={16} className="shrink-0" />
                    <span className="truncate">{company.location}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
                    <Briefcase size={16} className="shrink-0" />
                    <span>{company.openJobs} Open Job{company.openJobs !== 1 ? 's' : ''}</span>
                  </div>
                </div>

                <div className="pt-6 border-t border-slate-50 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                    {company.openJobs} Active Posting{company.openJobs !== 1 ? 's' : ''}
                  </span>
                  {company.website ? (
                    <a
                      href={company.website.startsWith('http') ? company.website : `https://${company.website}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-400 group-hover:text-emerald-600 group-hover:bg-emerald-50 dark:group-hover:bg-emerald-900/20 transition-all"
                      onClick={e => e.stopPropagation()}
                    >
                      <ArrowUpRight size={20} />
                    </a>
                  ) : (
                    <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-300 dark:text-slate-600">
                      <ArrowUpRight size={20} />
                    </div>
                  )}
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
