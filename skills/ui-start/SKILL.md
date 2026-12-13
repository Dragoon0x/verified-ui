---
name: ui-start
description: Entry point for any UI request. Reads the project, loads the design profile and routes to the smallest set of the 47 Verified UI skills, ending in verification. Use when the user asks to build, design, redesign, improve, animate, polish, review or fix any screen, page, component, flow or motion and no other ui- skill was named.
---

# ui-start

Route first, build second, verify last. Every route ends in /ui-verify.

The job of this skill is judgment about *which* skills run and in what order. A wrong route costs more than a slow one: a pricing page built through /ui-landing gets a hero and no plan comparison; a janky drawer sent to /ui-motion gets new animations instead of fixed ones. Pick deliberately, say the plan in one line, then go.

## 1. Read the project (silently, under 60 seconds)

1. `design.md` at the project root, including its House rules and Gaps. If it is missing, run /ui-profile before anything else. No skill builds without it.
2. `package.json` for the stack: framework, Tailwind version, motion library, component kit, icon set.
3. The router (`app/`, `pages/`, `src/routes/`) to learn which routes exist, and `components/ui/` to learn what already exists. Reuse beats rewrite.
4. Product context: README, package description, landing copy, page titles, seed data. Real copy comes from here. If there is no context at all, ask one question: what the product does and for whom.
5. The current state of the screen in question, if it exists: open the file and, when a dev server is running, look at it at 375 and 1440 px.

## 2. Classify the request

Read the request for three things:

| Signal | Examples | What it means |
|---|---|---|
| **Object** | pricing page, drawer, table, toast, the whole app | Which build or pattern skill is primary |
| **Verb** | build, fix, polish, animate, review, check, remember | New work, repair, motion, critique or memory |
| **Complaint** | jumps, janky, feels dead, too much motion, breaks with real data | A specific diagnostic skill beats a general one |

Complaints win. "The drawer jumps when I let go" is a gesture and spring problem (/ui-gestures, /ui-springs), not a request for a new drawer. "The page jumps while it loads" is /ui-layout-shift, not /ui-motion.

## 3. Pick the skills

Choose exactly one primary skill. Add secondaries only when the request clearly spans them. Most requests need one primary, at most two secondaries, then /ui-verify.

### Build screens
| The user wants | Primary | Typical secondaries |
|---|---|---|
| Marketing page, homepage, launch, waitlist | /ui-landing | /ui-copy, /ui-scroll-motion |
| App home, analytics, admin overview | /ui-dashboard | /ui-charts, /ui-tables |
| Signup flow, setup wizard, first run | /ui-onboarding | /ui-forms |
| Plans, billing, upgrade | /ui-pricing | /ui-number-motion |
| Account, team, preferences | /ui-settings | /ui-forms |
| Any form, checkout, validation | /ui-forms | /ui-copy |
| Record lists, data grid | /ui-tables | /ui-empty-states |
| Blank, loading, error screens | /ui-empty-states | /ui-loading-motion |
| Login, sign up, reset, 2FA | /ui-auth | /ui-forms |

### Patterns
| The user wants | Primary |
|---|---|
| Navbar, sidebar, tab bar, mobile menu | /ui-navigation |
| ⌘K palette, quick switcher | /ui-command-menu |
| Search page, filters, typeahead | /ui-search |
| Charts, graphs, data viz | /ui-charts |

### Motion
| The user wants | Primary |
|---|---|
| General animation, Kinetiq components | /ui-motion |
| Button, toggle, hover, press feedback | /ui-micro |
| Springs, physics, interruptible motion | /ui-springs |
| Drag, swipe, pinch, pull | /ui-gestures |
| Bottom sheet, drawer, side panel | /ui-sheets |
| Modal, popover, menu, tooltip | /ui-dialogs |
| Toasts, snackbars, undo | /ui-toasts |
| Route and view transitions | /ui-page-transitions |
| Morphs, expanding cards, tab indicators | /ui-shared-layout |
| Add, remove, reorder, filter animations | /ui-list-motion |
| Scroll reveals, progress, parallax | /ui-scroll-motion |
| Skeletons, spinners, optimistic UI | /ui-loading-motion |
| Counters, tickers, animated stats | /ui-number-motion |
| Headline reveals, text swaps, streaming text | /ui-text-motion |
| Many things animating together | /ui-choreography |
| Review all animations, too much motion | /ui-motion-audit |
| Janky, dropped frames | /ui-motion-perf |
| Motion sensitivity, reduced motion | /ui-reduced-motion |
| Expo or React Native motion | /ui-expo-motion |

### Foundations
| The user wants | Primary |
|---|---|
| Fonts, type scale | /ui-typography |
| Palette, tokens, contrast | /ui-color |
| Spacing, grid, alignment, responsive | /ui-layout |
| Dark theme, theme toggle | /ui-dark-mode |
| Icon set, icon buttons | /ui-icons |
| Button labels, errors, microcopy | /ui-copy |
| Keyboard, screen readers, WCAG | /ui-a11y |

### Quality
| The user wants | Primary |
|---|---|
| Check, score, QA | /ui-verify |
| Ready to merge, ship it | /ui-ship |
| Edge cases, real data, break it | /ui-stress |
| Page jumps while loading, CLS, content moves before a tap | /ui-layout-shift |
| Design review, feedback, rate this | /ui-critique |
| "Always do X", "remember this", a repeated correction | /ui-learn |
| Set up or refresh the design system | /ui-profile |

