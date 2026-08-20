import express from "express";
import { WebSocketServer, WebSocket } from "ws";
import { createServer } from "http";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import dns from "dns";
import * as bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import rateLimit from "express-rate-limit";
import * as crypto from "crypto";

// Load environment variables from .env.local
dotenv.config({ path: ".env.local" });

async function startServer() {
  const app = express();
  app.use(express.json()); // Enable JSON parsing for body payloads
  
  // Load disposable domains database into memory once on server startup
  let disposableDomains: Set<string> = new Set();
  try {
    const domainsPath = path.join(process.cwd(), 'src', 'Shared', 'lib', 'disposableDomains.json');
    if (fs.existsSync(domainsPath)) {
      const rawData = fs.readFileSync(domainsPath, 'utf8');
      const domainsArray = JSON.parse(rawData);
      disposableDomains = new Set(domainsArray.map((d: string) => d.toLowerCase()));
      console.log(`[DisposableCheck] Loaded ${disposableDomains.size} domains from local database.`);
    } else {
      console.warn(`[DisposableCheck] Database file not found at ${domainsPath}`);
    }
  } catch (err) {
    console.error('[DisposableCheck] Failed to load local domains database:', err);
  }
  
  // -----------------------------------------------------------------------
  // SECURITY LAYER 1: CORS — Explicit allowlist, NOT wildcard
  // -----------------------------------------------------------------------
  const ALLOWED_ORIGINS = [
    'http://localhost:5173',
    'http://localhost:3000',
    'https://securevitae.in',
    'https://www.securevitae.in',
    'https://hireva-77197.web.app',
    'https://hireva-77197.firebaseapp.com',
  ];

  app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (origin && ALLOWED_ORIGINS.includes(origin)) {
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Vary", "Origin");
    }
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
    
    // HTTP Security Headers (OWASP Best Practices)
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("X-XSS-Protection", "1; mode=block");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");

    if (req.method === "OPTIONS") {
      return res.sendStatus(200);
    }
    next();
  });

  // -----------------------------------------------------------------------
  // SECURITY LAYER 2: Rate Limiting
  // -----------------------------------------------------------------------
  const adminOtpLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,   // 15 minutes
    max: 5,                      // Max 5 OTP requests per 15 min per IP
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many OTP requests. Please wait 15 minutes before trying again.' },
  });

  const adminVerifyLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,   // 15 minutes
    max: 10,                     // Max 10 verify attempts per 15 min per IP
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many OTP verification attempts. Please wait and request a new OTP.' },
  });

  const emailLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,   // 1 hour
    max: 20,                     // Max 20 emails per hour per IP
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Email rate limit exceeded. Please try again in an hour.' },
  });

  const resumeLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,   // 15 minutes
    max: 15,                     // Max 15 resume parses per 15 min per IP
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many resume uploads. Please wait 15 minutes before trying again.' },
  });

  // -----------------------------------------------------------------------
  // SECURITY LAYER 3: Server-Side OTP State
  // OTP is NEVER sent to the client. Only a bcrypt hash is stored server-side.
  // -----------------------------------------------------------------------
  if (!process.env.ADMIN_JWT_SECRET) {
    console.warn('[SECURITY WARNING] ADMIN_JWT_SECRET is not set in environment. Using a random key — ALL admin sessions will be invalidated on every server restart. Set ADMIN_JWT_SECRET in .env.local to fix this.');
  }
  const JWT_SECRET = process.env.ADMIN_JWT_SECRET || crypto.randomBytes(64).toString('hex');
  const OTP_EXPIRY_MS = 5 * 60 * 1000; // 5 minutes

  interface OtpRecord {
    hash: string;       // bcrypt hash of the OTP
    expiresAt: number;  // Unix timestamp ms
    attempts: number;   // Failed attempts counter
    otpType?: string;   // Optional type for general users
    oobCode?: string;   // Optional oobCode for password reset
  }

  // In-memory store for pending OTPs (keyed by admin email)
  const pendingOtps = new Map<string, OtpRecord>();

  // In-memory store for security lockouts (keyed by admin email -> timestamp when lockout expires)
  const lockouts = new Map<string, number>();

  
  const server = createServer(app);
  const wss = new WebSocketServer({ server });
  const PORT = parseInt(process.env.PORT || "3000", 10);

  // In-memory state for real-time tracking
  // In a production app, this would be backed by a database
  let applications: any[] = [];

  wss.on("connection", (ws) => {

    // Each connection tracks its own auth state
    let isAuthed = false;

    // Send initial state (read-only — no auth required)
    ws.send(JSON.stringify({ type: "INIT", data: applications }));

    ws.on("message", (message) => {
      try {
        const payload = JSON.parse(message.toString());

        // AUTH handshake — client sends admin_session_token to unlock mutations
        if (payload.type === "AUTH") {
          try {
            const decoded = jwt.verify(payload.token, JWT_SECRET) as Record<string, any>;
            if (decoded.role === 'admin') {
              isAuthed = true;
              ws.send(JSON.stringify({ type: "AUTH_OK" }));
            } else {
              ws.send(JSON.stringify({ type: "AUTH_FAIL", reason: "Not an admin token" }));
            }
          } catch {
            ws.send(JSON.stringify({ type: "AUTH_FAIL", reason: "Invalid or expired token" }));
          }
          return;
        }

        // Mutation messages require a verified admin session
        const MUTATION_TYPES = ["APPLY", "UPDATE_STATUS", "DELETE_JOB", "SYNC_STATE"];
        if (MUTATION_TYPES.includes(payload.type) && !isAuthed) {
          ws.send(JSON.stringify({ type: "AUTH_REQUIRED" }));
          return;
        }

        switch (payload.type) {
          case "APPLY":
            const newApp = {
              ...payload.data,
              id: Math.random().toString(36).substr(2, 9),
              status: "applied",
              progress: 0,
              appliedAt: new Date().toISOString(),
            };
            applications.push(newApp);
            broadcast({ type: "APP_CREATED", data: newApp });
            break;

          case "UPDATE_STATUS":
            const { id, status, progress } = payload.data;
            const appIndex = applications.findIndex((a) => a.id === id);
            if (appIndex !== -1) {
              applications[appIndex] = { 
                ...applications[appIndex], 
                status, 
                progress: progress !== undefined ? progress : applications[appIndex].progress 
              };
              broadcast({ type: "APP_UPDATED", data: applications[appIndex] });
            }
            break;
          
          case "DELETE_JOB":
            const { jobId } = payload.data;
            applications = applications.filter((a) => a.jobId !== jobId);
            broadcast({ type: "JOB_DELETED", data: { jobId } });
            break;
          
          case "SYNC_STATE":
            // Allow authed clients to push their local state (e.g. from Firebase)
            if (Array.isArray(payload.data)) {
              applications = payload.data;
              broadcast({ type: "INIT", data: applications });
            }
            break;
        }
      } catch (err) {
        console.error("Error processing message:", err);
      }
    });

    ws.on("close", () => {
    });
  });

  function broadcast(data: any) {
    const message = JSON.stringify(data);
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    });
  }

  // API routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  




  app.post("/api/parse-resume", resumeLimiter, async (req, res) => {
    try {
      const { text } = req.body;
      if (!text) {
        return res.status(400).json({ error: "Missing resume text payload" });
      }

      const geminiKey = process.env.VITE_GEMINI_API_KEY || process.env.GEMINI_API_KEY;
      const openrouterKey = process.env.VITE_OPENROUTER_API_KEY || process.env.OPENROUTER_API_KEY;

      let aiText = "";

      // 1. Try Direct Google Gemini API first (Free & High Quota)
      if (geminiKey && geminiKey !== 'undefined') {
        try {
          console.log("[Backend Resume Parser] Attempting direct Google Gemini 2.5 Flash API...");
          const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`;
          const response = await fetch(endpoint, {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              contents: [{
                parts: [{
                  text: `You are an expert resume parsing AI. Analyze the following candidate's resume text and extract all details with extreme precision. Do not omit any technical skills, experiences, or degrees:

Resume Text:
${text}

Return ONLY a raw JSON object matching the exact structure below (do not wrap in markdown block, do not include any other text):
{
  "name": "Full name of candidate",
  "phone": "Phone number",
  "email": "Email address",
  "linkedin": "LinkedIn profile link",
  "portfolio": "GitHub profile link or portfolio website",
  "location": "City and state of residence",
  "skills": ["List every single technical skill, language, framework, database, and tool mentioned in the text. Be extremely comprehensive."],
  "education": [{"degree": "Degree/Academic title (without GPA or CGPA)", "school": "College/University (without GPA or CGPA)", "year": "Single graduation year, e.g. 2024 (take ending year of range)"}],
  "experience": [{"title": "Job title/Role", "company": "Company name", "period": "Duration"}]
}`
                }]
              }],
              generationConfig: {
                responseMimeType: "application/json"
              }
            })
          });

          if (response.ok) {
            const data = await response.json() as any;
            aiText = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
            console.log("[Backend Resume Parser] Direct Google Gemini API success.");
          } else {
            const errData = await response.json().catch(() => ({}));
            console.warn(`[Backend Resume Parser] Direct Google Gemini API failed with status ${response.status}:`, errData);
          }
        } catch (geminiErr) {
          console.warn("[Backend Resume Parser] Direct Google Gemini API failed with network error:", geminiErr);
        }
      }

      // 2. Try OpenRouter Llama 3.3 70B Free Fallback if Gemini failed or was skipped
      if (!aiText && openrouterKey && openrouterKey !== 'undefined') {
        try {
          console.log("[Backend Resume Parser] Attempting fallback via OpenRouter Llama 3.3 70B...");
          const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${openrouterKey}`,
              "HTTP-Referer": "https://securevitae.in",
              "X-Title": "SecureVitae Resume Parser"
            },
            body: JSON.stringify({
              model: "meta-llama/llama-3.3-70b-instruct:free",
              messages: [{
                role: "user",
                content: `You are an expert resume parsing AI. Analyze the following candidate's resume text and extract all details with extreme precision. Do not omit any technical skills, experiences, or degrees:

Resume Text:
${text}

Return ONLY a raw JSON object matching the exact structure below (do not wrap in markdown block, do not include any other text):
{
  "name": "Full name of candidate",
  "phone": "Phone number",
  "email": "Email address",
  "linkedin": "LinkedIn profile link",
  "portfolio": "GitHub profile link or portfolio website",
  "location": "City and state of residence",
  "skills": ["List every single technical skill, language, framework, database, and tool mentioned in the text. Be extremely comprehensive."],
  "education": [{"degree": "Degree/Academic title (without GPA or CGPA)", "school": "College/University (without GPA or CGPA)", "year": "Single graduation year, e.g. 2024 (take ending year of range)"}],
  "experience": [{"title": "Job title/Role", "company": "Company name", "period": "Duration"}]
}`
              }]
            })
          });

          if (response.ok) {
            const data = await response.json() as any;
            aiText = data.choices?.[0]?.message?.content || "";
            console.log("[Backend Resume Parser] OpenRouter Llama 3.3 success.");
          } else {
            const errData = await response.json().catch(() => ({}));
            console.warn(`[Backend Resume Parser] OpenRouter fallback failed with status ${response.status}:`, errData);
          }
        } catch (orErr) {
          console.warn("[Backend Resume Parser] OpenRouter fallback failed:", orErr);
        }
      }

      if (!aiText) {
        return res.status(500).json({ error: "All AI parser models failed to parse resume" });
      }

      return res.json({ result: aiText });
    } catch (e: any) {
      console.error("[Backend Resume Parser] Route error:", e);
      return res.status(500).json({ error: e.message });
    }
  });

  app.post("/api/admin/request-otp", adminOtpLimiter, async (req, res) => {
    const { adminToken } = req.body;

    if (!adminToken || typeof adminToken !== 'string') {
      return res.status(401).json({ error: 'Admin token required.' });
    }

    let adminEmail: string;
    try {
      const FIREBASE_PROJECT_ID = process.env.VITE_FIREBASE_PROJECT_ID || 'hireva-77197';
      const headerB64 = adminToken.split('.')[0];
      const headerJson = Buffer.from(headerB64, 'base64url').toString('utf8');
      const header = JSON.parse(headerJson) as Record<string, string>;
      if (!header.kid) throw new Error('Missing kid in token header');

      const keysRes = await fetch(
        'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com'
      );
      if (!keysRes.ok) throw new Error('Failed to fetch Firebase public keys');
      const keys = await keysRes.json() as Record<string, string>;
      const publicKey = keys[header.kid];
      if (!publicKey) throw new Error(`No public key found for kid: ${header.kid}`);

      const decoded = jwt.verify(adminToken, publicKey, {
        algorithms: ['RS256'],
        audience: FIREBASE_PROJECT_ID,
        issuer: `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`,
      }) as Record<string, any>;

      if (!decoded.email) throw new Error('No email claim in verified token');
      adminEmail = decoded.email;
      console.log('[AdminOTP] Firebase ID token verified. email:', adminEmail);
    } catch (err: any) {
      console.warn('[AdminOTP] Token verification failed:', err.message);
      return res.status(401).json({ error: 'Invalid or expired admin token.' });
    }

    const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'sanjaysv@securevitae.in';
    const OTP_DELIVERY_EMAIL = process.env.ADMIN_OTP_DELIVERY_EMAIL || 'admin@securevitae.in';

    if (adminEmail !== ADMIN_EMAIL) {
      return res.status(403).json({ error: 'Unauthorized.' });
    }

    const lockTime = lockouts.get(ADMIN_EMAIL);
    if (lockTime && Date.now() < lockTime) {
      const remainingMs = lockTime - Date.now();
      return res.status(423).json({ 
        error: 'Too many failed attempts. Security lockout active.', 
        lockoutRemainingMs: remainingMs 
      });
    }

    try {
      const otp = String(crypto.randomInt(100000, 999999));
      const hash = await bcrypt.hash(otp, 10);

      pendingOtps.set(ADMIN_EMAIL, {
        hash,
        expiresAt: Date.now() + OTP_EXPIRY_MS,
        attempts: 0,
      });

      const apiKey = process.env.VITE_RESEND_API_KEY;
      if (!apiKey) throw new Error('Resend API key not configured.');

      const emailHtml = `
        <div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:32px;background:#0f172a;color:#f1f5f9;border-radius:12px">
          <h2 style="color:#10b981;margin-bottom:8px">SecureVitae Admin OTP</h2>
          <p style="color:#94a3b8;margin-bottom:24px">A sign-in attempt was made to the Admin Control Center. Use the code below to complete authentication.</p>
          <div style="background:#1e293b;border:2px solid #10b981;border-radius:8px;padding:24px;text-align:center;margin-bottom:24px">
            <span style="font-size:36px;font-weight:900;letter-spacing:12px;color:#10b981">${otp}</span>
          </div>
          <p style="color:#64748b;font-size:12px">This code expires in <strong>5 minutes</strong>. If you did not initiate this login, your account may be under attack — change your password immediately.</p>
        </div>
      `;

      const emailRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: 'SecureVitae <noreply@securevitae.in>',
          to: [OTP_DELIVERY_EMAIL],
          subject: 'SecureVitae Admin OTP — Action Required',
          html: emailHtml,
        }),
      });

      if (!emailRes.ok) {
        const err = await emailRes.json();
        throw new Error(JSON.stringify(err));
      }

      console.log('[AdminOTP] OTP generated and emailed. Hash stored server-side.');
      res.json({ success: true, message: 'OTP sent to admin email.' });
    } catch (err: any) {
      console.error('[AdminOTP] request-otp error:', err.message);
      res.status(500).json({ error: 'Failed to send OTP. Please try again.' });
    }
  });

  app.post("/api/admin/verify-otp", adminVerifyLimiter, async (req, res) => {
    const { otpGuess } = req.body;
    const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'sanjaysv@securevitae.in';

    if (!otpGuess || typeof otpGuess !== 'string' || !/^\d{6}$/.test(otpGuess)) {
      return res.status(400).json({ error: 'Invalid OTP format.' });
    }

    const lockTime = lockouts.get(ADMIN_EMAIL);
    if (lockTime && Date.now() < lockTime) {
      const remainingMs = lockTime - Date.now();
      return res.status(423).json({ 
        error: 'Too many failed attempts. Security lockout active.', 
        lockoutRemainingMs: remainingMs 
      });
    }

    const record = pendingOtps.get(ADMIN_EMAIL);
    if (!record) {
      return res.status(400).json({ error: 'No pending OTP. Please request a new one.' });
    }

    if (Date.now() > record.expiresAt) {
      pendingOtps.delete(ADMIN_EMAIL);
      return res.status(400).json({ error: 'OTP has expired. Please request a new one.' });
    }

    const isValid = await bcrypt.compare(otpGuess, record.hash);

    if (!isValid) {
      record.attempts += 1;
      console.warn(`[AdminOTP] Failed attempt ${record.attempts}/5 from IP: ${req.ip}`);
      
      if (record.attempts >= 5) {
        pendingOtps.delete(ADMIN_EMAIL);
        lockouts.set(ADMIN_EMAIL, Date.now() + 5 * 60 * 1000);
        return res.status(423).json({ 
          error: 'Too many failed attempts. Security lockout active for 5 minutes.', 
          lockoutRemainingMs: 5 * 60 * 1000 
        });
      }
      
      return res.status(401).json({ error: `Incorrect OTP. ${5 - record.attempts} attempt(s) remaining.` });
    }

    pendingOtps.delete(ADMIN_EMAIL);

    const sessionToken = jwt.sign(
      { role: 'admin', email: ADMIN_EMAIL, iat: Math.floor(Date.now() / 1000) },
      JWT_SECRET,
      { expiresIn: '8h' }
    );

    console.log('[AdminOTP] OTP verified. Session token issued.');
    res.json({ success: true, sessionToken });
  });

  app.post("/api/admin/validate-session", (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      return res.status(401).json({ valid: false });
    }
    const token = authHeader.substring(7);
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as Record<string, any>;
      if (decoded.role !== 'admin') throw new Error('Not admin');
      res.json({ valid: true });
    } catch {
      res.status(401).json({ valid: false });
    }
  });


  app.get("/api/cin-search", async (req, res) => {
    const { query: searchQuery } = req.query;

    if (!searchQuery) {
      return res.status(400).json({ error: "Missing query parameter" });
    }

    try {
      console.log(`[CIN Search] Fetching results for: ${searchQuery}`);
      const ddgUrl = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(searchQuery as string)}`;
      
      const response = await fetch(ddgUrl, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
          "Accept-Language": "en-US,en;q=0.5"
        }
      });

      if (!response.ok) {
        throw new Error(`DuckDuckGo returned status ${response.status}`);
      }

      const html = await response.text();
      const snippetRegex = /<a class="result__snippet"[^>]*>([\s\S]*?)<\/a>/g;
      let snippets: string[] = [];
      let match;

      while ((match = snippetRegex.exec(html)) !== null && snippets.length < 5) {
        const cleanSnippet = match[1]
          .replace(/<[^>]*>/g, "")
          .replace(/&quot;/g, '"')
          .replace(/&amp;/g, '&')
          .replace(/&lt;/g, '<')
          .replace(/&gt;/g, '>')
          .trim();
        snippets.push(cleanSnippet);
      }

      console.log(`[CIN Search] Extracted ${snippets.length} snippets.`);
      res.json({ success: true, snippets });
    } catch (err: any) {
      console.error("[CIN Search] Error:", err);
      res.status(500).json({ error: err.message || "Failed to search registry" });
    }
  });

  app.post("/api/send-email", emailLimiter, async (req, res) => {
    let { to, subject, html } = req.body;
    
    // Dynamic routing: if recipient is 'admin', send to the configured OTP/Admin delivery address
    if (to === 'admin') {
      to = process.env.ADMIN_OTP_DELIVERY_EMAIL || process.env.ADMIN_EMAIL || 'admin@securevitae.in';
    }

    const apiKey = process.env.VITE_RESEND_API_KEY;

    if (!apiKey) {
      console.error("[Resend] API key not found in process.env");
      return res.status(500).json({ error: "Resend API key not configured on server" });
    }

    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "SecureVitae <noreply@securevitae.in>",
          to: [to],
          subject: subject,
          html: html,
        }),
      });

      const responseData = await response.json();
      if (!response.ok) {
        console.error("[Resend] Error response from API:", responseData);
        return res.status(response.status).json(responseData);
      }

      res.json({ success: true, data: responseData });
    } catch (err: any) {
      console.error("[Resend] System exception:", err);
      res.status(500).json({ error: err.message || "Failed to send email" });
    }
  });

  app.post("/api/send-otp", async (req, res) => {
    try {
      const { email, name, otpType } = req.body;
      if (!email || typeof email !== 'string') {
        return res.status(400).json({ error: "Email is required" });
      }

      // Check lockout status
      const emailKey = email.toLowerCase().trim();
      const lockTime = lockouts.get(emailKey);
      if (lockTime && Date.now() < lockTime) {
        const remainingMs = lockTime - Date.now();
        const minutes = Math.ceil(remainingMs / (60 * 1000));
        return res.status(423).json({ error: `Too many failed attempts. Please wait ${minutes} minute(s) before requesting a new code.` });
      }

      // Generate a 6-digit verification code
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      const expiresAt = Date.now() + 5 * 60 * 1000; // 5 minutes expiry

      // For password-reset, fetch the out-of-band link/code from Firebase without sending email
      let oobCode = "";
      if (otpType === 'password-reset') {
        let FIREBASE_API_KEY = "AIzaSyB8VVSLANj__0mXKqh0WqpusknMN9iJX94"; // public client API key fallback
        try {
          const configPath = path.join(process.cwd(), 'firebase-applet-config.json');
          if (fs.existsSync(configPath)) {
            const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
            if (config.apiKey) FIREBASE_API_KEY = config.apiKey;
          }
        } catch (err) {
          // ignore
        }

        const firebaseUrl = `https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key=${FIREBASE_API_KEY}`;
        const firebaseRes = await fetch(firebaseUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            requestType: 'PASSWORD_RESET',
            email: email.toLowerCase().trim(),
            returnOobLink: true,
          }),
        });

        if (!firebaseRes.ok) {
          const errData = await firebaseRes.json().catch(() => ({}));
          console.error('[SendOTP] Firebase sendOobCode error:', errData);
          return res.status(firebaseRes.status).json({ error: errData.error?.message || "Failed to generate password reset request from Firebase." });
        }

        const resData = await firebaseRes.json();
        const oobLink = resData.oobLink;
        if (oobLink) {
          const urlObj = new URL(oobLink);
          oobCode = urlObj.searchParams.get('oobCode') || '';
        }
      }

      // Hash the OTP and store it strictly server-side in memory (identical to admin OTP logic)
      const hash = await bcrypt.hash(otp, 10);
      pendingOtps.set(email.toLowerCase().trim(), {
        hash,
        expiresAt,
        attempts: 0,
        otpType: otpType || 'account-verification',
        oobCode: oobCode || undefined
      });

      // Sign a secure JWT token containing only non-sensitive metadata (no hashes or verification codes)
      const tokenPayload: any = {
        email: email.toLowerCase().trim(),
        expiresAt,
        otpType: otpType || 'account-verification'
      };
      
      const token = jwt.sign(tokenPayload, JWT_SECRET, { expiresIn: '5m' });

      // Send the email using the Resend configuration already set up
      const apiKey = process.env.VITE_RESEND_API_KEY;
      if (!apiKey) {
        console.error("[SendOTP] Resend API key not configured on server");
        return res.status(500).json({ error: "Resend API key not configured on server" });
      }

      // Determine subject and email template based on otpType
      let subject = "SecureVitae Verification Code";
      let title = "Verification Code";
      let message = "Please enter the following 6-digit verification code:";

      if (otpType === 'password-reset') {
        subject = "SecureVitae Password Reset Code";
        title = "Reset Your Password";
        message = "A password reset request was made for your SecureVitae account. Please use the following 6-digit code to complete the request:";
      } else if (otpType === 'recruiter-verification') {
        subject = "SecureVitae Recruiter Verification OTP";
        title = "Verify Company Recruiter Identity";
        message = "Please use the following 6-digit code to verify your official company recruiter email address:";
      } else if (otpType === 'candidate-verification') {
        subject = "SecureVitae Employment Verification OTP";
        title = "Verify Seeker Identity / Education";
        message = "Please use the following 6-digit code to verify your personal/academic/employment email address:";
      } else {
        // default: account-verification
        subject = "SecureVitae Account Verification Code";
        title = "Verify Your Account";
        message = "Thank you for registering on SecureVitae. Please enter the following 6-digit verification code to activate your account:";
      }

      // Get email template
      const emailHtml = `
        <!DOCTYPE html>
        <html>
          <body style="margin: 0; padding: 0; background-color: #0f172a;">
            <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #0f172a; padding: 40px 20px;">
              <tr>
                <td align="center" valign="top">
                  <div style="max-width: 560px; text-align: left; background-color: #1e293b; border: 1px solid #334155; border-radius: 16px; padding: 32px; font-family: Arial, sans-serif;">
                    <h2 style="color: #ffffff; font-size: 22px; font-weight: bold; margin: 0 0 20px 0; padding: 0;">${title}</h2>
                    <p style="color: #cbd5e1; font-size: 15px; line-height: 1.6; margin: 0 0 16px 0;">Hello ${name || 'there'},</p>
                    <p style="color: #cbd5e1; font-size: 15px; line-height: 1.6; margin: 0 0 24px 0;">${message}</p>
              <div style="text-align: center; margin: 30px 0;">
                <span style="display: inline-block; font-family: monospace; font-size: 32px; font-weight: 800; color: #10b981; background-color: #0f172a; border: 1px solid #334155; padding: 12px 24px; border-radius: 12px; letter-spacing: 0.15em;">${otp}</span>
              </div>
              <p style="font-size: 13px; color: #64748b;">This code will expire in 10 minutes. If you did not make this request, please ignore this email.</p>
                  </div>
                </td>
              </tr>
            </table>
          </body>
        </html>
      `;

      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "SecureVitae <noreply@securevitae.in>",
          to: [email],
          subject: subject,
          html: emailHtml,
        }),
      });

      if (!response.ok) {
        const responseData = await response.json().catch(() => ({}));
        console.error("[SendOTP] Resend API error:", responseData);
        return res.status(response.status).json(responseData);
      }

      // Return the secure signed token to the client
      res.json({ success: true, token });
    } catch (err: any) {
      console.error("[SendOTP] System exception:", err);
      res.status(500).json({ error: err.message || "Failed to send OTP" });
    }
  });

  app.post("/api/verify-otp", async (req, res) => {
    try {
      const { email, token, codeEntered } = req.body;
      if (!email || !token || !codeEntered) {
        return res.status(400).json({ error: "Email, token, and verification code are required" });
      }

      // Decode and verify the JWT token
      let decoded: any;
      try {
        decoded = jwt.verify(token, JWT_SECRET);
      } catch (jwtErr) {
        return res.status(400).json({ error: "Invalid or expired verification token. Please click Resend Code." });
      }

      // Check email match
      if (decoded.email !== email.toLowerCase().trim()) {
        return res.status(400).json({ error: "Verification token email mismatch" });
      }

      const emailKey = email.toLowerCase().trim();

      // Check lockout status
      const lockTime = lockouts.get(emailKey);
      if (lockTime && Date.now() < lockTime) {
        const remainingMs = lockTime - Date.now();
        const minutes = Math.ceil(remainingMs / (60 * 1000));
        return res.status(423).json({ error: `Too many failed attempts. Security lockout active. Please wait ${minutes} minute(s).` });
      }

      const record = pendingOtps.get(emailKey);
      if (!record) {
        return res.status(400).json({ error: "No pending verification code found. Please request a new one." });
      }

      if (Date.now() > record.expiresAt) {
        pendingOtps.delete(emailKey);
        return res.status(400).json({ error: "Verification code has expired. Please click Resend Code." });
      }

      // Check code matching using bcrypt check
      const isValid = await bcrypt.compare(codeEntered.trim(), record.hash);
      if (!isValid) {
        record.attempts += 1;
        if (record.attempts >= 5) {
          pendingOtps.delete(emailKey);
          lockouts.set(emailKey, Date.now() + 5 * 60 * 1000); // 5 minutes lockout
          return res.status(423).json({ error: "Too many failed attempts. Security lockout active for 5 minutes." });
        }
        return res.status(400).json({ error: `Invalid verification code. Please try again.` });
      }

      // Clear the pending OTP on success
      pendingOtps.delete(emailKey);

      res.json({ success: true, oobCode: record.oobCode });
    } catch (err: any) {
      console.error("[VerifyOTP] Exception:", err);
      res.status(500).json({ error: err.message || "Verification failed" });
    }
  });

  app.post("/api/check-disposable", async (req, res) => {
    try {
      const { email } = req.body;
      if (!email || typeof email !== 'string') {
        return res.status(400).json({ error: "Email is required" });
      }

      if (email.includes('+')) {
        return res.json({ disposable: true });
      }

      const parts = email.split('@');
      const username = parts[0]?.toLowerCase() || '';
      const domain = parts[1]?.toLowerCase() || '';

      if (!domain) {
        return res.json({ disposable: false });
      }

      // Block Gmail dot-abuse / alias generators (Emailnator dot-matrix addresses)
      if (domain === 'gmail.com' || domain === 'googlemail.com') {
        const dotCount = (username.match(/\./g) || []).length;
        if (dotCount >= 3) {
          return res.json({ disposable: true });
        }

        const normalizedUsername = username.replace(/\./g, '');
        const bannedUsernames = ['tsukkishima20', 'combtmp', 'ipldobq'];
        if (bannedUsernames.includes(normalizedUsername)) {
          return res.json({ disposable: true });
        }
      }

      // 1. Substring matches (immediate block)
      if (domain.includes('nator') || domain.includes('mailtor') || domain.includes('tempmail')) {
        return res.json({ disposable: true });
      }

      // 2. Local 3,000+ domain check
      if (disposableDomains.has(domain)) {
        return res.json({ disposable: true });
      }

      // 3. DNS MX Record Validation
      const hasMailServer = await new Promise<boolean>((resolve) => {
        dns.resolveMx(domain, (err, addresses) => {
          if (err || !addresses || addresses.length === 0) {
            resolve(false);
          } else {
            const hasDisposableExchange = addresses.some(addr => {
              const exchange = addr.exchange.toLowerCase();
              return exchange.includes('nator') || exchange.includes('mailtor') || exchange.includes('tempmail');
            });
            resolve(!hasDisposableExchange);
          }
        });
      });

      if (!hasMailServer) {
        console.warn(`[Security] Domain ${domain} has no valid MX records or resolves to a blacklisted exchange. Blocking.`);
        return res.json({ disposable: true });
      }

      // 4. Live APIs check (DeBounce + Eva)
      let isDisposable = false;

      // DeBounce API
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 2000);
        const apiRes = await fetch(`https://disposable.debounce.io/?email=${encodeURIComponent(email)}`, {
          signal: controller.signal
        });
        clearTimeout(timeoutId);
        
        if (apiRes.status === 429) {
          console.warn('[Security] DeBounce API returned 429 (Rate Limited). Blocking signup as fail-closed precaution.');
          return res.json({ disposable: true });
        }

        if (apiRes.ok) {
          const data = await apiRes.json();
          if (data.disposable === 'true' || data.disposable === true) {
            isDisposable = true;
          }
        }
      } catch (e) {
        console.warn('[Security] DeBounce API check failed:', e);
      }

      // Eva API backup
      if (!isDisposable) {
        try {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 2000);
          const apiRes = await fetch(`https://api.eva.ping.u.com/v1/meta?email=${encodeURIComponent(email)}`, {
            signal: controller.signal
          });
          clearTimeout(timeoutId);

          if (apiRes.status === 429) {
            console.warn('[Security] Eva API returned 429 (Rate Limited). Blocking signup as fail-closed precaution.');
            return res.json({ disposable: true });
          }

          if (apiRes.ok) {
            const data = await apiRes.json();
            if (data.status === 'success' && data.data?.disposable === true) {
              isDisposable = true;
            }
          }
        } catch (e) {
          console.warn('[Security] Eva API check failed:', e);
        }
      }

      res.json({ disposable: isDisposable });
    } catch (err: any) {
      console.error("[Disposable Check API] Error:", err);
      res.status(500).json({ error: err.message || "Internal server error" });
    }
  });

  app.post("/api/evaluate-match", async (req, res) => {
    try {
      const { job, candidate, mode } = req.body;
      if (!job || !candidate) {
        return res.status(400).json({ error: "Job and Candidate details are required" });
      }

      const apiKey = process.env.VITE_OPENROUTER_API_KEY;
      if (!apiKey || apiKey === "undefined") {
        return res.status(500).json({ error: "OpenRouter API Key not configured on the server." });
      }

      const OpenAIModule = await import("openai");
      const OpenAI = OpenAIModule.default;
      
      const openai = new OpenAI({
        baseURL: "https://openrouter.ai/api/v1",
        apiKey,
      });

      let prompt = "";
      if (mode === "detailed") {
        prompt = `Act as an expert technical recruiter. Analyze the match between this Job Seeker and this Job Posting.
        
        JOB SEEKER PROFILE:
        ${JSON.stringify({
          name: candidate.name,
          headline: candidate.headline,
          summary: candidate.resume?.summary,
          skills: candidate.resume?.skills || [],
          experience: candidate.resume?.experience || [],
          education: candidate.resume?.education || [],
        })}
        
        JOB POSTING:
        ${JSON.stringify({
          title: job.title,
          company: job.companyName,
          description: job.description,
          requirements: job.requirements,
          skills: job.requiredSkills || [],
        })}
        
        Return a JSON object with:
        - score: number (0-100)
        - matchingSkills: string[] (skills found in both)
        - missingSkills: string[] (skills required by job but missing in seeker)
        - improvementTips: string[] (3 specific tips to improve profile/resume for this job)
        - summary: string (2-sentence professional summary of the match)
        
        Return ONLY raw JSON. No markdown.`;
      } else {
        prompt = `
          Analyze the match between this candidate and job.
          Job: ${job.title} at ${job.companyName}. 
          Description: ${job.description}. 
          Requirements: ${job.requirements}.
          Target Graduation Batches: ${job.targetGraduationYears ? job.targetGraduationYears.join(', ') : 'Any'}.
          
          Candidate: ${candidate.name}. 
          Summary: ${candidate.resume?.summary || ''}. 
          Skills: ${candidate.resume?.skills ? candidate.resume.skills.join(', ') : ''}.
          Experience: ${JSON.stringify(candidate.resume?.experience || [])}.
          Education: ${JSON.stringify(candidate.resume?.education || [])}.
          
          Return ONLY a raw JSON object with:
          1. matchScore (number, 0-100)
          2. aiInsights (string, brief paragraph explaining the match)
          3. suggestedQuestions (array of strings, 3 tailored interview questions)
          Do not include markdown formatting like \`\`\`json.
        `;
      }

      const response = await openai.chat.completions.create({
        model: "google/gemini-2.5-flash",
        messages: [{ role: "user", content: prompt }]
      });

      const rawText = response.choices[0]?.message?.content?.trim() || "";
      const cleanedJson = rawText.replace(/^```json\s*/i, "").replace(/```$/, "").trim();
      const parsedResult = JSON.parse(cleanedJson);
      
      res.json(parsedResult);
    } catch (err: any) {
      console.error("[api/evaluate-match] Error:", err);
      res.status(500).json({ error: err.message || "Match evaluation failed" });
    }
  });

  app.post("/api/audit-log", async (req, res) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ error: "Unauthorized: Missing token" });
      }
      const token = authHeader.substring(7);
      
      let verifiedEmail = "";
      
      // Try verifying as Admin JWT first
      try {
        const decoded = jwt.verify(token, JWT_SECRET) as Record<string, any>;
        if (decoded.role === "admin") {
          verifiedEmail = decoded.email;
        }
      } catch (err) {
        // Not a valid admin token, try verifying as Firebase ID token
        try {
          const FIREBASE_PROJECT_ID = process.env.VITE_FIREBASE_PROJECT_ID || 'hireva-77197';
          const headerB64 = token.split('.')[0];
          const headerJson = Buffer.from(headerB64, 'base64url').toString('utf8');
          const header = JSON.parse(headerJson);
          if (header.kid) {
            const keysRes = await fetch(
              'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com'
            );
            if (keysRes.ok) {
              const keys = await keysRes.json() as Record<string, string>;
              const publicKey = keys[header.kid];
              if (publicKey) {
                const decodedFirebase = jwt.verify(token, publicKey, {
                  algorithms: ['RS256'],
                  audience: FIREBASE_PROJECT_ID,
                  issuer: `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`,
                }) as Record<string, any>;
                verifiedEmail = decodedFirebase.email || "";
              }
            }
          }
        } catch (fbErr) {
          // Both verifications failed
        }
      }

      if (!verifiedEmail) {
        return res.status(401).json({ error: "Unauthorized: Invalid or expired token" });
      }

      const { userId, userEmail, userRole, action, details } = req.body;
      
      // Ensure the client cannot spoof logs by writing events under someone else's email
      if (userEmail && userEmail !== verifiedEmail) {
        return res.status(403).json({ error: "Forbidden: Identity email mismatch" });
      }

      const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress || "Unknown IP";
      const timestamp = new Date().toISOString();
      
      const logLine = JSON.stringify({
        timestamp,
        userId: userId || "Anonymous",
        userEmail: verifiedEmail,
        userRole: userRole || "User",
        action,
        details: details || {},
        ip
      }) + "\n";
      
      fs.appendFileSync(path.join(process.cwd(), "audit.log"), logLine, "utf8");
      res.json({ success: true });
    } catch (err: any) {
      console.error("[Audit Log Error]:", err);
      res.status(500).json({ error: err.message || "Failed to write audit log" });
    }
  });

  app.get("/api/admin/audit-logs", (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Unauthorized access: Missing session token" });
    }
    const token = authHeader.substring(7);
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as Record<string, any>;
      if (decoded.role !== "admin") {
        return res.status(403).json({ error: "Access denied: Administrative role required" });
      }

      const logPath = path.join(process.cwd(), "audit.log");
      if (!fs.existsSync(logPath)) {
        return res.json([]);
      }

      const fileContent = fs.readFileSync(logPath, "utf8");
      const logs = fileContent
        .split("\n")
        .filter(line => line.trim().length > 0)
        .map(line => {
          try {
            return JSON.parse(line);
          } catch {
            return null;
          }
        })
        .filter(log => log !== null);

      res.json(logs.reverse()); // Show newest logs first
    } catch (err: any) {
      res.status(401).json({ error: "Unauthorized or expired session" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
    
    // SPA fallback: Serve index.html for React Router paths, but 404 for missing APIs or static assets
    app.get("*", (req, res) => {
      if (!req.path.startsWith("/api") && !req.path.includes(".")) {
        res.sendFile(path.resolve(process.cwd(), "dist", "index.html"));
      } else {
        res.status(404).send("Not Found");
      }
    });
  }


  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`WebSocket server attached to the same port.`);
  });
}

startServer();
