import emailjs from '@emailjs/browser';

/**
 * EMAIL SERVICE (EmailJS + Brevo)
 * ------------------------------
 * This service handles transactional email notifications.
 * To enable, set VITE_EMAILJS_PUBLIC_KEY in your .env.
 */

const SERVICE_ID = (import.meta as any).env.VITE_EMAILJS_SERVICE_ID || '';
const PUBLIC_KEY = (import.meta as any).env.VITE_EMAILJS_PUBLIC_KEY || '';

// Initialize EmailJS
if (PUBLIC_KEY) {
  emailjs.init(PUBLIC_KEY);
}

const WELCOME_TEMPLATE = (import.meta as any).env.VITE_EMAIL_WELCOME_TEMPLATE_ID || '';
const VERIFICATION_TEMPLATE = (import.meta as any).env.VITE_EMAIL_VERIFICATION_TEMPLATE_ID || '';
const APPLICATION_TEMPLATE = (import.meta as any).env.VITE_EMAIL_APPLICATION_TEMPLATE_ID || '';
const ACCOUNT_STATUS_TEMPLATE = (import.meta as any).env.VITE_EMAIL_ACCOUNT_STATUS_TEMPLATE_ID || '';

/**
 * Sends a welcome email to new users after registration.
 */
export const sendWelcomeEmail = async (to_email: string, to_name: string) => {

  if (!PUBLIC_KEY || !WELCOME_TEMPLATE) {
    return;
  }

  try {
    const templateParams = {
      email: to_email,
      name: to_name || 'there',
      subject: 'Welcome to SecureVitae!',
      message: `Welcome to SecureVitae\nYour account has been successfully created, and you're now part of a secure and trusted platform built for both professionals and organizations.\n\nWhether you're here to find the right opportunity or hire the right talent, SecureVitae ensures a safe, verified, and AI-powered experience for everyone.`,
    };

    const response = await emailjs.send(SERVICE_ID, WELCOME_TEMPLATE, templateParams, PUBLIC_KEY);
  } catch (error: any) {
    // Silently handle email failures to prevent app crashes
  }
};

/**
 * Sends a notification when a user's verification status changes (Approved/Rejected).
 */
export const sendVerificationStatusEmail = async (
  to_email: string,
  to_name: string,
  status: 'approved' | 'rejected',
  role: string | null
) => {
  if (!PUBLIC_KEY || !VERIFICATION_TEMPLATE) {
    console.warn('EmailJS not configured. Skipping verification email for:', to_email);
    return;
  }

  try {
    const isApproved = status === 'approved';
    const templateParams = {
      email: to_email,
      name: to_name || 'Member',
      status: status.toUpperCase(),
      subject: isApproved ? 'Congratulations! Your Profile is Verified' : 'Action Required: Your Verification Status',
      message: isApproved
        ? `Great news! Your ${role === 'hr' ? 'HR Recruiter' : 'Professional'} profile has been approved. You can now access all premium features.`
        : `We were unable to verify your profile at this time. Please log in to review the feedback and update your documents.`,
    };

    await emailjs.send(SERVICE_ID, VERIFICATION_TEMPLATE, templateParams);
  } catch (error) {
    console.error('Failed to send verification email:', error);
  }
};

/**
 * Sends a confirmation email for job applications.
 */
export const sendJobApplicationEmail = async (
  to_email: string,
  to_name: string,
  jobTitle: string,
  companyName: string
) => {
  if (!PUBLIC_KEY || !APPLICATION_TEMPLATE) {
    console.warn('EmailJS not configured. Skipping job application email for:', to_email);
    return;
  }

  try {
    const templateParams = {
      email: to_email,
      name: to_name || 'Candidate',
      job_title: jobTitle,
      company_name: companyName,
      subject: `Application Submitted: ${jobTitle} at ${companyName}`,
      message: `Your application for the ${jobTitle} position at ${companyName} has been successfully submitted. The hiring team has been notified and will review your profile shortly.`,
    };

    await emailjs.send(SERVICE_ID, APPLICATION_TEMPLATE, templateParams);
  } catch (error) {
    console.error('Failed to send job application email:', error);
  }
};

/**
 * Sends a notification when an account is blocked or unblocked.
 */
export const sendAccountStatusEmail = async (
  to_email: string,
  to_name: string,
  isBlocked: boolean
) => {
  if (!PUBLIC_KEY || !ACCOUNT_STATUS_TEMPLATE) {
    console.warn('EmailJS not configured. Skipping account status email for:', to_email);
    return;
  }

  try {
    const templateParams = {
      email: to_email,
      name: to_name || 'Member',
      status: isBlocked ? 'SUSPENDED' : 'REACTIVATED',
      subject: isBlocked ? 'Important: Your Account Access' : 'Good News: Your Account Access Restored',
      message: isBlocked
        ? 'Your account has been suspended by an administrator due to a review of your profile or activity. Please contact support if you believe this is a mistake.'
        : 'Your account access has been successfully restored. You can now log in and continue using all features of the platform.',
    };

    await emailjs.send(SERVICE_ID, ACCOUNT_STATUS_TEMPLATE, templateParams);
  } catch (error) {
    console.error('Failed to send account status email:', error);
  }
};

/**
 * Sends a notification when an interview is scheduled.
 */
export const sendInterviewEmail = async (
  to_email: string,
  to_name: string,
  date: string,
  time: string,
  type: string,
  meetingLink?: string
) => {
  if (!PUBLIC_KEY || !APPLICATION_TEMPLATE) {
    console.warn('EmailJS not configured. Skipping interview email for:', to_email);
    return;
  }

  try {
    const templateParams = {
      email: to_email,
      name: to_name || 'Candidate',
      subject: `Interview Invitation: ${type} Round`,
      message: `You have been invited for a ${type} interview round on ${new Date(date).toLocaleDateString()} at ${time}. ${meetingLink ? `Meeting Link: ${meetingLink}` : 'The meeting link will be shared shortly.'}`,
    };

    await emailjs.send(SERVICE_ID, APPLICATION_TEMPLATE, templateParams);
  } catch (error) {
    console.error('Failed to send interview email:', error);
  }
};
