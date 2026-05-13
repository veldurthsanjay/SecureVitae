import React from 'react';
import { motion } from 'motion/react';
import { Star, Quote, UserCheck, Heart, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { cn } from '../lib/utils';

export function LiveReviewsFeed() {
  const { allReviews } = useAuth();

  // Filter for approved public reviews, sorted by newest
  const activeReviews = allReviews
    .filter(r => r.isPublic && r.approved)
    .sort((a, b) => {
        const timeA = a.timestamp?.seconds || 0;
        const timeB = b.timestamp?.seconds || 0;
        return timeB - timeA;
    })
    .slice(0, 10);

  if (activeReviews.length === 0) return null;

  return (
    <div className="w-full mt-12 mb-8">
      <div className="flex items-center justify-between mb-6 px-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center text-white shadow-xl shadow-emerald-500/20">
            <Sparkles size={24} className="fill-current" />
          </div>
          <div>
            <h3 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tighter">Community Experience</h3>
            <p className="text-xs text-emerald-600 dark:text-emerald-400 font-black uppercase tracking-[0.2em] mt-1">Real-time Verified Insights</p>
          </div>
        </div>
      </div>

      <div className="relative">
        <div className="flex gap-8 overflow-x-auto no-scrollbar pb-10 px-6 scroll-smooth">
          {activeReviews.map((review, index) => (
            <motion.div
              key={review.id}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.15, type: 'spring', stiffness: 50 }}
              className="flex-shrink-0 w-[88vw] sm:w-[450px] md:w-[650px] bg-white dark:bg-slate-900 pt-12 pb-6 md:py-6 px-6 sm:px-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl shadow-slate-200/40 dark:shadow-none hover:border-emerald-500/40 transition-all duration-500 group flex flex-col md:flex-row items-start md:items-center gap-6 md:gap-8 relative overflow-hidden"
            >
              {/* Corner Review Tag */}
              <div className="absolute top-0 left-0 px-4 md:px-6 py-1.5 md:py-2 bg-emerald-600 text-white rounded-br-2xl text-[9px] md:text-[10px] font-black uppercase tracking-widest shadow-lg shadow-emerald-500/20 z-30">
                Review
              </div>

              {/* Background Accent */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 dark:bg-emerald-900/10 rounded-full -mr-16 -mt-16 blur-3xl opacity-50 group-hover:opacity-100 transition-opacity" />

              {/* Left Column: User Profile */}
              <div className="flex flex-row md:flex-col items-center md:shrink-0 gap-4 md:gap-0 md:w-32">
                <div className="relative mb-0 md:mb-3">
                  <div className="w-12 h-12 md:w-16 md:h-16 bg-gradient-to-tr from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 text-emerald-600 dark:text-emerald-400 rounded-xl md:rounded-2xl flex items-center justify-center font-black text-xl md:text-2xl shadow-inner border border-slate-200 dark:border-slate-700 relative z-10">
                    {review.userName[0]}
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-5 h-5 md:w-6 md:h-6 bg-emerald-600 text-white rounded-lg flex items-center justify-center shadow-lg z-20 border-2 border-white dark:border-slate-900">
                    <UserCheck size={10} className="md:w-3 md:h-3" />
                  </div>
                </div>
                <div className="text-left md:text-center">
                  <h4 className="text-sm font-black text-slate-900 dark:text-white leading-tight">
                    {review.userName}
                  </h4>
                  <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mt-0.5 md:mt-1">
                    {review.type === 'application' ? 'Candidate' : 'Recruiter'}
                  </p>
                </div>
              </div>

              {/* Right Column: Content */}
              <div className="flex-1 flex flex-col justify-between py-1">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex gap-1.5">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          size={16}
                          className={cn(
                            "transition-all duration-300",
                            i < review.rating
                              ? "fill-amber-400 text-amber-400"
                              : "text-slate-200 dark:text-slate-800"
                          )}
                        />
                      ))}
                    </div>
                    <Quote size={32} className="text-slate-100 dark:text-slate-800/50" />
                  </div>

                  <p className="text-base text-slate-700 dark:text-slate-200 font-bold leading-snug pr-4">
                    {review.comment || (review.type === 'application' ? 'Excellent application process!' : 'Highly efficient job builder!')}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {review.tags && review.tags.length > 0 ? (
                    review.tags.map((tag: string) => (
                      <span key={tag} className="px-3 py-1 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100/50 dark:border-emerald-800/50 text-emerald-600 dark:text-emerald-400 rounded-lg text-[9px] font-black uppercase tracking-tight">
                        {tag}
                      </span>
                    ))
                  ) : (
                    <span className="px-3 py-1 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 text-slate-400 rounded-lg text-[9px] font-black uppercase tracking-tight">
                      Verified Experience
                    </span>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
