---
name: ui-landing
description: Build or rebuild a marketing landing page, homepage, launch page or waitlist page with a clear hero, real proof, outcome-led features and one primary action, written from the product's real facts and verified. Use when the user asks for a landing page, homepage, hero section, marketing site, product page, launch page or waitlist, or says the homepage looks generic.
---

# ui-landing

A landing page answers four questions in order: what is it, who is it for, why believe it, what do I do now. Every section exists to answer one of them, and every claim traces to a fact. Generated landing pages fail the same way: a violet gradient hero, a vague headline, six identical icon cards and a "Get started" button. This skill builds the opposite.

## Gather first

1. Read `design.md`. Missing → run /ui-profile.
2. **Collect the facts.** From the README, package description, docs, pricing and the user's message, write down:
   - product name and the one-sentence job: "X helps Y do Z"
   - the 3 strongest specifics: numbers, integrations, speeds, formats, prices, limits
   - real proof the user has: customer logos they own the right to show, metrics, quotes with names
   - the primary action and its URL (sign up, install command, book a demo)
   If you cannot find the one-sentence job, ask for it. It is the only question worth asking.
3. Real product visuals: screenshots, a live component, a short screen recording. If none exist, build a faithful slice of the real UI (an actual table, form or card) rather than an abstract illustration.
4. Reuse existing components (button, card, nav) from design.md `components`.

## 1. Section order

Use the sections the facts can fill. Drop any section you would have to fill with filler.

| # | Section | Requirements |
|---|---|---|
| 1 | Nav | Logo, 3 to 5 links, one primary button. Sticky only if the page is longer than 3 viewports. Phones: a 44 px menu button opening a sheet |
| 2 | Hero | H1 states the outcome in 4 to 10 words with a concrete noun. Subline adds who and how in under 25 words. One primary CTA, one optional secondary. A real product visual |
| 3 | Proof strip | Only real proof: logos the user provided, a real metric, a quote with a name and role. No proof → skip the section |
| 4 | How it works | 3 steps at most, each a verb phrase plus one line, with the product at each step when screenshots exist |
| 5 | Features | Grouped by outcome, not by internal module. One large feature with a visual, then 2 to 4 smaller ones. Never 6 identical icon cards |
| 6 | Specifics | What earns trust: integrations, performance numbers, security facts, a pricing preview, a code sample for developer tools |
| 7 | FAQ | 4 to 6 real objections: price, data, switching cost, support. `<details>` disclosures, left-aligned |
| 8 | Final CTA | The primary action again with one line of reassurance (trial length, no card, open source) |
| 9 | Footer | Product, company and legal links; small text still ≥ 4.5:1 |

## 2. The hero

```html
<section class="hero">
  <div class="hero-copy">
    <p class="eyebrow">Invoicing for small teams</p>
    <h1>Get paid two days after you invoice.</h1>
    <p class="lede">Northbill sends the invoice with a card link, reminds the customer when it is late,
      and pays out to your bank in two business days.</p>
    <div class="actions">
      <a class="btn btn-primary" href="/signup">Send your first invoice</a>
      <a class="btn" href="/demo">See a sample invoice</a>
    </div>
    <p class="fineprint">Free for your first 10 invoices. No card needed.</p>
  </div>
  <img src="/product/invoices.png" alt="The invoice list with paid and overdue invoices"
       width="1280" height="800" fetchpriority="high" decoding="async">
</section>
```

- Left-align the hero when a product visual sits beside it. Center only a short text-only hero.
- H1 uses the top of the type scale; body uses the base size. That leaves room for four more sizes at most.
- The hero image is the largest thing on the page, so it decides how fast the page feels: `fetchpriority="high"`, explicit `width` and `height`, a modern format (AVIF or WebP), under 200 KB at 1280 px wide. Never lazy-load it.
- Below-the-fold images: `loading="lazy"`, `decoding="async"`, width and height always.

## 3. Layout rules

- Container from design.md `containerMax` (1120 to 1240 px); text columns 60ch at most.
- Section padding: the two largest spacing steps (64 and 96 px); one step less on phones.
- Feature grids: `repeat(auto-fit, minmax(min(100%, 280px), 1fr))`, never a fixed three columns.
- Alternate visual weight: a large feature, then a row of small ones, then a specifics block. Rhythm keeps people scrolling; sameness stops them.

## 4. Copy rules

- Write from the facts list; every claim must trace to a fact.
- Headlines: no colons, no question marks, no blocklist words (`unlock`, `seamless`, `supercharge`, `revolutionize`, `next-generation`).
- Buttons name the action: "Start free trial", "Get the CLI", "Book a demo". Never "Learn more" as a primary.
- Numbers beat adjectives: "Deploys in 9 seconds" beats `Lightning-fast deploys`.
- Testimonials need a name, role and company. An unattributed quote is filler.

## 5. Motion

At most two moments: the hero visual entering (opacity and a short rise, 240 ms) and one interaction demo. No scroll-triggered fade on every section; see /ui-scroll-motion for when scroll motion earns its place. Everything stops under reduced motion.

## 6. Procedure

1. Facts list, then the section plan: which sections the facts can fill.
2. Hero first: write the H1 and subline, pick the visual, set the primary action.
3. Build sections top to bottom with existing components.
4. Copy pass against the rules in section 4 (or run /ui-copy).
5. /ui-verify at 375, 768 and 1440; /ui-layout-shift if the page has a large hero image or late banners.

## Traps

| Trap | Why it fails | Do instead |
|---|---|---|
| Violet-to-blue gradient hero, gradient headline text | Reads as generated; verify flags both | Plain background; contrast through type and the product visual |
| Six identical icon cards | Nothing stands out; reads as a template | One large feature, then a few small ones |
| Abstract 3D blob as the visual | Shows nothing about the product | A real screenshot or a live slice of the UI |
| Fake logos and invented metrics | Destroys trust when noticed | Skip proof until it is real |
| `loading="lazy"` on the hero image | Delays the largest paint | `fetchpriority="high"` |
| Two equally strong CTAs | Splits attention | One primary, one quiet secondary |

## Must pass before done

1. /ui-verify passes on the landing route (17 checks, judge).
2. Judge hierarchy score at 1440 is 5: the H1 and primary CTA are unmistakably first.
3. Layout shift under 0.1 on slow 4G (verify's throttled pass).
4. You can point to a fact for every claim on the page.

## Hand off

- /ui-copy for the words, /ui-scroll-motion for any scroll effects.
- /ui-pricing when the page includes plans.
- /ui-layout-shift when the hero image or banners load late.

Worked example with the measured before and after, the changes and the code diff: `references/example.md`.
