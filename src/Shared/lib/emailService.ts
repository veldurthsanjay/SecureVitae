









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
            background-color: #0f172a; /* slate-900 */
            color: #f1f5f9; /* slate-100 */
            margin: 0;
            padding: 0;
            -webkit-font-smoothing: antialiased;
          }
          .container {
            max-width: 560px;
            margin: 40px auto;
            background-color: #1e293b; /* slate-800 */
            border: 1px solid #334155; /* slate-700 */
            border-radius: 16px;
            overflow: hidden;
            box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.3), 0 4px 6px -4px rgba(0, 0, 0, 0.3);
          }
          .header {
            background-color: #1e293b;
            padding: 32px 32px 24px 32px;
            text-align: left;
            border-bottom: 1px solid #334155;
          }
          .logo {
            font-size: 22px;
            font-weight: 800;
            letter-spacing: -0.02em;
            color: #ffffff;
            text-decoration: none;
          }
          .logo span {
            color: #10b981; /* emerald accent */
          }
          .content {
            padding: 32px;
            line-height: 1.6;
            color: #cbd5e1; /* slate-300 */
          }
          .greeting {
            font-size: 16px;
            font-weight: 700;
            color: #ffffff;
            margin-bottom: 16px;
          }
          .text {
            font-size: 15px;
            margin-bottom: 24px;
            color: #cbd5e1;
          }
          .button-wrapper {
            text-align: left;
            margin: 28px 0;
          }
          .button {
            display: inline-block;
            background-color: #10b981; /* emerald-500 */
            color: #ffffff !important;
            font-weight: 700;
            font-size: 14px;
            padding: 12px 24px;
            border-radius: 10px;
            text-decoration: none;
            box-shadow: 0 4px 6px -1px rgba(16, 185, 129, 0.2);
            transition: all 0.15s ease;
          }
          .footer {
            background-color: #0f172a; /* darker footer */
            padding: 24px 32px;
            text-align: left;
            font-size: 12px;
            color: #64748b; /* slate-500 */
            border-top: 1px solid #334155;
          }
          .footer a {
            color: #10b981;
            text-decoration: underline;
          }
          .otp-code {
            display: inline-block;
            background-color: #0f172a;
            border: 1px solid #334155;
            letter-spacing: 0.15em;
            font-weight: 800;
            font-size: 28px;
            color: #10b981;
            padding: 14px 32px;
            border-radius: 12px;
            margin: 20px 0;
            font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
            box-shadow: inset 0 2px 4px 0 rgba(0, 0, 0, 0.06);
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <a href="https://securevitae.in" class="logo" style="font-size: 22px; font-weight: 800; letter-spacing: -0.02em; color: #ffffff; text-decoration: none; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">Secure<span style="color: #10b981;">Vitae</span></a>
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
            <p>This is an automated system notification from Secure<span style="color: #10b981; font-weight: 600;">Vitae</span>.</p>
            <p>For help, contact <a href="mailto:support@securevitae.in">support@securevitae.in</a></p>
          </div>
        </div>
      </body>
    </html>
  `;
};

const getApiBase = (): string => {
  const envUrl = (import.meta as any).env?.VITE_API_BASE_URL;
  if (envUrl) return envUrl;
  
  // Local development fallback proxy for vite -> express port mapping
  if (window.location.hostname === 'localhost' && window.location.port !== '3000') {
    return 'http://localhost:3000';
  }
  return '';
};




const sendEmail = async (to: string, subject: string, html: string): Promise<void> => {
  try {
    const apiBase = getApiBase();
    const response = await fetch(`${apiBase}/api/send-email`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ to, subject, html }),
    });

    // Handle HTML/non-JSON fallbacks gracefully (such as static SPA index.html redirects on 404 routes)
    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      throw new Error('API server returned a non-JSON response (received static HTML page instead of API route). Verify your backend server deployment.');
    }

    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.success) {
      throw new Error(data.error || `HTTP error ${response.status}`);
    }
  } catch (err) {
    console.error('[EmailService] Failed to send email:', err);
    throw err;
  }
};




export const sendAdminOtpEmail = async (to_email: string, otp: string): Promise<void> => {
  const subject = 'SecureVitae Admin Login OTP';
  const html = getHtmlTemplate(
    'Admin Login Verification',
    'Admin',
    `You are attempting to log into the Secure<span style="color: #10b981; font-weight: 600;">Vitae</span> Admin Control Center. Please enter the following 6-digit verification code to complete the process.<br>
     <div style="text-align: center;"><span class="otp-code">${otp}</span></div>
     This verification code expires in 5 minutes. If you did not make this request, please change your password immediately.`
  );

  await sendEmail(to_email, subject, html);
};

export const sendAccountVerificationOtpEmail = async (to_email: string, to_name: string, otp: string): Promise<void> => {
  const subject = 'SecureVitae Account Verification Code';
  const html = getHtmlTemplate(
    'Account Verification',
    to_name || 'Member',
    `Thank you for registering on Secure<span style="color: #10b981; font-weight: 600;">Vitae</span>!<br><br>
     Please enter the following 6-digit verification code to activate your account and access your dashboard.<br>
     <div style="text-align: center;"><span class="otp-code">${otp}</span></div>
     This code will expire in 10 minutes. If you did not create an account, please ignore this email.`
  );

  try {
    await sendEmail(to_email, subject, html);
  } catch (error) {
    console.error('[EmailService] Failed to send account verification OTP email:', error);
  }
};

export const sendPasswordResetOtpEmail = async (to_email: string, to_name: string, otp: string): Promise<void> => {
  const subject = 'SecureVitae Password Reset Security Code';
  const html = getHtmlTemplate(
    'Password Reset Security Code',
    to_name || 'Member',
    `We received a request to reset the password for your Secure<span style="color: #10b981; font-weight: 600;">Vitae</span> account.<br><br>
     Please enter the following 6-digit security code on the password reset page:<br>
     <div style="text-align: center;"><span class="otp-code">${otp}</span></div>
     This code will expire in 10 minutes. If you did not request a password reset, please ignore this email or contact support.`
  );

  try {
    await sendEmail(to_email, subject, html);
  } catch (error) {
    console.error('[EmailService] Failed to send password reset OTP email:', error);
  }
};




export const sendWelcomeEmail = async (to_email: string, to_name: string): Promise<void> => {
  const subject = 'Welcome to SecureVitae!';
  const html = getHtmlTemplate(
    'Welcome to SecureVitae',
    to_name || 'there',
    `Your account has been successfully created, and you are now part of a secure, trusted, and verified career network.<br><br>
     Secure<span style="color: #10b981; font-weight: 600;">Vitae</span> protects your credentials using advanced security systems and offers AI-powered job matching and portfolio audits.<br><br>
     Get started today by completing your profile and uploading your verified documents.`,
    { text: 'Go to Dashboard', url: 'https://securevitae.in/login' }
  );

  try {
    await sendEmail(to_email, subject, html);
  } catch (error) {
    // Suppress welcome email failure logs in production to avoid disruption
  }
};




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




export const sendAccountStatusEmail = async (
  to_email: string,
  to_name: string,
  isBlocked: boolean
): Promise<void> => {
  const subject = isBlocked ? 'Security Notice: Account Access Suspended' : 'Good News: Account Re-activated';
  const content = isBlocked
    ? `Your Secure<span style="color: #10b981; font-weight: 600;">Vitae</span> account has been suspended by an administrator. This is usually due to a security audit or profile verification review. Please reply to this email or write to support if you believe this is in error.`
    : `Your Secure<span style="color: #10b981; font-weight: 600;">Vitae</span> account access has been fully restored. You can now log in normally and resume using the platform.`;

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




export const sendOfferEmail = async (
  to_email: string,
  to_name: string,
  jobTitle: string,
  companyName: string
): Promise<void> => {
  const subject = `🎉 Congratulations! You've received an offer for ${jobTitle} at ${companyName}`;
  const html = getHtmlTemplate(
    'Job Offer Letter',
    to_name || 'Candidate',
    `We are thrilled to inform you that after a thorough review of your profile and interview performance, the hiring team at <strong>${companyName}</strong> has decided to extend a job offer for the position of <strong>${jobTitle}</strong>.<br><br>
     This is a fantastic achievement and reflects your skills, dedication, and potential. Please log in to your SecureVitae dashboard to review the full offer details and next steps.<br><br>
     Congratulations once again — we look forward to seeing you thrive in this new role! 🚀`,
    { text: 'View Offer Details', url: 'https://securevitae.in/login' }
  );

  try {
    await sendEmail(to_email, subject, html);
  } catch (error) {
    console.error('Failed to send offer email:', error);
  }
};




