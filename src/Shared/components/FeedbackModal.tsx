import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Star, Send, X, Sparkles, Heart, MessageSquare, ThumbsUp } from 'lucide-react';
import { Button } from '../Button';
import { cn } from '../lib/utils';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'application' | 'posting';
  userName?: string;
}

const FEEDBACK_TAGS = {
  application: ['Smooth Process', 'Great UI', 'AI Match is Good', 'Easy to Apply', 'Fast Loading'],
  posting: ['Smart Builder Helped', 'AI Generation is Fast', 'Professional Layout', 'Time Saving', 'Clean UI'],
};

export function FeedbackModal({ isOpen, onClose, type, userName }: FeedbackModalProps) {
  const { addReview, user } = useAuth();
  const { error: showToastError } = useToast();
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [comment, setComment] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const tags = FEEDBACK_TAGS[type];

  const toggleTag = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = async () => {
    if (rating === 0) return;
    
    try {
      await addReview({
        rating,
        tags: selectedTags,
        comment,
        type,
        userName: userName || user?.name || user?.email?.split('@')[0] || 'Anonymous',
        userRole: user?.role || 'jobseeker',
        userId: user?.id
      });
      setIsSubmitted(true);
      setTimeout(() => {
        onClose();
        setTimeout(() => {
          setIsSubmitted(false);
          setRating(0);
          setSelectedTags([]);
          setComment('');
        }, 500);
      }, 2500);
    } catch (err) {
      showToastError('Failed to submit feedback. Please try again.');
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
          />

          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative w-full max-w-lg md:max-w-3xl bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800"
            onClick={e => e.stopPropagation()}
          >
            <AnimatePresence mode="wait">
              {!isSubmitted ? (
                <motion.div
                  key="form"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="p-6 sm:p-10"
                >
                  <button 
                    onClick={onClose}
                    className="absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors z-10"
                  >
                    <X size={20} />
                  </button>

                  <div className="text-center mb-6 md:mb-10">
                    <h3 className="text-xl md:text-3xl font-black text-slate-900 dark:text-white mb-2">
                      {type === 'application' ? 'How was your application?' : 'How was the posting process?'}
                    </h3>
                    <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400">
                      Hi {userName || 'there'}, your feedback helps us keep SecureVitae premium.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-start">
                    {/* Left Side: Rating */}
                    <div className="flex flex-col items-center justify-center p-6 bg-slate-50/50 dark:bg-slate-800/30 rounded-3xl border border-slate-100 dark:border-slate-800/50">
                      <div className="w-14 h-14 bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 rounded-2xl flex items-center justify-center mb-6 shadow-sm border border-slate-100 dark:border-slate-800">
                        <Sparkles size={28} />
                      </div>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Overall Quality</p>
                      <div className="flex items-center gap-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            onMouseEnter={() => setHoverRating(star)}
                            onMouseLeave={() => setHoverRating(0)}
                            onClick={() => setRating(star)}
                            className="transition-transform hover:scale-125 active:scale-95"
                          >
                            <Star
                              size={32}
                              className={cn(
                                "transition-all duration-300",
                                (hoverRating || rating) >= star
                                  ? "fill-amber-400 text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.4)]"
                                  : "text-slate-200 dark:text-slate-700"
                              )}
                            />
                          </button>
                        ))}
                      </div>
                      <p className="text-xs font-bold text-emerald-600 mt-4 h-4">
                        {rating === 5 ? 'Excellent!' : rating === 4 ? 'Great!' : rating === 3 ? 'Good' : rating === 2 ? 'Fair' : rating === 1 ? 'Poor' : ''}
                      </p>
                    </div>

                    {/* Right Side: Tags & Comment */}
                    <div className="space-y-6">
                      <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Quick Highlights</p>
                        <div className="flex flex-wrap gap-2">
                          {tags.map(tag => (
                            <button
                              key={tag}
                              onClick={() => toggleTag(tag)}
                              className={cn(
                                "px-3 py-1.5 rounded-lg text-[10px] font-bold border-2 transition-all",
                                selectedTags.includes(tag)
                                  ? "bg-emerald-600 border-emerald-600 text-white shadow-md shadow-emerald-600/20"
                                  : "border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:border-emerald-200 dark:hover:border-emerald-800"
                              )}
                            >
                              {tag}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center gap-2 mb-2 text-slate-400">
                          <MessageSquare size={14} />
                          <span className="text-[10px] font-bold uppercase tracking-widest">Anything else?</span>
                        </div>
                        <textarea
                          value={comment}
                          onChange={e => setComment(e.target.value)}
                          placeholder="Your thoughts..."
                          className="w-full h-20 px-4 py-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 transition-all text-xs text-slate-700 dark:text-slate-300 resize-none"
                        />
                      </div>

                      <Button
                        onClick={handleSubmit}
                        disabled={rating === 0}
                        className="w-full py-3.5 rounded-xl font-black uppercase tracking-widest bg-emerald-600 hover:bg-emerald-700 text-white shadow-xl shadow-emerald-500/20 transition-all flex items-center justify-center gap-2 text-xs"
                      >
                        Submit Review <Send size={16} />
                      </Button>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="p-12 text-center"
                >
                  <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="w-20 h-20 bg-emerald-100 dark:bg-emerald-900/40 rounded-full flex items-center justify-center mx-auto mb-6"
                  >
                    <Heart size={40} className="text-emerald-600 dark:text-emerald-400 animate-pulse" fill="currentColor" />
                  </motion.div>
                  <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-2">Thank You!</h3>
                  <p className="text-slate-500 dark:text-slate-400 mb-2">Your feedback keeps our community thriving.</p>
                  <div className="flex items-center justify-center gap-2 text-emerald-600 font-bold text-sm">
                    <ThumbsUp size={16} /> Insight Saved
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
