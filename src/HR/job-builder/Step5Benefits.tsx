import React from 'react';
import { Check, Info, Zap, Gift, MessageSquare, Calendar } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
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
          {benefitOptions.map(benefit => {
            const isSelected = formData.benefits.includes(benefit);
            return (
              <motion.button
                key={benefit}
                whileHover={{ scale: 1.03, y: -1 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  const newBenefits = isSelected
                    ? formData.benefits.filter(b => b !== benefit)
                    : [...formData.benefits, benefit];
                  handleInputChange('benefits', newBenefits);
                }}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl border transition-all text-left shadow-sm",
                  isSelected
                    ? "bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/20 dark:to-teal-950/20 border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400"
                    : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600"
                )}
              >
                <div className={cn(
                  "w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-all",
                  isSelected ? "bg-emerald-600 border-emerald-600 scale-110" : "border-slate-300 dark:border-slate-600"
                )}>
                  {isSelected && <Check size={12} className="text-white" />}
                </div>
                <span className="text-xs font-bold">{benefit}</span>
              </motion.button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-3">
          <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
            <MessageSquare size={16} className="text-emerald-500" />
            Contact Method
          </label>
          <div className="grid grid-cols-1 gap-3">
            {['Platform', 'Email', 'Phone'].map(method => {
              const isSelected = formData.contactMethod === method;
              return (
                <motion.button
                  key={method}
                  whileHover={{ scale: 1.02, x: 2 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => handleInputChange('contactMethod', method)}
                  className={cn(
                    "flex items-center gap-4 px-6 py-3.5 rounded-xl border transition-all text-left shadow-sm relative overflow-hidden",
                    isSelected
                      ? "bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/20 dark:to-teal-950/20 border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400"
                      : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600"
                  )}
                >
                  <div className={cn(
                    "w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all",
                    isSelected ? "border-emerald-600 scale-105" : "border-slate-300 dark:border-slate-600"
                  )}>
                    {isSelected && <div className="w-2.5 h-2.5 bg-emerald-600 rounded-full" />}
                  </div>
                  <span className="font-extrabold text-sm uppercase tracking-wider">{method}</span>
                </motion.button>
              );
            })}
          </div>
        </div>

        <div className="space-y-3">
          <AnimatePresence mode="wait">
            {formData.contactMethod === 'Email' && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-2"
              >
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Email ID (Required)</label>
                <input
                  type="email"
                  required
                  value={formData.contactEmail}
                  onChange={e => handleInputChange('contactEmail', e.target.value)}
                  className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white dark:focus:bg-slate-900/50 transition-all text-base dark:text-slate-200 font-bold"
                  placeholder="e.g. careers@company.com"
                />
              </motion.div>
            )}
            {formData.contactMethod === 'Phone' && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-2"
              >
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Phone Number (Required)</label>
                <input
                  type="tel"
                  required
                  value={formData.contactPhone}
                  onChange={e => handleInputChange('contactPhone', e.target.value)}
                  className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white dark:focus:bg-slate-900/50 transition-all text-base dark:text-slate-200 font-bold"
                  placeholder="e.g. +91 98765 43210"
                />
              </motion.div>
            )}
          </AnimatePresence>
          <div className="space-y-2 border-t border-slate-100 dark:border-slate-800 pt-6">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
              <Calendar size={14} className="text-emerald-500" />
              Application Deadline
            </label>
            <input
              type="date"
              value={formData.deadline}
              onChange={e => handleInputChange('deadline', e.target.value)}
              className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white dark:focus:bg-slate-900/50 transition-all text-base dark:text-slate-200 font-bold"
            />
          </div>
          <div className="mt-6 p-5 bg-amber-50/50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-900/30 rounded-xl flex gap-4">
            <Info className="text-amber-600 dark:text-amber-400 shrink-0 animate-bounce" size={20} />
            <p className="text-xs text-amber-800 dark:text-amber-300 leading-relaxed font-semibold">
              Setting a deadline helps create urgency for candidates and keeps your pipeline fresh.
            </p>
          </div>
        </div>
      </div>

      <motion.div 
        whileHover={{ scale: 1.01 }}
        className="p-6 sm:p-8 bg-gradient-to-r from-slate-900 via-slate-950 to-slate-900 dark:from-slate-950 dark:to-slate-900 rounded-2xl text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-2xl border border-slate-800"
      >
        <div className="flex items-center gap-4 sm:gap-5">
          <div className="w-12 h-12 sm:w-14 sm:h-14 bg-emerald-500 rounded-xl flex items-center justify-center shrink-0 shadow-lg shadow-emerald-500/10">
            <Zap size={24} className="sm:w-7 sm:h-7 text-white animate-pulse" />
          </div>
          <div>
            <h4 className="text-lg sm:text-xl font-bold">Urgent Hiring</h4>
            <p className="text-xs text-slate-400 mt-1 uppercase tracking-wider font-semibold">Boost visibility and add 'Urgent' badge</p>
          </div>
        </div>
        <button
          onClick={() => handleInputChange('isUrgent', !formData.isUrgent)}
          className={cn(
            "w-16 h-8 rounded-full transition-all relative shadow-inner shrink-0",
            formData.isUrgent ? "bg-emerald-500 shadow-lg shadow-emerald-500/20" : "bg-slate-700 dark:bg-slate-800"
          )}
        >
          <motion.div 
            layout
            className="absolute top-1.5 w-5 h-5 bg-white rounded-full shadow-md left-1.5"
            style={{ x: formData.isUrgent ? 32 : 0 }}
            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          />
        </button>
      </motion.div>
    </div>
  );
};