export const sendRejectionEmail = async (
  to_email: string,
  to_name: string,
  jobTitle: string,
  companyName: string
): Promise<void> => {
  const subject = `Update on your application for ${jobTitle} at ${companyName}`;
  const html = getHtmlTemplate(
    'Application Update',
    to_name || 'Candidate',
    `Thank you for taking the time to apply for the <strong>${jobTitle}</strong> position at <strong>${companyName}</strong> and for your participation throughout the hiring process.<br><br>
     After careful consideration, the hiring team has decided to move forward with another candidate whose experience more closely aligns with the current requirements of the role.<br><br>
     This was a competitive process, and this decision is in no way a reflection of your capabilities or potential. We encourage you to keep applying and to explore other opportunities on SecureVitae — your profile remains active and visible to top recruiters.<br><br>
     We sincerely wish you all the best in your career journey.`,
    { text: 'Explore More Jobs', url: 'https://securevitae.in/login' }
  );

  try {
    await sendEmail(to_email, subject, html);
  } catch (error) {
    console.error('Failed to send rejection email:', error);
  }
};




export const sendAdminNewVerificationAlertEmail = async (
  adminEmail: string,
  applicantName: string,
  applicantEmail: string,
  role: 'hr' | 'jobseeker',
  detailsSnippet: string
): Promise<void> => {
  const subject = `⚠️ New Verification Request Pending Review: ${applicantName}`;
  const html = getHtmlTemplate(
    'New Verification Request',
    'Administrator',
    `A new verification request has been submitted and is currently awaiting human review.<br><br>
     <strong>Applicant:</strong> ${applicantName} (${applicantEmail})<br>
     <strong>Role:</strong> ${role === 'hr' ? 'HR Recruiter' : 'Job Seeker/Candidate'}<br>
     <strong>Details:</strong> ${detailsSnippet}<br><br>
     The AI Background Verification Co-Pilot is auditing this applicant. Please log in to the admin panel to review the risk report and make a decision.`,
    { text: 'Go to Admin Verifications', url: 'https://securevitae.in/admin-login?key=sv9k3mZqP8wX' }
  );

  try {
    await sendEmail(adminEmail, subject, html);
  } catch (error) {
    console.error('Failed to send admin verification alert email:', error);
  }
};




