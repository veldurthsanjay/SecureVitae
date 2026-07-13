import React from 'react';
import { motion } from 'motion/react';
import { FileText, Handshake, AlertCircle, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from './Button';

export default function TermsOfService() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 pt-8 pb-12 px-4 sm:px-8 transition-colors duration-200">
      <div className="max-w-4xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <Button 
            variant="ghost" 
            onClick={() => navigate('/')}
            className="mb-4 hover:bg-slate-100 dark:hover:bg-slate-900 -ml-2 text-slate-500 dark:text-slate-400"
          >
            <ArrowLeft className="mr-2" size={16} />
            Back to Home
          </Button>
          
          <h1 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white mb-4 tracking-tight">
            Terms of Service
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-lg font-medium italic">
            Empowering trust in the global hiring landscape.
          </p>
          <p className="text-slate-400 dark:text-slate-500 text-sm mt-2">
            Last updated: July 13, 2026
          </p>
        </motion.div>

        <div className="space-y-12">
          <section className="space-y-4">
            <div className="flex items-center gap-3 text-emerald-600 dark:text-emerald-400 font-bold text-xl">
              <FileText size={24} />
              <h2>1. Agreement to Terms</h2>
            </div>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-lg">
              By accessing or using SecureVitae, you agree to be bound by these Terms of Service. If you do not agree to all of these terms, you are prohibited from using the service. These terms govern your use of our platform, including all features, functionality, and services provided by SecureVitae.
            </p>
          </section>

          <section className="grid grid-cols-1 md:grid-cols-2 gap-8 text-slate-600 dark:text-slate-400">
            <div className="p-8 rounded-3xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
              <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-2xl flex items-center justify-center mb-6">
                <Handshake size={24} />
              </div>
              <h3 className="text-slate-900 dark:text-white font-bold text-xl mb-4">User Responsibility</h3>
              <p className="leading-relaxed">
                As a user (Job Seeker or HR/Recruiter), you agree to provide true, accurate, and current information. Any attempt to use deceptive practices, including fake profiles or fraudulent job postings, will result in immediate termination of access.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
              <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 rounded-2xl flex items-center justify-center mb-6">
                <AlertCircle size={24} />
              </div>
              <h3 className="text-slate-900 dark:text-white font-bold text-xl mb-4">Verification Process</h3>
              <p className="leading-relaxed">
                SecureVitae reserves the right to verify any information provided by users at any time. HR/Recruiters must undergo mandatory verification before posting jobs. Failure to comply with verification steps may result in restricted access.
              </p>
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">Intellectual Property</h2>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              All content on SecureVitae, including logos, designs, text, and graphics, is the intellectual property of SecureVitae. You may not reproduce or distribute any part of our service without explicit written permission.
            </p>
          </section>

          <footer className="pt-12 border-t border-slate-100 dark:border-slate-800 text-center">
            <p className="text-slate-500 dark:text-slate-400 text-sm">
              Updated: March 31, 2026. For inquiries, contact <span className="text-emerald-600 dark:text-emerald-400">legal@securevitae.in</span>
            </p>
          </footer>
        </div>
      </div>
    </div>
  );
}
