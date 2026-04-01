import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { User, Building2 } from 'lucide-react';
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
    <div className="min-h-screen bg-white dark:bg-slate-950 flex items-center justify-center px-4 py-8 sm:p-6 transition-colors duration-200">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-10 sm:mb-16">
          <h1 className="text-2xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-3 sm:mb-4">How will you use SecureVitae?</h1>
          <p className="text-slate-500 dark:text-slate-400 text-base sm:text-lg">Select your role to continue your journey with us.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-4 sm:gap-8">
          <motion.div
            whileHover={{ y: -6, scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleRoleSelect('jobseeker')}
            className="group cursor-pointer"
          >
            <Card className="h-full p-6 sm:p-10 flex flex-col items-center text-center border border-emerald-500 rounded-2xl group-hover:border-emerald-400 group-hover:shadow-lg group-hover:shadow-emerald-100/50 dark:group-hover:shadow-emerald-900/20 transition-all duration-300 bg-white dark:bg-slate-900">
              <div className="w-14 h-14 sm:w-20 sm:h-20 bg-emerald-50 dark:bg-emerald-900/20 rounded-2xl flex items-center justify-center mb-4 sm:mb-8 group-hover:bg-emerald-100 dark:group-hover:bg-emerald-900/40 transition-colors duration-300">
                <User className="text-emerald-600 dark:text-emerald-400 group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-colors duration-300" size={32} />
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-2 sm:mb-4">I'm a Job Seeker</h2>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-sm sm:text-base">
                Access a curated list of verified job opportunities from legitimate companies. No more fake postings.
              </p>
            </Card>
          </motion.div>

          <motion.div
            whileHover={{ y: -6, scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleRoleSelect('hr')}
            className="group cursor-pointer"
          >
            <Card className="h-full p-6 sm:p-10 flex flex-col items-center text-center border border-emerald-500 rounded-2xl group-hover:border-emerald-400 group-hover:shadow-lg group-hover:shadow-emerald-100/50 dark:group-hover:shadow-emerald-900/20 transition-all duration-300 bg-white dark:bg-slate-900">
              <div className="w-14 h-14 sm:w-20 sm:h-20 bg-emerald-50 dark:bg-emerald-900/20 rounded-2xl flex items-center justify-center mb-4 sm:mb-8 group-hover:bg-emerald-100 dark:group-hover:bg-emerald-900/40 transition-colors duration-300">
                <Building2 className="text-emerald-600 dark:text-emerald-400 group-hover:text-emerald-700 dark:group-hover:text-indigo-300 transition-colors duration-300" size={32} />
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-2 sm:mb-4">I'm a Recruiter</h2>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-sm sm:text-base">
                Verify your organization and post jobs to a high-quality talent pool that trusts our verification process.
              </p>
            </Card>
          </motion.div>
        </div>

        <div className="mt-8 sm:mt-16 text-center">
          <p className="text-slate-400 dark:text-slate-500 text-sm">
            All users are subject to our strict verification protocols.
          </p>
        </div>
      </div>
    </div>
  );
}