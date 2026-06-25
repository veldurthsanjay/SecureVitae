import express from "express";
import { createServer as createViteServer } from "vite";
import { WebSocketServer, WebSocket } from "ws";
import { createServer } from "http";
import dotenv from "dotenv";

// Load environment variables from .env.local
dotenv.config({ path: ".env.local" });

async function startServer() {
  const app = express();
  app.use(express.json()); // Enable JSON parsing for body payloads
  
  // Custom CORS middleware to support local development ports and preview deployments
  app.use((req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS, PUT, PATCH, DELETE");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
    if (req.method === "OPTIONS") {
      return res.sendStatus(200);
    }
    next();
  });
  
  const server = createServer(app);
  const wss = new WebSocketServer({ server });
  const PORT = parseInt(process.env.PORT || "3000", 10);

  // In-memory state for real-time tracking
  // In a production app, this would be backed by a database
  let applications: any[] = [];

  wss.on("connection", (ws) => {

    // Send initial state
    ws.send(JSON.stringify({ type: "INIT", data: applications }));

    ws.on("message", (message) => {
      try {
        const payload = JSON.parse(message.toString());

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
            // Allow clients to push their local state if needed (e.g. from Firebase)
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

  app.post("/api/send-email", async (req, res) => {
    const { to, subject, html } = req.body;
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

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
  }


  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`WebSocket server attached to the same port.`);
  });
}

startServer();
