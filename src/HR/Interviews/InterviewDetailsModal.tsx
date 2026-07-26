import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, ShieldCheck, Mail, MapPin, Monitor, ExternalLink, Star, Briefcase, Award, GraduationCap, ChevronDown, Check, Save, Video, Phone } from 'lucide-react';
import { useAuth, type Interview, type Applicant } from '../../Shared/context/AuthContext';
import { useRealtimeStore } from '../../Shared/store/useRealtimeStore';
import { useToast } from '../../Shared/context/ToastContext';
import { Badge } from '../../Shared/Badge';
import { Button } from '../../Shared/Button';
import { cn } from '../../Shared/lib/utils';

interface Props {
  interview: Interview;
  applicant?: Applicant;
  onClose: () => void;
}

export function InterviewDetailsModal({ interview, applicant, onClose }: Props) {
  const { user, jobs, updateInterviewStatus } = useAuth();
  const storeUpdateStatus = useRealtimeStore(state => state.updateStatus);
  const updateStatus = (id: string, status: any, progress: number) => {
    storeUpdateStatus(id, status, progress, user, jobs);
  };
  const { error: showToastError } = useToast();
  
  const [technical, setTechnical] = useState(interview.feedback?.technical || 0);
  const [communication, setCommunication] = useState(interview.feedback?.communication || 0);
  const [culture, setCulture] = useState(interview.feedback?.culture || 0);
  const [notes, setNotes] = useState(interview.feedback?.notes || '');
  const [decision, setDecision] = useState<'offer' | 'reject' | 'hold' | 'next_round' | undefined>(interview.feedback?.decision);

  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (!technical || !communication || !culture || !decision) {
      showToastError("Please complete the evaluation matrix and make a decision.");
      return;
    }
    
    setIsSaving(true);
    try {
      // 1. Update Interview Record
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

      // 2. Sync Global Applicant Status
      if (applicant) {
        let newStatus: any = undefined;
        let progress = 80;

        if (decision === 'offer') {
          newStatus = 'offer';
          progress = 100;
        } else if (decision === 'reject') {
          newStatus = 'rejected';
          progress = 100;
        }

        if (newStatus) {
          updateStatus(applicant.id, newStatus, progress);
        }
      }

      onClose();
    } catch (err: any) {
      showToastError('Failed to save evaluation: ' + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const renderStars = (rating: number, setRating: (val: number) => void) => {
    return (
      <div className="flex items-center gap-0.5 sm:gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            onClick={() => setRating(star)}
            className="group p-1"
          >
            <Star 
              size={20} 
              className={cn(
                "sm:w-6 sm:h-6 transition-all duration-200", 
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
        className="relative w-full max-w-5xl bg-white dark:bg-slate-950 rounded-2xl md:rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] sm:max-h-[90vh]"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 bg-slate-100/50 hover:bg-slate-100 dark:bg-slate-800/50 dark:hover:bg-slate-800 rounded-full transition-colors z-10"
        >
          <X size={20} className="text-slate-500 dark:text-slate-400" />
        </button>

        <div className="flex flex-col md:flex-row h-full min-h-0">
          {/* Left Split - Candidate Overview */}
          <div className="w-full md:w-[40%] bg-slate-50 dark:bg-slate-900 border-b md:border-b-0 md:border-r border-slate-100 dark:border-slate-800 flex flex-col shrink-0 overflow-y-auto custom-scrollbar">
            <div className="p-5 sm:p-8">
              <div className="flex items-center sm:items-start gap-4 mb-6">
                <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center font-bold text-xl sm:text-2xl text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                  {applicant?.name?.[0] || 'U'}
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-tight">{applicant?.name || 'Unknown Candidate'}</h2>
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
                {applicant?.phone && (
                  <div className="flex items-center gap-3 text-slate-600 dark:text-slate-400 text-sm">
                    <Phone size={16} /> {applicant.phone}
                  </div>
                )}
                {interview.status !== 'completed' && (
                  <div className="flex items-center gap-3 pt-2">
                    <a href={interview.meetingLink || '#'} target="_blank" rel="noopener noreferrer" className="flex-1">
                        <Button variant="outline" className="w-full justify-center">
                          <Monitor size={16} className="mr-2" /> Join Meeting
                        </Button>
                    </a>
                  </div>
                )}
              </div>

              {applicant?.summary && (
                <div className="pt-6 border-t border-slate-200 dark:border-slate-800">
                  <h3 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-xs mb-2">Professional Summary</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {applicant.summary}
                  </p>
                </div>
              )}

              {applicant?.experience && (
                <div className="space-y-6 pt-6 border-t border-slate-200 dark:border-slate-800">
                  <h3 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-xs">Profile Verification</h3>
                  
                  {applicant.experience[0] && (
                    <div className="flex gap-3 text-sm">
                      <Briefcase size={16} className="text-slate-400 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white">{applicant.experience[0].title}</p>
                        <p className="text-slate-500">{applicant.experience[0].company}</p>
                      </div>
                    </div>
                  )}

                  {applicant.education[0] && (
                    <div className="flex gap-3 text-sm">
                      <GraduationCap size={16} className="text-slate-400 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white">{applicant.education[0].school}</p>
                        <p className="text-slate-500">{applicant.education[0].degree}</p>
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

          {/* Right Split - Content Area */}
          <div className="w-full md:w-[60%] flex flex-col min-h-0">
            {/* Scrollable content */}
            <div className="p-5 sm:p-8 flex-1 overflow-y-auto custom-scrollbar">
              {interview.status === 'completed' ? (
                <>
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

                    <div className="pt-2 pb-4">
                      <label className="font-bold text-slate-700 dark:text-slate-300 text-sm block mb-3">Final Recommendation</label>
                      <div className="grid grid-cols-2 gap-3">
                        {(['offer', 'reject'] as const).map((opt) => (
                          <button
                            key={opt}
                            onClick={() => setDecision(opt)}
                            className={cn(
                              "p-4 rounded-2xl border text-sm font-bold transition-all flex flex-col items-center justify-center gap-2",
                              decision === opt 
                                ? cn(
                                    "shadow-md scale-[1.02]",
                                    opt === 'offer' && "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-500 text-emerald-700 dark:text-emerald-400 shadow-emerald-500/10",
                                    opt === 'reject' && "bg-red-50 dark:bg-red-900/20 border-red-500 text-red-700 dark:text-red-400 shadow-red-500/10"
                                  )
                                : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500 hover:border-blue-200"
                            )}
                          >
                            {opt === 'offer' ? 'Offer Candidate' : 'Reject Candidate'}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center py-8 px-4 sm:px-8 text-center">
                  <div className="w-20 h-20 bg-blue-50 dark:bg-blue-900/20 rounded-3xl flex items-center justify-center text-blue-600 dark:text-blue-400 mb-6 shadow-xl shadow-blue-500/5">
                    <Monitor size={40} />
                  </div>
                  <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-3">Interview Scheduled</h3>
                  <p className="text-slate-500 dark:text-slate-400 text-sm max-w-sm mx-auto mb-10 leading-relaxed">
                    The evaluation matrix and feedback forms will be unlocked once this interview is marked as <strong className="text-emerald-600 dark:text-emerald-400 font-black">COMPLETED</strong> in the main dashboard.
                  </p>
                  
                  <div className="w-full max-w-md space-y-4">
                    <div className="p-5 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-800 text-left">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Interview Details</p>
                      <div className="grid grid-cols-2 gap-6">
                        <div>
                          <p className="text-xs text-slate-500 mb-1">Round Type</p>
                          <p className="text-sm font-bold text-slate-900 dark:text-white">{interview.type}</p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-500 mb-1">Interviewer</p>
                          <p className="text-sm font-bold text-slate-900 dark:text-white">{interview.interviewerName || 'To be assigned'}</p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-500 mb-1">Date</p>
                          <p className="text-sm font-bold text-slate-900 dark:text-white">{interview.date}</p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-500 mb-1">Time</p>
                          <p className="text-sm font-bold text-slate-900 dark:text-white">{interview.time}</p>
                        </div>
                      </div>
                    </div>
                    
                    {interview.meetingLink && (
                      <a href={interview.meetingLink.startsWith('http') ? interview.meetingLink : `https://${interview.meetingLink}`} target="_blank" rel="noopener noreferrer" className="block">
                        <Button className="w-full bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white font-bold h-10 rounded-xl shadow-md shadow-emerald-900/10 text-xs uppercase tracking-widest gap-2 border-none transition-all duration-300">
                          <Video size={15} /> Join Meeting Now
                        </Button>
                      </a>
                    )}
                    
                    <Button 
                      onClick={async () => {
                        if (window.confirm('Mark this interview as completed? It will move to the Feedback tab.')) {
                          await updateInterviewStatus(interview.id, { status: 'completed' });
                          onClose();
                        }
                      }}
                      className="w-full bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white font-bold h-10 rounded-xl shadow-md shadow-amber-900/10 text-xs uppercase tracking-widest gap-2 border-none transition-all duration-300"
                    >
                      <Check size={15} /> Mark as Completed
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {/* Pinned footer — always at the very bottom */}
            {interview.status === 'completed' && (
              <div className="p-4 md:p-5 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3 shrink-0">
                <Button variant="outline" onClick={onClose} className="font-bold border-slate-200 h-10 px-5 rounded-xl text-sm">
                  Cancel
                </Button>
                <Button onClick={handleSave} disabled={isSaving} className="font-black shadow-lg shadow-emerald-500/20 h-10 px-6 gap-2 bg-emerald-600 hover:bg-emerald-700 text-white border-0 rounded-xl uppercase tracking-widest text-[10px]">
                  <Save size={15} />
                  {isSaving ? 'Saving...' : 'Save Evaluation'}
                </Button>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
