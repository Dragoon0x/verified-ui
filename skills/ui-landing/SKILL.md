---
name: ui-landing
description: Build or rebuild a marketing landing page, homepage, launch page or waitlist page that converts and passes verification. Use when the user asks for a landing page, homepage, hero section, marketing site, product page, launch page or waitlist.
---

# ui-landing

A landing page answers four questions in order: what is it, who is it for, why believe it, what do I do now. Every section exists to answer one of them.

## Gather first

1. Read `design.md`. Missing → run /ui-profile.
2. Collect the facts. From README, package description, existing pages and the user's message, write down: product name, one-sentence job ("X helps Y do Z"), the 3 strongest specifics (numbers, integrations, speeds, formats), the primary action and its URL. If you cannot find the one-sentence job, ask the user for it. It is the only question worth asking.
3. Reuse existing components (button, card, nav) from design.md `components`.

## Section order

Use the sections the facts can fill. Drop any section you would have to fill with filler.

| # | Section | Requirements |
|---|---|---|
| 1 | Nav | Logo, 3 to 5 links max, one primary button. Sticky only if the page is longer than 3 viewports. Mobile: menu button ≥ 44 px, sheet menu. |
| 2 | Hero | H1 states the outcome in 4 to 10 words using a concrete noun. Subline adds the who and how in under 25 words. One primary CTA, one optional secondary (text or outline). Product visual: a real screenshot or a live component, never an abstract blob. |
| 3 | Proof strip | Only real proof: customer logos the user provided, a real metric, a real quote with a name. No proof available → skip this section. |
| 4 | How it works | 3 steps max, each a verb phrase plus one line. Show the product at each step if screenshots exist. |
| 5 | Features | Group by user outcome, not by internal module. Vary the layout: one large feature with a visual, then 2 to 4 smaller ones. Never 6 identical icon cards. |
| 6 | Specifics | The detail that earns trust: integrations list, performance numbers, security facts, pricing preview, code sample for dev tools. |
| 7 | FAQ | 4 to 6 real objections: price, data, switching cost, support. Use a disclosure component, left-aligned. |
| 8 | Final CTA | Repeat the primary action with one line of reassurance (trial length, no card, open source). |
| 9 | Footer | Product, company, legal links. Small text still ≥ 4.5:1 contrast. |

## Layout rules

- Container max width from design.md `containerMax` (1120 to 1240). Text columns max 60ch.
- Section vertical padding: largest two spacing steps (for example 64 / 96 px). Mobile: one step down.
- Hero H1 uses the top of the type scale. Body uses the base size. That leaves room for at most 4 more sizes.
- Left-align the hero when there is a product visual beside it. Center only when the hero is text-only and short.
- Images: explicit width and height or `aspect-ratio`, `loading="lazy"` below the fold, hero image `fetchpriority="high"`.

## Copy rules

- Write from the facts list. Every claim must be traceable to a fact.
- Headlines: no colons, no question marks, no blocklist words.
- Buttons name the action: "Start free trial", "Get the CLI", "Book a demo". Never "Learn more" as a primary.
- Numbers beat adjectives. "Deploys in 9 seconds" beats "Lightning-fast deploys".

## Motion

At most two moments: the hero visual entering, and one interaction demo. Use /ui-motion. No scroll-triggered fade on every section.

## Done when

1. /ui-verify returns PASS on the landing route.
2. The judge's hierarchy score for the 1440 screenshot is 5: the H1 and primary CTA are unmistakably first.
3. You can point to a fact for every claim on the page.
