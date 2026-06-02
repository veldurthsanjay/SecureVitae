import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Bell, Clock, Briefcase, Calendar, ShieldCheck, MessageSquare, Trash2, CheckCircle2 } from 'lucide-react';
import { useAuth } from './context/AuthContext';
import { useNavigate } from 'react-router-dom';

interface NotificationsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function NotificationsDrawer({ isOpen, onClose }: NotificationsDrawerProps) {
  const { notifications, markAsRead, markAllAsRead, clearAll, deleteNotification } = useAuth();
  const navigate = useNavigate();

  const getIcon = (type: string) => {
    switch (type) {
      case 'application':
        return <Briefcase size={16} className="text-blue-500 dark:text-blue-400" />;
      case 'interview':
        return <Calendar size={16} className="text-purple-500 dark:text-purple-400" />;
      case 'verification':
        return <ShieldCheck size={16} className="text-emerald-500 dark:text-emerald-400" />;
      case 'message':
        return <MessageSquare size={16} className="text-indigo-500 dark:text-indigo-400" />;
      default:
        return <Bell size={16} className="text-slate-500 dark:text-slate-400" />;
    }
  };

  const getIconBg = (type: string) => {
    switch (type) {
      case 'application':
        return 'bg-blue-50 dark:bg-blue-950/30';
      case 'interview':
        return 'bg-purple-50 dark:bg-purple-950/30';
      case 'verification':
        return 'bg-emerald-50 dark:bg-emerald-950/30';
      case 'message':
        return 'bg-indigo-50 dark:bg-indigo-950/30';
      default:
        return 'bg-slate-50 dark:bg-slate-800/40';
    }
  };

  const formatTimeAgo = (timestamp: any) => {
    if (!timestamp) return '';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);

    if (seconds < 60) return 'Just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  const handleNotificationClick = async (notif: any) => {
    if (!notif.read) {
      await markAsRead(notif.id);
    }
    if (notif.link) {
      navigate(notif.link);
    }
    onClose();
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[60]"
          />
          
          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-full max-w-md bg-white dark:bg-slate-900 shadow-2xl z-[70] flex flex-col"
          >
            {/* Header */}
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 relative">
                  <Bell size={20} />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-4.5 h-4.5 bg-rose-500 rounded-full text-[10px] font-bold text-white flex items-center justify-center border-2 border-white dark:border-slate-900">
                      {unreadCount}
                    </span>
                  )}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">Notifications</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium uppercase tracking-wider">Updates & Activity</p>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X size={24} />
              </button>
            </div>

            {/* Quick Actions Bar */}
            {notifications.length > 0 && (
              <>
                <div className="px-6 py-2 border-b border-slate-50 dark:border-slate-800/50 flex justify-between bg-slate-50/50 dark:bg-slate-900/50 text-xs">
                  <button 
                    onClick={markAllAsRead}
                    disabled={unreadCount === 0}
                    className="text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300 font-bold transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1"
                  >
                    <CheckCircle2 size={12} /> Mark all read
                  </button>
                  <button 
                    onClick={clearAll}
                    className="text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 font-bold transition-colors flex items-center gap-1"
                  >
                    <Trash2 size={12} /> Clear all
                  </button>
                </div>
                <div className="px-6 py-1.5 bg-slate-50/20 dark:bg-slate-900/20 text-[10px] text-slate-400 dark:text-slate-500 text-center border-b border-slate-100 dark:border-slate-800/60 italic">
                  💡 Tip: Swipe left on a notification card to clear it.
                </div>
              </>
            )}

            {/* Content Container (Scrollable) */}
            <div className="flex-1 overflow-y-auto custom-scrollbar">
              {notifications.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-8">
                  <div className="w-24 h-24 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center mb-6 relative shrink-0">
                    <Bell className="text-slate-200 dark:text-slate-700" size={48} />
                    <div className="absolute -top-2 -right-2 w-10 h-10 bg-emerald-100 dark:bg-emerald-900/40 rounded-full flex items-center justify-center text-emerald-600 dark:text-emerald-400 border-4 border-white dark:border-slate-900">
                      <CheckCircle2 size={20} />
                    </div>
                  </div>
                  
                  <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-3">All Caught Up!</h3>
                  <p className="text-slate-500 dark:text-slate-400 max-w-[280px] leading-relaxed text-sm">
                    You don't have any new notifications at the moment. We'll alert you here for job updates, messages, and verification results.
                  </p>
                </div>
              ) : (
                <div className="overflow-hidden">
                  <AnimatePresence initial={false}>
                    {notifications.map((notif) => (
                      <motion.div
                        layout
                        key={notif.id}
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, height: 0, transition: { duration: 0.2 } }}
                        className="relative overflow-hidden bg-rose-500 dark:bg-rose-950/20 border-b border-slate-100 dark:border-slate-800/60"
                      >
                        {/* Swipe Background Trash Icon */}
                        <div className="absolute inset-y-0 right-0 w-24 flex flex-col items-center justify-center text-white bg-rose-600 font-bold text-[10px] uppercase tracking-wider gap-1 select-none pointer-events-none">
                          <Trash2 size={16} />
                          <span>Clear</span>
                        </div>

                        <motion.div
                          drag="x"
                          dragDirectionLock
                          dragConstraints={{ left: -100, right: 0 }}
                          dragElastic={{ left: 0.1, right: 0 }}
                          onDragEnd={async (event, info) => {
                            if (info.offset.x < -60) {
                              await deleteNotification(notif.id);
                            }
                          }}
                          onClick={() => handleNotificationClick(notif)}
                          className={`p-5 pl-6 flex gap-4 cursor-pointer relative bg-white dark:bg-slate-900 border-l-4 select-none ${
                            !notif.read ? 'border-l-emerald-500' : 'border-l-transparent'
                          }`}
                          style={{ x: 0 }}
                        >
                          {/* Unread indicator dot */}
                          {!notif.read && (
                            <span className="absolute left-1.5 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-emerald-500" />
                          )}

                          {/* Icon */}
                          <div className={`w-9 h-9 rounded-xl ${getIconBg(notif.type)} flex items-center justify-center shrink-0`}>
                            {getIcon(notif.type)}
                          </div>

                          {/* Text */}
                          <div className="flex-1 min-w-0">
                            <h4 className={`text-sm text-slate-900 dark:text-white ${!notif.read ? 'font-bold' : 'font-semibold'}`}>
                              {notif.title}
                            </h4>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                              {notif.message}
                            </p>
                            <div className="flex items-center gap-1.5 text-[10px] text-slate-400 mt-2">
                              <Clock size={10} />
                              <span>{formatTimeAgo(notif.timestamp)}</span>
                            </div>
                          </div>
                        </motion.div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </div>

          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
