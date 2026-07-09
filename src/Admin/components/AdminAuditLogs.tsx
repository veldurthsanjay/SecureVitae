import React, { useState, useEffect, useMemo } from 'react';
import { Card } from '../../Shared/Card';
import { 
  ShieldAlert, Activity, Search, Filter, ShieldCheck, 
  Trash2, Download, Eye, RefreshCw, AlertTriangle, ArrowDown 
} from 'lucide-react';
import { useToast } from '../../Shared/context/ToastContext';

interface AuditRecord {
  timestamp: string;
  userId: string;
  userEmail: string;
  userRole: string;
  action: string;
  details: Record<string, any>;
  ip: string;
}

export function AdminAuditLogs() {
  const [logs, setLogs] = useState<AuditRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [actionFilter, setActionFilter] = useState('all');
  const { error: showToastError } = useToast();

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const token = sessionStorage.getItem('admin_session_token');
      const origin = window.location.origin;
      const res = await fetch(`${origin}/api/admin/audit-logs`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setLogs(data);
      } else {
        const err = await res.json();
        showToastError(err.error || 'Failed to fetch audit logs');
      }
    } catch (err: any) {
      showToastError('Failed to establish connection to BFF server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  // Compute metrics
  const metrics = useMemo(() => {
    let csvExports = 0;
    let userBans = 0;
    let profileViews = 0;

    logs.forEach(log => {
      if (log.action === 'CSV_EXPORT') csvExports++;
      if (log.action === 'ADMIN_USER_BLOCK') userBans++;
      if (log.action === 'CANDIDATE_PROFILE_VIEW') profileViews++;
    });

    return {
      total: logs.length,
      csvExports,
      userBans,
      profileViews
    };
  }, [logs]);

  // Unique actions for the filter dropdown
  const uniqueActions = useMemo(() => {
    const actions = new Set<string>();
    logs.forEach(log => {
      if (log.action) actions.add(log.action);
    });
    return Array.from(actions);
  }, [logs]);

  // Filter logs based on search query and action dropdown
  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      const matchesSearch = 
        log.userEmail?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.action?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.ip?.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesAction = actionFilter === 'all' ? true : log.action === actionFilter;
      
      return matchesSearch && matchesAction;
    });
  }, [logs, searchQuery, actionFilter]);

  // Helper to color-code action types
  const getActionBadge = (action: string) => {
    switch (action) {
      case 'CSV_EXPORT':
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 border border-amber-100 dark:border-amber-900/50 flex items-center gap-1 w-fit">
            <Download size={10} /> Export CSV
          </span>
        );
      case 'CANDIDATE_PROFILE_VIEW':
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-400 border border-blue-100 dark:border-blue-900/50 flex items-center gap-1 w-fit">
            <Eye size={10} /> Profile View
          </span>
        );
      case 'ADMIN_USER_BLOCK':
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-400 border border-red-100 dark:border-red-900/50 flex items-center gap-1 w-fit">
            <ShieldAlert size={10} /> User Banned
          </span>
        );
      case 'ADMIN_USER_UNBLOCK':
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-800/50 flex items-center gap-1 w-fit">
            <ShieldCheck size={10} /> User Unbanned
          </span>
        );
      case 'ADMIN_USER_DELETE':
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-400 border border-rose-100 dark:border-rose-900/50 flex items-center gap-1 w-fit">
            <Trash2 size={10} /> User Deleted
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-slate-50 dark:bg-slate-800/50 text-slate-600 dark:text-slate-400 border border-slate-100 dark:border-slate-700/50 w-fit">
            {action}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Activity className="text-red-500" size={24} />
            Security Audit Logs
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time, server-side tamper-proof logging and telemetry tracking for SOC-2 compliance.
          </p>
        </div>
        <button
          onClick={fetchLogs}
          disabled={loading}
          className="flex items-center gap-1.5 px-4 py-2 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold transition-all"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          Reload logs
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5 flex items-center gap-4 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-100 dark:border-slate-700 text-slate-600 dark:text-slate-400">
            <Activity size={20} />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Total Actions</p>
            <p className="text-xl font-black text-slate-900 dark:text-white mt-0.5">{metrics.total}</p>
          </div>
        </Card>

        <Card className="p-5 flex items-center gap-4 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/30 text-amber-600 dark:text-amber-400">
            <Download size={20} />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider">CSV Exports</p>
            <p className="text-xl font-black text-slate-900 dark:text-white mt-0.5">{metrics.csvExports}</p>
          </div>
        </Card>

        <Card className="p-5 flex items-center gap-4 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/30 text-red-600 dark:text-red-400">
            <ShieldAlert size={20} />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Admin Bans</p>
            <p className="text-xl font-black text-slate-900 dark:text-white mt-0.5">{metrics.userBans}</p>
          </div>
        </Card>

        <Card className="p-5 flex items-center gap-4 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/30 text-blue-600 dark:text-blue-400">
            <Eye size={20} />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Profile Views</p>
            <p className="text-xl font-black text-slate-900 dark:text-white mt-0.5">{metrics.profileViews}</p>
          </div>
        </Card>
      </div>

      {/* Filter Options */}
      <div className="flex flex-col md:flex-row gap-4 bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex-1 relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input
            type="text"
            placeholder="Search logs by email, action, or IP address..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-700 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-red-500"
          />
        </div>
        <div className="flex gap-2">
          <div className="relative flex items-center">
            <Filter className="absolute left-3.5 text-slate-400 pointer-events-none" size={14} />
            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="pl-9 pr-8 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-700 dark:text-white focus:outline-none focus:border-red-500 appearance-none font-medium"
            >
              <option value="all">All Actions</option>
              {uniqueActions.map(act => (
                <option key={act} value={act}>{act}</option>
              ))}
            </select>
            <ArrowDown className="absolute right-3.5 text-slate-400 pointer-events-none" size={12} />
          </div>
        </div>
      </div>

      {/* Log Feed Table */}
      <Card className="overflow-hidden border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800">
                <th className="p-4 text-[10px] font-black uppercase text-slate-400 tracking-wider w-[180px]">Timestamp</th>
                <th className="p-4 text-[10px] font-black uppercase text-slate-400 tracking-wider w-[180px]">Action</th>
                <th className="p-4 text-[10px] font-black uppercase text-slate-400 tracking-wider w-[240px]">User Email</th>
                <th className="p-4 text-[10px] font-black uppercase text-slate-400 tracking-wider">Log Description / Metadata</th>
                <th className="p-4 text-[10px] font-black uppercase text-slate-400 tracking-wider w-[130px]">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {loading ? (
                <tr>
                  <td colSpan={5} className="p-12 text-center text-slate-400">
                    <RefreshCw className="animate-spin mx-auto mb-3 text-red-500" size={24} />
                    <span className="text-xs font-bold">Retrieving logs from secure gateway...</span>
                  </td>
                </tr>
              ) : filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-12 text-center text-slate-400">
                    <AlertTriangle className="mx-auto mb-3 text-amber-500" size={24} />
                    <span className="text-xs font-bold">No security events found matching the filter.</span>
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log, index) => {
                  const localDate = new Date(log.timestamp).toLocaleString('en-IN', {
                    hour12: true,
                    dateStyle: 'medium',
                    timeStyle: 'short'
                  });

                  return (
                    <tr key={index} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-all">
                      <td className="p-4 text-xs font-bold text-slate-500 dark:text-slate-400">
                        {localDate}
                      </td>
                      <td className="p-4 font-bold">
                        {getActionBadge(log.action)}
                      </td>
                      <td className="p-4">
                        <div className="text-xs font-black text-slate-700 dark:text-slate-200">
                          {log.userEmail}
                        </div>
                        <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 capitalize">
                          {log.userRole}
                        </div>
                      </td>
                      <td className="p-4 text-xs text-slate-600 dark:text-slate-400 leading-normal">
                        {log.action === 'CSV_EXPORT' && (
                          <span>Exported <strong>{log.details?.candidateCount}</strong> candidates for Job ID <code>{log.details?.jobId}</code></span>
                        )}
                        {log.action === 'CANDIDATE_PROFILE_VIEW' && (
                          <span>Inspected details of candidate <strong>{log.details?.applicantName}</strong> (ID: <code>{log.details?.applicantId?.slice(0,8)}...</code>)</span>
                        )}
                        {log.action === 'ADMIN_USER_BLOCK' && (
                          <span className="text-red-600 font-medium">Banned user <strong>{log.details?.targetUserEmail}</strong> ({log.details?.targetUserRole})</span>
                        )}
                        {log.action === 'ADMIN_USER_UNBLOCK' && (
                          <span className="text-emerald-600 font-medium">Unbanned user <strong>{log.details?.targetUserEmail}</strong> ({log.details?.targetUserRole})</span>
                        )}
                        {log.action === 'ADMIN_USER_DELETE' && (
                          <span className="text-rose-600 font-medium">Deleted profile <strong>{log.details?.targetUserEmail}</strong> ({log.details?.targetUserRole})</span>
                        )}
                        {log.action === 'ADMIN_USER_VERIFY_APPROVE' && (
                          <span className="text-emerald-600 font-medium">Approved verification for <strong>{log.details?.targetUserEmail}</strong> ({log.details?.targetUserRole})</span>
                        )}
                        {log.action === 'ADMIN_USER_VERIFY_REJECT' && (
                          <span className="text-amber-600 font-medium">Rejected verification for <strong>{log.details?.targetUserEmail}</strong> ({log.details?.targetUserRole})</span>
                        )}
                        {!['CSV_EXPORT', 'CANDIDATE_PROFILE_VIEW', 'ADMIN_USER_BLOCK', 'ADMIN_USER_UNBLOCK', 'ADMIN_USER_DELETE', 'ADMIN_USER_VERIFY_APPROVE', 'ADMIN_USER_VERIFY_REJECT'].includes(log.action) && (
                          <span>{JSON.stringify(log.details)}</span>
                        )}
                      </td>
                      <td className="p-4 text-xs font-mono font-bold text-slate-500 dark:text-slate-400">
                        {log.ip}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
