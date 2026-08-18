/**
 * Centralized Utility functions for Job & Walk-in Drive expiration logic
 */

export function getTodayDateString(): string {
  return new Date().toISOString().split('T')[0]; // e.g. "2026-08-16"
}

export function isJobExpired(job: any): boolean {
  if (!job) return false;
  
  const today = getTodayDateString();

  // 1. Walk-in Drive Check: compare drive date with today's date
  if (job.isWalkIn && job.walkInDate) {
    return job.walkInDate < today;
  }

  // 2. Explicit DB expiresAt field
  if (job.expiresAt) {
    return job.expiresAt < today;
  }

  // 3. Standard Job Deadline Check
  if (job.deadline) {
    // If deadline is a date string like "2026-08-30" or ISO format
    const deadlineDate = job.deadline.split('T')[0];
    if (/^\d{4}-\d{2}-\d{2}$/.test(deadlineDate)) {
      return deadlineDate < today;
    }
  }

  return false;
}

export function isWalkInDrive(job: any): boolean {
  if (!job) return false;
  return Boolean(
    job.isWalkIn === true ||
    job.isWalkIn === 'true' ||
    job.walkInAddress ||
    job.walkInDate ||
    job.walkInDateTime ||
    (job.interviewType && String(job.interviewType).toLowerCase().includes('walk')) ||
    (job.jobType && String(job.jobType).toLowerCase().includes('walk')) ||
    (job.title && String(job.title).toLowerCase().includes('walk-in'))
  );
}

export function formatSalary(job: any): string {
  if (!job) return 'Competitive Pay';

  if (job.salaryMin && job.salaryMax) {
    const curr = job.salaryCurrency === 'USD ($)' ? '$' : '₹';
    return `${curr}${job.salaryMin} LPA – ${curr}${job.salaryMax} LPA`;
  }

  const sal = job.salary || '';
  if (!sal) return 'Competitive Pay';

  const str = String(sal).trim();
  if (/lpa|month|annum|negotiable|competitive/i.test(str)) {
    return str;
  }

  if (/^₹?\s*\d+/.test(str)) {
    const hasRupee = str.includes('₹');
    return `${hasRupee ? str : '₹ ' + str} LPA`;
  }

  return str;
}
