import React, { useState } from 'react';
import { MessageSquare, Star, Trash2, User, Building2, Search, Filter } from 'lucide-react';
import { Card } from '../../Shared/Card';
import { Button } from '../../Shared/Button';
import { cn } from '../../Shared/lib/utils';
import { useToast } from '../../Shared/context/ToastContext';
import { motion, AnimatePresence } from 'motion/react';

interface AdminReviewsProps {
  reviews: any[];
  deleteReview: (reviewId: string) => Promise<void>;
}

export function AdminReviews({ reviews, deleteReview }: AdminReviewsProps) {
  const { success: showToastSuccess, error: showToastError } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to permanently delete this review?")) return;
    
    setIsDeleting(id);
    try {
      await deleteReview(id);
      showToastSuccess("Review deleted successfully.");
    } catch (err) {
      showToastError("Failed to delete review.");
    } finally {
      setIsDeleting(null);
    }
  };

  const filteredReviews = reviews.filter(r => {
    const matchesSearch = 
      (r.userName || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
      (r.comment || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = filterType === 'all' || r.type === filterType;
    
    return matchesSearch && matchesType;
  });

  return (
    <div className="p-6 md:p-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
        <div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-3">
            <MessageSquare className="text-emerald-500" /> Platform Reviews
          </h2>
          <p className="text-slate-500 mt-1">Monitor and moderate user feedback.</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="text"
              placeholder="Search reviews..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500/20 outline-none w-full sm:w-64"
            />
          </div>
          <div className="flex gap-2 p-1 bg-slate-200/50 dark:bg-slate-800 rounded-xl">
            {['all', 'application', 'posting'].map(t => (
              <button
                key={t}
                onClick={() => setFilterType(t)}
                className={cn(
                  "px-3 py-1 rounded-lg text-xs font-bold capitalize transition-all",
                  filterType === t 
                    ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm" 
                    : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                )}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filteredReviews.length === 0 ? (
        <Card className="p-12 text-center bg-white/50 dark:bg-slate-900/50 border-dashed border-2">
          <MessageSquare className="mx-auto text-slate-300 dark:text-slate-700 mb-4" size={48} />
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">No Reviews Found</h3>
          <p className="text-slate-500">There are no reviews matching your current filters.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {filteredReviews.map((review) => (
              <motion.div
                key={review.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.2 }}
              >
                <Card className="p-6 h-full flex flex-col justify-between border border-slate-100 dark:border-slate-800 hover:border-emerald-200 dark:hover:border-emerald-800/50 transition-colors shadow-sm hover:shadow-md relative group">
                  <div>
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                          {review.userRole === 'hr' ? <Building2 size={18} className="text-blue-500" /> : <User size={18} className="text-emerald-500" />}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900 dark:text-white">{review.userName || 'Anonymous'}</p>
                          <p className="text-[10px] uppercase font-bold text-slate-400">{review.userRole}</p>
                        </div>
                      </div>
                      
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            size={14}
                            className={star <= review.rating ? "fill-amber-400 text-amber-400" : "text-slate-200 dark:text-slate-700"}
                          />
                        ))}
                      </div>
                    </div>

                    {review.comment && (
                      <p className="text-sm text-slate-600 dark:text-slate-300 mb-4 line-clamp-4 italic">
                        "{review.comment}"
                      </p>
                    )}

                    {review.tags && review.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {review.tags.map((tag: string) => (
                          <span key={tag} className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] font-bold rounded-md">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  
                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center mt-4">
                    <span className="text-[10px] text-slate-400 font-medium">
                      {review.timestamp?.toDate ? review.timestamp.toDate().toLocaleDateString() : 'Recent'}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(review.id)}
                      disabled={isDeleting === review.id}
                      className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 border-red-200 dark:border-red-900/30 h-8 px-3 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                    >
                      {isDeleting === review.id ? 'Deleting...' : <><Trash2 size={14} className="mr-1.5" /> Delete</>}
                    </Button>
                  </div>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
