import { type Request, type Response, type NextFunction } from "express";
import { getAuth as clerkGetAuth } from "@clerk/express";

interface ClerkAuth {
  userId: string | null;
  sessionClaims?: Record<string, unknown>;
}

function getAuth(req: Request): ClerkAuth | null {
  try {
    const auth = clerkGetAuth(req);
    return { userId: auth.userId ?? null, sessionClaims: auth.sessionClaims as Record<string, unknown> | undefined };
  } catch {
    return null;
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const auth = getAuth(req);
  if (!auth?.userId) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }
  next();
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  // TEMP DEBUG: log the Clerk session the API sees, to capture the admin's user ID
  const debugAuth = getAuth(req);
  const cookieHeader = (req.headers.cookie ?? "") as string;
  const cookieNames = cookieHeader
    ? cookieHeader.split(";").map((c) => c.split("=")[0].trim()).filter(Boolean)
    : [];
  console.log("[ADMIN-DEBUG] clerk userId =", debugAuth?.userId ?? "(none — session not recognized)");
  console.log("[ADMIN-DEBUG] cookie names =", JSON.stringify(cookieNames));
  console.log("[ADMIN-DEBUG] host =", req.headers.host, "| x-forwarded-host =", req.headers["x-forwarded-host"]);

  // In development, ALLOW_ALL_ADMINS_IN_DEV bypasses both auth and admin-ID checks
  const devOverride = process.env.NODE_ENV !== "production" && process.env.ALLOW_ALL_ADMINS_IN_DEV === "true";
  if (devOverride) {
    next();
    return;
  }

  const auth = getAuth(req);
  if (!auth?.userId) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }

  const adminIds = (process.env.ADMIN_CLERK_USER_IDS ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  if (adminIds.length === 0 || !adminIds.includes(auth.userId)) {
    res.status(403).json({ error: "Admin access required" });
    return;
  }

  next();
}

export function getClerkUserId(req: Request): string | null {
  return getAuth(req)?.userId ?? null;
}

export function getClerkDisplayName(req: Request): string {
  const claims = (getAuth(req)?.sessionClaims ?? {}) as Record<string, unknown>;
  if (typeof claims["name"] === "string" && claims["name"]) return claims["name"];
  if (typeof claims["email"] === "string" && claims["email"]) {
    return (claims["email"] as string).split("@")[0];
  }
  return "Joueur";
}
