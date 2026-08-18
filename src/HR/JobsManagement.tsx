import React, { useState } from 'react';
import { 
  Plus,
  MoreVertical,
  Users,
  MapPin,
  Briefcase,
  Eye,
  Trash2,
  TrendingUp,
  Search,
  Filter,
  ShieldCheck,
  Calendar,
  RefreshCw,
  Clock,
  X
} from 'lucide-react';
import { useAuth } from '../Shared/context/AuthContext';
import { useRealtimeStore } from '../Shared/store/useRealtimeStore';
import { Card } from '../Shared/Card';
import { Badge } from '../Shared/Badge';
import { Button } from '../Shared/Button';
import { motion, AnimatePresence } from 'motion/react';
import { JobDetailsModal } from '../Shared/JobDetailsModal';
import { FeedbackModal } from '../Shared/components/FeedbackModal';
import { isJobExpired } from '../Shared/lib/jobUtils';

export function JobsManagement({ onPostJob }: { onPostJob: () => void }) {

  const { jobs, user, updateJobStatus, updateJobData, deleteJob } = useAuth();
  const applicants = useRealtimeStore(state => state.applications);

  const [filter, setFilter] = useState<'all' | 'open' | 'expired' | 'draft'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedJob, setSelectedJob] = useState<any>(null);
  const [deleteModal, setDeleteModal] = useState<any>(null);
  const [showFeedback, setShowFeedback] = useState(false);

  // Reschedule Modal State
  const [rescheduleModal, setRescheduleModal] = useState<any>(null);
  const [newDriveDate, setNewDriveDate] = useState('');
  const [newStartTime, setNewStartTime] = useState('10:00');
  const [newEndTime, setNewEndTime] = useState('16:00');
  const [isUpdatingDate, setIsUpdatingDate] = useState(false);

  React.useEffect(() => {
    const triggerFeedback = localStorage.getItem('sv_trigger_feedback_posting');
    if (triggerFeedback === 'true') {
      localStorage.removeItem('sv_trigger_feedback_posting');
      const timer = setTimeout(() => {
        setShowFeedback(true);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, []);

  // Derive counts from applicants state
  const getApplicantCount = (jobId: string) => {
    return applicants.filter(a => a.jobId === jobId).length;
  };

  const myJobs = jobs.filter(j => j.companyId === user?.id);

  const filteredJobs = myJobs.filter(job => {
    const expired = isJobExpired(job);
    let matchesStatus = true;
    if (filter === 'open') matchesStatus = (job.status === 'open' && !expired);
    else if (filter === 'expired') matchesStatus = expired;
    else if (filter === 'draft') matchesStatus = (job.status === 'draft');

    const matchesSearch =
      job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (job.location || job.city || '').toLowerCase().includes(searchQuery.toLowerCase());

    return matchesStatus && matchesSearch;
  });

  const formatDate = (date: any) => {
    if (!date) return 'N/A';

    let d: Date;

    if (date.seconds) {
      d = new Date(date.seconds * 1000);
    } else {
      d = new Date(date);
    }

    if (isNaN(d.getTime())) return 'Just now';

    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  return (

    <div className="space-y-6 md:space-y-10">

      {user?.verificationStatus !== 'approved' && (
        <div className="p-5 bg-amber-50/50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-800/30 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4 text-left">
            <div className="w-12 h-12 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center shrink-0">
              <ShieldCheck size={24} className="text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                {user?.verificationStatus === 'pending' ? 'Verification in Progress' : 
                 user?.verificationStatus === 'rejected' ? 'Verification Rejected' : 
                 'Post Your First Job'}
              </h3>
              <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                {user?.verificationStatus === 'pending' ? 'Once your identity is verified, you can immediately begin posting jobs and hiring.' :
                 user?.verificationStatus === 'rejected' ? 'Please update your company details to unlock the job portal.' :
                 'To unlock the job portal and start hiring, you need to complete a quick one-time company verification.'}
              </p>
            </div>
          </div>
          <Button 
            className="w-full sm:w-auto px-6 py-2.5 bg-amber-600 hover:bg-amber-700 text-white border-none shadow-lg shadow-amber-600/20"
            onClick={() => window.location.href = user?.verificationStatus === 'pending' ? '/hr/waiting' : '/hr/verify'}
          >
            {user?.verificationStatus === 'pending' ? 'View Status' : 
             user?.verificationStatus === 'rejected' ? 'Re-verify Now' : 
             'Verify Now'}
          </Button>
        </div>
      )}

      {/* Header */}

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">

        <div className="flex-1 max-w-2xl">

          <div className="relative group">

            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-emerald-600 transition-colors" size={20} />

            <input
              type="text"
              placeholder="Search your job postings..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-14 pr-6 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 text-base transition-all dark:text-slate-200 shadow-sm"
            />

          </div>

        </div>

        <div className="flex items-center gap-3 w-full lg:w-auto">

          <Button
            variant={showFilters ? "primary" : "outline"}
            onClick={() => setShowFilters(!showFilters)}
            className="flex-1 lg:flex-none rounded-2xl px-6 py-3 flex items-center justify-center gap-2 font-bold"
          >
            <Filter size={20} />
            Filters
          </Button>

          <Button
            onClick={onPostJob}
            className="flex-1 lg:flex-none rounded-2xl px-6 py-3 flex items-center justify-center gap-2 font-bold"
          >
            <Plus size={20} />
            Post Job
          </Button>

        </div>

      </div>

      {/* Jobs List */}

      <div className="grid grid-cols-1 gap-5">

        {filteredJobs.length === 0 ? (

          <div className="text-center py-20 text-slate-400">
            No jobs found
          </div>

        ) : (

          filteredJobs.map((job) => (

            <motion.div
              key={job.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >

              <Card className="p-4 sm:p-6 border border-slate-200 dark:border-slate-800 hover:shadow-lg transition">

                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">

                  {/* Job Info */}

                  <div className="flex gap-4">

                    <div className="w-12 h-12 rounded-xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 flex items-center justify-center overflow-hidden shadow-sm">
                      {job.companyLogo ? (
                        <img src={job.companyLogo} alt="Logo" className="w-full h-full object-contain p-2" />
                      ) : user?.companyDetails?.logoImage ? (
                        <img src={user.companyDetails.logoImage} alt="Logo" className="w-full h-full object-contain p-2" />
                      ) : (
                        <Briefcase className="text-emerald-600" />
                      )}
                    </div>

                    <div>

                      <div className="flex items-center gap-3">

                        <h3 className="font-bold text-lg">
                          {job.title}
                        </h3>

                        {job.status === 'draft' || (user?.verificationStatus !== 'approved' && job.status === 'open') ? (
                          <Badge 
                            icon={null}
                            className="bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-900/30"
                          >
                            DRAFT
                          </Badge>
                        ) : isJobExpired(job) ? (
                          <Badge className="bg-rose-50 text-rose-600 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-900/40 font-bold">
                            {job.isWalkIn ? 'Drive Ended' : 'Expired'}
                          </Badge>
                        ) : (
                          <Badge className="bg-emerald-50 text-emerald-600 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-900/40 font-bold">
                            Active
                          </Badge>
                        )}

                      </div>

                      <p className="text-sm text-emerald-600 font-bold">
                        {job.companyName && job.companyName !== 'Unknown Company' 
                          ? job.companyName 
                          : (user?.companyDetails?.companyName || 'Unknown Company')}
                      </p>

                      {user?.verificationStatus !== 'approved' && (
                        <div className="flex items-center gap-1.5 mt-1 text-xs font-bold text-amber-600 dark:text-amber-400">
                          <span>⚠️</span>
                          <span>
                            {user?.verificationStatus === 'pending'
                              ? 'Company verification is pending'
                              : 'Company verification is required to publish'}
                          </span>
                        </div>
                      )}

                      <div className="flex flex-wrap gap-4 mt-2 text-sm text-slate-500">

                        <div className="flex items-center gap-1">
                          <MapPin size={14} />
                          {job.location || job.city || 'Remote'}
                        </div>

                        <div className="flex items-center gap-1">
                          <Briefcase size={14} />
                          {job.type || 'Full-time'}
                        </div>

                        <div className="flex items-center gap-1">
                          <TrendingUp size={14} />
                          {job.salary || 'Negotiable'}
                        </div>

                      </div>

                    </div>

                  </div>

                  {/* Stats + Actions */}
                  <div className="flex flex-wrap items-center gap-4 sm:gap-6 lg:gap-8 mt-4 lg:mt-0">
                    <div className="flex items-center gap-6 sm:gap-8">
                      <div className="text-center relative group">
                        <div className="flex items-center gap-1 justify-center">
                          <p className="text-[10px] text-slate-400 uppercase font-bold tracking-tighter">
                            Applicants
                          </p>
                          <span className="flex h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        </div>
                        <div className="flex items-center gap-1 justify-center mt-0.5">
                          <Users size={16} className="text-slate-400" />
                          <span className="font-bold text-lg tabular-nums">
                            {getApplicantCount(job.id)}
                          </span>
                        </div>
                      </div>
                      <div className="text-center">
                        <p className="text-xs text-slate-400 uppercase">
                          Posted
                        </p>
                        <p className="text-sm font-bold">
                          {formatDate(job.postedAt)}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 ml-auto lg:ml-0">
                      {isJobExpired(job) && (
                        <Button
                          size="sm"
                          onClick={() => {
                            setRescheduleModal(job);
                            setNewDriveDate(new Date().toISOString().split('T')[0]);
                            setNewStartTime(job.walkInStartTime || '10:00');
                            setNewEndTime(job.walkInEndTime || '16:00');
                          }}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1.5 rounded-xl shadow-sm text-xs flex items-center gap-1.5"
                        >
                          <RefreshCw size={14} />
                          <span>{job.isWalkIn ? 'Reschedule Drive' : 'Extend Date'}</span>
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedJob(job)}
                        className="px-3"
                      >
                        <Eye size={16} />
                        View
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-red-600 border-red-300 hover:bg-red-50 px-3"
                        onClick={() => setDeleteModal(job)}
                      >
                        <Trash2 size={16} />
                        Delete
                      </Button>
                    </div>
                  </div>

                </div>

              </Card>

            </motion.div>

          ))

        )}

      </div>

      {/* Job Details */}

      <JobDetailsModal
        job={selectedJob}
        isOpen={!!selectedJob}
        onClose={() => setSelectedJob(null)}
      />

      {/* DELETE POPUP */}

      <AnimatePresence>

        {deleteModal && (

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 flex items-center justify-center z-50"
          >

            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="bg-white dark:bg-slate-900 p-6 rounded-2xl w-[90%] max-w-md shadow-xl"
            >

              <h3 className="text-lg font-bold mb-2">
                Delete Job
              </h3>

              <p className="text-sm text-slate-500 mb-6">
                Are you sure you want to delete this job? This will remove it from the entire job portal permanently.
              </p>

              <div className="flex justify-end gap-3">

                <Button
                  variant="outline"
                  onClick={() => setDeleteModal(null)}
                >
                  Cancel
                </Button>

                <Button
                  className="bg-red-600 hover:bg-red-700 text-white"
                  onClick={async () => {
                    try {
                      await deleteJob(deleteModal.id);
                    } catch (err: any) {
                      // Silently swallow permission errors
                      if (err?.code !== 'permission-denied') {
                        console.error(err);
                      }
                    } finally {
                      // Always close the modal regardless of outcome
                      setDeleteModal(null);
                    }
                  }}
                >
                  Delete
                </Button>

              </div>

            </motion.div>

          </motion.div>

        )}

        {/* Reschedule Walk-in Drive Modal */}
        {rescheduleModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-6 relative"
            >
              <button
                onClick={() => setRescheduleModal(null)}
                className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X size={18} />
              </button>

              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center border border-emerald-500/20 shrink-0">
                  <RefreshCw size={22} />
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">
                    {rescheduleModal.isWalkIn ? 'Reschedule Walk-in Drive' : 'Extend Job Deadline'}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[240px]">
                    {rescheduleModal.title}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <Calendar size={14} className="text-emerald-500" />
                    {rescheduleModal.isWalkIn ? 'New Walk-in Drive Date' : 'New Application Deadline'}
                  </label>
                  <input
                    type="date"
                    value={newDriveDate}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={e => setNewDriveDate(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-sm dark:text-slate-100 outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  />
                </div>

                {rescheduleModal.isWalkIn && (
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                        <Clock size={12} /> Start Time
                      </label>
                      <input
                        type="time"
                        value={newStartTime}
                        onChange={e => setNewStartTime(e.target.value)}
                        className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-xs dark:text-slate-100 outline-none"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                        <Clock size={12} /> End Time
                      </label>
                      <input
                        type="time"
                        value={newEndTime}
                        onChange={e => setNewEndTime(e.target.value)}
                        className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-xs dark:text-slate-100 outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-3 pt-2">
                <Button
                  variant="outline"
                  onClick={() => setRescheduleModal(null)}
                  className="flex-1 py-3 font-bold text-xs rounded-xl"
                >
                  Cancel
                </Button>
                <Button
                  onClick={async () => {
                    if (!newDriveDate) return;
                    setIsUpdatingDate(true);
                    try {
                      const updatedPayload = rescheduleModal.isWalkIn ? {
                        walkInDate: newDriveDate,
                        walkInStartTime: newStartTime,
                        walkInEndTime: newEndTime,
                        expiresAt: newDriveDate,
                        status: 'open'
                      } : {
                        deadline: newDriveDate,
                        expiresAt: newDriveDate,
                        status: 'open'
                      };
                      await updateJobData(rescheduleModal.id, updatedPayload);
                      setRescheduleModal(null);
                    } catch (err) {
                      console.error("Reschedule failed:", err);
                    } finally {
                      setIsUpdatingDate(false);
                    }
                  }}
                  disabled={isUpdatingDate}
                  className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-600/20"
                >
                  {isUpdatingDate ? 'Updating...' : 'Publish Live'}
                </Button>
              </div>
            </motion.div>
          </div>
        )}

      </AnimatePresence>

      <FeedbackModal
        isOpen={showFeedback}
        onClose={() => setShowFeedback(false)}
        type="posting"
        userName={user?.name}
      />
    </div>

  );
}
