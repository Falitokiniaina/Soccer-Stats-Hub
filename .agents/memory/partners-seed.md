---
name: Partners seed & news sport filter
description: How example partners get into the DB and the sport-filter casing contract
---

## Partner seeding
Example partners are inserted by an idempotent startup seed in the api-server (runs only when the `partners` table is empty), not via a one-off DB script.
**Why:** so production gets the same example partners on deploy without a manual migration, while admins can still CRUD them afterward.
**How to apply:** to change the curated set, edit the seed list in the api-server lib; to force a re-seed, empty the table and restart. Logos live in the web artifact's `public/images/partners/` and are referenced as site-relative `/images/partners/<slug>.<ext>` (works because the web artifact is mounted at root). The seed bypasses the admin route's `z.string().url()` validation by inserting directly — relative paths are intentional.

## News sport-filter casing
Article `sport` values are stored lowercase (football, rugby, …) but the UI historically sent capitalized labels. Filtering must be case-insensitive on the backend, and the frontend category list must send lowercase keys.
**Why:** a case-sensitive `===` made every category return empty.
**How to apply:** keep category keys lowercase and matching the 12 real sports (air, athletics, basketball, combat, cycling, football, madagascar, river, rugby, tennis, volleyball, water); there is no "Africa" data. Labels are trilingual under i18n `news.cat.*`.
