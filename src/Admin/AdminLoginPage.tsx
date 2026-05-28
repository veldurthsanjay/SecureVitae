import React, { useState } from 'react';
import { useNavigate, useSearchParams, Navigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ShieldAlert, Lock } from 'lucide-react';
import { useAuth } from '../Shared/context/AuthContext';
import { Button } from '../Shared/Button';
import { Card } from '../Shared/Card';

export default function AdminLoginPage() {
  const [password, setPassword] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const secretKey = searchParams.get('key');

  if (secretKey !== 'sv') {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login('sanjaysv@securevitae.in', password);
      navigate('/admin/dashboard');
    } catch (err: any) {
      alert('Admin authentication failed: ' + err.message);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 dark:bg-slate-950 flex items-center justify-center p-6 transition-colors duration-200">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8 group">
          <div className="inline-flex items-center justify-center w-16 h-16 mb-4 rounded-2xl overflow-hidden shadow-lg shadow-emerald-500/20 transition-transform duration-300 group-hover:scale-105">
            <img 
              src="/assets/Vector.svg" 
              alt="SecureVitae Logo" 
              className="w-full h-full object-contain scale-[1.2]"
              referrerPolicy="no-referrer"
            />
          </div>
          <h1 className="text-2xl font-bold text-white">Admin Control Center</h1>
          <p className="text-slate-400 dark:text-slate-500 mt-2">Restricted access for authorized personnel only</p>
        </div>

        <Card className="bg-slate-800 dark:bg-slate-900 border-slate-700 dark:border-slate-800 p-8 transition-colors duration-200">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-300 dark:text-slate-400">Admin Key</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-900 dark:bg-slate-950 border border-slate-700 dark:border-slate-800 text-white rounded-xl outline-none focus:ring-2 focus:ring-red-500 transition-colors"
                  placeholder="Enter secure key"
                />
              </div>
            </div>

            <Button variant="danger" type="submit" className="w-full py-3">
              Authenticate
            </Button>
          </form>
        </Card>
      </motion.div>
    </div>
  );
}
