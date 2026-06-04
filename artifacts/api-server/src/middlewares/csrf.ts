import { type Request, type Response, type NextFunction } from "express";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

/**
 * CSRF protection via Origin/Referer validation for state-changing requests.
 * Clerk uses JWT session tokens in HTTP-only cookies, so we must prevent
 * cross-origin requests from triggering mutations.
 */
export function csrfProtection(allowedOrigins: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (SAFE_METHODS.has(req.method)) {
      next();
      return;
    }

    const origin = req.headers["origin"] as string | undefined;
    const referer = req.headers["referer"] as string | undefined;

    // Prefer Origin header (most reliable for CSRF checks)
    const sourceOrigin = origin ?? (referer ? extractOrigin(referer) : undefined);

    // Allow server-to-server calls (no origin) from non-browser clients
    // (e.g. curl, admin scripts). The requireAdmin/requireAuth middleware
    // already gates privileged routes.
    if (!sourceOrigin) {
      next();
      return;
    }

    if (allowedOrigins.includes(sourceOrigin)) {
      next();
      return;
    }

    res.status(403).json({ error: "CSRF: request origin not allowed" });
  };
}

function extractOrigin(url: string): string | undefined {
  try {
    const { origin } = new URL(url);
    return origin === "null" ? undefined : origin;
  } catch {
    return undefined;
  }
}
