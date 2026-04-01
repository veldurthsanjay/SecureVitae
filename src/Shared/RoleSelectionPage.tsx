import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { User, Building2, Shield } from 'lucide-react';
import { useAuth } from './context/AuthContext';
import { Card } from './Card';

export default function RoleSelectionPage() {
  const navigate = useNavigate();
  const { user, setRole } = useAuth();

  useEffect(() => {
    if (!user) {
      navigate('/signup');
    } else if (user.role === 'jobseeker') {
      navigate('/job-seeker/dashboard');
    } else if (user.role === 'hr') {
      if (user.verificationStatus === 'approved') {
        navigate('/hr/dashboard');
      } else if (user.verificationStatus === 'pending' || user.verificationStatus === 'rejected') {
        navigate('/hr/waiting');
      } else {
        navigate('/hr/verify');
      }
    } else if (user.role === 'admin') {
      navigate('/admin/dashboard');
    }
  }, [user, navigate]);

  const handleRoleSelect = async (role: 'jobseeker' | 'hr') => {
    try {
      await setRole(role);
      if (role === 'jobseeker') {
        navigate('/job-seeker/dashboard');
      } else {
        navigate('/hr/verify');
      }
    } catch (err: any) {
      alert('Failed to set role: ' + err.message);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center px-4 py-8 sm:p-6 transition-colors duration-200 relative overflow-hidden">
      {/* Decorative Background Orbs */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none select-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-emerald-400/5 dark:bg-emerald-900/5 blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-emerald-400/5 dark:bg-emerald-900/5 blur-[120px] animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      <div className="max-w-4xl w-full relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-10 sm:mb-12"
        >
          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white mb-4 tracking-tight leading-tight">
            Choose Your <span className="text-slate-800 dark:text-slate-200">Path</span>
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-base sm:text-xl font-medium max-w-lg mx-auto">
            SecureVitae connects verified talent with verified opportunities. Select your role to get started.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-6 sm:gap-8">
          {/* Job Seeker Card */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            whileHover={{ y: -8, scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleRoleSelect('jobseeker')}
            className="group cursor-pointer h-full"
          >
            <Card className="h-full p-6 sm:p-10 flex flex-col items-center text-center border-2 border-transparent hover:border-emerald-500/50 rounded-3xl group-hover:shadow-2xl group-hover:shadow-emerald-500/10 dark:group-hover:shadow-emerald-900/20 transition-all duration-500 bg-white dark:bg-slate-900 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-50/50 to-transparent dark:from-emerald-900/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              
              {/* Icon Container with Glow */}
              <div className="relative mb-6 sm:mb-8">
                <div className="absolute inset-0 bg-emerald-500/10 blur-2xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="w-14 h-14 sm:w-20 sm:h-20 bg-emerald-50 dark:bg-emerald-900/30 rounded-2xl flex items-center justify-center relative z-10 group-hover:bg-emerald-500 group-hover:text-white transition-all duration-500 transform group-hover:rotate-6 shadow-xl shadow-emerald-500/5">
                  <User className="text-emerald-600 dark:text-emerald-400 group-hover:text-white transition-colors duration-500 w-8 h-8 sm:w-10 sm:h-10" />
                </div>
              </div>
              
              <div className="relative z-10">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-2 sm:mb-4 tracking-tight">I'm a Job Seeker</h2>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed font-medium text-sm sm:text-base">
                  Showcase your verified profile, avoid fake job listings, and connect with India's most trusted recruitment teams.
                </p>
                <div className="mt-6 sm:mt-8 flex items-center justify-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-xs sm:text-base uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-all duration-500 transform translate-y-2 group-hover:translate-y-0">
                  Join candidates <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                </div>
              </div>
            </Card>
          </motion.div>

          {/* Recruiter Card */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            whileHover={{ y: -8, scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleRoleSelect('hr')}
            className="group cursor-pointer h-full"
          >
            <Card className="h-full p-6 sm:p-10 flex flex-col items-center text-center border-2 border-transparent hover:border-emerald-500/50 rounded-3xl group-hover:shadow-2xl group-hover:shadow-emerald-500/10 dark:group-hover:shadow-emerald-900/20 transition-all duration-500 bg-white dark:bg-slate-900 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-50/50 to-transparent dark:from-emerald-900/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              
              {/* Icon Container with Glow */}
              <div className="relative mb-6 sm:mb-8">
                <div className="absolute inset-0 bg-emerald-500/10 blur-2xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="w-14 h-14 sm:w-20 sm:h-20 bg-emerald-50 dark:bg-emerald-900/30 rounded-2xl flex items-center justify-center relative z-10 group-hover:bg-emerald-600 group-hover:text-white transition-all duration-500 transform group-hover:-rotate-6 shadow-xl shadow-emerald-500/5">
                  <Building2 className="text-emerald-600 dark:text-emerald-400 group-hover:text-white transition-colors duration-500 w-8 h-8 sm:w-10 sm:h-10" />
                </div>
              </div>
              
              <div className="relative z-10">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-2 sm:mb-4 tracking-tight">I'm a Recruiter</h2>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed font-medium text-sm sm:text-base">
                  Verified as an organization, post high-trust job listings, and reach verified talent that fits your corporate culture.
                </p>
                <div className="mt-6 sm:mt-8 flex items-center justify-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-xs sm:text-base uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-all duration-500 transform translate-y-2 group-hover:translate-y-0">
                  Hire verified <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                </div>
              </div>
            </Card>
          </motion.div>
        </div>

        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.8 }}
          className="mt-10 sm:mt-12 text-center"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-emerald-50/50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-800/30 text-slate-600 dark:text-slate-300 text-sm font-medium">
            <Shield className="text-emerald-500" size={16} />
            Protected by strict verification protocols
          </div>
        </motion.div>
      </div>
    </div>
  );
}