## 4. Route the hard cases

| Request | Route | Why |
|---|---|---|
| "Make it look better" | /ui-critique → fixes through the skills it names → /ui-verify | Find what is wrong before changing anything |
| "Build the app" (whole product) | Workflow: New product UI | Too big for one skill; run the sequence |
| "Add animations" (no target) | /ui-motion-audit first, then /ui-motion | Decide what deserves motion before adding any |
| "It's slow" on a page with motion | /ui-motion-perf; on a page that loads late, /ui-layout-shift and /ui-loading-motion | Frame drops and late content are different problems |
| "Make it accessible" | /ui-a11y, then /ui-verify | The engine measures what can be measured; /ui-a11y covers the rest |
| "Dark mode is broken" | /ui-dark-mode, verify with `--color-scheme dark` | Most dark bugs only show in dark |
| "Match our brand" | /ui-profile, then /ui-color and /ui-typography | Tokens before screens |
| Screenshot of another site, "make ours like this" | /ui-critique on the screenshot for structure only, build with your own tokens and copy | Never copy another product's look, names or copy |
| Two primaries fit equally | Ask one question with both options | One question, then go |

## 5. Workflows

When the request matches a workflow, run its skills in this order.

| Workflow | Sequence |
|---|---|
| New product UI | /ui-profile → /ui-layout → screen skills → /ui-empty-states → /ui-micro → /ui-verify → /ui-ship |
| Audit and repair | /ui-verify on every route → /ui-critique → fixes via matching skills → /ui-stress → /ui-layout-shift → /ui-verify |
| Motion polish | /ui-motion-audit → /ui-micro → /ui-springs → /ui-choreography → /ui-reduced-motion → /ui-motion-perf → /ui-verify |
| Mobile-first app | /ui-profile (mobile-app) → /ui-navigation → /ui-sheets → /ui-gestures → /ui-a11y → /ui-verify |
| Design system | /ui-profile → /ui-typography → /ui-color → /ui-layout → /ui-icons → /ui-dark-mode → /ui-verify |
| Launch page | /ui-copy → /ui-landing → /ui-scroll-motion → /ui-layout-shift → /ui-verify → /ui-ship |

## 6. Announce the plan in one line

Format: `Plan: <primary> for <route or component>, <secondary> for <part>, then /ui-verify on <routes>.`

Examples:

| Request | Plan |
|---|---|
| build the pricing page with a yearly toggle | `Plan: /ui-pricing for /pricing, /ui-number-motion for the toggle, then /ui-verify on /pricing.` |
| the settings form is hard to use | `Plan: /ui-critique on /settings, /ui-forms for the fixes, then /ui-verify on /settings.` |
| buttons feel dead | `Plan: /ui-micro for Button and IconButton, then /ui-verify on /, /settings.` |
| the drawer jumps when I let go halfway | `Plan: /ui-gestures and /ui-springs for MobileNav drawer, then /ui-verify on /.` |
| the blog jumps while it loads | `Plan: /ui-layout-shift on /blog and /blog/[slug] with a real slug, then /ui-verify on both.` |
| add dark mode | `Plan: /ui-dark-mode for tokens and toggle, then /ui-verify on every route in light and dark.` |
| our tables break with real customer data | `Plan: /ui-stress on /invoices and /customers, /ui-tables for the fixes, then /ui-verify on both.` |
| make onboarding better | `Plan: /ui-critique on /welcome, /ui-onboarding for the rebuild, then /ui-verify on /welcome.` |
| too much animation everywhere | `Plan: /ui-motion-audit on every route, then /ui-reduced-motion, then /ui-verify.` |
| is this ready to ship? | `Plan: /ui-ship on the changed routes.` |
| always use sentence case on buttons | `Plan: /ui-learn to record the rule in design.md.` |
| set up our design system | `Plan: /ui-profile, then the Design system workflow.` |

## 7. Hard rules for every route

- Use components listed in design.md before writing new ones. Extend a component with a variant before forking it.
- Use only design.md tokens. No new color, spacing, radius, type or duration literals. If a token is genuinely missing, add it to the token file first and regenerate design.md.
- Follow design.md House rules. They encode corrections the user already made.
- Real copy from the product context. Never placeholder text, never blocklist phrases (see `ui-verify/references/blocklist.md`).
- Every screen ships with its states: loading, empty, error and success where they apply. A screen without its empty state is unfinished.
- Motion follows `ui-motion/references/motion-contract.md`.
- Keyboard and screen readers work on every new control: native elements first, a visible focus ring, a name on every icon-only control.
- Not done until /ui-verify returns PASS, or 3 passes run out and you report what is left with the scorecard.

## 8. Report when done

1. What changed, per route, in one line each.
2. The verify verdict: automated score and judge averages, light and dark when the product has both.
3. Anything left open, with the check that would catch it.
4. House rules you followed that the user may want to change.

## Must pass before done

1. The plan was announced in one line before building.
2. Every touched route passed /ui-verify (17 checks plus the visual judge).
3. No new tokens outside the token file; design.md regenerated if tokens changed.

## Hand off

- /ui-profile when design.md is missing or stale.
- /ui-critique when the request is about quality rather than a specific change.
- /ui-verify at the end of every route, without exception.

Worked example with the measured before and after, the changes and the code diff: `references/example.md`.
