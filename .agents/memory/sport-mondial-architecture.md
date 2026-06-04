---
name: Sport Pour Tous FIFA 2026 Architecture
description: Key architecture decisions, tech stack, and conventions for the multilingual sports platform
---

# Sport Pour Tous — FIFA 2026

## Tech Stack
- Frontend: React + Vite at `/` (artifact: `artifacts/sport-mondial`, port 23630)
- Backend: Express + Socket.io at port 8080 (artifact: `artifacts/api-server`)
- DB: PostgreSQL via Drizzle ORM (`@workspace/db`)
- Auth: Replit-managed Clerk (`@clerk/react` frontend, `@clerk/express` backend)
- i18n: i18next + react-i18next (fr default, en, mg)
- API client: Orval-generated hooks from `@workspace/api-client-react`

## Key Decisions
- **Wero payment**: phone +33753334545 stored as WERO_PHONE env var; mobile opens `wero://pay?phone=+33753334545` deep link
- **Socket.io path**: `/ws/socket.io` (WS at `/ws` prefix)
- **Seed script**: `artifacts/sport-mondial/node_modules/.bin/tsx lib/db/src/seed.ts` (tsx from sport-mondial's node_modules)
- **Rate limiter**: `app.set("trust proxy", 1)` required before express-rate-limit (Replit proxy sets X-Forwarded-For)
- **Clerk proxy**: clerkProxyMiddleware MUST be mounted before body parsers in app.ts
- **DB tables**: matches, predictions, sport_events, associations, sponsorships, blog_articles, donation_config, affiliate_clicks, users, news_sources, chat_messages

**Why:** Replit proxy sends X-Forwarded-For so trust proxy setting needed; Clerk proxy streams raw bytes so must precede json/urlencoded parsers.
**How to apply:** Always check these settings when adding new middleware to api-server/src/app.ts.
