/**
 * EMAIL SERVICE (Resend Integration)
 * ----------------------------------
 * Handles all automated transaction notification emails.
 * Calls the secure backend /api/send-email endpoint to protect API keys.
 */

/**
 * Reusable HTML wrapper to style all emails professionally with SecureVitae branding.
 */
const getHtmlTemplate = (title: string, greeting: string, contentHtml: string, actionButton?: { text: string; url: string }) => {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${title}</title>
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            background-color: #f9fafb;
            color: #374151;
            margin: 0;
            padding: 0;
            -webkit-font-smoothing: antialiased;
          }
          .container {
            max-width: 560px;
            margin: 40px auto;
            background-color: #ffffff;
            border: 1px solid #e5e7eb;
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.025);
          }
          .header {
            background-color: #ffffff;
            padding: 32px 32px 24px 32px;
            text-align: left;
            border-bottom: 1px solid #f3f4f6;
          }
          .logo {
            font-size: 20px;
            font-weight: 700;
            letter-spacing: -0.02em;
            color: #111827;
            text-decoration: none;
          }
          .logo span {
            color: #10b981; /* accent color */
          }
          .content {
            padding: 32px;
            line-height: 1.6;
            color: #4b5563;
          }
          .greeting {
            font-size: 16px;
            font-weight: 600;
            color: #111827;
            margin-bottom: 16px;
          }
          .text {
            font-size: 15px;
            margin-bottom: 24px;
            color: #374151;
          }
          .button-wrapper {
            text-align: left;
            margin: 28px 0;
          }
          .button {
            display: inline-block;
            background-color: #111827;
            color: #ffffff !important;
            font-weight: 600;
            font-size: 14px;
            padding: 12px 24px;
            border-radius: 8px;
            text-decoration: none;
            transition: background-color 0.15s ease;
          }
          .footer {
            background-color: #fafafa;
            padding: 24px 32px;
            text-align: left;
            font-size: 12px;
            color: #9ca3af;
            border-top: 1px solid #f3f4f6;
          }
          .footer a {
            color: #4b5563;
            text-decoration: underline;
          }
          .otp-code {
            display: inline-block;
            background-color: #f3f4f6;
            border: 1px solid #e5e7eb;
            letter-spacing: 0.1em;
            font-weight: 700;
            font-size: 24px;
            color: #111827;
            padding: 12px 28px;
            border-radius: 8px;
            margin: 16px 0;
            font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <a href="https://securevitae.in" class="logo">Secure<span>Vitae</span></a>
          </div>
          <div class="content">
            <div class="greeting">Hello ${greeting},</div>
            <div class="text">${contentHtml}</div>
            ${actionButton ? `
              <div class="button-wrapper">
                <a href="${actionButton.url}" class="button">${actionButton.text}</a>
              </div>
            ` : ''}
          </div>
          <div class="footer">
            <p>This is an automated system notification from SecureVitae.</p>
            <p>For help, contact <a href="mailto:support@securevitae.in">support@securevitae.in</a></p>
          </div>
        </div>
      </body>
    </html>
  `;
};

/**
 * Generic helper to post email request to backend server.
 */
const sendEmail = async (to: string, subject: string, html: string): Promise<void> => {
  try {
    const response = await fetch('/api/send-email', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ to, subject, html }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP error ${response.status}`);
    }
  } catch (err) {
    console.error('[EmailService] Failed to send email via Resend API:', err);
    throw err;
  }
};

/**
 * Sends a 6-digit OTP to the admin email for two-factor authentication.
 */
export const sendAdminOtpEmail = async (to_email: string, otp: string): Promise<void> => {
  const subject = 'SecureVitae Admin Login OTP';
  const html = getHtmlTemplate(
    'Admin Login Verification',
    'Admin',
    `You are attempting to log into the SecureVitae Admin Control Center. Please enter the following 6-digit verification code to complete the process.<br>
     <div style="text-align: center;"><span class="otp-code">${otp}</span></div>
     This verification code expires in 5 minutes. If you did not make this request, please change your password immediately.`
  );

  await sendEmail(to_email, subject, html);
};

/**
 * Sends a welcome email to new users after registration.
 */
