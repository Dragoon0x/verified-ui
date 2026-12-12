---
name: ui-a11y
description: Make the interface usable with keyboard, screen readers, zoom and touch, covering focus management, semantics, ARIA, labels, landmarks and target sizes beyond what automated scans catch. Use when the user asks for accessibility, a11y, WCAG, keyboard navigation, screen reader support, focus states, ARIA, or the verify report fails accessibility checks.
---

# ui-a11y

Automated scans catch about a third of real problems. This skill covers the rest by testing like a user.

## 1. Automated baseline

Run /ui-verify. Fix every axe finding first (the standard lists fixes per rule).

## 2. Keyboard pass (every route)

Tab from the address bar to the footer and record:

| Check | Pass |
|---|---|
| Skip link | First Tab shows "Skip to content", jumps to `<main>` |
| Order | Focus follows visual reading order |
| Visibility | Every focused element shows a ring with ≥ 3:1 contrast, 2 px, offset 2 px; never `outline: none` without a replacement. The verify engine tabs through each route and fails any stop with no visible change |
| Reach | Every interactive element is reachable, nothing non-interactive is |
| Operate | Buttons with Enter and Space, links with Enter, menus and tabs with arrows, Escape closes overlays |
| Traps | Only modal dialogs trap focus, and they release it on close back to the trigger |
| Custom widgets | Follow the ARIA Authoring Practices pattern for that widget |

## 3. Semantics

- Landmarks: one `<header>`, `<nav aria-label>`, one `<main>`, `<footer>`. One `<h1>` per page, headings in order.
- Buttons are `<button>`, links are `<a href>`. No click handlers on `div`.
- Lists are lists, tables are tables with `<th scope>`.
- Forms: visible labels tied with `for`, errors linked with `aria-describedby`, required marked with `required`.
- Images: meaningful `alt` or `alt=""`.
- Live updates: `aria-live="polite"` regions for toasts, search result counts, async status.
- ARIA only when no native element exists. Wrong ARIA is worse than none.

## 4. Screen reader spot check

With VoiceOver (macOS: Cmd+F5) or NVDA, check the main flow: page title announced, headings navigable (VO+Cmd+H), form fields read label + state + error, buttons read their purpose, dialogs announce their title.

## 5. Zoom and preferences

- 200 percent zoom and 320 px width: no content lost, no horizontal scroll (verify overflow check).
- Text spacing override (line height 1.5, letter spacing 0.12em) breaks nothing.
- Reduced motion respected (/ui-reduced-motion). Forced colors mode (Windows high contrast) keeps focus rings and borders visible: use `outline` not `box-shadow` for focus, or add `@media (forced-colors: active)` rules.

## 6. Touch

Targets ≥ 44 × 44 px (verify check), 8 px apart for adjacent targets.

## Done when

1. /ui-verify accessibility, focus, contrast and tap checks PASS on every route.
2. Keyboard pass table filled with all passes.
3. Screen reader spot check done on the primary flow.
