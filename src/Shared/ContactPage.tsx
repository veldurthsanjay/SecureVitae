import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Mail, MessageSquare, Send, ArrowLeft, Linkedin, Twitter, Github } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from './Button';

export default function ContactPage() {
  const navigate = useNavigate();
  const [formState, setFormState] = useState<'idle' | 'sending' | 'sent'>('idle');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormState('sending');
    setTimeout(() => setFormState('sent'), 1500);
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 pt-8 pb-12 px-4 sm:px-8 transition-colors duration-200 font-sans">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 sm:mb-12"
        >
          <Button
            variant="ghost"
            onClick={() => navigate('/')}
            className="mb-4 hover:bg-slate-100 dark:hover:bg-slate-900 -ml-2 text-slate-500 dark:text-slate-400"
          >
            <ArrowLeft className="mr-2" size={16} />
            Back to Home
          </Button>

          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-3 tracking-tight">
            Contact <span className="text-emerald-600 dark:text-emerald-400">SecureVitae</span>
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-base sm:text-lg max-w-xl leading-relaxed">
            Have a question about verification or our hiring ecosystem? We're here to help you build a more trusted professional network.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 items-start">
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm"
            >
              {formState === 'sent' ? (
                <div className="text-center py-8 sm:py-12 flex flex-col items-center gap-4 text-slate-600 dark:text-slate-400">
                  <div className="w-12 h-12 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center">
                    <Send size={20} className="ml-1" />
                  </div>
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Message Sent</h2>
                  <p className="max-w-xs text-sm sm:text-base">
                    We've received your inquiry and will respond within 24 hours.
                  </p>
                  <Button onClick={() => setFormState('idle')} variant="outline" className="mt-2 text-sm">
                    New message
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-500 dark:text-slate-400 ml-0.5 uppercase tracking-wide">Name</label>
                      <input
                        required
                        type="text"
                        placeholder="Veldurthi Sanjay"
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 text-slate-900 dark:text-white transition-all text-sm"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-500 dark:text-slate-400 ml-0.5 uppercase tracking-wide">Email</label>
                      <input
                        required
                        type="email"
                        placeholder="sanjay@securevitae.com"
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 text-slate-900 dark:text-white transition-all text-sm"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 ml-0.5 uppercase tracking-wide">Subject</label>
                    <select className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 text-slate-900 dark:text-white transition-all text-sm appearance-none">
                      <option>General Inquiry</option>
                      <option>Account Verification</option>
                      <option>Technical Support</option>
                      <option>Partnership</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 ml-0.5 uppercase tracking-wide">Message</label>
                    <textarea
                      required
                      placeholder="Enter your message..."
                      rows={4}
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 text-slate-900 dark:text-white transition-all text-sm resize-none"
                    ></textarea>
                  </div>
                  <Button
                    type="submit"
                    className="w-full md:w-auto px-8 h-12 rounded-xl text-sm font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
                    disabled={formState === 'sending'}
                  >
                    {formState === 'sending' ? 'Sending...' : 'Send Message'}
                  </Button>
                </form>
              )}
            </motion.div>
          </div>

          <div className="space-y-5">
            <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800/50">
              <div className="flex items-center gap-4 mb-5">
                <div className="w-10 h-10 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl flex items-center justify-center flex-shrink-0 text-emerald-600 dark:text-emerald-400 shadow-sm">
                  <Mail size={18} />
                </div>
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Email</h3>
                  <p className="font-bold text-sm text-slate-700 dark:text-slate-300">support@securevitae.com</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl flex items-center justify-center flex-shrink-0 text-emerald-600 dark:text-emerald-400 shadow-sm">
                  <MessageSquare size={18} />
                </div>
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Support Hours</h3>
                  <p className="font-bold text-sm text-slate-700 dark:text-slate-300">Mon - Fri, 9am - 6pm</p>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
              <h3 className="text-slate-900 dark:text-white font-bold text-sm mb-4">Connect with us</h3>
              <div className="flex gap-3">
                <a href="https://www.linkedin.com/company/securevitae" className="w-9 h-9 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-500 hover:text-emerald-600 transition-colors">
                  <Linkedin size={16} />
                </a>
                <a href="#" className="w-9 h-9 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-500 hover:text-emerald-600 transition-colors">
                  <Twitter size={16} />
                </a>
                <a href="#" className="w-9 h-9 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-500 hover:text-emerald-600 transition-colors">
                  <Github size={16} />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
