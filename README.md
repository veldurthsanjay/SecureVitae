# SecureVitae: AI-Powered High-Trust Talent Network & ATS

**SecureVitae** is an enterprise-grade, high-trust recruitment ecosystem and Applicant Tracking System (ATS). It is designed to eliminate recruitment fraud, resume inflation, and fake job postings by enforcing rigorous digital identity checks, corporate domain verification, and cryptographic credential validations. 

Powered by a hybrid React + Express stack, SecureVitae features real-time WebSocket state synchronization, advanced AI matching copilots, robust rate-limiting, DNS verification, and full-stack security matching OWASP best practices.

---

## 🏗️ High-Level System Architecture

This diagram shows how job seekers, recruiters, and administrators interact securely through the SecureVitae validation pipeline and AI-driven match engine.

```mermaid
graph TD
    %% User Roles
    subgraph Users ["Users & Clients"]
        JS["Job Seeker (Client App)"]
        HR["Recruiter / HR (Client App)"]
        ADM["Platform Administrator"]
    end

    %% Auth & CDN
    subgraph AuthSecurity ["Authentication & Storage"]
        FBA["Firebase Auth (Custom Claims & RS256 Tokens)"]
        CLD["Cloudinary CDN (Encrypted Document Proofs)"]
    end

    %% Backend Server
    subgraph Server ["SecureVitae Node/Express Server"]
        WS["WebSocket Server (Real-Time Status Broadcast)"]
        APIs["Express REST APIs"]
        SECE["Security Engine (Rate Limiters, Bcrypt, JWT Generator)"]
        DISP["Spam/Disposable Checker (DNS MX Lookups, DeBounce/Eva APIs)"]
        FRD["ML Fraud Pattern Detector (Cosine Similarity & TF-IDF)"]
    end

    %% AI Integrations
    subgraph AIService ["AI Match & Parsing Engine"]
        GEM["Google Gemini 2.5 Flash (Primary Parser)"]
        LLM["OpenRouter Llama 3.3 70B (Failover Model)"]
        CLW["Cloudflare Worker Proxy (Rate Limiting & Safety Layer)"]
    end

    %% Database
    subgraph Database ["Cloud Database"]
        FS["Cloud Firestore (Secure Collection & Rules Validation)"]
    end

    %% Connections
    JS -->|Email Link / Google Auth| FBA
    HR -->|Email Link / Google Auth| FBA
    JS -->|Uploads Proofs| CLD
    HR -->|Uploads Brand Logos| CLD

    JS & HR & ADM -->|HTTPS Requests| APIs
    JS & HR -->|WS Connection / Handshake| WS

    APIs --> SECE
    APIs --> DISP
    APIs --> FRD
    
    APIs -->|Prompt Dispatch| CLW
    CLW --> GEM
    CLW -->|Failover| LLM
    
    APIs & WS -->|Read / Write| FS
    FBA -->|Token verification| SECE
```

---

## 🌟 Core Features & Client-Ready Pitch

If you are presenting your capabilities to a client, here is what this platform demonstrates you can build from scratch:

### 1. Multi-Role Authorization & Dashboard Workflows
* **Job Seeker Dashboard**: Tracks applications in real-time. Features search filtering, resume extraction, professional verification, and dynamic match scores.
* **HR / Recruiter ATS Panel**: Allows posting jobs, creating walk-in drives, analyzing applicants, scheduling interviews, and updating candidate hiring progress dynamically.
* **Platform Admin Control Center**: A secure control center to inspect incoming seeker and HR verification requests, approve/reject credentials, and view system-wide logs.

### 2. Tamper-Proof Professional Verification (Seekers)
* **Identity Check**: Compares legal names against provided LinkedIn, GitHub, and Portfolio handles. Flags profiles if name parts are missing to avoid impersonation.
* **Employment & Academic Verification**: Requires proof uploads (certificates, experience letters) stored securely on Cloudinary.
* **Verification Verification**: Generates a public profile route (`/verify/:userId`) showing credentials with cryptographic status checks that seekers can share with prospective employers.

### 3. Corporate Verification & Anti-Fraud Registry (HR)
* **Company Lookup**: Integrates a Corporate Identification Number (CIN/LLPIN) search querying registration databases using web scrapers.
* **Correlation Scanners**:
  * Website domain, LinkedIn corporate profile, and email addresses are scanned to ensure they contain the company’s core name.
  * Corporate email is verified with a server-side OTP. Free providers (Gmail, Yahoo, Outlook) are blocked.
  * Recruiter name consistency checks verify that the email local part (e.g. `sanjaysv`) matches the recruiter's full name.

### 4. Smart Job Builder & Walk-In Scheduler
* **AI-Assisted Job Builder**: Guides HRs step-by-step to create detailed job postings with screening questions, required graduation batches, budgets, and location preferences.
* **Fraud Prevention**: Checks descriptions in real-time for spam phrases and excessive uppercase writing using a custom Machine Learning Fraud Pattern Detector.
* **Walk-In Scheduler**: Integrates walk-in coordinates, Google Maps locations, calendar dates, shift timings, and contact points.

