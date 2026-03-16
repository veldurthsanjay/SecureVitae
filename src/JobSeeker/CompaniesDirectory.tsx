import React from 'react';
import { motion } from 'motion/react';
import { Building2, Shield, MapPin, Users, ArrowUpRight, Search, Filter } from 'lucide-react';
import { Card } from '../Shared/Card';
import { Badge } from '../Shared/Badge';
import { Button } from '../Shared/Button';

const companies = [
  { id: 1, name: 'Google', industry: 'Technology', location: 'Bangalore, India', employees: '10,000+', verified: true, jobs: 12 },
  { id: 2, name: 'Meta', industry: 'Social Media', location: 'Remote', employees: '5,000+', verified: true, jobs: 8 },
  { id: 3, name: 'Amazon', industry: 'E-commerce', location: 'Hyderabad, India', employees: '15,000+', verified: true, jobs: 24 },
  { id: 4, name: 'Microsoft', industry: 'Software', location: 'Bangalore, India', employees: '8,000+', verified: true, jobs: 15 },
  { id: 5, name: 'Netflix', industry: 'Entertainment', location: 'Remote', employees: '2,000+', verified: true, jobs: 5 },
  { id: 6, name: 'Spotify', industry: 'Music', location: 'Remote', employees: '3,000+', verified: true, jobs: 7 },
];

export function CompaniesDirectory() {
  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="text-2xl md:text-4xl font-bold text-slate-900 dark:text-white mb-2">Verified Companies</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm md:text-lg">Research organizations verified through official corporate records.</p>
        </div>
        
        <div className="flex gap-3">
          <div className="relative flex-1 md:flex-none">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={20} />
            <input
              type="text"
              placeholder="Search companies..."
              className="w-full md:w-80 pl-12 pr-6 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none text-base transition-all text-slate-900 dark:text-white"
            />
          </div>
          <Button variant="outline" className="rounded-2xl px-6 dark:border-slate-800 dark:text-slate-300">
            <Filter size={20} />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
        {companies.map((company, i) => (
          <motion.div
            key={company.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <Card className="p-6 md:p-8 border-indigo-100 dark:border-slate-800 bg-white dark:bg-slate-900 hover:shadow-xl transition-all duration-300 rounded-[2rem] group cursor-pointer">
              <div className="flex justify-between items-start mb-8">
                <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center group-hover:bg-emerald-50 dark:group-hover:bg-emerald-900/20 transition-colors">
                  <Building2 size={32} className="text-slate-400 group-hover:text-emerald-600 transition-colors" />
                </div>
                <Badge className="bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/40 text-[10px] font-bold uppercase tracking-wider py-1 px-3 flex items-center gap-1">
                  <Shield size={10} /> Verified
                </Badge>
              </div>

              <div className="mb-6">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-1 group-hover:text-emerald-600 transition-colors">{company.name}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">{company.industry}</p>
              </div>

              <div className="space-y-3 mb-8">
                <div className="flex items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
                  <MapPin size={16} />
                  {company.location}
                </div>
                <div className="flex items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
                  <Users size={16} />
                  {company.employees} Employees
                </div>
              </div>

              <div className="pt-6 border-t border-slate-50 dark:border-slate-800 flex items-center justify-between">
                <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">{company.jobs} Open Jobs</span>
                <button className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-400 group-hover:text-emerald-600 group-hover:bg-emerald-50 dark:group-hover:bg-emerald-900/20 transition-all">
                  <ArrowUpRight size={20} />
                </button>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
