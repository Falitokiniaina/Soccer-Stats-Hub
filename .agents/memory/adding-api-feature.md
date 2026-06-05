---
name: Adding a new API-backed feature end-to-end
description: The ordered steps + non-obvious gotchas for adding a new DB-backed feature to this monorepo
---

# Adding a new API-backed feature (DB → API → web)

Ordered steps that must all happen for a new feature to work end-to-end:

1. DB: add `lib/db/src/schema/<name>.ts`, export it from `lib/db/src/schema/index.ts`, then run `pnpm --filter @workspace/db run push`.
2. API: add `artifacts/api-server/src/routes/<name>.ts` AND mount it in `artifacts/api-server/src/routes/index.ts` (import + `router.use`).
3. OpenAPI: add paths + component schemas in `lib/api-spec/openapi.yaml`, and add the operation's tag to the top-level `tags:` list (header, ~line 9). Then `pnpm --filter @workspace/api-spec run codegen` to regenerate orval hooks in `@workspace/api-client-react`.
4. Web: import generated hooks, wire routes/nav.

**Gotcha — api-server does NOT hot-reload new route files reliably:** after adding/mounting a new route file, the running api-server keeps returning 404 for the new paths. You MUST restart the `artifacts/api-server: API Server` workflow for new routes to register. Existing-file edits do hot-reload; brand-new route files do not.

**Why:** the dev watcher picks up edits to already-imported modules but not newly-added route modules until the process restarts.

**How to test from the sandbox shell:** curl must use the full scheme — `curl https://$REPLIT_DEV_DOMAIN/api/...`. Without `https://` curl exits with code 7 (connection refused).

Admin endpoints in this app are protected with `requireAdmin` middleware; the OpenAPI spec does NOT annotate `security:` on them (existing convention — match it, don't add per-endpoint security blocks).
