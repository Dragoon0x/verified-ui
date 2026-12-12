---
name: ui-micro
description: Add micro-interactions to controls so every press, hover, toggle, check and copy gives instant physical feedback. Use when the user asks for micro-interactions, button feedback, hover states, toggle animation, checkbox animation, copy feedback, or says the UI feels flat, dead or unresponsive.
---

# ui-micro

Every control answers the user within 100 ms. Small, physical, never decorative.

Read `ui-motion/references/motion-contract.md` (sibling skill folder) before writing motion. Check the Kinetiq registry for a ready component first.

## Inventory

List every interactive element on the target screens: buttons, links, toggles, checkboxes, radios, tabs, chips, copy buttons, icon buttons, inputs. Each gets the treatment from the table. Skip anything already correct.

## Treatments

| Control | Hover (pointer only) | Press | State change |
|---|---|---|---|
| Button | Background shifts one surface step, 120 ms | `scale(0.97)`, 100 ms ease-out, release springs back (snappy) | Loading: label fades to spinner, width locked |
| Icon button | Background circle fades in, 120 ms | `scale(0.92)` | Toggled icons crossfade with `scale(0.8 → 1)` 160 ms |
| Toggle switch | Track darkens one step | Thumb stretches `scaleX(1.15)` toward travel direction | Thumb travels with snappy spring, track color 160 ms |
| Checkbox | Border darkens | `scale(0.9)` | Check path draws with `stroke-dashoffset` 160 ms ease-out |
| Tabs | Text color only | none | Indicator slides with a FLIP or `layoutId`, snappy spring |
| Copy button | none | `scale(0.95)` | Icon swaps to a check for 1.5 s, label "Copied", `aria-live="polite"` |
| Link | Underline offset grows 1 px, color step | none | none |
| Input | Border color step | none | Focus ring fades in 120 ms, never animates width |

## Rules

1. Hover styles only inside `@media (hover: hover) and (pointer: fine)` so touch devices do not get stuck hovers.
2. Press feedback uses `:active` plus a JS class for touch where `:active` is unreliable (iOS needs a `touchstart` listener or `cursor: pointer`).
3. Scale amounts stay between 0.9 and 0.98. Never scale text-heavy elements above 1.0.
4. No color-only feedback for state: pair it with a shape, icon or label change.
5. Keyboard activation (Enter, Space) shows the same pressed state for the same duration.
6. Never animate layout. Never `transition: all`.

## Implementation

CSS first:

```css
@media (hover: hover) and (pointer: fine) {
  .btn:hover { background: var(--color-surface-2); }
}
.btn { transition: transform 100ms cubic-bezier(0.22, 1, 0.36, 1), background-color 120ms cubic-bezier(0.22, 1, 0.36, 1); }
.btn:active { transform: scale(0.97); }
@media (prefers-reduced-motion: reduce) { .btn { transition: background-color 120ms linear; } .btn:active { transform: none; } }
```

Move to the motion library only for springs, layout indicators and sequenced swaps.

## Done when

1. Every control in the inventory has hover (pointer), press and state feedback.
2. /ui-verify PASS, motion checks included.
3. You pressed every control with mouse, keyboard and touch emulation and saw feedback within 100 ms.
