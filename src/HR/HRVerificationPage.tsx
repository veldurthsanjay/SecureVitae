import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ShieldCheck, Building, Mail, UserCheck, Globe, Linkedin } from 'lucide-react';
import { useAuth } from '../Shared/context/AuthContext';
import { Button } from '../Shared/Button';
import { Card } from '../Shared/Card';

export default function HRVerificationPage() {
  const { submitVerification, logout, user } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    companyName: user?.companyDetails?.companyName || '',
    cin: user?.companyDetails?.cin || '',
    officialEmail: user?.companyDetails?.officialEmail || '',
    workEmail: user?.companyDetails?.workEmail || '',
    website: user?.companyDetails?.website || '',
    linkedin: user?.companyDetails?.linkedin || '',
    hrRole: user?.companyDetails?.hrRole || 'Human Resource'
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await submitVerification(formData);
      navigate('/hr/waiting');
    } catch (err) {
      alert('Failed to submit verification: ' + err.message);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4 sm:p-6 lg:p-8 transition-colors duration-200">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-3xl"
      >

        <div className="text-center mb-8 sm:mb-10">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white flex items-center justify-center gap-2">
            Recruiter Verification
            <ShieldCheck className="text-emerald-600 dark:text-emerald-400" size={28} />
          </h1>

          <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 mt-2">
            Complete verification to unlock SecureVitae recruiter access.
          </p>
        </div>

        <Card className="p-5 sm:p-6 lg:p-8 border-t-4 border-t-emerald-500 dark:border-t-emerald-600 bg-white dark:bg-slate-900 transition-colors duration-200">
          <form onSubmit={handleSubmit} className="space-y-6">

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">

              {/* Company Name */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Company Name (Official Registration Name)
                </label>
                <div className="relative">
                  <Building className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={18} />
                  <input
                    required
                    value={formData.companyName}
                    onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white"
                    placeholder="e.g. TechNova Pvt Ltd"
                  />
                </div>
              </div>

              {/* CIN */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Company CIN / LLPIN (for verification)
                </label>
                <div className="relative">
                  <ShieldCheck className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={18} />
                  <input
                    required
                    value={formData.cin}
                    onChange={(e) => setFormData({ ...formData, cin: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white"
                    placeholder="U12345KA2023PTC123456"
                  />
                </div>
              </div>

              {/* Official Email */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Official Company Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={18} />
                  <input
                    type="email"
                    required
                    value={formData.officialEmail}
                    onChange={(e) => setFormData({ ...formData, officialEmail: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white"
                    placeholder="@company.com"
                  />
                </div>
              </div>

              {/* Website */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Official Company Website
                </label>
                <div className="relative">
                  <Globe className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={18} />
                  <input
                    required
                    value={formData.website}
                    onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white"
                    placeholder="https://company.com"
                  />
                </div>
              </div>

              {/* LinkedIn */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Official Company LinkedIn Profile
                </label>
                <div className="relative">
                  <Linkedin className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={18} />
                  <input
                    required
                    value={formData.linkedin}
                    onChange={(e) => setFormData({ ...formData, linkedin: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white"
                    placeholder="https://linkedin.com/company/yourcompany"
                  />
                </div>
              </div>

              {/* Work Email */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Your Work Email (Company Email)
                </label>

                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={18} />
                  <input
                    type="email"
                    required
                    value={formData.workEmail}
                    onChange={(e) => setFormData({ ...formData, workEmail: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white"
                    placeholder="yourname@company.com"
                  />
                </div>

                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Use your personal company email. Generic emails are not accepted.
                </p>
              </div>

              {/* Role */}
              <div className="space-y-2 sm:col-span-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Your Job Role
                </label>
                <div className="relative">
                  <UserCheck className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={18} />
                  <select
                    value={formData.hrRole}
                    onChange={(e) => setFormData({ ...formData, hrRole: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 appearance-none text-slate-900 dark:text-white"
                  >
                    <option className="dark:bg-slate-900">Human Resource</option>
                    <option className="dark:bg-slate-900">Talent Acquisition</option>
                    <option className="dark:bg-slate-900">Technical Recruiter</option>
                    <option className="dark:bg-slate-900">Hiring Manager</option>
                  </select>
                </div>
              </div>

            </div>

            {/* Buttons */}
            <div className="pt-2 space-y-3">

              <Button type="submit" variant="secondary" className="w-full py-3">
                Submit for Verification
              </Button>

              <Button
                type="button"
                variant="outline"
                className="w-full py-3 text-red-600 border-red-200 hover:bg-red-50 dark:hover:bg-red-900/20"
                onClick={() => {
                  logout();
                  navigate('/login', { replace: true });
                }}
              >
                Sign out
              </Button>

            </div>

          </form>
        </Card>

      </motion.div>
    </div>
  );
}