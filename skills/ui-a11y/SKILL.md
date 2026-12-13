---
name: ui-a11y
description: Make the interface usable with keyboard, screen readers, zoom and touch, covering focus management, semantics, ARIA, labels, landmarks and target sizes beyond what automated scans catch. Use when the user asks for accessibility, a11y, WCAG, keyboard navigation, screen reader support, focus states, ARIA, or the verify report fails accessibility checks.
---

# ui-a11y

Automated scans catch roughly a third of real accessibility problems. This skill covers the rest by testing the way people actually use the interface: keyboard only, with a screen reader, zoomed to 200 percent, with high contrast on, and with fingers instead of a mouse.

## Gather first

1. Read `design.md` → focus ring token, colors. Missing → run /ui-profile.
2. **The primary flows** (sign in, create the main object, pay, settings) and every route they touch.
3. The component primitives in use (Radix, React Aria, Headless UI, native). Prefer them over custom ARIA.
4. The target: WCAG 2.2 AA unless the user names another.

## 1. Automated baseline

Run /ui-verify. Fix every axe finding first; `ui-verify/references/standard.md` lists fixes per rule. The accessibility, focus-visible, contrast and tap checks must pass before the manual passes start.

## 2. Keyboard pass (every route)

Tab from the address bar to the footer and fill this table:

| Check | Pass |
|---|---|
| Skip link | The first Tab shows "Skip to content" and jumps to `<main>` |
| Order | Focus follows the visual reading order |
| Visibility | Every focused element shows a ring of 3:1 contrast or more, 2 px, offset 2 px; never `outline: none` without a replacement (the verify engine fails stops with no visible change) |
| Not obscured | Sticky headers and footers never cover the focused element (`scroll-padding-top`) |
| Reach | Every interactive element is reachable; nothing non-interactive is |
| Operate | Buttons with Enter and Space, links with Enter, menus and tabs with arrows, Escape closes overlays |
| Traps | Only modal dialogs trap focus, and they return it to the trigger on close |
| Custom widgets | Follow the ARIA Authoring Practices pattern for that widget |

```css
:focus-visible { outline: 2px solid var(--color-focus); outline-offset: 2px; }
html { scroll-padding-top: calc(var(--header-h) + 8px); }
```

## 3. Semantics

- Landmarks: one `<header>`, `<nav aria-label>` per navigation, one `<main>`, `<footer>`. One `<h1>` per page and headings in order.
- Buttons are `<button>`; links are `<a href>`. No click handlers on `div`.
- Lists are lists; tables are tables with `<th scope>`.
- Forms: visible labels tied with `for`, errors linked with `aria-describedby`, `aria-invalid` on invalid fields, `required` on required ones.
- Images: meaningful `alt`, or `alt=""` for decoration. Icon-only buttons get an accessible name.
- Live updates: polite live regions for toasts, result counts and async status; the region exists before content arrives.
- ARIA only when no native element exists. Wrong ARIA is worse than none.

| Instead of | Use |
|---|---|
| `<div onClick>` | `<button type="button">` |
| `<span role="link">` | `<a href>` |
| `aria-label` on a `div` with no role | A real element or a role |
| `role="button"` on `<a href>` | Decide: navigation is a link, action is a button |
| `tabindex="5"` | Source order, `tabindex="0"` or `-1` only |

## 4. Screen reader spot check

With VoiceOver (macOS: Cmd+F5) or NVDA (Windows), walk the primary flow:

1. The page title is announced on load and on route change.
2. Headings are navigable (VoiceOver: VO+Cmd+H; NVDA: H) and form an outline.
3. Form fields read label, state and error.
4. Buttons say what they do ("Delete invoice INV-1042", not "Delete").
5. Dialogs announce their title; closing returns to the trigger.
6. Dynamic results are announced once, not repeatedly.

## 5. Zoom, spacing and preferences

- 200 percent zoom and a 320 px width: no content lost, no sideways scrolling (verify overflow check).
- Text spacing override (line height 1.5, letter spacing 0.12em, word spacing 0.16em, paragraph spacing 2em) breaks nothing.
- Reduced motion respected (/ui-reduced-motion).
- Forced colors (Windows high contrast): focus rings and borders stay visible. Use `outline` rather than `box-shadow` for focus, or add `@media (forced-colors: active)` rules.

```css
@media (forced-colors: active) {
  .btn { border: 1px solid ButtonText; }
  .badge { forced-color-adjust: none; }      /* only where color carries meaning and has a text label */
}
```

## 6. Touch and pointer

- Targets 44 × 44 px or more (verify check), 8 px apart when adjacent.
- Anything done by dragging also works with a single tap or click (WCAG 2.5.7).
- No hover-only content: tooltips and menus open on focus and tap too.

## Traps

| Trap | Why it fails | Do instead |
|---|---|---|
| `outline: none` for looks | Keyboard users lose their place | A styled `:focus-visible` ring |
| Placeholder as label | Vanishes on typing | A visible label |
| ARIA sprinkled on divs | Announces wrong roles and states | Native elements |
| Sticky header covers focus | The focused field is hidden | `scroll-padding-top` |
| Only an axe scan | Two thirds of issues missed | Keyboard and screen reader passes |
| Color as the only signal | Invisible to color-blind users | Text, icon or shape too |

## Must pass before done

1. /ui-verify accessibility, focus-visible, contrast and tap checks pass on every route.
2. The keyboard pass table is filled with all passes.
3. The screen reader spot check is done on the primary flow.

## Hand off

- /ui-forms and /ui-dialogs for the components that failed.
- /ui-reduced-motion for motion preferences, /ui-color for contrast fixes.

Worked example with the measured before and after, the changes and the code diff: `references/example.md`.
