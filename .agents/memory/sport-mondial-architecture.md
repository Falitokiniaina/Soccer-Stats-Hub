---
name: Sport Pour Tous FIFA 2026 Architecture
description: Durable architectural decisions and non-obvious conventions for the multilingual sports platform
---

# Sport Pour Tous — FIFA 2026: Durable Decisions

## Non-obvious framework choices
- Router: `wouter` (NOT react-router-dom). All `<Link>` and `useLocation` come from `wouter`.
- Clerk package on frontend: `@clerk/react` (NOT `@clerk/clerk-react`). Available hooks: `useUser`, `useClerk`, `useAuth`, `Show`.
- API client hooks: Orval-generated from `@workspace/api-client-react`; leaderboard entry shape has `totalPredictions`, `correctPredictions`, `totalPoints`, `accuracy` (0–1 float), `rank`, `displayName`.

## Middleware ordering (critical, breaks silently if wrong)
- Clerk proxy middleware MUST be mounted before body parsers (`json`, `urlencoded`) in api-server — it streams raw bytes.
- `app.set("trust proxy", 1)` MUST precede express-rate-limit — Replit proxy injects X-Forwarded-For.

**Why:** Replit runs behind a reverse proxy; Clerk proxy needs raw byte access before body is consumed.
**How to apply:** When adding new middleware to api-server/src/app.ts, always check insertion order relative to clerkProxy and body parsers.

## Security invariant
- `requireAdmin` is strict in ALL environments. `ALLOW_ALL_ADMINS_IN_DEV=true` must be set explicitly to bypass. Without `ADMIN_CLERK_USER_IDS`, all requests return 403.

## Socket.io path
- `/ws/socket.io` — both server and client must use this path prefix consistently.