### 5. Multi-Factor Match Engine
* **Matching Algorithm**: Evaluates applicants against jobs and calculates a score (0–99%) based on weighted vectors:
  * **Skills Match (40%)**: Core skills match count.
  * **Experience Match (30%)**: Years of experience compared to requirements.
  * **Title Match (20%)**: Keyword similarity check between job titles.
  * **Screening Questions (10%)**: Automated knockout check (penalizes if critical questions are failed).
* **Gap Analysis**: Shows exact mismatch points (salary expectation vs budget, location conflicts, notice periods, graduation year, gender preference, and missing skills).

### 6. Dynamic AI Copilots (Gemini + Llama Failover)
* **Resume Parser**: Direct integration with Google Gemini 2.5 Flash using JSON schemas (`responseMimeType: "application/json"`) to structure resumes, with a fallback model on OpenRouter (Llama 3.3 70B Free) if API limits or networks fail.
* **AI Cover Letter Generator**: Drafts short, tailored cover letters matching the candidate's skills and the job's requirements, routing requests through a Cloudflare Worker AI Proxy.

---

## 🔒 Security Architecture (OWASP & Industry Best Practices)

SecureVitae is built with a "security-first" mindset, featuring multiple protective layers:

| Layer | Security Mechanism | Technical Implementation |
| :--- | :--- | :--- |
| **Network & CORS** | Whitelisted Domains | Strictly maps origins (Production domains, Firebase App URLs, Localhost) and enforces security headers (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`). |
| **Access Control** | Admin Hidden Gate | Administrative panel access is protected behind an obfuscated route using a path secret key (`/admin-login?key=SECRET`). |
| **Authentication** | Firebase Public Key Verification | Server decodes Google Firebase ID tokens manually and verifies signatures using Google's public certificates via RS256. |
| **Database Rules** | Firestore Rules (`firestore.rules`) | Defines collection-wide access controls. Admin custom claims are verified dynamically. Collection group rules isolate message, job, and interview subcollections. |
| **Session Control** | Server-side OTP & Lockouts | One-Time Passwords are never sent to the client; only a bcrypt hash is stored in memory. Enforces a 5-minute lockout on five consecutive failures. |
| **Fraud Prevention** | Anti-Spam Email Validation | Checks for plus-sign signups, Gmail dot-abuse (dot-matrix accounts), matches domains against a 3000+ disposable database, performs dynamic **DNS MX record verification**, and checks third-party APIs (DeBounce & Eva). |
| **Logging** | Tamper-proof Audit Log | Logs client IPs, emails, and actions to `audit.log`. Employs identity mismatch verification to prevent client-side log spoofing. |

---

## 🛠️ Full-Stack Technology Stack

* **Frontend Framework**: React 19, TypeScript, Vite 6, React Router v7.
* **Styling**: Tailwind CSS v4, Lucide Icons.
* **Animations**: Motion (Framer Motion), Canvas Confetti.
* **State Management**: Zustand, Custom React Contexts.
* **Backend Server**: Node.js, Express, WebSockets (`ws`), Esbuild (compiles server.ts).
* **Database & Auth**: Google Firebase Firestore, Firebase Authentication.
* **Mail & Media Service**: Resend API (Transactional HTML emails), Cloudinary (Image & PDF storage).
* **Analytics**: PostHog SDK, Google Analytics (GA4).
* **Mobile Bridge**: Capacitor Core & Capacitor Android SDK (Ready to compile to APK/IPA).

---

## ⚡ Performance & Build Optimizations

SecureVitae implements a manual Rollup code-splitting strategy inside `vite.config.ts` to slice dependency bundles. This prevents initial page blockages, improves load times, and secures high SEO Lighthouse scores:

* **`vendor-firebase`**: Separates Firebase auth, firestore, and core modules so they load on-demand.
* **`vendor-pdfjs / vendor-jspdf / vendor-mammoth`**: Heavy PDF and document libraries are grouped and loaded only when parsing/uploading.
* **`vendor-charts / vendor-analytics`**: Recharts and PostHog are separated from the main bundle, loading only on dashboard pages.
* **`vendor-gemini / vendor-openai`**: Heavy AI libraries are isolated and lazy-loaded.
* **`vendor-motion / vendor-icons`**: Visual styling packages are split into distinct, cacheable modules.

---

## 🌐 End-to-End Deployment & Domain Linking

1. **Static Frontend Hosting**: Deployed on **Firebase Hosting** (`hireva-77197.web.app` / `hireva-77197.firebaseapp.com`) to serve optimized React SPA bundles with global CDN caching.
2. **Backend API Hosting**: Node.js/Express API and WebSocket services are hosted on **Render** (`securevitae.onrender.com`).
3. **Domain & DNS Setup**: 
   * Custom domain **`securevitae.in`** and **`www.securevitae.in`** are linked directly.
   * DNS records are configured with custom MX records for Resend authentication and official mailing setup.
   * Content Security Policy (CSP) headers inside `firebase.json` are fully configured to allow connections to Firestore, Render API, Cloudinary, Posthog, and Google translation API.
