---
name: WC2026 match data source
description: Where real FIFA World Cup 2026 schedule + results come from, and why API-Football was abandoned
---

# WC2026 real match data

The app's match schedule/results are synced from the public feed
`https://fixturedownload.com/feed/json/fifa-world-cup-2026` (104 matches: real
dates in UTC, venues, post-draw groups/teams, and live scores).

**Why not API-Football:** the free plan has NO access to season 2026 (only
2022–2024), so the original API-Football sync was dead. Do not resurrect it
without a paid plan.

**Feed shape:** `RoundNumber` 1–3 = group (72 matches), 4 = R32 (16), 5 = R16
(8), 6 = QF (4), 7 = SF (2), 8 = third_place (match 103) + final (match 104).
A match is "finished" when the feed has scores, "live" inside a ~3h kickoff
window, else "scheduled".

**Identity / preservation:** matches are keyed by a stable `match_number` unique
column (feed's `MatchNumber`), NOT by the volatile row id. Sync upserts by
match_number so match ids survive and user predictions stay attached. The sync
first deletes any legacy rows with `match_number IS NULL` (old fictional data),
but only AFTER a successful feed fetch, so a feed outage never wipes data.

**Why:** predictions.match_id has no FK; preservation is purely by keeping ids
stable across syncs.

**Production caveat:** the prod DB needs the `match_number` column + unique
constraint before the sync runs there. drizzle push needs a TTY, so apply on
prod via the database skill (push dev schema to prod) or a manual ALTER. Until
the column exists, prod sync will error.
