import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ShieldCheck,
  Cpu,
  Lock,
  CheckCircle2,
  Building2,
  UserCheck,
  ArrowRight,
  FileCheck,
  Globe2,
  Zap,
  Sparkles,
  ShieldAlert,
  MessageSquare,
  Wand2,
  MousePointer2
} from 'lucide-react';
import { Button } from './Button';
import { useAuth } from './context/AuthContext';

export default function PortalEntryPage() {
  const navigate = useNavigate();
  const { user, setRole } = useAuth();

  const handleRoleSelection = async (role: 'hr' | 'jobseeker') => {
    // If user is already logged in (e.g. Google user with no role)
    if (user) {
      try {
        // Just set the role. App.tsx's PublicRoute/ProtectedRoute guards 
        // will automatically detect the state change and redirect to the dashboard.
        await setRole(role);
        
        // Force immediate redirection for logged in users setting role
        if (!user.isEmailVerified) {
          navigate('/verify-email');
        } else {
          navigate(role === 'hr' ? '/hr/dashboard' : '/job-seeker/dashboard');
        }
      } catch (error) {
        console.error("Failed to set role:", error);
      }
    } else {
      // For guests, store role preference and go to guest page
      sessionStorage.setItem('sv_pending_role', role);
      navigate(role === 'hr' ? '/hr/guest' : '/jobseeker/guest');
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 flex items-start justify-center p-4 transition-colors duration-200 pt-2 md:pt-6">
      <div className="max-w-6xl w-full">
        {/* Branding */}
        <div className="flex items-center gap-3 md:gap-4 mb-6 justify-center md:justify-start group">
          <div className="w-10 h-10 md:w-14 md:h-14 flex items-center justify-center p-0 rounded-lg md:rounded-xl overflow-hidden transition-transform duration-300 group-hover:scale-105">
            <img
              src="/assets/Vector.svg"
              alt="SecureVitae Logo"
              className="w-full h-full object-contain scale-[1.2]"
            />
          </div>
          <span className="text-xl md:text-3xl font-black bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent tracking-tighter">
            SecureVitae
          </span>
        </div>

        {/* Header */}
        <div className="text-center md:text-left mb-8">
          <h1 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-white mb-4 leading-tight tracking-tight md:whitespace-nowrap">
            Where <span className="text-emerald-600">Verified Talent</span> Meets High-Trust hiring.
          </h1>
          <p className="text-lg md:text-xl text-slate-500 dark:text-slate-400 font-medium max-w-3xl">
            Experience the future of professional ecosystems with mandatory multi-layer identity and credential verification.
          </p>
        </div>

        {/* Audited Trust Features - Updated 12 Items */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-16">
          {[
            { icon: FileCheck, text: "Proof-of-Work Verification" },
            { icon: Sparkles, text: "AI Filtering Engine" },
            { icon: ShieldCheck, text: "Verified Shield Status" },
            { icon: UserCheck, text: "Verified Talent Badge" },
            { icon: Wand2, text: "Smart AI Job Builder" },
            { icon: MousePointer2, text: "Smart Instant Apply" }
          ].map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              className="p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800/50 hover:border-emerald-500/30 transition-all group min-h-[90px] flex flex-col items-center justify-center text-center"
            >
              <item.icon size={20} className="text-emerald-500 mb-2 group-hover:scale-110 transition-transform" />
              <div className="font-bold text-[13px] text-slate-800 dark:text-slate-100 leading-tight">{item.text}</div>
            </motion.div>
          ))}
        </div>

        {/* Action Buttons - Bottom Aligned */}
        <div className="flex flex-col sm:flex-row gap-4 mb-12">
          <Button
            onClick={() => handleRoleSelection('hr')}
            className="flex-1 py-4.5 text-base font-bold rounded-xl shadow-lg shadow-emerald-600/10 group active:scale-95 transition-all"
          >
            Post a Job
            <ArrowRight size={18} className="ml-2 group-hover:translate-x-1.5 transition-transform" />
          </Button>

          <Button
            variant="outline"
            onClick={() => handleRoleSelection('jobseeker')}
            className="flex-1 py-4.5 text-base font-bold rounded-xl group border-2 active:scale-95 transition-all"
          >
            Apply for Jobs
            <ArrowRight size={18} className="ml-2 group-hover:translate-x-1.5 transition-transform" />
          </Button>
        </div>

        {/* Direct Access Footer */}
        <div className="text-center border-t border-slate-100 dark:border-slate-800 pt-8">
          <button
            onClick={() => navigate('/login')}
            className="text-xs font-bold text-slate-400 hover:text-emerald-600 transition-colors uppercase tracking-widest flex items-center gap-2 mx-auto"
          >
            Access existing professional account <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
