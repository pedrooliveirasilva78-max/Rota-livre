import express, { Request, Response, NextFunction } from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import "dotenv/config";

// Import modular middlewares and config
import { 
  helmetMiddleware, 
  configureCors, 
  accessLogger,
  generalApiLimiter,
  premiumHeavyIaLimiter
} from "./server/middleware";

// Import modular routes
import { authRouter } from "./server/routes/auth";
import { fleetRouter } from "./server/routes/fleet";
import { premiumRouter } from "./server/routes/premium";
import { analyticsRouter } from "./server/routes/analytics";

const app = express();
const PORT = 3000;

// Enable reverse proxy trust for hosting platforms (Cloud Run)
app.set("trust proxy", 1);

// Standard Middlewares Setup
app.use(helmetMiddleware);
app.use(configureCors);
app.use(express.json({ limit: "200kb" }));

// Guard for malformed payloads
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  if (err instanceof SyntaxError && "body" in err) {
    return res.status(400).json({
      success: false,
      message: "Requisição rejeitada. Payload JSON malformado ou corrompido."
    });
  }
  next(err);
});

// Access monitoring logger
app.use(accessLogger);

// Rate limits
app.use("/api/", generalApiLimiter);
app.use("/api/route-ia", premiumHeavyIaLimiter);
app.use("/api/analyze-report", premiumHeavyIaLimiter);

// Bind modular controllers & routes
app.use("/api/auth", authRouter);
app.use("/api", fleetRouter);
app.use("/api", premiumRouter);
app.use("/api/analytics", analyticsRouter);

// Secure Error Fallback Logger
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error(`[SECURE SERVER ERROR] Path: ${req.path} | Error:`, {
    message: err?.message || "Internal Error",
    status: err?.status || 500,
    timestamp: new Date().toISOString()
  });

  res.status(err?.status || 500).json({
    success: false,
    message: "Ocorreu um erro interno de processamento seguro."
  });
});

// Serve frontend assets under Vite / Production build bundle
const startServer = async () => {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    
    app.get("*", (req, res) => {
      res.sendFile(path.join(process.cwd(), "index.html"));
    });

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`[SERVER] Fullstack Development server running on http://localhost:${PORT}`);
    });
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`[SERVER] Fullstack Production server running on port ${PORT}`);
    });
  }
};

startServer().catch((err) => {
  console.error("Critical error starting application server:", err);
});
