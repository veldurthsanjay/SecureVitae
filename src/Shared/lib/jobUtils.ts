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

export function getJobExpiryDate(job: any): string | null {
  if (!job) return null;
  if (job.isWalkIn && job.walkInDate) return job.walkInDate;
  if (job.expiresAt) return job.expiresAt;
  if (job.deadline) return job.deadline.split('T')[0];
  return null;
}
