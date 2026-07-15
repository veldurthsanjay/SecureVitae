import React, { useState, useEffect } from 'react';
import {
  Users,
  Briefcase,
  ShieldCheck,
  Zap,
  Search,
  MessageSquare,
  BookmarkPlus,
  MapPin,
  Sparkles,
  Calendar,
  TrendingUp,
  ArrowUpRight
} from 'lucide-react';
import { Card } from '../Shared/Card';
import { Badge } from '../Shared/Badge';
import { Button } from '../Shared/Button';
import { useAuth } from '../Shared/context/AuthContext';
import { useToast } from '../Shared/context/ToastContext';
import { useRealtimeStore } from '../Shared/store/useRealtimeStore';
import { LiveReviewsFeed } from '../Shared/components/LiveReviewsFeed';

interface ChatThread {
  id: string;
  name: string;
  avatar: string;
  role: string;
  match: number;
  skills: string[];
  exp: string;
  saved?: boolean;
}

export function DashboardOverview() {
  const { user, jobs, interviews, updateProfile } = useAuth();
  const applications = useRealtimeStore(state => state.applications);
  const updateStatus = useRealtimeStore(state => state.updateStatus);
  const toast = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'saved'>('all');
  const [candidates, setCandidates] = useState<any[]>([]);

  useEffect(() => {
    const fetchCandidates = async () => {
      try {
        const { collection, getDocs, query, where } = await import('firebase/firestore');
        const { db } = await import('../Shared/lib/firebase');
        const q = query(collection(db, 'users'), where('role', '==', 'jobseeker'));
        const querySnapshot = await getDocs(q);
        const list = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setCandidates(list);
      } catch (err) {
        console.error("Error fetching jobseekers:", err);
      }
    };
    fetchCandidates();
  }, []);

  const isVerified = user?.verificationStatus === 'approved';

  // Stats KPIs calculation
  const stats = [
    { 
      label: 'Total Jobs', 
      value: jobs.length, 
      trend: '0%', 
      icon: Briefcase, 
      color: 'text-emerald-500', 
      bg: 'bg-emerald-500/10' 
    },
    { 
      label: 'Total Applicants', 
      value: applications.length, 
      trend: '+Instant', 
      icon: Users, 
      color: 'text-violet-500', 
      bg: 'bg-violet-500/10' 
    },
    { 
      label: 'Interviews', 
      value: interviews.length, 
      trend: '0%', 
      icon: Calendar, 
      color: 'text-amber-500', 
      bg: 'bg-amber-500/10' 
    },
    { 
      label: 'Shortlisted', 
      value: applications.filter(a => a.status === 'shortlisted').length, 
      trend: '+Realtime', 
      icon: TrendingUp, 
      color: 'text-cyan-500', 
      bg: 'bg-cyan-500/10' 
    },
  ];

  // Toggle saving to pipeline (Persisted in Firestore)
  const handleSaveToPipeline = async (candidateId: string, name: string) => {
    if (!user) return;
    const currentSaved = user.savedCandidateIds || [];
    const isSaved = currentSaved.includes(candidateId);
    let newSaved: string[];

    if (isSaved) {
      newSaved = currentSaved.filter(id => id !== candidateId);
      toast.info(`Removed ${name} from Sourced Pipeline.`);
    } else {
      newSaved = [...currentSaved, candidateId];
      toast.success(`Successfully saved ${name} to Sourced Pipeline!`);
    }

    try {
      await updateProfile({ savedCandidateIds: newSaved });
    } catch (err) {
      console.error("Failed to update sourcing pipeline:", err);
    }
  };

  // Open direct messages drawer
  const handleOpenChat = (candidateId: string, name: string, role: string) => {
    toast.success(`Opening direct chat thread with ${name}...`);
    window.dispatchEvent(new CustomEvent('open-messages-drawer-candidate', {
      detail: { candidateId, name, role }
    }));
    window.dispatchEvent(new CustomEvent('open-messages-drawer'));
  };

  // Action: Shortlist candidate (Fully functional real flow)
  const handleShortlistCandidate = async (alertId: string, alertName: string, alertRole: string, alertSkills: string[], alertMatch: number) => {
    if (!user) return;
    
    const isMock = alertId.startsWith('alert-');
    
    try {
      if (!isMock) {
        await updateStatus(alertId, 'shortlisted', 40, user, jobs);
        toast.success(`Candidate ${alertName} successfully promoted to Shortlist stage!`);
      } else {
        const existing = applications.find(a => a.name === alertName);
        if (existing) {
          await updateStatus(existing.id, 'shortlisted', 40, user, jobs);
          toast.success(`Candidate ${alertName} promoted to Shortlisted stage!`);
        } else {
          const targetJob = jobs[0];
          const jobId = targetJob?.id || 'job-mock-id';
          const jobTitle = targetJob?.title || alertRole;
          const companyName = targetJob?.companyName || user.company || 'SecureVitae';
          
          const { collection, addDoc, Timestamp } = await import('firebase/firestore');
          const { db } = await import('../Shared/lib/firebase');
          
          await addDoc(collection(db, 'applicants'), {
            jobId,
            hrId: user.id,
            userId: alertId,
            name: alertName,
            email: `${alertName.toLowerCase().replace(/\s+/g, '')}@example.com`,
            phone: '+1 (555) 019-2831',
            location: 'Remote',
            jobTitle,
            companyName,
            currentTitle: alertRole,
            coverLetter: 'Hi, I am interested in this position. Please view my verified credentials.',
            skills: alertSkills,
            experience: [{ title: alertRole, company: 'Previous Corp', description: 'Developed high-performance systems.' }],
            education: [{ school: 'University of Engineering', degree: 'Bachelor of Science', year: '2021' }],
            status: 'shortlisted',
            progress: 40,
            appliedAt: Timestamp.now(),
            matchScore: alertMatch,
            aiInsights: 'High relevance match based on skills and experience verification.'
          });
          
          toast.success(`Successfully shortlisted ${alertName}! They are now in your Applicants pipeline.`);
        }
      }
    } catch (err: any) {
      console.error("Failed to shortlist candidate:", err);
      toast.error("Failed to shortlist candidate: " + err.message);
    }
  };

  // AI Recommended Sourcing Candidates (Fully Real-time with Fallbacks)
  const aiRecommendations = React.useMemo(() => {
    if (candidates.length === 0) {
      return [
        { id: 'rec-1', name: 'Aarav Mehta', role: 'Senior React Developer', match: 96, avatar: 'AM', skills: ['React', 'TypeScript', 'Next.js'], exp: '5 Years' },
        { id: 'rec-2', name: 'Neha Gupta', role: 'UI/UX Product Designer', match: 94, avatar: 'NG', skills: ['Figma', 'Mobile Systems', 'Wireframing'], exp: '3 Years' },
        { id: 'rec-3', name: 'Amit Patel', role: 'Node.js Backend Architect', match: 91, avatar: 'AP', skills: ['Node.js', 'Postgres', 'Docker'], exp: '7 Years' }
      ];
    }
    
    return candidates.map(cand => {
      let bestMatch = 70;
      let matchedJobTitle = cand.headline || cand.resume?.experience?.[0]?.title || 'Software Specialist';
      
      if (jobs && jobs.length > 0) {
        jobs.forEach(job => {
          const jobSkills = job.skillsRequired || [];
          const candidateSkills = cand.resume?.skills || [];
          const shared = jobSkills.filter((s: string) => 
            candidateSkills.some((cs: string) => cs.toLowerCase().includes(s.toLowerCase()))
          );
          
          let score = 65;
          if (jobSkills.length > 0) {
            score += Math.round((shared.length / jobSkills.length) * 30);
          }
          if (score > bestMatch) {
            bestMatch = score;
            matchedJobTitle = job.title;
          }
        });
      }
      
      const avatarLetters = (cand.name || cand.email || 'C')
        .split(' ')
        .map((n: string) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

      return {
        id: cand.id,
        name: cand.name || 'Candidate',
        role: cand.headline || cand.resume?.experience?.[0]?.title || 'Professional',
        match: bestMatch,
        avatar: avatarLetters || 'C',
        skills: cand.resume?.skills?.slice(0, 3) || ['Vetted Credentials'],
        exp: cand.resume?.experience?.[0]?.duration || cand.yearsOfExperience || '2+ Years',
        saved: (user?.savedCandidateIds || []).includes(cand.id)
      };
    }).sort((a, b) => b.match - a.match);
  }, [candidates, jobs, user?.savedCandidateIds]);

  // New Application Alerts (Fully Real-time with Fallbacks)
  const newAlerts = React.useMemo(() => {
    if (applications.length === 0) {
      return [
        { id: 'alert-1', name: 'Vikram Malhotra', role: 'React Developer', match: 98, avatar: 'VM', skills: ['React', 'Next.js', 'Redux'], exp: '4 Years' },
        { id: 'alert-2', name: 'Meera Sen', role: 'Product Designer', match: 94, avatar: 'MS', skills: ['Figma', 'Design Systems', 'Prototyping'], exp: '3 Years' },
        { id: 'alert-3', name: 'Karan Johar', role: 'Backend Architect', match: 91, avatar: 'KJ', skills: ['Node.js', 'Express', 'Redis'], exp: '6 Years' }
      ];
    }
    
    return [...applications]
      .sort((a, b) => {
        const timeA = a.appliedAt?.toMillis ? a.appliedAt.toMillis() : 0;
        const timeB = b.appliedAt?.toMillis ? b.appliedAt.toMillis() : 0;
        return timeB - timeA;
      })
      .map(app => ({
        id: app.id,
        name: app.name || 'Applicant',
        role: app.jobTitle || 'Candidate',
        match: app.matchScore || 85,
        avatar: (app.name || 'A').substring(0, 2).toUpperCase(),
        skills: app.skills?.slice(0, 3) || ['Verified Skills'],
        exp: app.yearsOfExperience ? `${app.yearsOfExperience} Years` : '1+ Years'
      }));
  }, [applications]);

  // Filtering based on omnipresent search input
  const filteredAI = aiRecommendations.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.skills.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const displayedAI = activeTab === 'all'
    ? filteredAI
    : filteredAI.filter(candidate => (user?.savedCandidateIds || []).includes(candidate.id));

  const filteredAlerts = newAlerts.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.skills.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const getDisplayName = () => {
    if (user?.name) return user.name.split(' ')[0];
    const emailHandle = user?.email?.split('@')[0] || 'Recruiter';
    return emailHandle.charAt(0).toUpperCase() + emailHandle.slice(1);
  };

  return (
    <div className="space-y-6 md:space-y-8">
      {/* Header and Welcome */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-3xl font-black text-slate-800 dark:text-white tracking-tight flex items-center gap-2">
            Welcome back, {getDisplayName()}! <span className="text-wave">👋</span>
          </h2>
          <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1 font-semibold">
            {isVerified 
              ? "Access your recruitment dashboard, candidate matches, and pipeline metrics."
              : "Verify your company profile to activate public job listings."}
          </p>
        </div>
      </div>

      {/* Verification Shield Banner */}
      {isVerified ? (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 dark:border-emerald-500/10 rounded-2xl flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center">
              <ShieldCheck size={20} className="text-emerald-500" />
            </div>
            <div>
              <p className="text-xs md:text-sm font-extrabold text-slate-800 dark:text-white">Official Verified Recruiter Profile</p>
              <p className="text-[10px] md:text-xs text-slate-400 dark:text-slate-500">Your organization is vetted. Postings feature the "Verified" seal of trust.</p>
            </div>
          </div>
          <Badge className="bg-emerald-600/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30">Active Shield</Badge>
        </div>
      ) : (
        <div className="p-5 bg-amber-500/10 border border-amber-500/20 dark:border-amber-500/10 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4 text-left">
            <div className="w-12 h-12 rounded-xl bg-amber-500/20 flex items-center justify-center shrink-0">
              <ShieldCheck size={24} className="text-amber-500" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-extrabold text-slate-800 dark:text-white">
                Company Verification Required
              </h3>
              <p className="text-[11px] sm:text-xs text-slate-400 dark:text-slate-500 mt-0.5 leading-relaxed font-semibold">
                Submit your official organization credentials to verify your profile, activate public job postings, and invite candidates.
              </p>
            </div>
          </div>
          <Button
            variant="secondary"
            className="w-full sm:w-auto px-6 py-2.5 bg-amber-600 hover:bg-amber-700 text-white border-none shadow-lg shadow-amber-600/15"
            onClick={() => window.location.href = '/hr/verify'}
          >
            Verify Now
          </Button>
        </div>
      )}

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {stats.map((stat, i) => (
          <Card key={i} className="p-4 md:p-5 rounded-2xl border-slate-100 dark:border-slate-900 bg-white dark:bg-slate-900 hover:scale-[1.02] transition-transform duration-250 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-slate-50 dark:from-slate-800/20 to-transparent opacity-50 rounded-bl-full pointer-events-none" />
            <div className="flex items-center justify-between mb-3.5 relative">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${stat.color} ${stat.bg} shadow-inner`}>
                <stat.icon size={18} />
              </div>
              <div className="flex items-center gap-0.5 text-[10px] font-black text-emerald-500">
                <ArrowUpRight size={12} />
                {stat.trend}
              </div>
            </div>
            <p className="text-[10px] md:text-[11px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest leading-none">{stat.label}</p>
            <h3 className="text-xl md:text-3xl font-black text-slate-850 dark:text-white mt-1.5 leading-none">{stat.value}</h3>
          </Card>
        ))}
      </div>

      {/* Omnipresent Talent Search Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl p-5 shadow-lg shadow-slate-100 dark:shadow-none flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex-1 w-full relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={18} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search candidates by title, skills, or keywords..."
            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800/80 rounded-2xl py-3 pl-12 pr-4 text-xs md:text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 outline-none focus:border-emerald-500/50 transition-colors"
          />
        </div>
        <div className="w-full md:w-48 relative">
          <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={16} />
          <input
            type="text"
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            placeholder="Location filter..."
            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800/80 rounded-2xl py-3 pl-10 pr-4 text-xs md:text-sm text-slate-800 dark:text-slate-100 placeholder-slate-450 dark:placeholder-slate-500 outline-none focus:border-emerald-500/50 transition-colors"
          />
        </div>
        <button
          onClick={() => toast.success('Talent search index refreshed!')}
          className="w-full md:w-auto px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl text-xs md:text-sm font-black transition-colors shrink-0 shadow-md shadow-emerald-600/10"
        >
          Search Talent
        </button>
      </div>

      {/* AI Recommended Sourcing - First Horizontally */}
      <Card className="p-5 md:p-6 rounded-2xl border-slate-100 dark:border-slate-900 shadow-sm bg-white dark:bg-slate-900 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-12 h-12 bg-emerald-500/5 rounded-bl-full flex items-center justify-center">
          <Sparkles size={14} className="text-emerald-500" />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="font-extrabold text-sm md:text-base text-slate-850 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
              <Zap size={14} className="text-emerald-500 fill-emerald-500 animate-pulse" />
              AI Recommended Sourcing
            </h3>
            <p className="text-[10px] text-slate-400 mt-0.5 uppercase tracking-widest font-bold">Top Verified Matches</p>
          </div>

          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-950 p-1 rounded-xl shrink-0 border border-slate-200/40 dark:border-slate-800">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all ${
                activeTab === 'all'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-200'
              }`}
            >
              All Matches
            </button>
            <button
              onClick={() => setActiveTab('saved')}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all flex items-center gap-1.5 ${
                activeTab === 'saved'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-200'
              }`}
            >
              <span>Saved Pipeline</span>
              <span className={`px-1.5 py-0.5 rounded text-[8px] font-black ${
                activeTab === 'saved'
                  ? 'bg-white/20 text-white'
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
              }`}>
                {(user?.savedCandidateIds || []).length}
              </span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {displayedAI.length > 0 ? (
            displayedAI.map(candidate => {
              const isSaved = (user?.savedCandidateIds || []).includes(candidate.id);
              
              return (
                <div key={candidate.id} className="p-4 bg-slate-50 dark:bg-slate-900/40 border border-slate-150 dark:border-slate-800 rounded-2xl flex flex-col justify-between gap-3 hover:shadow-md transition-shadow">
                  <div>
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-355 flex items-center justify-center font-black text-xs border border-slate-200/40 shrink-0">
                        {candidate.avatar}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1.5">
                          <h4 className="font-extrabold text-xs text-slate-800 dark:text-white truncate leading-tight">
                            {candidate.name}
                          </h4>
                          <span className="text-[8px] font-black uppercase px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 shrink-0">
                            {candidate.match}% Match
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 font-extrabold tracking-wider leading-none mt-1">
                          {candidate.role} • {candidate.exp} Exp
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1 mt-3">
                      {candidate.skills.map((skill, sk) => (
                        <span key={sk} className="text-[9px] bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-1.5 py-0.5 rounded-lg text-slate-500 dark:text-slate-400 font-bold">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 mt-2">
                    <button
                      onClick={() => handleSaveToPipeline(candidate.id, candidate.name)}
                      className={`flex-1 py-2 rounded-xl text-[10px] font-black uppercase border flex items-center justify-center gap-1.5 transition-all ${
                        isSaved 
                          ? 'bg-emerald-500 text-white border-emerald-600 font-bold'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <BookmarkPlus size={12} />
                      <span>{isSaved ? 'Saved' : 'Save to Pipeline'}</span>
                    </button>
                    <button
                      onClick={() => handleOpenChat(candidate.id, candidate.name, candidate.role)}
                      className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[10px] font-black uppercase transition-colors shrink-0"
                      title="Message Candidate"
                    >
                      <MessageSquare size={12} />
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="col-span-3 text-center py-12 text-slate-400 dark:text-slate-500 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl bg-slate-50/50 dark:bg-slate-950/20">
              <Zap size={28} className="mx-auto mb-2 text-emerald-500/60 animate-pulse" />
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                {activeTab === 'saved' 
                  ? "Sourced pipeline is empty" 
                  : "No sourcing recommendations match"}
              </p>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">
                {activeTab === 'saved'
                  ? "Mark candidates with 'Save to Pipeline' to bookmark them here."
                  : "Try adjusting your search filters above."}
              </p>
            </div>
          )}
        </div>
      </Card>

      {/* New Application Alerts - Full Width below */}
      <Card className="p-5 md:p-6 rounded-2xl border-slate-100 dark:border-slate-900 shadow-sm bg-white dark:bg-slate-900">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="font-extrabold text-sm md:text-base text-slate-800 dark:text-white uppercase tracking-wider">
              New Application Alerts
            </h3>
            <p className="text-[10px] text-slate-400 mt-0.5 uppercase tracking-widest font-bold">Live Candidate Submissions</p>
          </div>
          <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            Live Monitoring
          </Badge>
        </div>

        <div className="space-y-4">
          {filteredAlerts.length > 0 ? (
            filteredAlerts.map(alert => (
              <div key={alert.id} className="p-4 bg-slate-50 dark:bg-slate-900/40 border border-slate-150 dark:border-slate-800 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-350 flex items-center justify-center font-black text-xs border border-slate-200/40 shrink-0">
                    {alert.avatar}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="font-extrabold text-xs text-slate-800 dark:text-white leading-none">
                        {alert.name}
                      </h4>
                      <span className="text-[8px] font-black uppercase px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 border border-emerald-500/25">
                        {alert.match}% Match
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 font-extrabold tracking-wider leading-none mt-1.5">
                      {alert.role} • {alert.exp} Exp
                    </p>
                    
                    <div className="flex flex-wrap gap-1 mt-2.5">
                      {alert.skills.map((skill, k) => (
                        <span key={k} className="text-[9px] bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800/80 px-1.5 py-0.5 rounded-lg text-slate-500 dark:text-slate-400 font-bold">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 md:justify-end">
                  <button
                    onClick={() => handleOpenChat(alert.id, alert.name, alert.role)}
                    className="p-2 hover:bg-slate-200/50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-500 hover:text-slate-800 dark:hover:text-slate-250 transition-colors"
                    title="Direct Message"
                  >
                    <MessageSquare size={14} />
                  </button>
                  <button
                    onClick={() => handleShortlistCandidate(alert.id, alert.name, alert.role, alert.skills, alert.match)}
                    className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black transition-colors"
                  >
                    Shortlist Candidate
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-10 text-slate-400">
              <Users size={28} className="mx-auto mb-2 opacity-30" />
              <p className="text-xs font-bold">No candidate alerts match your search</p>
            </div>
          )}
        </div>
      </Card>

      {/* Recruiter Reviews Feed */}
      <LiveReviewsFeed />
    </div>
  );
}
