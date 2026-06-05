---
name: Clerk @clerk/express auth extraction
description: How to read the authenticated user on the API server, and the cold-reload 401 race on the web
---

# Reading auth in @clerk/express (API server)

In `@clerk/express` v2.x, `req.auth` is a **function** (`(opts?) => SignedInAuthObject | SignedOutAuthObject`), NOT a plain object. Reading `(req as any).auth?.userId` always yields `undefined`, so every request looks signed-out even when the session cookie is valid and present.

**Rule:** always extract the user via the official helper:
```ts
import { getAuth } from "@clerk/express";
const { userId, sessionClaims } = getAuth(req);
```

**Why:** this exact mistake silently broke admin auth and was masked by a dev bypass for a long time — cookies arrived fine, keys were correct, SDK was latest, yet `userId` was always null purely because `req.auth` was treated as an object.

**How to apply:** any new middleware/handler that needs the Clerk user must call `getAuth(req)`. Do not read `req.auth` directly.

# Diagnosing "session not recognized" order of checks

When the API returns 401 for a signed-in user, check in this order before touching keys:
1. Are Clerk cookies (`__session`, `__client_uat`, `__clerk_db_jwt`) actually reaching the API? (log `req.headers.cookie`)
2. Is auth read via `getAuth(req)` and not `req.auth`?
3. Only then consider key/instance mismatch (`setupClerkWhitelabelAuth()` is idempotent and re-syncs CLERK_SECRET_KEY / CLERK_PUBLISHABLE_KEY / VITE_CLERK_PUBLISHABLE_KEY).

This project uses Replit-managed Clerk (`checkClerkManagementStatus()` → managed). Do NOT run generic external-Clerk CLI guides — they point at a different appId and break the setup.

# Cold-reload transient 401 on the web (cookie auth)

With cookie-based Clerk auth, an admin/auth-gated fetch fired immediately on a cold page reload can get a transient **401** because the `__session` cookie is still being refreshed, even though `useAuth().isSignedIn` is already true. A **403** is a real "authenticated but not authorized" verdict.

**Rule:** gate logic must distinguish them — retry a few times on 401, conclude "forbidden" only on 403. Treating any non-ok as forbidden flashes a false "Accès refusé" to legitimate admins on reload.

**Admin authorization model:** `requireAdmin` checks `getAuth(req).userId` against the comma-separated secret `ADMIN_CLERK_USER_IDS`. That secret must contain the admin's Clerk user id (`user_...`). Secrets can't be set by the agent — request from the user.

# Dev vs Prod Clerk instances have SEPARATE user stores

Replit-managed Clerk auto-swaps `pk_test`/`sk_test` → live keys on publish, but Production is an **isolated environment with its own user store**. The same human gets a **different `user_...` id** in dev vs prod.

**Consequence:** `ADMIN_CLERK_USER_IDS` populated with a dev user id will NOT grant admin on the published site. After first login to the live site, get the user's **production** Clerk id and update the secret (it serves both environments, comma-separated). Symptom of forgetting: admin works in dev, returns 403 in prod for the same person.

# Lazy user sync into local DB (no webhook)

There is no Clerk webhook syncing users into the local `users` table. Users are synced **lazily** inside `requireAuth`/`requireAdmin` via `ensureUserSynced(userId)`: update-first (refreshes `lastLoginAt`, single round trip for existing users); if no row updated, fetch the profile from `clerkClient.users.getUser()` once and `insert(...).onConflictDoNothing()`. Wrapped in try/catch so a sync failure never blocks the request.

**Why:** before this, nothing ever inserted into `users`, so the table stayed empty after login → admin dashboard showed 0 users and `/user/profile` 404'd. **How to apply:** any code that assumes a `users` row exists for an authed user is safe only on endpoints behind `requireAuth`/`requireAdmin`; predictions have no FK to `users`, so they can exist without a user row.

# Source the user's display name from the local users table, NOT session claims

`getClerkDisplayName(req)` reads `sessionClaims.name`/`.email` from the Clerk session token, which are **usually absent**, so it falls back to the literal `"Joueur"`. Persisting that to a snapshot column (e.g. `predictions.userDisplayName`) makes every row show "Joueur".

**Rule:** for any user-facing name, read `usersTable.displayName` by `userId` (kept fresh by `ensureUserSynced`); use `getClerkDisplayName` only as a last-resort fallback. For lists/leaderboards, LEFT JOIN `users` and `COALESCE(users.displayName, <stored>)` so legacy snapshot rows are corrected live. When aggregating per user, group by `userId` (+ `users.displayName`) and wrap the stored snapshot in `MAX(...)` — never group by the snapshot column or one user splits into multiple rows.
