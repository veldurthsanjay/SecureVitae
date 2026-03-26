import { Job, User, Applicant } from '../context/AuthContext';
import { extractFeatures, calculateCosineSimilarity } from './mlEngine';

export interface RecommendedJob extends Job {
  matchRank: number; // 0-1
}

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

      const matchRank = calculateCosineSimilarity(profileFeatures, jobFeatures);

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

      return {
        user: candidate,
        matchRank: calculateCosineSimilarity(jobFeatures, profileFeatures)
      };
    })
    .sort((a, b) => b.matchRank - a.matchRank)
    .slice(0, 20);
};
