import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, ShieldCheck, Mail, MapPin, Monitor, ExternalLink, Star, Briefcase, Award, GraduationCap, ChevronDown, Check, Save } from 'lucide-react';
import { useAuth, type Interview, type User } from '../../Shared/context/AuthContext';
import { Badge } from '../../Shared/Badge';
import { Button } from '../../Shared/Button';
import { cn } from '../../Shared/lib/utils';

interface Props {
  interview: Interview;
  applicant?: User;
  onClose: () => void;
}

export function InterviewDetailsModal({ interview, applicant, onClose }: Props) {
  const { updateInterviewStatus } = useAuth();
  
  const [technical, setTechnical] = useState(interview.feedback?.technical || 0);
  const [communication, setCommunication] = useState(interview.feedback?.communication || 0);
  const [culture, setCulture] = useState(interview.feedback?.culture || 0);
  const [notes, setNotes] = useState(interview.feedback?.notes || '');
  const [decision, setDecision] = useState<'offer' | 'reject' | 'hold' | 'next_round' | undefined>(interview.feedback?.decision);

  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (!technical || !communication || !culture || !decision) {
      alert("Please complete the evaluation matrix and make a decision.");
      return;
    }
    
    setIsSaving(true);
    try {
      await updateInterviewStatus(interview.id, {
        status: 'completed',
        feedback: {
          technical,
          communication,
          culture,
          notes,
          decision
        }
      });
      onClose();
    } catch (err: any) {
      alert('Failed to save evaluation: ' + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const renderStars = (rating: number, setRating: (val: number) => void) => {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            onClick={() => setRating(star)}
            className="group p-1"
          >
            <Star 
              size={24} 
              className={cn(
                "transition-all duration-200", 
                star <= rating 
                  ? "fill-amber-400 text-amber-500 scale-110" 
                  : "text-slate-300 dark:text-slate-600 group-hover:text-amber-200"
              )} 
            />
          </button>
        ))}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
      />
      
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 20 }}
        className="relative w-full max-w-5xl bg-white dark:bg-slate-950 rounded-2xl md:rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 bg-slate-100/50 hover:bg-slate-100 dark:bg-slate-800/50 dark:hover:bg-slate-800 rounded-full transition-colors z-10"
        >
          <X size={20} className="text-slate-500 dark:text-slate-400" />
        </button>

        <div className="flex flex-col md:flex-row h-full overflow-hidden">
          {/* Left Split - Candidate Overview */}
          <div className="md:w-[40%] bg-slate-50 dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 flex flex-col h-full overflow-y-auto no-scrollbar">
            <div className="p-6 md:p-8">
              <div className="flex items-start gap-4 mb-6">
                <div className="w-16 h-16 rounded-2xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center font-bold text-2xl text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                  {applicant?.name?.[0] || 'U'}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">{applicant?.name || 'Unknown Candidate'}</h2>
                  {applicant?.verificationStatus === 'approved' && (
                    <Badge className="bg-emerald-100/50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/50 mt-2 text-xs flex w-max items-center gap-1.5 py-1 px-2.5">
                      <ShieldCheck size={14} /> Trust Verified
                    </Badge>
                  )}
                </div>
              </div>

              <div className="space-y-4 mb-8">
                {applicant?.email && (
                  <div className="flex items-center gap-3 text-slate-600 dark:text-slate-400 text-sm">
                    <Mail size={16} /> {applicant.email}
                  </div>
                )}
                {applicant?.location && (
                  <div className="flex items-center gap-3 text-slate-600 dark:text-slate-400 text-sm">
                    <MapPin size={16} /> {applicant.location}
                  </div>
                )}
                <div className="flex items-center gap-3 pt-2">
                   <a href={interview.meetingLink || '#'} target="_blank" rel="noopener noreferrer" className="flex-1">
                      <Button variant="outline" className="w-full justify-center">
                        <Monitor size={16} className="mr-2" /> Join Meeting
                      </Button>
                   </a>
                </div>
              </div>

              {applicant?.resume && (
                <div className="space-y-6 pt-6 border-t border-slate-200 dark:border-slate-800">
                  <h3 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-xs">Profile Verification</h3>
                  
                  {applicant.resume.experience?.[0] && (
                    <div className="flex gap-3 text-sm">
                      <Briefcase size={16} className="text-slate-400 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white">{applicant.resume.experience[0].title}</p>
                        <p className="text-slate-500">{applicant.resume.experience[0].company}</p>
                      </div>
                    </div>
                  )}

                  {applicant.resume.education?.[0] && (
                    <div className="flex gap-3 text-sm">
                      <GraduationCap size={16} className="text-slate-400 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white">{applicant.resume.education[0].school}</p>
                        <p className="text-slate-500">{applicant.resume.education[0].degree}</p>
                      </div>
                    </div>
                  )}

                  <Button variant="ghost" className="w-full justify-between mt-4">
                    View Full Resume <ExternalLink size={16} />
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Right Split - Evaluation Matrix */}
          <div className="md:w-[60%] flex flex-col h-[500px] md:h-auto overflow-y-auto no-scrollbar">
            <div className="p-6 md:p-8 flex-1">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Evaluation Matrix</h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm mb-8">Score the candidate fairly based on their performance in the {interview.type} round.</p>

              <div className="space-y-8">
                <div>
                  <div className="flex justify-between items-end mb-2">
                    <label className="font-bold text-slate-700 dark:text-slate-300 text-sm block">Technical / Role Fit</label>
                    <span className="text-xs font-bold text-slate-400">{technical}/5</span>
                  </div>
                  {renderStars(technical, setTechnical)}
                </div>
                
                <div>
                  <div className="flex justify-between items-end mb-2">
                    <label className="font-bold text-slate-700 dark:text-slate-300 text-sm block">Communication Skills</label>
                    <span className="text-xs font-bold text-slate-400">{communication}/5</span>
                  </div>
                  {renderStars(communication, setCommunication)}
                </div>

                <div>
                  <div className="flex justify-between items-end mb-2">
                    <label className="font-bold text-slate-700 dark:text-slate-300 text-sm block">Culture & Values Alignment</label>
                    <span className="text-xs font-bold text-slate-400">{culture}/5</span>
                  </div>
                  {renderStars(culture, setCulture)}
                </div>

                <div className="pt-4">
                  <label className="font-bold text-slate-700 dark:text-slate-300 text-sm block mb-3">Private Notes</label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Enter detailed feedback here. This is only visible to the hiring team..."
                    className="w-full p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl resize-none outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 min-h-[120px] dark:text-white transition-all text-sm"
                  />
                </div>

                <div className="pt-2 pb-6">
                  <label className="font-bold text-slate-700 dark:text-slate-300 text-sm block mb-3">Final Recommendation</label>
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    <button
                      onClick={() => setDecision('offer')}
                      className={cn(
                        "p-3 rounded-xl border text-sm font-bold transition-all flex flex-col items-center justify-center gap-2",
                        decision === 'offer' 
                          ? "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-500 text-emerald-700 dark:text-emerald-400 shadow-md shadow-emerald-500/10 scale-[1.02]" 
                          : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500 hover:border-emerald-200"
                      )}
                    >
                      Offer
                    </button>
                    <button
                      onClick={() => setDecision('next_round')}
                      className={cn(
                        "p-3 rounded-xl border text-sm font-bold transition-all flex flex-col items-center justify-center gap-2",
                        decision === 'next_round' 
                          ? "bg-blue-50 dark:bg-blue-900/20 border-blue-500 text-blue-700 dark:text-blue-400 shadow-md shadow-blue-500/10 scale-[1.02]" 
                          : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500 hover:border-blue-200"
                      )}
                    >
                      Next Round
                    </button>
                    <button
                      onClick={() => setDecision('hold')}
                      className={cn(
                        "p-3 rounded-xl border text-sm font-bold transition-all flex flex-col items-center justify-center gap-2",
                        decision === 'hold' 
                          ? "bg-amber-50 dark:bg-amber-900/20 border-amber-500 text-amber-700 dark:text-amber-400 shadow-md shadow-amber-500/10 scale-[1.02]" 
                          : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500 hover:border-amber-200"
                      )}
                    >
                      Hold
                    </button>
                    <button
                      onClick={() => setDecision('reject')}
                      className={cn(
                        "p-3 rounded-xl border text-sm font-bold transition-all flex flex-col items-center justify-center gap-2",
                        decision === 'reject' 
                          ? "bg-red-50 dark:bg-red-900/20 border-red-500 text-red-700 dark:text-red-400 shadow-md shadow-red-500/10 scale-[1.02]" 
                          : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500 hover:border-red-200"
                      )}
                    >
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 md:p-6 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3 sticky bottom-0">
              <Button variant="outline" onClick={onClose} className="font-bold border-slate-200 h-11 px-6">
                Cancel
              </Button>
              <Button onClick={handleSave} disabled={isSaving} className="font-bold shadow-lg shadow-blue-500/20 h-11 px-8 gap-2 bg-blue-600 hover:bg-blue-700 text-white border-0">
                <Save size={18} />
                {isSaving ? 'Saving...' : 'Save Evaluation'}
              </Button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
