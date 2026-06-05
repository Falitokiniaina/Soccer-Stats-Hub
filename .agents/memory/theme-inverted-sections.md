---
name: Theme-inverted sections (bg-foreground)
description: Why hardcoded text-white breaks in dark mode inside sport-mondial's bg-foreground sections, and what to use instead
---

In sport-mondial (web), heroes, the footer, the donation CTA band, the predictions
leaderboard sidebar, and similar surfaces use the pattern `bg-foreground text-background`.
This is a deliberate per-theme inversion:
- light theme: `--foreground` is dark → section bg is dark, `text-background` (off-white) is light → readable.
- dark theme: `--foreground` is light cream → section bg is LIGHT, so `text-background` (dark) is dark → readable.

**Rule:** never hardcode `text-white` / `border-white` / `bg-white` inside a `bg-foreground`
section — in dark mode the section turns cream and white text/borders vanish (this was the
"texte blanc sur fond trop clair" bug). Use the `*-background` tokens so they invert with the theme.

`text-white` is only correct on:
- fixed colored backgrounds that are dark in both themes: `bg-secondary`/`bg-primary` buttons,
  `bg-amber-700` medals, the Clerk modal (dark), social hover states (`hover:bg-[#25D366]` etc.).
- text overlaid on a full photo that has its own dark gradient overlay (e.g. home hero,
  `from-black/80` captions).

Admin pages are the opposite case: they sit on normal `bg-card` / `bg-background` surfaces
(light in light mode), so `text-white` there is invisible in light mode — use `text-foreground`.

**How to apply:** when adding text to a section, check the section wrapper's bg. `bg-foreground`
→ use `text-background`. Normal `bg-card`/`bg-background`/page → use `text-foreground`. Colored/photo
bg → `text-white` is fine.
