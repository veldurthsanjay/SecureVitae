import React, { useState } from 'react';
import { Card } from '../../Shared/Card';
import { Button } from '../../Shared/Button';
import { Badge } from '../../Shared/Badge';
import { Building2, User as UserIcon, ShieldAlert, Shield, Search, Filter, MoreVertical, Ban, Trash2 } from 'lucide-react';
import type { User } from '../../Shared/context/AuthContext';
import { useToast } from '../../Shared/context/ToastContext';
import { motion } from 'motion/react';

interface AdminUserDirectoryProps {
  users: User[];
  adminBlockUser: (id: string, blocked: boolean) => Promise<void>;
  adminDeleteUser: (user: User) => Promise<void>;
}

export function AdminUserDirectory({ users, adminBlockUser, adminDeleteUser }: AdminUserDirectoryProps) {
  const { success: showToastSuccess, error: showToastError } = useToast();
  const [filterMode, setFilterMode] = useState<'all' | 'hr' | 'jobseeker'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredUsers = users.filter(u => {
    if (filterMode !== 'all' && u.role !== filterMode) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const name = u.name?.toLowerCase() || '';
      const email = u.email?.toLowerCase() || '';
      const company = u.companyDetails?.companyName?.toLowerCase() || '';
      return name.includes(q) || email.includes(q) || company.includes(q);
    }
    return true;
  });

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            User Directory
            <span className="bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-400 px-3 py-1 rounded-full text-xs font-bold">{users.length}</span>
          </h2>
          <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">Manage all Job Seekers and HR accounts.</p>
        </div>
        
        <div className="flex w-full sm:w-auto gap-3">
          <div className="relative flex-1 sm:w-64">
            <input 
              type="text" 
              placeholder="Search users..." 
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-slate-900 dark:text-white"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          </div>
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
            {(['all', 'hr', 'jobseeker'] as const).map(mode => (
              <button
                key={mode}
                onClick={() => setFilterMode(mode)}
                className={`px-3 py-1.5 rounded-md text-xs font-bold uppercase tracking-wider transition-all ${
                  filterMode === mode 
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' 
                    : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                }`}
              >
                {mode === 'all' ? 'All' : mode === 'hr' ? 'HRs' : 'Seekers'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <Card className="overflow-hidden border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
                <th className="px-6 py-4 text-[10px] uppercase font-black text-slate-500 tracking-widest whitespace-nowrap">User</th>
                <th className="px-6 py-4 text-[10px] uppercase font-black text-slate-500 tracking-widest whitespace-nowrap">Role & Status</th>
                <th className="px-6 py-4 text-[10px] uppercase font-black text-slate-500 tracking-widest whitespace-nowrap">Email Verification</th>
                <th className="px-6 py-4 text-[10px] uppercase font-black text-slate-500 tracking-widest whitespace-nowrap text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-slate-500 dark:text-slate-400 font-medium">
                    No users found matching your criteria.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/20 transition-colors group">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border 
                          ${u.role === 'hr' ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-100 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400' 
                                            : 'bg-indigo-50 dark:bg-indigo-900/20 border-indigo-100 dark:border-indigo-800 text-indigo-600 dark:text-indigo-400'}`}
                        >
                          {u.role === 'hr' ? <Building2 size={18} /> : <UserIcon size={18} />}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 dark:text-white text-sm">
                            {u.role === 'hr' ? u.companyDetails?.companyName : (u.name || 'Unnamed User')}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-col gap-1.5 items-start">
                        <Badge variant="outline" className={`text-[10px] font-bold ${
                          u.role === 'hr' ? 'text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800' 
                                          : 'text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800'
                        }`}>
                          {u.role?.toUpperCase()}
                        </Badge>
                        {u.blocked && (
                          <Badge className="bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 text-[10px] flex items-center gap-1 border-none py-0.5">
                            <ShieldAlert size={10} /> Suspended
                          </Badge>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        {u.isEmailVerified ? (
                          <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                            <Shield size={14} /> Verified
                          </span>
                        ) : (
                          <span className="flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
                            <ShieldAlert size={14} /> Unverified
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={async () => {
                            try {
                              await adminBlockUser(u.id, !u.blocked);
                              showToastSuccess(u.blocked ? 'User account reinstated successfully!' : 'User account suspended successfully!');
                            } catch (e) {
                              showToastError('Failed to update suspension status.');
                            }
                          }}
                          className={u.blocked ? 'text-amber-500 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/20' : 'text-slate-400 hover:text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-900/20'}
                        >
                          <Ban size={16} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={async () => {
                            if (confirm(`Permanently delete user ${u.email}? This action cannot be undone.`)) {
                              try {
                                await adminDeleteUser(u);
                                showToastSuccess('User account permanently deleted.');
                              } catch(e) {
                                showToastError('Failed to delete user.');
                              }
                            }
                          }}
                          className="text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
                        >
                          <Trash2 size={16} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
