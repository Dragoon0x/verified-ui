---
name: ui-start
description: Entry point for any UI request. Reads the project, loads the design profile and routes to the smallest set of the 46 Verified UI skills, ending in verification. Use when the user asks to build, design, redesign, improve, animate, polish, review or fix any screen, page, component, flow or motion and no other ui- skill was named.
---

# ui-start

Route first, build second, verify last. Every route ends in /ui-verify.

## 1. Read the project (silently, under 60 seconds)

1. `design.md` at the project root, including its House rules. If missing, run /ui-profile now.
2. `package.json`, the router (`app/`, `pages/`, `src/routes/`), and `components/ui/`.
3. The product context: README, package description, landing copy, page titles. You need it for real copy.

## 2. Pick the skills

Choose exactly one primary skill. Add secondaries only when the request clearly spans them.

### Build screens
| The user wants | Primary | Typical secondaries |
|---|---|---|
| Marketing page, homepage, launch, waitlist | /ui-landing | /ui-copy, /ui-scroll-motion |
| App home, analytics, admin overview | /ui-dashboard | /ui-charts, /ui-tables |
| Signup flow, setup wizard, first run | /ui-onboarding | /ui-forms |
| Plans, billing, upgrade | /ui-pricing | /ui-number-motion |
| Account, team, preferences | /ui-settings | /ui-forms |
| Any form, checkout, validation | /ui-forms | |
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
| Ready to merge | /ui-ship |
| Edge cases, real data, break it | /ui-stress |
| Design review, feedback, rate this | /ui-critique |
| "Always do X", "remember this" | /ui-learn |
| Set up or refresh the design system | /ui-profile |

If two primaries fit equally well, ask one question with the two options. Otherwise state the plan and go.

## 3. Workflows

When the request matches a workflow, run its skills in this order.

| Workflow | Sequence |
|---|---|
| New product UI | /ui-profile → /ui-layout → screen skills → /ui-empty-states → /ui-micro → /ui-verify → /ui-ship |
| Audit and repair | /ui-verify on every route → /ui-critique → fixes via matching skills → /ui-stress → /ui-verify |
| Motion polish | /ui-motion-audit → /ui-micro → /ui-springs → /ui-choreography → /ui-reduced-motion → /ui-motion-perf → /ui-verify |
| Mobile-first app | /ui-profile (mobile-app) → /ui-navigation → /ui-sheets → /ui-gestures → /ui-a11y → /ui-verify |
| Design system | /ui-profile → /ui-typography → /ui-color → /ui-layout → /ui-icons → /ui-dark-mode → /ui-verify |
| Launch page | /ui-copy → /ui-landing → /ui-scroll-motion → /ui-verify → /ui-ship |

## 4. Announce the plan in one line

Example: `Plan: /ui-pricing for /pricing, /ui-number-motion for the billing toggle, then /ui-verify on /pricing.`

## 5. Hard rules for every route

- Use components listed in design.md before writing new ones.
- Use only design.md tokens. No new color, spacing, radius, type or duration literals.
- Follow design.md House rules.
- Real copy from the product context. Never placeholder text, never blocklist phrases.
- Every screen ships with its states: loading, empty, error, success where they apply.
- Motion follows `ui-motion/references/motion-contract.md`.
- Not done until /ui-verify returns PASS, or 3 passes run out and you report what is left.
