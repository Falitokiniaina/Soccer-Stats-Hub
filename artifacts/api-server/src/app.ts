import express, { type Express } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { clerkMiddleware } from "@clerk/express";
import { publishableKeyFromHost } from "@clerk/shared/keys";
import {
  CLERK_PROXY_PATH,
  clerkProxyMiddleware,
  getClerkProxyHost,
} from "./middlewares/clerkProxyMiddleware";
import router from "./routes";
import { csrfProtection } from "./middlewares/csrf";
import { logger } from "./lib/logger";

const app: Express = express();

app.set("trust proxy", 1);
app.use(helmet({ crossOriginEmbedderPolicy: false, contentSecurityPolicy: false }));

// Clerk proxy must be mounted BEFORE body parsers (streams raw bytes)
app.use(CLERK_PROXY_PATH, clerkProxyMiddleware());

// CORS: lock to trusted origins (Replit dev domain + optional ALLOWED_ORIGINS override)
const buildAllowedOrigins = (): string[] => {
  const origins: string[] = [];
  const replitDomains = process.env.REPLIT_DOMAINS ?? "";
  for (const d of replitDomains.split(",").map((s) => s.trim()).filter(Boolean)) {
    origins.push(`https://${d}`);
  }
  const extra = process.env.ALLOWED_ORIGINS ?? "";
  for (const o of extra.split(",").map((s) => s.trim()).filter(Boolean)) {
    origins.push(o);
  }
  if (process.env.NODE_ENV !== "production") {
    origins.push("http://localhost:23630", "http://localhost:3000", "http://localhost:5173");
  }
  return origins;
};
const allowedOrigins = buildAllowedOrigins();
const isReplitDevOrigin = (origin: string) =>
  /^https:\/\/[a-z0-9-]+(\.expo)?\.picard\.replit\.dev$/.test(origin) ||
  /^https:\/\/[a-z0-9-]+\.replit\.dev$/.test(origin);
app.use(cors({
  origin: (origin, cb) => {
    if (!origin) return cb(null, true);
    if (allowedOrigins.includes(origin)) return cb(null, true);
    if (process.env.NODE_ENV !== "production" && isReplitDevOrigin(origin)) return cb(null, true);
    cb(new Error(`CORS: origin '${origin}' not allowed`));
  },
  credentials: true,
}));

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return { id: req.id, method: req.method, url: req.url?.split("?")[0] };
      },
      res(res) {
        return { statusCode: res.statusCode };
      },
    },
  }),
);

// Rate limiting
app.use("/api", rateLimit({
  windowMs: 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => req.path === "/healthz",
}));

app.use("/api/predictions", rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
}));

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

// Resolve publishable key from host (supports multiple Clerk domains)
app.use(
  clerkMiddleware((req) => ({
    publishableKey: publishableKeyFromHost(
      getClerkProxyHost(req) ?? "",
      process.env.CLERK_PUBLISHABLE_KEY,
    ),
  })),
);

// CSRF protection: validates Origin/Referer on mutating requests
app.use("/api", csrfProtection(allowedOrigins));

app.use("/api", router);

export default app;
