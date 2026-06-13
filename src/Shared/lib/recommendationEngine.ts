import { Job, User, Applicant } from '../context/AuthContext';
import { extractFeatures, calculateCosineSimilarity } from './mlEngine';

export interface RecommendedJob extends Job {
  matchRank: number; // 0-1
}

/**
 * Extracts the candidate's latest education completion year
 */
export const getUserLatestGraduationYear = (user: User): string | null => {
  if (!user) return null;
  const years: number[] = [];

  const extractYear = (str: string | undefined | null): number | null => {
    if (!str) return null;
    const matches = str.match(/\b(19\d{2}|20\d{2})\b/g);
    if (matches && matches.length > 0) {
      return Math.max(...matches.map(m => parseInt(m)));
    }
    return null;
  };

  if (user.resume?.education && Array.isArray(user.resume.education)) {
    user.resume.education.forEach(edu => {
      const y1 = extractYear(edu.year);
      if (y1 !== null) years.push(y1);
      const y2 = extractYear(edu.completionDate);
      if (y2 !== null) years.push(y2);
    });
  }

  if (user.seekerVerificationDetails?.education) {
    const edu = user.seekerVerificationDetails.education;
    const y = extractYear(edu.year);
    if (y !== null) years.push(y);
  }

  if (years.length > 0) {
    return Math.max(...years).toString();
  }

  return null;
};

/**
 * Generates personalized job recommendations for a user
 */
export const getJobRecommendations = (
  user: User, 
  allJobs: Job[], 
  userApplications: Applicant[] = []
): RecommendedJob[] => {
  if (!user || allJobs.length === 0) return [];

  // 1. Extract User Profile Features
  const profileFeatures = extractFeatures([
    user.headline || '',
    user.location || '',
    user.resume?.summary || '',
    ...(user.resume?.skills || []),
    ...(user.resume?.experience?.map(e => `${e.title} ${e.description}`) || []),
    ...(user.resume?.projects?.map(p => `${p.title} ${p.description}`) || [])
  ]);

  // 2. Identify already applied job IDs to exclude them
  const appliedJobIds = new Set(userApplications.map(app => app.jobId));

  const userGradYear = getUserLatestGraduationYear(user);

  // 3. Score and Filter Jobs
  const recommendations = allJobs
    .filter(job => job.status === 'open' && !appliedJobIds.has(job.id))
    .map(job => {
      const jobFeatures = extractFeatures([
        job.title,
        job.description || '',
        job.requirements || '',
        job.location,
        ...(job.skills || [])
      ]);

      let matchRank = calculateCosineSimilarity(profileFeatures, jobFeatures);

      if (job.targetGraduationYears && job.targetGraduationYears.length > 0) {
        if (userGradYear) {
          if (job.targetGraduationYears.includes(userGradYear)) {
            matchRank += 0.15;
          } else {
            matchRank -= 0.15;
          }
        } else {
          matchRank -= 0.15;
        }
        matchRank = Math.max(0, Math.min(1, matchRank));
      }

      return {
        ...job,
        matchRank
      };
    })
    // 4. Sort by Match Rank and return top 10
    .sort((a, b) => b.matchRank - a.matchRank)
    .slice(0, 10);

  return recommendations;
};

/**
 * Advanced Recommendation Engine (v2.0) - Activity-Driven "AI" Matching
 * Based on behavioral data (Saves and Applications) rather than just profile static data.
 */
export const getActivityBasedRecommendations = (
  user: User,
  allJobs: Job[],
  userApplications: Applicant[] = []
): RecommendedJob[] => {
  if (!user || allJobs.length === 0) return [];

  const userGradYear = getUserLatestGraduationYear(user);

  // 1. Identify "Activity Data" - Content of jobs already interacted with
  const appliedJobIds = new Set(userApplications.map(app => app.jobId));
  const savedJobIds = new Set(user.savedJobIds || []);
  const interactedJobIds = new Set([...appliedJobIds, ...savedJobIds]);

  // 1.1 Extract features from interacted jobs (The "Hidden Pattern")
  const interactedJobs = allJobs.filter(j => interactedJobIds.has(j.id));
  
  const behavioralFeatures: Record<string, number> = {};
  interactedJobs.forEach(j => {
    const features = extractFeatures([j.title, j.description || '', j.requirements || '', ...(j.skills || [])]);
    Object.entries(features).forEach(([term, weight]) => {
      behavioralFeatures[term] = (behavioralFeatures[term] || 0) + weight;
    });
  });

  // 2. Extract profile features as a secondary signal (Residual match)
  const profileFeatures = extractFeatures([
    user.headline || '',
    user.resume?.summary || '',
    ...(user.resume?.skills || [])
  ]);

  // 3. Score and Filter
  return allJobs
    .filter(job => job.status === 'open' && !appliedJobIds.has(job.id))
    .map(job => {
      const jobFeatures = extractFeatures([
        job.title,
        job.description || '',
        job.requirements || '',
        job.location,
        ...(job.skills || [])
      ]);

      // Calculate Behavioral Score match
      const activityScore = calculateCosineSimilarity(behavioralFeatures, jobFeatures);
      // Calculate Profile Score match
      const profileScore = calculateCosineSimilarity(profileFeatures, jobFeatures);

      // Final Rank: Hybrid "Ensemble" weighting (70% Behavior, 30% Profile)
      // This mimics a deep-learning attention mechanism prioritizing historical interest
      let matchRank = (activityScore * 0.7) + (profileScore * 0.3);

      if (job.targetGraduationYears && job.targetGraduationYears.length > 0) {
        if (userGradYear) {
          if (job.targetGraduationYears.includes(userGradYear)) {
            matchRank += 0.15;
          } else {
            matchRank -= 0.15;
          }
        } else {
          matchRank -= 0.15;
        }
      }
      matchRank = Math.max(0, Math.min(1, matchRank));

      return {
        ...job,
        matchRank: isNaN(matchRank) ? 0 : matchRank
      };
    })
    .sort((a, b) => b.matchRank - a.matchRank)
    .slice(0, 5);
};

/**
 * Simple "Suggested Candidates" for HR (Unsupervised clustering approach)
 */
export const getCandidateMatches = (
  job: Job,
  allCandidates: User[]
): { user: User; matchRank: number }[] => {
  const jobFeatures = extractFeatures([
    job.title,
    job.description || '',
    job.requirements || '',
    ...(job.skills || [])
  ]);

  return allCandidates
    .filter(candidate => candidate.role === 'jobseeker')
    .map(candidate => {
      const profileFeatures = extractFeatures([
        candidate.headline || '',
        candidate.resume?.summary || '',
        ...(candidate.resume?.skills || [])
      ]);

      let matchRank = calculateCosineSimilarity(jobFeatures, profileFeatures);

      if (job.targetGraduationYears && job.targetGraduationYears.length > 0) {
        const candidateGradYear = getUserLatestGraduationYear(candidate);
        if (candidateGradYear) {
          if (job.targetGraduationYears.includes(candidateGradYear)) {
            matchRank += 0.15;
          } else {
            matchRank -= 0.15;
          }
        } else {
          matchRank -= 0.15;
        }
        matchRank = Math.max(0, Math.min(1, matchRank));
      }

      return {
        user: candidate,
        matchRank
      };
    })
    .sort((a, b) => b.matchRank - a.matchRank)
    .slice(0, 20);
};
