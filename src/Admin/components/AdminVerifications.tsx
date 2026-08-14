import React from 'react';
import { Card } from '../../Shared/Card';
import { Button } from '../../Shared/Button';
import { Badge } from '../../Shared/Badge';
import { Check, X, Building2, User, Mail, Globe, Linkedin, Search, Github, ExternalLink, Calendar, Award, ShieldAlert, ShieldCheck, Loader2, Brain, Sparkles, AlertTriangle, MapPin } from 'lucide-react';
import type { User as AuthUser } from '../../Shared/context/AuthContext';
import OpenAI from 'openai';
import { motion, AnimatePresence } from 'motion/react';
import { useToast } from '../../Shared/context/ToastContext';

interface AdminVerificationsProps {
  pendingHRs: AuthUser[];
  pendingJobSeekers: AuthUser[];
  rejectedHRs: AuthUser[];
  rejectedJobSeekers: AuthUser[];
  updateVerificationStatus: (id: string, status: 'approved' | 'rejected' | 'pending') => Promise<void>;
  saveAiVerificationReport: (id: string, report: NonNullable<AuthUser['aiVerificationReport']>) => Promise<void>;
}

export function AdminVerifications({ 
  pendingHRs, 
  pendingJobSeekers, 
  rejectedHRs = [], 
  rejectedJobSeekers = [], 
  updateVerificationStatus, 
  saveAiVerificationReport 
}: AdminVerificationsProps) {
  const { success: showToastSuccess, error: showToastError } = useToast();
  const [activeView, setActiveView] = React.useState<'hr' | 'jobseeker'>('hr');
  const [subTab, setSubTab] = React.useState<'pending' | 'rejected'>('pending');

  const targetHRs = subTab === 'pending' ? pendingHRs : rejectedHRs;
  const targetJobSeekers = subTab === 'pending' ? pendingJobSeekers : rejectedJobSeekers;

  const [scanningIds, setScanningIds] = React.useState<Record<string, boolean>>({});
  const [scanErrors, setScanErrors] = React.useState<Record<string, string>>({});
  const attemptedIdsRef = React.useRef<Set<string>>(new Set());

  const runTrustScan = async (targetUser: AuthUser) => {
    if (scanningIds[targetUser.id]) return;

    setScanningIds((prev) => ({ ...prev, [targetUser.id]: true }));
    setScanErrors((prev) => ({ ...prev, [targetUser.id]: '' }));
    try {
      const viteKey = (import.meta as any).env?.VITE_OPENROUTER_API_KEY;
      if (!viteKey || viteKey === 'undefined') {
        throw new Error('OpenRouter API key is not configured. Please add it to your environment variables.');
      }

      const openai = new OpenAI({
        baseURL: 'https://securevitae-ai-proxy.veldurthsanjay.workers.dev',
        apiKey: 'secure_proxy_activated',
        dangerouslyAllowBrowser: true,
      });

      // 1. Fetch live search snippets — run parallel searches for company + all profile URLs
      let searchSnippets: string[] = [];
      let linkedInSnippets: string[] = [];
      let gitHubSnippets: string[] = [];
      let portfolioSnippets: string[] = [];

      const apiBaseUrl = (import.meta as any).env?.VITE_API_BASE_URL ||
        (window.location.hostname === 'localhost' ? 'http://localhost:3000' : '');

      const doSearch = async (query: string): Promise<string[]> => {
        if (!query) return [];
        try {
          const res = await fetch(`${apiBaseUrl}/api/cin-search?query=${encodeURIComponent(query)}`);
          if (!res.ok) return [];
          const data = await res.json();
          return data.success && Array.isArray(data.snippets) ? data.snippets : [];
        } catch {
          return [];
        }
      };

      const companyQuery = targetUser.role === 'hr'
        ? (targetUser.companyDetails?.cin || targetUser.companyDetails?.companyName || '')
        : (targetUser.seekerVerificationDetails?.latestExperience?.company || targetUser.seekerVerificationDetails?.fullName || '');

      if (targetUser.role !== 'hr') {
        // Run all 4 searches in parallel for job seekers
        const [companyResult, linkedInResult, gitHubResult, portfolioResult] = await Promise.allSettled([
          doSearch(companyQuery),
          doSearch(targetUser.seekerVerificationDetails?.linkedin || ''),
          doSearch(targetUser.seekerVerificationDetails?.github || ''),
          doSearch(targetUser.seekerVerificationDetails?.portfolio || ''),
        ]);
        searchSnippets   = companyResult.status   === 'fulfilled' ? companyResult.value   : [];
        linkedInSnippets = linkedInResult.status  === 'fulfilled' ? linkedInResult.value  : [];
        gitHubSnippets   = gitHubResult.status    === 'fulfilled' ? gitHubResult.value    : [];
        portfolioSnippets= portfolioResult.status === 'fulfilled' ? portfolioResult.value : [];
      } else {
        // HR: only company/CIN search
        searchSnippets = await doSearch(companyQuery);
      }


      // 2. Build prompting incorporating the live search results
      let prompt = '';
      const messages: any[] = [];

      if (targetUser.role === 'hr') {
        prompt = `Analyze this recruiter verification request for potential fraud, phishing, or identity mismatch.
We have attached two images to this request (if available):
1. The first image is the candidate-provided recruiter company logo.
2. The second image is the official brand logo/favicon pulled from their domain.

Details:
- Company Name: ${targetUser.companyDetails?.companyName}
- CIN/LLPIN: ${targetUser.companyDetails?.cin}
- Official Email: ${targetUser.companyDetails?.officialEmail}
- Website: ${targetUser.companyDetails?.website}
- LinkedIn: ${targetUser.companyDetails?.linkedin}
- HR Role: ${targetUser.companyDetails?.hrRole}

Live Search Registry Snippets for this company/CIN:
${searchSnippets.length > 0 ? searchSnippets.map((s, idx) => `[Result ${idx + 1}]: ${s}`).join('\n') : 'No live search snippets available.'}

Perform the following audits:
1. Domain Matching: Check if the official email domain aligns with the company website domain (e.g. official email "careers@dnkn.com" matches website "dnkn.com").
2. Registry Identification Check: Evaluate if the CIN/LLPIN format appears valid. Cross-reference it with the live search snippets. Verify if the company registry status is Active, Closed, Suspended, or Struck Off/Freezed in the search results and flag a danger status if inactive.
3. Social & Corporate Alignment: Analyze if the LinkedIn URL corresponds to the company or domain.
4. Brand Identity Audit: Visually inspect and describe the uploaded company logo (first image) and the official favicon (second image). Determine if they represent the same professional company brand. If the uploaded logo is a simple emoji (like a green smiley face), a placeholder, a generic shape, or completely different from the official favicon, you MUST flag a WARNING or DANGER flag detailing this brand mismatch and increase the riskScore.
5. Generative Risk Score: Calculate a combined risk score from 0 (Safe / High Trust) to 100 (Critical Risk / Unverified).

Return ONLY a raw JSON object with keys:
- riskScore (number: 0 to 100)
- assessmentSummary (string: Keep it extremely concise, max 10 words summary of findings)
- logoAnalysis (string: 2-4 words describing what you see, e.g. "Red circular emblem" or "No image received")
- faviconAnalysis (string: 2-4 words describing what you see, e.g. "Brand monogram icon" or "No image received")
- flags (array of objects. Each object has keys:
    - type (string: "success" | "warning" | "danger")
    - title (string: 2-3 words)
    - description (string: Keep it extremely concise, max 6 words summary)
)
Do not include markdown or code blocks.`;

        const contentArray: any[] = [{ type: 'text', text: prompt }];

        if (targetUser.companyDetails?.logoImage) {
          contentArray.push({
            type: 'image_url',
            image_url: {
              url: targetUser.companyDetails.logoImage
            }
          });
        }

        if (targetUser.companyDetails?.website) {
          const domain = targetUser.companyDetails.website.replace(/https?:\/\/(www\.)?/, '').split('/')[0];
          contentArray.push({
            type: 'image_url',
            image_url: {
              url: `https://www.google.com/s2/favicons?domain=${domain}&sz=64`
            }
          });
        }

        messages.push({ role: 'user', content: contentArray });

      } else {
        const sDetails = targetUser.seekerVerificationDetails;
        const exp = sDetails?.latestExperience;
        const cert = sDetails?.certification;

        // ── Pre-compute date facts in JS so the AI never has to guess ──
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const parseDate = (d?: string) => {
          if (!d) return null;
          const parsed = new Date(d);
          return isNaN(parsed.getTime()) ? null : parsed;
        };

        const startDate = parseDate(exp?.startDate);
        const endDate = parseDate(exp?.isCurrentlyWorking ? undefined : exp?.endDate);
        const certIssueDate = parseDate(cert?.issueDate);
        const certExpiryDate = parseDate(cert?.doesNotExpire ? undefined : cert?.expirationDate);

        const startDateFact = !startDate
          ? 'Not provided'
          : startDate > today
            ? `${exp!.startDate} — ⚠️ THIS DATE IS IN THE FUTURE (after today ${today.toISOString().slice(0, 10)})`
            : `${exp!.startDate} — ✅ This date is in the past (valid)`;

        const endDateFact = exp?.isCurrentlyWorking
          ? 'Present (Currently Working)'
          : !endDate
            ? 'Not provided'
            : endDate > today
              ? `${exp!.endDate} — ⚠️ THIS DATE IS IN THE FUTURE`
              : startDate && endDate < startDate
                ? `${exp!.endDate} — ⚠️ END DATE IS BEFORE START DATE`
                : `${exp!.endDate} — ✅ Valid`;

        const certIssueFact = !certIssueDate
          ? 'Not provided'
          : certIssueDate > today
            ? `${cert!.issueDate} — ⚠️ CERT ISSUE DATE IS IN THE FUTURE`
            : `${cert!.issueDate} — ✅ Valid`;

        const certExpiryFact = cert?.doesNotExpire
          ? 'Does Not Expire'
          : !certExpiryDate
            ? 'Not provided'
            : certExpiryDate < today
              ? `${cert!.expirationDate} — ⚠️ CERTIFICATION IS EXPIRED`
              : `${cert!.expirationDate} — ✅ Not yet expired`;

        // ── Validate URLs in JS before sending to AI ──
        const validateLinkedIn = (url?: string) => {
          if (!url) return '❌ NOT PROVIDED';
          const clean = url.trim().toLowerCase();
          if (/^https?:\/\/(www\.)?linkedin\.com\/in\/[a-z0-9\-_%]+\/?$/i.test(url.trim())) return `✅ VALID FORMAT: ${url}`;
          return `❌ MALFORMED: "${url}" — Expected format: https://linkedin.com/in/username`;
        };

        const validateGitHub = (url?: string) => {
          if (!url) return '✅ NOT PROVIDED (optional — acceptable)';
          const clean = url.trim();
          // Valid: https://github.com/username or https://github.com/username/
          // Also valid with www: https://www.github.com/username
          if (/^https?:\/\/(www\.)?github\.com\/[a-zA-Z0-9\-_]+\/?$/.test(clean)) return `✅ VALID FORMAT: ${clean}`;
          return `❌ MALFORMED: "${clean}" — Expected format: https://github.com/username`;
        };

        const validatePortfolio = (url?: string) => {
          if (!url) return '❌ NOT PROVIDED';
          if (/^https?:\/\/.+\..+/.test(url.trim())) return `✅ VALID FORMAT: ${url}`;
          return `❌ MALFORMED: "${url}" — Must start with http:// or https://`;
        };

        prompt = `You are a professional background verification AI. Analyze the following candidate verification submission.
IMPORTANT: Date comparisons and URL format checks have already been computed for you by the system. Trust these pre-computed facts exactly — do NOT re-evaluate dates or URL formats yourself.

=== CANDIDATE PROFILE ===
- Full Name: ${sDetails?.fullName || 'Not provided'}
- LinkedIn URL: ${validateLinkedIn(sDetails?.linkedin)}
- GitHub URL: ${validateGitHub(sDetails?.github)}
- Portfolio URL: ${validatePortfolio(sDetails?.portfolio)}

=== EXPERIENCE CLAIM ===
- Is Fresher: ${exp?.isFresher ? 'Yes' : 'No'}
- Job Title: ${exp?.title || 'Not provided'}
- Company / Institution: ${exp?.company || 'Not provided'}
- Employment Type: ${exp?.employmentType || 'N/A'}
- Start Date: ${startDateFact}
- End Date: ${endDateFact}
- Duration / Year: ${exp?.duration || 'Not provided'}
- Document Type: ${exp?.verificationDocType || 'Not provided'}

=== CERTIFICATION CLAIM ===
- Certification Title: ${cert?.title || 'Not provided'}
- Issuing Organization: ${cert?.issuer || 'Not provided'}
- Issue Date: ${certIssueFact}
- Expiration Date: ${certExpiryFact}
- Credential ID: ${cert?.credentialId || 'Not provided (optional)'}
- Credential URL: ${cert?.credentialUrl || 'Not provided (optional)'}

=== LIVE WEB SEARCH RESULTS — LinkedIn Profile ("${sDetails?.linkedin || 'N/A'}") ===
${linkedInSnippets.length > 0 ? linkedInSnippets.map((s, idx) => `[Result ${idx + 1}]: ${s}`).join('\n') : 'No results found for this LinkedIn URL.'}

=== LIVE WEB SEARCH RESULTS — GitHub Profile ("${sDetails?.github || 'N/A'}") ===
${!sDetails?.github ? 'GitHub not provided (optional).' : gitHubSnippets.length > 0 ? gitHubSnippets.map((s, idx) => `[Result ${idx + 1}]: ${s}`).join('\n') : 'No results found for this GitHub URL.'}

=== LIVE WEB SEARCH RESULTS — Portfolio ("${sDetails?.portfolio || 'N/A'}") ===
${portfolioSnippets.length > 0 ? portfolioSnippets.map((s, idx) => `[Result ${idx + 1}]: ${s}`).join('\n') : 'No results found for this Portfolio URL.'}

=== LIVE WEB SEARCH RESULTS — Company ("${exp?.company || 'N/A'}") ===
${searchSnippets.length > 0 ? searchSnippets.map((s, idx) => `[Result ${idx + 1}]: ${s}`).join('\n') : 'No live search results available for this company.'}

=== AUDIT INSTRUCTIONS ===
Perform ALL of the following 7 audits:

AUDIT 1 — PROFILE LINK VALIDITY & EXISTENCE:
- For each profile URL, the system has already labeled it ✅ VALID FORMAT or ❌ MALFORMED. Trust these labels.
- If a profile URL format (LinkedIn, GitHub, Portfolio) is labeled ✅ VALID, flag it as success (e.g. "LinkedIn format valid", "GitHub format valid", etc.). Do NOT flag it as "not found" or "warning" simply because the search results are empty (since search APIs often rate-limit or fail to index direct user profiles).
- If the format is ✅ VALID and search results explicitly confirm the profile exists, flag as success.
- If the format is ✅ VALID but search results contain concrete evidence that the account is suspended or deleted, flag as danger.
- For every ❌ MALFORMED LinkedIn or Portfolio URL, create a danger flag.

AUDIT 2 — DOCUMENT CLAIM CROSS-CHECK (CRITICAL):
- Read the attached proof document image carefully.
- Note whether the candidate is a Fresher (Is Fresher: ${exp?.isFresher ? 'Yes' : 'No'}).
  * If Fresher is Yes, this is an **Education Verification**:
    - The uploaded document is an Academic Certificate / Marksheet / Degree.
    - Extract from the document: the candidate's name, Highest Degree / Qualification, Institution / University Name, Start Date, and Completion Date.
    - Cross-reference with the claimed details:
      - Claimed Full Name: "${sDetails?.fullName || 'Not provided'}"
      - Claimed Degree / Qualification: "${exp?.title || 'Not provided'}"
      - Claimed Institution / University: "${exp?.company || 'Not provided'}"
      - Claimed Start Date: "${exp?.startDate || 'Not provided'}"
      - Claimed Completion Date: "${exp?.endDate || 'Not provided'}"
      - Claimed Document Type: "${exp?.verificationDocType || 'Not provided'}"
    - Check if the Student Name shown on the document matches the claimed Full Name ("${sDetails?.fullName}"). If they do not match, create a danger flag ("Name Mismatch on Doc") and explain.
    - If the Qualification, Institution, Start Date, Completion Date, or Document Type do not match the document, create a danger flag (e.g., "Degree Mismatch", "University Mismatch", "Date Mismatch", "Doc Type Mismatch") and explain.
  * If Fresher is No, this is an **Experience Verification**:
    - The uploaded document is an Experience Letter, Pay Slip, or Offer Letter.
    - Extract from the document: the employee's name, Job Title, Company Name, Start Date, and End Date.
    - Cross-reference with the claimed details:
      - Claimed Full Name: "${sDetails?.fullName || 'Not provided'}"
      - Claimed Job Title: "${exp?.title || 'Not provided'}"
      - Claimed Company: "${exp?.company || 'Not provided'}"
      - Claimed Start Date: "${exp?.startDate || 'Not provided'}"
      - Claimed End Date: "${exp?.endDate || 'Not provided'}"
      - Claimed Document Type: "${exp?.verificationDocType || 'Not provided'}"
    - Check if the Employee Name shown on the document matches the claimed Full Name ("${sDetails?.fullName}"). If they do not match, create a danger flag ("Name Mismatch on Doc") and explain.
    - If the Job Title, Company Name, Start Date, End Date, or Document Type do not match the document, create a danger flag (e.g. "Title Mismatch", "Company Mismatch", "Date Mismatch", "Doc Type Mismatch") and explain.
- If the uploaded document is completely unreadable, blank, or an unrelated image (e.g., a selfie, a screenshot of a search page, or a landscape image), create a danger flag ("Invalid Document Upload") and increase the risk score significantly.
- If all checks match the document successfully, create a success flag.

AUDIT 3 — COMPANY EXISTENCE & STATUS:
- Using the company search results above, determine if "${exp?.company || 'N/A'}" actually exists.
- If the company appears active and legitimate in the results, flag as success.
- If the company appears inactive, closed, suspended, or struck off, flag as danger.
- If no results found for the company, flag as danger ("Company not found online").
- Do NOT ask for CIN. Only check company name existence.

AUDIT 4 — JOB TITLE vs COMPANY MISMATCH:
- Evaluate if the job title "${exp?.title || 'N/A'}" is a plausible role at "${exp?.company || 'N/A'}".
- If there is a clear mismatch, flag as danger.
- If plausible or not enough context, flag as success or skip.

AUDIT 5 — TIMELINE ANOMALIES:
- The system has already computed whether each date is past or future (see ✅ and ⚠️ labels above).
- For every ⚠️ labeled date, create a danger flag with the exact issue mentioned.
- For every ✅ labeled date, create a success flag.
- Do NOT re-compute dates yourself. Trust the ✅ / ⚠️ labels exactly.

AUDIT 6 — CERTIFICATION CLAIM CROSS-CHECK (CRITICAL):
- Read the second attached document image carefully (the Certification Proof document).
- Extract the candidate name, Certification Title, Issuing Organization, and Issue Date from the certificate image text.
- Cross-reference with the claimed details:
  * Claimed Full Name: "${sDetails?.fullName || 'Not provided'}"
  * Claimed Certification Title: "${cert?.title || 'Not provided'}"
  * Claimed Issuing Organization: "${cert?.issuer || 'Not provided'}"
  * Claimed Issue Date: "${cert?.issueDate || 'Not provided'}"
  * Claimed Credential URL: "${cert?.credentialUrl || 'Not provided'}"
- Check if the Candidate Name shown on the certificate matches the claimed Full Name ("${sDetails?.fullName}"). If they do not match, create a danger flag ("Cert Name Mismatch") and explain.
- Check if the Certification Title, Issuing Organization, Issue Date, or Credential URL mismatch what is shown on the certificate image. If they do, create a danger flag (e.g. "Cert Title Mismatch", "Cert Issuer Mismatch", "Cert Date Mismatch") and explain.
- Check if "${cert?.issuer || 'N/A'}" is a recognized provider (AWS, Google, Microsoft, Coursera, Udemy, etc.). If suspicious, flag as warning.
- If the certification document image is completely unreadable or unrelated, flag as danger ("Invalid Cert Document").
- If all certification details match correctly, flag as success.

AUDIT 7 — GENERATIVE RISK SCORE:
- Calculate combined risk score 0 (All Clear) to 100 (Critical Risk).
- danger flag = +20 to +30, warning flag = +10, success flag = -5.

=== STRICT RULES ===
- NEVER flag a ✅ labeled URL format as malformed.
- NEVER flag a date as future if it's labeled ✅ Valid.
- GitHub not provided is acceptable and should NOT be flagged as danger.
- Keep each flag description to max 6 words.
- Return ONLY raw JSON, no markdown.

Return JSON:
{
  "riskScore": <0-100>,
  "assessmentSummary": "<max 10 words>",
  "flags": [{ "type": "success|warning|danger", "title": "<2-3 words>", "description": "<max 6 words>" }],
  "extractedDetails": {
    "expDocName": "<candidate name extracted from experience/education document, or N/A>",
    "expDocTitle": "<job title / degree qualification extracted from experience/education document, or N/A>",
    "expDocCompany": "<company name / university name extracted from experience/education document, or N/A>",
    "expDocStartDate": "<start date extracted from experience/education document, or N/A>",
    "certDocName": "<candidate name extracted from certification document, or N/A>",
    "certDocTitle": "<certification title extracted from certification document, or N/A>",
    "certDocIssuer": "<issuing organization extracted from certification document, or N/A>",
    "certDocIssueDate": "<issue date extracted from certification document, or N/A>"
  }
}`;

        const prepareImageUrl = async (url: string): Promise<string> => {
          if (!url) return '';
          if (url.toLowerCase().includes('.pdf')) {
            try {
              const pdfjsLib = await import('pdfjs-dist');
              const version = pdfjsLib.version || '4.0.263';
              pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${version}/build/pdf.worker.min.mjs`;

              let loadingTask;
              if (url.startsWith('data:')) {
                const base64Data = url.split(',')[1];
                const binaryString = window.atob(base64Data);
                const bytes = new Uint8Array(binaryString.length);
                for (let i = 0; i < binaryString.length; i++) {
                  bytes[i] = binaryString.charCodeAt(i);
                }
                loadingTask = pdfjsLib.getDocument({ data: bytes });
              } else {
                loadingTask = pdfjsLib.getDocument({ url: url });
              }

              const loadedPdf = await loadingTask.promise;
              const page = await loadedPdf.getPage(1);
              
              const canvas = document.createElement('canvas');
              const context = canvas.getContext('2d');
              if (!context) throw new Error('Could not create canvas context');

              const viewport = page.getViewport({ scale: 1.5 });
              canvas.width = viewport.width;
              canvas.height = viewport.height;

              const renderTask = page.render({ canvasContext: context, viewport });
              await renderTask.promise;

              return canvas.toDataURL('image/png');
            } catch (err) {
              console.error('Error rendering PDF to PNG for AI vision, trying Cloudinary fallback:', err);
              return url.replace('/raw/upload/', '/image/upload/').replace(/\.pdf$/i, '.png');
            }
          }
          return url;
        };

        const contentArray: any[] = [{ type: 'text', text: prompt }];
        if (exp?.proofImage) {
          const processedUrl = await prepareImageUrl(exp.proofImage);
          contentArray.push({
            type: 'image_url',
            image_url: {
              url: processedUrl
            }
          });
        }
        if (cert?.proofImage) {
          const processedUrl = await prepareImageUrl(cert.proofImage);
          contentArray.push({
            type: 'image_url',
            image_url: {
              url: processedUrl
            }
          });
        }
        messages.push({ role: 'user', content: contentArray });
      }

      const response = await openai.chat.completions.create({
        model: 'google/gemini-2.5-flash',
        messages: messages,
        max_tokens: 1000,
        response_format: { type: 'json_object' },
      });

      const responseText = (response.choices[0].message.content || '').trim();
      
      // Resilient cleanup to handle any markdown code block wrappers
      let cleanJsonText = responseText.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
      
      // Find the bounds of the outer JSON object to discard any leading/trailing conversational text
      const firstBrace = cleanJsonText.indexOf('{');
      const lastBrace = cleanJsonText.lastIndexOf('}');
      if (firstBrace !== -1 && lastBrace !== -1) {
        cleanJsonText = cleanJsonText.substring(firstBrace, lastBrace + 1);
      }

      let parsedReport;
      try {
        parsedReport = JSON.parse(cleanJsonText);
      } catch (jsonErr) {
        // Fallback: repair common LLM string newlines / control character breaks
        try {
          const repairedText = cleanJsonText.replace(/:\s*"([^"\\]*(?:\\.[^"\\]*)*)"/g, (match, group1) => {
            const sanitized = group1.replace(/\n/g, '\\n').replace(/\r/g, '\\r').replace(/\t/g, '\\t');
            return `: "${sanitized}"`;
          });
          parsedReport = JSON.parse(repairedText);
        } catch {
          // If still failing, re-throw the original error to let it be handled gracefully by UI
          throw jsonErr;
        }
      }
      
      await saveAiVerificationReport(targetUser.id, parsedReport);
      showToastSuccess(`AI Audit complete for ${targetUser.name || 'user'}!`);
    } catch (err: any) {
      console.error(err);
      setScanErrors((prev) => ({ ...prev, [targetUser.id]: err.message || 'Verification audit failed.' }));
      showToastError(`AI Audit failed for ${targetUser.name || 'user'}: ${err.message || 'Error'}`);
    } finally {
      setScanningIds((prev) => ({ ...prev, [targetUser.id]: false }));
    }
  };

  // Auto-trigger parallel trust scans on mount or change
  React.useEffect(() => {
    pendingHRs.forEach((hr) => {
      if (!hr.aiVerificationReport && !attemptedIdsRef.current.has(hr.id)) {
        attemptedIdsRef.current.add(hr.id);
        runTrustScan(hr);
      }
    });

    pendingJobSeekers.forEach((seeker) => {
      if (!seeker.aiVerificationReport && !attemptedIdsRef.current.has(seeker.id)) {
        attemptedIdsRef.current.add(seeker.id);
        runTrustScan(seeker);
      }
    });
  }, [pendingHRs, pendingJobSeekers]);

  const totalPending = pendingHRs.length + pendingJobSeekers.length;
  const totalRejected = rejectedHRs.length + rejectedJobSeekers.length;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
            Verification Control Center
          </h2>
          <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">Review recruiter & candidate verification records.</p>
        </div>

        <div className="flex flex-wrap gap-4 items-center">
          {/* Sub Tab Selection: Pending vs Rejected */}
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            <button
              onClick={() => setSubTab('pending')}
              className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
                subTab === 'pending' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500'
              }`}
            >
              📥 Pending ({totalPending})
            </button>
            <button
              onClick={() => setSubTab('rejected')}
              className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
                subTab === 'rejected' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500'
              }`}
            >
              ❌ Rejected ({totalRejected})
            </button>
          </div>

          {/* Role Filter: Recruiter vs Job Seeker */}
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            <button
              onClick={() => setActiveView('hr')}
              className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
                activeView === 'hr' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500'
              }`}
            >
              <Building2 size={14} /> HR ({targetHRs.length})
            </button>
            <button
              onClick={() => setActiveView('jobseeker')}
              className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
                activeView === 'jobseeker' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500'
              }`}
            >
              <User size={14} /> Seekers ({targetJobSeekers.length})
            </button>
          </div>
        </div>
      </div>  
        <div className="relative w-full sm:w-64">
          <input 
            type="text" 
            placeholder={`Search ${activeView === 'hr' ? 'companies' : 'candidates'}...`} 
            className="w-full pl-10 pr-4 py-2 bg-slate-100/50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all text-slate-900 dark:text-white"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
        </div>

      <div className="space-y-4">
        {activeView === 'hr' ? (
          targetHRs.length === 0 ? (
            <div className="p-16 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl bg-white/50 dark:bg-slate-900/50">
              <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                <Check className="text-emerald-500" size={32} />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                {subTab === 'pending' ? 'HR Flow Clear' : 'No Rejected HRs'}
              </h3>
              <p className="text-slate-500 dark:text-slate-400 font-medium max-w-sm mx-auto">
                {subTab === 'pending' ? 'All HR verification requests have been handled.' : 'There are no rejected HR recruiter accounts.'}
              </p>
            </div>
          ) : (
            targetHRs.map((hr, idx) => (
              <motion.div key={hr.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.05 }}>
                <Card className="p-6 hover:shadow-xl transition-all duration-300 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                  <div className="flex flex-col xl:flex-row justify-between gap-6">
                    <div className="space-y-6 flex-1">
                      <div className="flex items-start gap-4">
                        <div className="w-14 h-14 bg-indigo-50 dark:bg-indigo-900/20 rounded-2xl flex items-center justify-center shrink-0 border border-indigo-100 dark:border-indigo-800 overflow-hidden shadow-inner">
                          {hr.companyDetails?.logoImage ? (
                            <img src={hr.companyDetails.logoImage} alt="Company Logo" className="w-full h-full object-cover" />
                          ) : (
                            <Building2 className="text-indigo-600 dark:text-indigo-400" size={28} />
                          )}
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-slate-900 dark:text-white leading-tight">{hr.companyDetails?.companyName}</h3>
                          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                            <Badge variant="outline" className="text-[10px] text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
                              CIN: {hr.companyDetails?.cin}
                            </Badge>
                            <Badge variant="outline" className="text-[10px] text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-900/10">
                              HR Verification
                            </Badge>
                          </div>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 bg-slate-50 dark:bg-slate-800/30 p-5 rounded-2xl border border-slate-100 dark:border-slate-800">
                        <div className="space-y-1">
                          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">Name & Role</p>
                          <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-semibold text-sm">
                            <User size={14} className="text-slate-400" />
                            <span className="break-words">
                              {hr.name ? `${hr.name} (${hr.companyDetails?.hrRole || 'Recruiter'})` : (hr.companyDetails?.hrRole || 'Recruiter')}
                            </span>
                          </div>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">Email</p>
                          <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-semibold text-sm">
                            <Mail size={14} className="text-slate-400" />
                            <span className="break-all">{hr.companyDetails?.officialEmail}</span>
                          </div>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">Website</p>
                          <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-semibold text-sm">
                            <Globe size={14} className="text-slate-400" />
                            {hr.companyDetails?.website ? (
                              <a 
                                href={hr.companyDetails.website.startsWith('http') ? hr.companyDetails.website : `https://${hr.companyDetails.website}`} 
                                target="_blank" 
                                rel="noopener noreferrer" 
                                className="hover:text-indigo-600 transition-colors break-all"
                              >
                                {hr.companyDetails.website}
                              </a>
                            ) : (
                              <span>N/A</span>
                            )}
                          </div>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">LinkedIn</p>
                          <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-semibold text-sm">
                            <Linkedin size={14} className="text-slate-400" />
                            {hr.companyDetails?.linkedin ? (
                              <a 
                                href={hr.companyDetails.linkedin.startsWith('http') ? hr.companyDetails.linkedin : `https://${hr.companyDetails.linkedin}`} 
                                target="_blank" 
                                rel="noopener noreferrer" 
                                className="hover:text-indigo-600 transition-colors break-all"
                              >
                                {hr.companyDetails.linkedin}
                              </a>
                            ) : (
                              <span>N/A</span>
                            )}
                          </div>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">Logo Cross-Check</p>
                          <div className="flex items-center gap-3 mt-1">
                            <div className="text-center">
                              <p className="text-[7px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest leading-none mb-1">Uploaded</p>
                              <div className="w-9 h-9 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 overflow-hidden flex items-center justify-center shadow-sm">
                                {hr.companyDetails?.logoImage ? (
                                  <img src={hr.companyDetails.logoImage} alt="Uploaded" className="w-full h-full object-cover" />
                                ) : (
                                  <span className="text-[8px] text-slate-400 dark:text-slate-500 font-bold">N/A</span>
                                )}
                              </div>
                            </div>
                            <div className="text-center">
                              <p className="text-[7px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest leading-none mb-1">Official</p>
                              <div className="w-9 h-9 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 overflow-hidden flex items-center justify-center shadow-sm">
                                {hr.companyDetails?.website ? (
                                  <img 
                                    src={`https://www.google.com/s2/favicons?sz=128&domain=${hr.companyDetails.website.replace(/https?:\/\/(www\.)?/, '').split('/')[0]}`} 
                                    alt="Official Logo" 
                                    className="w-6 h-6 object-contain"
                                    onError={(e) => {
                                      (e.target as HTMLElement).style.display = 'none';
                                    }}
                                  />
                                ) : (
                                  <span className="text-[8px] text-slate-400 dark:text-slate-500 font-bold">N/A</span>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Recruiter Extra Verification Metadata */}
                      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-800/30 p-4 rounded-xl border border-slate-100 dark:border-slate-800/50 text-left">
                        <div className="space-y-1">
                          <p className="text-[10px] text-slate-400 dark:text-slate-505 font-bold uppercase tracking-wider">Office Headquarters Address</p>
                          <div className="flex items-start gap-2 text-slate-700 dark:text-slate-300 font-semibold text-sm">
                            <MapPin size={14} className="text-slate-400 mt-0.5 shrink-0" />
                            <span className="break-words">
                              {hr.companyDetails?.hqAddress || 'Not Provided'}
                            </span>
                          </div>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[10px] text-slate-400 dark:text-slate-505 font-bold uppercase tracking-wider">AmbitionBox Profile</p>
                          <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-semibold text-sm">
                            <ExternalLink size={14} className="text-slate-400" />
                            {hr.companyDetails?.ambitionBox ? (
                              <a
                                href={hr.companyDetails.ambitionBox.startsWith('http') ? hr.companyDetails.ambitionBox : `https://${hr.companyDetails.ambitionBox}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-indigo-600 dark:text-indigo-400 hover:underline break-all"
                              >
                                {hr.companyDetails.ambitionBox}
                              </a>
                            ) : (
                              <span className="text-slate-400">Not Provided</span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* AI Trust pre-screening audit panel */}
                      <div className="mt-4 border-t border-slate-100 dark:border-slate-800 pt-4">
                        <div className="flex items-center gap-2 mb-3">
                          <Brain className="text-indigo-600 dark:text-indigo-400 animate-pulse" size={16} />
                          <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300">AI Background Verification Co-Pilot</h4>
                          <span className="text-[8px] bg-indigo-100 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400 px-2 py-0.5 rounded-full font-bold uppercase tracking-widest">Admin Assist</span>
                        </div>

                        {hr.aiVerificationReport ? (
                          <div className="bg-slate-50 dark:bg-slate-800/20 border border-slate-100 dark:border-slate-800 p-4 rounded-xl space-y-3 text-left">
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-slate-200/40 dark:border-slate-800/80 pb-3">
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">AI Risk Rating:</span>
                                <span className={`text-xs font-black px-2.5 py-1 rounded-lg uppercase tracking-wider ${
                                  hr.aiVerificationReport.riskScore < 30 
                                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400' 
                                    : hr.aiVerificationReport.riskScore < 70
                                    ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400'
                                    : 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400'
                                }`}>
                                  {hr.aiVerificationReport.riskScore}% {hr.aiVerificationReport.riskScore < 30 ? 'Low Risk' : hr.aiVerificationReport.riskScore < 70 ? 'Moderate Risk' : 'High Risk'}
                                </span>
                              </div>
                              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                {scanningIds[hr.id] ? (
                                  <span className="flex items-center gap-1"><Loader2 className="animate-spin text-slate-400" size={10} /> Re-scanning...</span>
                                ) : (
                                  <button 
                                    onClick={() => runTrustScan(hr)} 
                                    className="text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300 font-bold uppercase transition-all"
                                  >
                                    Re-run AI Check
                                  </button>
                                )}
                                <span>|</span>
                                <span>Verified Evidence Report</span>
                              </div>
                            </div>

                            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                              <span className="font-bold text-slate-800 dark:text-slate-200">Executive Summary: </span>
                              {hr.aiVerificationReport.assessmentSummary}
                            </p>

                             {/* Visual audit descriptions */}
                             {(hr.aiVerificationReport.logoAnalysis || hr.aiVerificationReport.faviconAnalysis) && (
                               <div className="bg-white/40 dark:bg-slate-900/30 p-3 rounded-xl border border-slate-100 dark:border-slate-800/80 text-[10px] space-y-1 font-mono text-slate-500 dark:text-slate-400 leading-relaxed">
                                 {hr.aiVerificationReport.logoAnalysis && (
                                   <p>
                                     <span className="font-bold uppercase text-slate-400 dark:text-slate-500">AI Logo Scan:</span> {hr.aiVerificationReport.logoAnalysis}
                                   </p>
                                 )}
                                 {hr.aiVerificationReport.faviconAnalysis && (
                                   <p>
                                     <span className="font-bold uppercase text-slate-400 dark:text-slate-500">AI Favicon Scan:</span> {hr.aiVerificationReport.faviconAnalysis}
                                   </p>
                                 )}
                                </div>
                              )}

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
                              {hr.aiVerificationReport.flags.map((flag: any, fIdx: number) => (
                                <div key={fIdx} className="flex items-start gap-2.5 p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm">
                                  {flag.type === 'success' ? (
                                    <ShieldCheck className="text-emerald-500 shrink-0 mt-0.5" size={16} />
                                  ) : flag.type === 'warning' ? (
                                    <AlertTriangle className="text-amber-500 shrink-0 mt-0.5" size={16} />
                                  ) : (
                                    <ShieldAlert className="text-red-500 shrink-0 mt-0.5" size={16} />
                                  )}
                                  <div>
                                    <p className="text-xs font-bold text-slate-800 dark:text-slate-100 leading-tight">{flag.title}</p>
                                    <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 leading-relaxed font-medium">{flag.description}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 bg-slate-50/50 dark:bg-slate-800/10 border border-slate-100 dark:border-slate-800/60 rounded-xl gap-4 text-left">
                            <div>
                              <p className="text-xs font-bold text-slate-800 dark:text-slate-100">Scan recruiter profile for trust & risk points</p>
                              <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">Cross-check official domain match, MCA registry format, website age, and social data.</p>
                            </div>
                            {scanningIds[hr.id] ? (
                              <Button disabled className="gap-2 shrink-0 py-2 px-4 text-xs bg-slate-100 dark:bg-slate-800 border-none text-slate-500">
                                <Loader2 className="animate-spin shrink-0" size={14} />
                                Scanning Registries...
                              </Button>
                            ) : (
                              <Button 
                                onClick={() => runTrustScan(hr)}
                                className="gap-1.5 shrink-0 py-2 px-4 text-xs bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-lg shadow-indigo-600/15"
                              >
                                <Sparkles size={14} />
                                Run AI Trust Check
                              </Button>
                            )}
                          </div>
                        )}
                        {scanErrors[hr.id] && (
                          <p className="text-[10px] font-bold text-red-500 mt-2">Error during audit: {scanErrors[hr.id]}</p>
                        )}
                      </div>
                    </div>

                    <div className="flex xl:flex-col gap-3 justify-center shrink-0">
                      <Button 
                        className="flex-1 xl:flex-none py-2.5 px-6 gap-2 shadow-lg shadow-emerald-500/20 bg-emerald-600 hover:bg-emerald-700 text-white"
                        onClick={async () => {
                          try {
                            await updateVerificationStatus(hr.id, 'approved');
                            showToastSuccess('HR verified successfully!');
                          } catch (err: any) {
                            showToastError('Failed to approve: ' + err.message);
                          }
                        }}
                      >
                        <Check size={18} />
                        Approve HR
                      </Button>
                      {subTab === 'pending' ? (
                        <Button 
                          variant="outline" 
                          className="flex-1 xl:flex-none py-2.5 px-6 text-red-600 dark:text-red-400 border-red-200 dark:border-red-900/40 hover:bg-red-50 dark:hover:bg-red-900/20 gap-2"
                          onClick={async () => {
                            try {
                              await updateVerificationStatus(hr.id, 'rejected');
                              showToastSuccess('HR request rejected.');
                            } catch (err: any) {
                              showToastError('Failed to reject: ' + err.message);
                            }
                          }}
                        >
                          <X size={18} />
                          Reject
                        </Button>
                      ) : (
                        <Button 
                          variant="outline" 
                          className="flex-1 xl:flex-none py-2.5 px-6 text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-900/40 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 gap-2"
                          onClick={async () => {
                            try {
                              await updateVerificationStatus(hr.id, 'pending');
                              showToastSuccess('HR request moved back to Pending Review.');
                            } catch (err: any) {
                              showToastError('Failed to reset: ' + err.message);
                            }
                          }}
                        >
                          <Loader2 size={16} className="text-indigo-600 dark:text-indigo-400 animate-none" />
                          Re-review
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))
          )
        ) : (
          targetJobSeekers.length === 0 ? (
            <div className="p-16 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl bg-white/50 dark:bg-slate-900/50">
              <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                <Check className="text-emerald-500" size={32} />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                {subTab === 'pending' ? 'Talent Pool Verified' : 'No Rejected Seekers'}
              </h3>
              <p className="text-slate-500 dark:text-slate-400 font-medium max-w-sm mx-auto">
                {subTab === 'pending' ? 'No job seekers are currently awaiting professional verification.' : 'There are no rejected candidate profiles.'}
              </p>
            </div>
          ) : (
            targetJobSeekers.map((seeker, idx) => (
              <motion.div key={seeker.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.05 }}>
                <Card className="p-6 hover:shadow-xl transition-all duration-300 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                  <div className="flex flex-col xl:flex-row justify-between gap-6">
                    <div className="space-y-6 flex-1">
                      <div className="flex items-start gap-4">
                        <div className="w-14 h-14 bg-emerald-50 dark:bg-emerald-900/20 rounded-2xl flex items-center justify-center shrink-0 border border-emerald-100 dark:border-emerald-800">
                          <User className="text-emerald-600 dark:text-emerald-400" size={28} />
                        </div>
                        <div className="flex-1">
                          <h3 className="text-xl font-bold text-slate-900 dark:text-white leading-tight">{seeker.seekerVerificationDetails?.fullName}</h3>
                          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                            <Badge variant="outline" className="text-[10px] text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 italic">
                              Professional ID: {seeker.id.slice(-6).toUpperCase()}
                            </Badge>
                            <Badge variant="outline" className="text-[10px] text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/10">
                              Candidate Verification
                            </Badge>
                            {seeker.seekerVerificationDetails?.latestExperience?.isFresher && (
                              <Badge variant="outline" className="text-[10px] text-purple-600 dark:text-purple-400 border-purple-200 dark:border-purple-800 bg-purple-50 dark:bg-purple-900/10">
                                Fresher Pipeline
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 bg-slate-50 dark:bg-slate-800/30 p-5 rounded-2xl border border-slate-100 dark:border-slate-800">
                        {/* Identify Verification */}
                        <div className="space-y-3">
                          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200 dark:border-slate-700 pb-1.5">Social Proof</p>
                          <div className="space-y-2">
                             <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-semibold text-xs">
                               <Linkedin size={14} className="text-indigo-500" />
                               <a href={seeker.seekerVerificationDetails?.linkedin} target="_blank" className="hover:underline truncate">View LinkedIn</a>
                             </div>
                             {seeker.seekerVerificationDetails?.github && (
                               <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-semibold text-xs">
                                 <Github size={14} className="text-slate-900 dark:text-slate-100" />
                                 <a href={seeker.seekerVerificationDetails?.github} target="_blank" className="hover:underline truncate">View GitHub</a>
                               </div>
                             )}
                             <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-semibold text-xs">
                               <Globe size={14} className="text-emerald-500" />
                               <a href={seeker.seekerVerificationDetails?.portfolio} target="_blank" className="hover:underline truncate">View Portfolio</a>
                             </div>
                          </div>
                        </div>

                        {/* Professional Claim */}
                        <div className="space-y-3 md:col-span-1 lg:col-span-2">
                          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200 dark:border-slate-700 pb-1.5">
                            {seeker.seekerVerificationDetails?.latestExperience?.isFresher ? 'Educational Verification' : 'Latest Professional Role'}
                          </p>
                          <div className="space-y-1">
                            <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                              {seeker.seekerVerificationDetails?.latestExperience?.title}
                            </h4>
                            <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                              at {seeker.seekerVerificationDetails?.latestExperience?.company}
                              {seeker.seekerVerificationDetails?.latestExperience?.employmentType && (
                                <span className="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-[8px] font-bold uppercase tracking-widest text-slate-500">
                                  {seeker.seekerVerificationDetails.latestExperience.employmentType}
                                </span>
                              )}
                            </p>
                            <p className="text-[10px] font-medium text-slate-400 italic">
                             Duration: {seeker.seekerVerificationDetails?.latestExperience?.duration || 'New Candidate'}
                             {seeker.seekerVerificationDetails?.latestExperience?.startDate && (
                               <span> ({seeker.seekerVerificationDetails.latestExperience.startDate} — {seeker.seekerVerificationDetails.latestExperience.isCurrentlyWorking ? 'Present' : seeker.seekerVerificationDetails.latestExperience.endDate})</span>
                             )}
                            </p>
                          </div>
                          {seeker.seekerVerificationDetails?.latestExperience?.proofImage && (
                            <button 
                              onClick={() => {
                                const win = window.open();
                                if (win) {
                                  win.document.write(`<iframe src="${seeker.seekerVerificationDetails?.latestExperience?.proofImage}" frameborder="0" style="border:0; top:0px; left:0px; bottom:0px; right:0px; width:100%; height:100%;" allowfullscreen></iframe>`);
                                }
                              }}
                              className="w-full mt-2 py-2 px-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-[10px] font-black uppercase tracking-widest hover:border-emerald-400 transition-all flex items-center justify-center gap-2"
                            >
                              {seeker.seekerVerificationDetails?.latestExperience?.isFresher ? 'View Academic Proof' : 'View Experience Proof'}
                            </button>
                          )}
                        </div>

                        {/* Top Certification */}
                        <div className="space-y-3">
                          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200 dark:border-slate-700 pb-1.5">Credential</p>
                          <div className="space-y-1">
                            <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{seeker.seekerVerificationDetails?.certification?.title}</p>
                            <p className="text-[10px] text-slate-500 dark:text-slate-400">{seeker.seekerVerificationDetails?.certification?.issuer}</p>
                            
                            <div className="mt-2 space-y-1">
                              <div className="flex items-center gap-1.5 text-[10px] text-slate-500 dark:text-slate-400">
                                <Calendar size={12} />
                                Issued: {seeker.seekerVerificationDetails?.certification?.issueDate}
                              </div>
                              {seeker.seekerVerificationDetails?.certification?.expirationDate && !seeker.seekerVerificationDetails?.certification?.doesNotExpire && (
                                <div className="flex items-center gap-1.5 text-[10px] text-slate-500 dark:text-slate-400">
                                  <Calendar size={12} />
                                  Expires: {seeker.seekerVerificationDetails?.certification?.expirationDate}
                                </div>
                              )}
                              {seeker.seekerVerificationDetails?.certification?.credentialId && (
                                <div className="flex items-center gap-1.5 text-[10px] text-slate-500 dark:text-slate-400">
                                  <Award size={12} />
                                  ID: {seeker.seekerVerificationDetails?.certification?.credentialId}
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-col gap-2 pt-2">
                             {seeker.seekerVerificationDetails?.certification?.credentialUrl && (
                               <a 
                                 href={seeker.seekerVerificationDetails?.certification?.credentialUrl} 
                                 target="_blank" 
                                 className="w-full py-1.5 px-3 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 rounded-lg text-[10px] font-bold flex items-center justify-center gap-2 hover:bg-indigo-100 transition-all border border-indigo-100 dark:border-indigo-800"
                               >
                                 <ExternalLink size={12} />
                                 Verify Source
                               </a>
                             )}
                             {seeker.seekerVerificationDetails?.certification?.proofImage && (
                               <button 
                                 onClick={() => {
                                   const win = window.open();
                                   if (win) {
                                     win.document.write(`<iframe src="${seeker.seekerVerificationDetails?.certification?.proofImage}" frameborder="0" style="border:0; top:0px; left:0px; bottom:0px; right:0px; width:100%; height:100%;" allowfullscreen></iframe>`);
                                   }
                                 }}
                                 className="w-full py-2 px-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-[10px] font-black uppercase tracking-widest hover:border-rose-400 transition-all flex items-center justify-center gap-2"
                               >
                                 View Certificate
                               </button>
                             )}
                          </div>
                        </div>
                      </div>

                      {/* AI Trust pre-screening audit panel */}
                      <div className="mt-4 border-t border-slate-100 dark:border-slate-800 pt-4">
                        <div className="flex items-center gap-2 mb-3">
                          <Brain className="text-indigo-600 dark:text-indigo-400 animate-pulse" size={16} />
                          <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300">AI Background Verification Co-Pilot</h4>
                          <span className="text-[8px] bg-indigo-100 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400 px-2 py-0.5 rounded-full font-bold uppercase tracking-widest">Admin Assist</span>
                        </div>

                        {seeker.aiVerificationReport ? (() => {
                          const sDetails = seeker.seekerVerificationDetails;
                          const aiReport = seeker.aiVerificationReport;

                          const baseRiskScore = aiReport.riskScore || 0;
                          const fullName = sDetails?.fullName || seeker.name || '';
                          const nameParts = fullName.toLowerCase()
                            .replace(/[^a-z0-9\s]/g, '')
                            .split(/\s+/)
                            .filter((part: string) => part.length >= 3);

                          let mismatchPenalty = 0;
                          if (sDetails && nameParts.length > 0) {
                            if (sDetails.linkedin && !nameParts.some((part: string) => sDetails.linkedin.toLowerCase().includes(part))) {
                              mismatchPenalty += 25;
                            }
                            if (sDetails.github && !nameParts.some((part: string) => sDetails.github.toLowerCase().includes(part))) {
                              mismatchPenalty += 15;
                            }
                            if (sDetails.portfolio && !nameParts.some((part: string) => sDetails.portfolio.toLowerCase().includes(part))) {
                              mismatchPenalty += 15;
                            }
                          }
                          const finalRiskScore = Math.min(100, baseRiskScore + mismatchPenalty);

                          // Build the final flags list (merging AI flags and the name alignment warnings)
                          const allFlags = [...(aiReport.flags || [])];
                          if (sDetails && nameParts.length > 0) {
                            const profilesToCheck = [
                              { name: 'LinkedIn', url: sDetails.linkedin },
                              { name: 'GitHub', url: sDetails.github },
                              { name: 'Portfolio', url: sDetails.portfolio }
                            ];
                            profilesToCheck.forEach(profile => {
                              if (profile.url) {
                                const cleanUrl = profile.url.toLowerCase();
                                const matchesName = nameParts.some((part: string) => cleanUrl.includes(part));
                                if (!matchesName) {
                                  const alreadyFlagged = allFlags.some((f: any) => f.title && f.title.toLowerCase().includes(profile.name.toLowerCase()) && f.title.toLowerCase().includes('mismatch'));
                                  if (!alreadyFlagged) {
                                    allFlags.push({
                                      type: 'warning',
                                      title: `${profile.name} Name Mismatch`,
                                      description: `Handle does not contain "${fullName}" name parts.`
                                    });
                                  }
                                }
                              }
                            });
                          }

                          return (
                            <div className="bg-slate-50 dark:bg-slate-800/20 border border-slate-100 dark:border-slate-800 p-4 rounded-xl space-y-3 text-left">
                              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-slate-200/40 dark:border-slate-800/80 pb-3">
                                <div className="flex items-center gap-2">
                                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Security Risk Rating:</span>
                                  <span className={`text-xs font-black px-2.5 py-1 rounded-lg uppercase tracking-wider ${
                                    finalRiskScore < 30 
                                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400' 
                                      : finalRiskScore < 70
                                      ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400'
                                      : 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400'
                                  }`}>
                                    {finalRiskScore}% {finalRiskScore < 30 ? 'Low Risk' : finalRiskScore < 70 ? 'Moderate Risk' : 'High Risk'}
                                  </span>
                                </div>
                                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                  {scanningIds[seeker.id] ? (
                                    <span className="flex items-center gap-1"><Loader2 className="animate-spin text-slate-400" size={10} /> Re-scanning...</span>
                                  ) : (
                                    <button 
                                      onClick={() => runTrustScan(seeker)} 
                                      className="text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300 font-bold uppercase transition-all"
                                    >
                                      Re-run AI Check
                                    </button>
                                  )}
                                  <span>|</span>
                                  <span>Verified Evidence Report</span>
                                </div>
                              </div>

                              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                                <span className="font-bold text-slate-800 dark:text-slate-200">Executive Summary: </span>
                                {aiReport.assessmentSummary}
                              </p>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
                                {allFlags.map((flag: any, fIdx: number) => (
                                  <div key={fIdx} className="flex items-start gap-2.5 p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm animate-fade-in">
                                    {flag.type === 'success' ? (
                                      <ShieldCheck className="text-emerald-500 shrink-0 mt-0.5" size={16} />
                                    ) : flag.type === 'warning' ? (
                                      <AlertTriangle className="text-amber-500 shrink-0 mt-0.5" size={16} />
                                    ) : (
                                      <ShieldAlert className="text-red-500 shrink-0 mt-0.5" size={16} />
                                    )}
                                    <div>
                                      <p className="text-xs font-bold text-slate-800 dark:text-slate-100 leading-tight">{flag.title}</p>
                                      <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 leading-relaxed font-medium">{flag.description}</p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        })() : (
                          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 bg-slate-50/50 dark:bg-slate-800/10 border border-slate-100 dark:border-slate-800/60 rounded-xl gap-4 text-left">
                            <div>
                              <p className="text-xs font-bold text-slate-800 dark:text-slate-100">Scan candidate profile for trust & risk points</p>
                              <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">Cross-check professional career timeline overlaps, document validation sources, and certificates.</p>
                            </div>
                            {scanningIds[seeker.id] ? (
                              <Button disabled className="gap-2 shrink-0 py-2 px-4 text-xs bg-slate-100 dark:bg-slate-800 border-none text-slate-500">
                                <Loader2 className="animate-spin shrink-0" size={14} />
                                Scanning History...
                              </Button>
                            ) : (
                              <Button 
                                onClick={() => runTrustScan(seeker)}
                                className="gap-1.5 shrink-0 py-2 px-4 text-xs bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-lg shadow-indigo-600/15"
                              >
                                <Sparkles size={14} />
                                Run AI Trust Check
                              </Button>
                            )}
                          </div>
                        )}
                        {scanErrors[seeker.id] && (
                          <p className="text-[10px] font-bold text-red-500 mt-2">Error during audit: {scanErrors[seeker.id]}</p>
                        )}
                      </div>
                    </div>

                    <div className="flex xl:flex-col gap-3 justify-center shrink-0">
                      <Button 
                        className="flex-1 xl:flex-none py-2.5 px-6 gap-2 shadow-lg shadow-emerald-500/20 bg-emerald-600 hover:bg-emerald-700 text-white"
                        onClick={async () => {
                          try {
                            await updateVerificationStatus(seeker.id, 'approved');
                            showToastSuccess('Candidate verified successfully!');
                          } catch (err: any) {
                            showToastError('Failed to approve: ' + err.message);
                          }
                        }}
                      >
                        <Check size={18} />
                        Approve Candidate
                      </Button>
                      {subTab === 'pending' ? (
                        <Button 
                          variant="outline" 
                          className="flex-1 xl:flex-none py-2.5 px-6 text-red-600 dark:text-red-400 border-red-200 dark:border-red-900/40 hover:bg-red-50 dark:hover:bg-red-900/20 gap-2"
                          onClick={async () => {
                            try {
                              await updateVerificationStatus(seeker.id, 'rejected');
                              showToastSuccess('Candidate request rejected.');
                            } catch (err: any) {
                              showToastError('Failed to reject: ' + err.message);
                            }
                          }}
                        >
                          <X size={18} />
                          Reject
                        </Button>
                      ) : (
                        <Button 
                          variant="outline" 
                          className="flex-1 xl:flex-none py-2.5 px-6 text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-900/40 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 gap-2"
                          onClick={async () => {
                            try {
                              await updateVerificationStatus(seeker.id, 'pending');
                              showToastSuccess('Candidate request moved back to Pending Review.');
                            } catch (err: any) {
                              showToastError('Failed to reset: ' + err.message);
                            }
                          }}
                        >
                          <Loader2 size={16} className="text-indigo-600 dark:text-indigo-400 animate-none" />
                          Re-review
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))
          )
        )}
      </div>
    </div>
  );
}
