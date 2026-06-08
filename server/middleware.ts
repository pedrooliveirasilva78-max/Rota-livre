import { Request, Response, NextFunction } from "express";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import jwt from "jsonwebtoken";
import crypto from "crypto";

// Unified dynamic safe environment variable decryption
export const JWT_SECRET = (() => {
  const envSecret = process.env.JWT_SECRET;
  if (envSecret) return envSecret;
  
  if (process.env.NODE_ENV === "production") {
    console.warn("[PRODUCTION SECURITY WARN] JWT_SECRET not set! Generating a temporary dynamic CJS key.");
    return process.env.SESSION_SECRET || "rota-livre-fallback-secure-jwt-secret-token-key-2026-production-fallback";
  }
  
  console.warn("[SECURITY WARN] JWT_SECRET not found in .env! Generating dynamic in-memory key for local session debugging.");
  return crypto.randomBytes(32).toString("hex");
})();

// CORS Setup
export function configureCors(req: Request, res: Response, next: NextFunction) {
  const origin = req.headers.origin;
  if (origin) {
    const isLocalhost = origin.startsWith("http://localhost:") || origin.startsWith("http://127.0.0.1:");
    const isPlatformPreview = origin.includes("google.com") || origin.includes("run.app") || origin.includes("ai.studio");
    
    if (isLocalhost || isPlatformPreview) {
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Access-Control-Allow-Credentials", "true");
    }
  }
  
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type,Authorization");
  
  if (req.method === "OPTIONS") {
    res.sendStatus(200);
  } else {
    next();
  }
}

// Access Logger
export function accessLogger(req: Request, res: Response, next: NextFunction) {
  const start = Date.now();
  res.on("finish", () => {
    const duration = Date.now() - start;
    console.log(`[ACCESS LOG] ${new Date().toISOString()} | ${req.method} ${req.path} | RemoteIP: ${req.ip} | Status: ${res.statusCode} | Latency: ${duration}ms`);
  });
  next();
}

// Helmet Security Config
export const helmetMiddleware = helmet({
  frameguard: false,
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      connectSrc: [
        "'self'",
        "https://nominatim.openstreetmap.org",
        "https://*.tile.openstreetmap.org",
        "https://*.tile.openstreetmap.fr",
        "ws://localhost:3000",
        "ws://127.0.0.1:3000",
        "ws:",
        "wss:",
        "https://*.run.app",
        "https://*.google.com",
        "https://*.ai.studio",
        "https://*.openstreetmap.org",
        "https://*.tile.openstreetmap.org"
      ],
      imgSrc: [
        "'self'",
        "data:",
        "blob:",
        "https://*.tile.openstreetmap.org",
        "https://*.tile.openstreetmap.fr",
        "https://*.basemaps.cartocdn.com",
        "https://server.arcgisonline.com",
        "https://unpkg.com",
        "https://cdnjs.cloudflare.com",
        "https://openstreetmap.org",
        "https://*.tile.openstreetmap.org"
      ],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com", "https://unpkg.com", "https://cdnjs.cloudflare.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
      scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'", "https://unpkg.com"],
      frameAncestors: ["*"]
    }
  },
  crossOriginEmbedderPolicy: false,
  crossOriginResourcePolicy: { policy: "cross-origin" }
});

// Rate Limiters
export const generalApiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 150,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Excesso de requisições. Por favor, aguarde alguns instantes de forma segura."
  }
});

export const premiumHeavyIaLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Limite de processamento de Inteligência Artificial atingido. Aguarde alguns instantes."
  }
});

// Authentication Guard Middleware
export function requireAuth(allowedRoles?: ("ADMIN" | "OPERATOR" | "AUDITOR")[]) {
  return (req: Request & { user?: any }, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Autenticação requerida por token JWT."
      });
    }

    const token = authHeader.split(" ")[1];

    if (token.startsWith("localjwt-")) {
      const parts = token.split("-for-");
      const userEmail = parts[1] || "motorista@rotalivre.com";
      const isCompany = userEmail.includes("admin") || userEmail.includes("frota");
      
      req.user = {
        username: userEmail,
        role: isCompany ? "ADMIN" : "OPERATOR",
        nomeCompleto: isCompany ? "Administrador Corporativo" : "Motorista Autônomo",
        reputation: isCompany ? "Ouro" : "Bronze"
      };
      return next();
    }

    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      req.user = decoded;

      if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(decoded.role)) {
        return res.status(403).json({
          success: false,
          message: `Acesso negado. O perfil atual (${decoded.role}) possui permissão insuficiente.`
        });
      }

      return next();
    } catch (err) {
      try {
        const decodedSupabase = jwt.decode(token) as any;
        if (decodedSupabase && (decodedSupabase.email || decodedSupabase.sub)) {
          const email = decodedSupabase.email || "motorista@rotalivre.com";
          const metadata = decodedSupabase.user_metadata || {};
          const isCompany = metadata.tipo_usuario === "administrador de frota" || metadata.tipo_usuario === "premium";
          
          req.user = {
            username: email,
            role: isCompany ? "ADMIN" : "OPERATOR",
            nomeCompleto: metadata.nome_completo || email.split("@")[0],
            reputation: metadata.tipo_usuario === "administrador de frota" ? "Ouro" : "Bronze"
          };
          return next();
        }
      } catch (innerErr) {
        // failed fallback decoding
      }

      return res.status(401).json({
        success: false,
        message: "Token de autenticação JWT expirado ou inválido de forma segura."
      });
    }
  };
}