export const sendWelcomeEmail = async (to_email: string, to_name: string): Promise<void> => {
  const subject = 'Welcome to SecureVitae!';
  const html = getHtmlTemplate(
    'Welcome to SecureVitae',
    to_name || 'there',
    `Your account has been successfully created, and you are now part of a secure, trusted, and verified career network.<br><br>
     SecureVitae protects your credentials using advanced security systems and offers AI-powered job matching and portfolio audits.<br><br>
     Get started today by completing your profile and uploading your verified documents.`,
    { text: 'Go to Dashboard', url: 'https://securevitae.in/login' }
  );

  try {
    await sendEmail(to_email, subject, html);
  } catch (error) {
    // Suppress welcome email failure logs in production to avoid disruption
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
): Promise<void> => {
  const isApproved = status === 'approved';
  const subject = isApproved ? 'Congratulations! Profile Verified' : 'Action Required: Verification Update';
  
  const content = isApproved
    ? `Great news! Your profile verification has been completed successfully. Your status as a <strong>${role === 'hr' ? 'Verified HR Recruiter' : 'Verified Candidate'}</strong> has been approved, and you now have full access to all features.`
    : `We reviewed your verification documents but were unable to approve them at this time. Please log in to your dashboard to review the feedback from our administrative team and resubmit your documents.`;

  const html = getHtmlTemplate(
    isApproved ? 'Verification Approved' : 'Verification Update Required',
    to_name || 'Member',
    content,
    { text: 'Check Profile Status', url: 'https://securevitae.in/login' }
  );

  try {
    await sendEmail(to_email, subject, html);
  } catch (error) {
    console.error('Failed to send verification status email:', error);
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
): Promise<void> => {
  const subject = `Application Received: ${jobTitle} at ${companyName}`;
  const html = getHtmlTemplate(
    'Application Confirmation',
    to_name || 'Candidate',
    `Your job application for the position of <strong>${jobTitle}</strong> at <strong>${companyName}</strong> has been successfully received.<br><br>
     The hiring organization has been notified of your interest. You will receive updates directly on this email or your dashboard if they request an interview.`,
    { text: 'Track Application', url: 'https://securevitae.in/login' }
  );

  try {
    await sendEmail(to_email, subject, html);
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
): Promise<void> => {
  const subject = isBlocked ? 'Security Notice: Account Access Suspended' : 'Good News: Account Re-activated';
  const content = isBlocked
    ? `Your SecureVitae account has been suspended by an administrator. This is usually due to a security audit or profile verification review. Please reply to this email or write to support if you believe this is in error.`
    : `Your SecureVitae account access has been fully restored. You can now log in normally and resume using the platform.`;

  const html = getHtmlTemplate(
    isBlocked ? 'Account Suspended' : 'Account Restored',
    to_name || 'Member',
    content,
    isBlocked ? undefined : { text: 'Login to Account', url: 'https://securevitae.in/login' }
  );

  try {
    await sendEmail(to_email, subject, html);
  } catch (error) {
    console.error('Failed to send account status email:', error);
  }
};

/**
 * Sends an interview invitation.
 */
export const sendInterviewEmail = async (
  to_email: string,
  to_name: string,
  date: string,
  time: string,
  type: string,
  meetingLink?: string
): Promise<void> => {
  const subject = `Interview Invitation: ${type} Round`;
  const dateStr = new Date(date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  
  const content = `You have been scheduled for a <strong>${type}</strong> interview round.<br><br>
     <strong>Date:</strong> ${dateStr}<br>
     <strong>Time:</strong> ${time}<br>
     ${meetingLink ? `<strong>Meeting Link:</strong> <a href="${meetingLink}" style="color: #10b981;">Join Meeting</a>` : 'The meeting link will be shared by the recruiter shortly.'}`;

  const html = getHtmlTemplate(
    'Interview Scheduled',
    to_name || 'Candidate',
    content,
    meetingLink ? { text: 'Join Interview', url: meetingLink } : { text: 'View on Dashboard', url: 'https://securevitae.in/login' }
  );

  try {
    await sendEmail(to_email, subject, html);
  } catch (error) {
    console.error('Failed to send interview email:', error);
  }
};
