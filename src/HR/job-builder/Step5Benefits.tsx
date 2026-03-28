import React from 'react';
import { Check, Info, Zap, Gift, MessageSquare, Calendar } from 'lucide-react';
import { cn } from '../../Shared/lib/utils';
import { StepProps } from './types';
import { benefitOptions } from './constants';

export const Step5Benefits: React.FC<StepProps> = ({ formData, handleInputChange }) => {
  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
          <Gift size={16} className="text-emerald-500" />
          Job Benefits
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {benefitOptions.map(benefit => (
            <button
              key={benefit}
              onClick={() => {
                const newBenefits = formData.benefits.includes(benefit)
                  ? formData.benefits.filter(b => b !== benefit)
                  : [...formData.benefits, benefit];
                handleInputChange('benefits', newBenefits);
              }}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl border transition-all text-left",
                formData.benefits.includes(benefit)
                  ? "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400"
                  : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600"
              )}
            >
              <div className={cn(
                "w-4 h-4 rounded border flex items-center justify-center shrink-0",
                formData.benefits.includes(benefit) ? "bg-emerald-600 border-emerald-600" : "border-slate-300 dark:border-slate-600"
              )}>
                {formData.benefits.includes(benefit) && <Check size={12} className="text-white" />}
              </div>
              <span className="text-xs font-semibold">{benefit}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-3">
          <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
            <MessageSquare size={16} className="text-emerald-500" />
            Contact Method
          </label>
          <div className="grid grid-cols-1 gap-3">
            {['Platform', 'Email', 'Phone'].map(method => (
              <button
                key={method}
                onClick={() => handleInputChange('contactMethod', method)}
                className={cn(
                  "flex items-center gap-4 px-6 py-3.5 rounded-xl border transition-all text-left shadow-sm",
                  formData.contactMethod === method
                    ? "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400"
                    : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600"
                )}
              >
                <div className={cn(
                  "w-5 h-5 rounded-full border-2 flex items-center justify-center",
                  formData.contactMethod === method ? "border-emerald-600" : "border-slate-300 dark:border-slate-600"
                )}>
                  {formData.contactMethod === method && <div className="w-3 h-3 bg-emerald-600 rounded-full" />}
                </div>
                <span className="font-semibold text-base">{method}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {formData.contactMethod === 'Email' && (
            <div className="space-y-2 animate-in fade-in duration-300">
              <label className="text-xs font-bold text-slate-500 uppercase">Email ID (Required)</label>
              <input
                type="email"
                required
                value={formData.contactEmail}
                onChange={e => handleInputChange('contactEmail', e.target.value)}
                className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all text-base dark:text-slate-200"
                placeholder="e.g. careers@company.com"
              />
            </div>
          )}
          {formData.contactMethod === 'Phone' && (
            <div className="space-y-2 animate-in fade-in duration-300">
              <label className="text-xs font-bold text-slate-500 uppercase">Phone Number (Required)</label>
              <input
                type="tel"
                required
                value={formData.contactPhone}
                onChange={e => handleInputChange('contactPhone', e.target.value)}
                className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all text-base dark:text-slate-200"
                placeholder="e.g. +91 98765 43210"
              />
            </div>
          )}
          <div className="space-y-2 border-t border-slate-100 dark:border-slate-800 pt-6">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
              <Calendar size={14} className="text-emerald-500" />
              Application Deadline
            </label>
            <input
              type="date"
              value={formData.deadline}
              onChange={e => handleInputChange('deadline', e.target.value)}
              className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all text-base dark:text-slate-200 font-bold"
            />
          </div>
          <div className="mt-6 p-5 bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-900/40 rounded-xl flex gap-4">
            <Info className="text-amber-600 dark:text-amber-400 shrink-0" size={20} />
            <p className="text-sm text-amber-700 dark:text-amber-300 leading-relaxed">
              Setting a deadline helps create urgency for candidates and keeps your pipeline fresh.
            </p>
          </div>
        </div>
      </div>

      <div className="p-6 sm:p-8 bg-slate-900 dark:bg-slate-950 rounded-2xl text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-xl border border-slate-800">
        <div className="flex items-center gap-4 sm:gap-5">
          <div className="w-12 h-12 sm:w-14 sm:h-14 bg-emerald-500 rounded-xl flex items-center justify-center shrink-0">
            <Zap size={24} className="sm:w-7 sm:h-7" />
          </div>
          <div>
            <h4 className="text-lg sm:text-xl font-semibold">Urgent Hiring</h4>
            <p className="text-base text-slate-300 dark:text-slate-400 mt-1">Boost visibility and add 'Urgent' badge</p>
          </div>
        </div>
        <button
          onClick={() => handleInputChange('isUrgent', !formData.isUrgent)}
          className={cn(
            "w-16 h-8 rounded-full transition-all relative shadow-inner",
            formData.isUrgent ? "bg-emerald-500" : "bg-slate-700 dark:bg-slate-800"
          )}
        >
          <div className={cn(
            "absolute top-1.5 w-5 h-5 bg-white rounded-full transition-all shadow-md",
            formData.isUrgent ? "right-1.5" : "left-1.5"
          )} />
        </button>
      </div>
    </div>
  );
};
