---
name: Tailwind v4 custom-utility precedence
description: Why a plain utility class fails to override a custom @layer utilities class in this repo, and how to force it
---

In the sport-mondial web app (Tailwind v4, `@import "tailwindcss"` in src/index.css), custom utility classes are defined in an `@layer utilities { ... }` block that appears AFTER the `@import "tailwindcss"` line.

**Rule:** A plain generated utility (e.g. `lg:pl-16`) will NOT override a property set inside a custom utility class (e.g. `.container-responsive` which `@apply`s `lg:px-8`). Both live in the utilities cascade layer with equal specificity, and the custom class is later in source order, so it wins.

**Why:** Tailwind injects generated utilities at the `@import "tailwindcss"` location (top of file); the hand-written `@layer utilities` block is further down, so it cascades last.

**How to apply:** To override a custom utility's property, use the v4 important modifier suffix, e.g. `lg:pl-16!`. This was needed to add a left gutter on container-responsive so big hero titles clear the fixed left FloatingShareBar (`hidden lg:flex`, ~48px wide) at the 1280px edge case.
