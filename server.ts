import express from "express";
import { createServer as createViteServer } from "vite";
import { WebSocketServer, WebSocket } from "ws";
import { createServer } from "http";

async function startServer() {
  const app = express();
  const server = createServer(app);
  const wss = new WebSocketServer({ server });
  const PORT = 3000;

  // In-memory state for real-time tracking
  // In a production app, this would be backed by a database
  let applications: any[] = [];

  wss.on("connection", (ws) => {
    console.log("New client connected");

    // Send initial state
    ws.send(JSON.stringify({ type: "INIT", data: applications }));

    ws.on("message", (message) => {
      try {
        const payload = JSON.parse(message.toString());
        console.log("Received:", payload);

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
      console.log("Client disconnected");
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

  server.listen(PORT, "127.0.0.1", () => {
    console.log(`Server running on http://127.0.0.1:${PORT}`);
    console.log(`WebSocket server attached to the same port.`);
  });
}

startServer();