export const sendCandidateWorkOtpEmail = async (to_email: string, to_name: string, otp: string): Promise<void> => {
  const subject = 'SecureVitae Employment Verification OTP';
  const html = getHtmlTemplate(
    'Employment Verification',
    to_name || 'Candidate',
    `You are verifying your professional employment status on Secure<span style="color: #10b981; font-weight: 600;">Vitae</span>. Please enter the following 6-digit verification code to complete the process.<br>
     <div style="text-align: center;"><span class="otp-code">${otp}</span></div>
     This verification code expires in 10 minutes. If you did not make this request, please ignore this email.`
  );

  await sendEmail(to_email, subject, html);
};

export const sendRecruiterWorkOtpEmail = async (to_email: string, to_name: string, otp: string): Promise<void> => {
  const subject = 'SecureVitae Recruiter Verification OTP';
  const html = getHtmlTemplate(
    'Recruiter Verification',
    to_name || 'Recruiter',
    `You are verifying your recruiter profile status on Secure<span style="color: #10b981; font-weight: 600;">Vitae</span>. Please enter the following 6-digit verification code to complete the process.<br>
     <div style="text-align: center;"><span class="otp-code">${otp}</span></div>
     This verification code expires in 10 minutes. If you did not make this request, please ignore this email.`
  );

  await sendEmail(to_email, subject, html);
};
