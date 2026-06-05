---
name: Service worker blank-page hazard (sport-mondial web)
description: Why the web SPA must not ship a cache-first service worker, and how the blank page was healed.
---

# Service worker caused production blank page ("page blanche")

The web app (`artifacts/sport-mondial`) shipped a service worker that served
navigations/HTML **cache-first**. After every redeploy the hashed asset
filenames change, but returning visitors got the stale cached `index.html`
pointing at old `/assets/index-*.js` that 404 → blank white screen. Fresh
visitors / incognito (no SW) always rendered fine, which is the tell.

**Rule:** Do NOT ship a cache-first service worker for this SPA. If a SW is ever
reintroduced, it must be **network-first for navigations/HTML** and only
long-cache immutable hashed assets.

**Why:** cache-first on the app shell strands users on a dead build; the symptom
is an intermittent blank page that you cannot reproduce with a fresh fetch.

**How to heal already-affected clients:** ship a *self-destructing* `sw.js`
(skipWaiting on install; on activate clear all Cache Storage, `unregister()`,
then `clients.navigate(url)` to reload). Browsers re-check `/sw.js` on
navigation, so the new script takes over and purges the stale cache. Also have
`main.tsx` unregister any existing registration on load. Recovery is usually one
refresh but not guaranteed-instant (depends on browser SW update timing).
