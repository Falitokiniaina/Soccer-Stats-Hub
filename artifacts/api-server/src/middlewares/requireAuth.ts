import { type Request, type Response, type NextFunction } from "express";
import { getAuth as clerkGetAuth, clerkClient } from "@clerk/express";
import { db, usersTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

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

// Ensure the authenticated Clerk user exists in our local users table.
// Cheap path: existing user only gets lastLoginAt refreshed (no Clerk fetch).
// New user: fetch full profile from Clerk once, then insert.
async function ensureUserSynced(userId: string): Promise<void> {
  try {
    // Update-first: existing users cost a single round trip. If no row was
    // updated, the user is new and we fetch their profile from Clerk once.
    const updated = await db
      .update(usersTable)
      .set({ lastLoginAt: sql`now()` })
      .where(eq(usersTable.id, userId))
      .returning({ id: usersTable.id });

    if (updated.length > 0) return;

    const cu = await clerkClient.users.getUser(userId);
    const email =
      cu.primaryEmailAddress?.emailAddress ??
      cu.emailAddresses?.[0]?.emailAddress ??
      null;
    const fullName = [cu.firstName, cu.lastName].filter(Boolean).join(" ").trim();
    const displayName =
      fullName ||
      cu.username ||
      (email ? email.split("@")[0] : "") ||
      "Joueur";
    const provider = cu.externalAccounts?.[0]?.provider?.replace(/^oauth_/, "") ?? "email";

    await db
      .insert(usersTable)
      .values({
        id: userId,
        displayName,
        email,
        avatarUrl: cu.imageUrl ?? null,
        provider,
        lastLoginAt: sql`now()` as unknown as Date,
      })
      .onConflictDoNothing();
  } catch (err) {
    // Never block the request on a sync failure.
    console.error("ensureUserSynced failed", err);
  }
}

export async function requireAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  const auth = getAuth(req);
  if (!auth?.userId) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }
  await ensureUserSynced(auth.userId);
  next();
}

export async function requireAdmin(req: Request, res: Response, next: NextFunction): Promise<void> {
  const auth = getAuth(req);
  if (!auth?.userId) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }

  // Sync first, so even a not-yet-authorized user who reaches an admin route is
  // recorded in the users table (needed to bootstrap the first admin id).
  await ensureUserSynced(auth.userId);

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
