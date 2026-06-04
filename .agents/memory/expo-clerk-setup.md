---
name: Expo Mobile Clerk Setup
description: Clerk integration quirks for the Expo mobile app — version pins, dev script env var, token cache implementation
---

# Expo Clerk Setup (SDK 54)

## Version Pins (SDK 54)
Must pin these exact ranges or Metro bundling fails:
- `expo-auth-session@~7.0.10`
- `expo-secure-store@~15.0.8`
- `expo-web-browser@~15.0.10`
- `expo-crypto@~15.0.8`

**Why:** `@clerk/clerk-expo` peer deps pull in these packages; installing without pins resolves to SDK 56+ versions that are incompatible.

## Dev Script — Clerk Key Injection
The `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY` must be prepended to the dev script in `package.json`:
```json
"dev": "EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=$CLERK_PUBLISHABLE_KEY ..."
```
**Why:** `EXPO_PUBLIC_*` vars are baked into the JS bundle at build time. The `CLERK_PUBLISHABLE_KEY` secret is available in the shell but not auto-forwarded to Expo's bundler.

## Token Cache — Custom Implementation
Do NOT import `@clerk/clerk-expo/token-cache` — it imports `expo-secure-store` directly and fails web bundling when SecureStore isn't shimmed.
Instead, implement a manual token cache using `import * as SecureStore from "expo-secure-store"` with try/catch wrappers.

## CORS — Expo Dev Domain
The Expo dev web preview uses `*.expo.picard.replit.dev` which differs from the normal Replit dev domain. The API server CORS allowlist must include a regex pattern:
```
/^https:\/\/[a-z0-9-]+(\.expo)?\.picard\.replit\.dev$/
```
Only apply this in `NODE_ENV !== "production"`.
