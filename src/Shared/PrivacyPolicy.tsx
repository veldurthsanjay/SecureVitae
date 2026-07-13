import React from 'react';
import { motion } from 'motion/react';
import { Shield, Lock, Eye, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from './Button';

export default function PrivacyPolicy() {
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
            Privacy Policy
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
              <Shield size={24} />
              <h2>Our Commitment to Privacy</h2>
            </div>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-lg">
              At SecureVitae, we believe that your professional identity and data belong solely to you. Our mission is to build the world's most trusted hiring ecosystem, and that starts with absolute transparency about how we handle your information.
            </p>
          </section>

          <section className="grid grid-cols-1 md:grid-cols-2 gap-8 text-slate-600 dark:text-slate-400">
            <div className="p-8 rounded-3xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
              <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-2xl flex items-center justify-center mb-6">
                <Eye size={24} />
              </div>
              <h3 className="text-slate-900 dark:text-white font-bold text-xl mb-4">Data Collection</h3>
              <p className="leading-relaxed">
                We collect only the information necessary to provide our services, including professional history, identity verification documents (stored securely), and contact information. We never sell your data to third parties.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
              <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-2xl flex items-center justify-center mb-6">
                <Lock size={24} />
              </div>
              <h3 className="text-slate-900 dark:text-white font-bold text-xl mb-4">Secure Storage</h3>
              <p className="leading-relaxed">
                Your data is encrypted both in transit and at rest. Identity documents are processed using industry-standard secure hashing and are never kept longer than required for verification.
              </p>
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4 italic">How We Use Your Data</h2>
            <ul className="list-disc list-inside space-y-4 text-slate-600 dark:text-slate-400 leading-relaxed pl-4">
              <li>To verify your identity and professional credentials.</li>
              <li>To match job seekers with high-quality, verified employers.</li>
              <li>To prevent fraudulent postings and unauthorized access.</li>
              <li>To improve our security algorithms and trust scoring engine.</li>
            </ul>
          </section>

          <footer className="pt-12 border-t border-slate-100 dark:border-slate-800 text-center">
            <p className="text-slate-500 dark:text-slate-400 text-sm">
              If you have any questions or concern regarding our privacy practices, please contact us at <span className="text-emerald-600 dark:text-emerald-400">privacy@securevitae.in</span>
            </p>
          </footer>
        </div>
      </div>
    </div>
  );
}
