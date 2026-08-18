/**
 * Test Recruiter Whitelist Configuration
 * =====================================
 * Add test recruiter email addresses below to allow them to bypass the public domain block (@gmail.com)
 * during testing and developer mode.
 * 
 * When this array is empty [], strict corporate domain validation (@company.com) applies to 100% of recruiters.
 */

export const TEST_RECRUITER_WHITELIST: string[] = [
  // Add your test recruiter emails here, for example:
  'securevitae.app@gmail.com',
  'sanjaysahu9772@gmail.com',
  'secuuree@gmail.com',
  'sanjayveldurthi06@gmail.com',
  'dnkn93044@gmail.com'

];

/**
 * Checks if a given email is whitelisted for recruiter test access.
 */
export function isTestRecruiterEmail(email?: string | null): boolean {
  if (!email) return false;
  const cleanEmail = email.toLowerCase().trim();
  return TEST_RECRUITER_WHITELIST.some(whitelisted => whitelisted.toLowerCase().trim() === cleanEmail);
}
