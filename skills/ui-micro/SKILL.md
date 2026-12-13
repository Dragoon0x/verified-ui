---
name: ui-micro
description: Add micro-interactions to controls so every press, hover, toggle, check and copy gives instant physical feedback. Use when the user asks for micro-interactions, button feedback, hover states, toggle animation, checkbox animation, copy feedback, or says the UI feels flat, dead or unresponsive.
---

# ui-micro

Every control answers within 100 ms. Small, physical, never decorative. Generated micro-interactions fail in two directions: nothing at all (a button that gives no sign it was pressed), or too much (a 300 ms `scale(1.08)` with a glow on every hover, sticky hovers on phones, and a copy button that never says it copied).

Read `ui-motion/references/motion-contract.md` before writing motion. Check the Kinetiq registry for a ready component first (/ui-motion section 3).

## Gather first

1. Read `design.md` → `motion` and the surface and accent tokens. Missing → run /ui-profile.
2. **Inventory every interactive element** on the target screens: buttons, links, toggles, checkboxes, radios, tabs, chips, copy buttons, icon buttons, inputs, cards that open something. Note which already have correct feedback.

## 1. Treatments

| Control | Hover (pointer only) | Press | State change |
|---|---|---|---|
| Button | Background one surface step, 120 ms | `scale(0.97)`, 100 ms ease-out; release springs back (snappy) | Loading: label fades to progress, width locked |
| Icon button | Background circle fades in, 120 ms | `scale(0.92)` | Toggled icons crossfade with `scale(0.8 → 1)`, 160 ms |
| Toggle switch | Track darkens one step | Thumb stretches `scaleX(1.15)` toward its travel | Thumb travels with the snappy spring; track color 160 ms |
| Checkbox | Border darkens | `scale(0.9)` | Check path draws with `stroke-dashoffset`, 160 ms ease-out |
| Tabs | Text color only | none | Indicator slides (FLIP or `layoutId`), snappy spring |
| Copy button | none | `scale(0.95)` | Icon swaps to a check for 1.5 s; label "Copied"; announced politely |
| Link | Underline offset grows 1 px, color step | none | none |
| Input | Border color step | none | Focus ring fades in 120 ms; width never animates |
| Card link | Border or shadow step, 160 ms | `scale(0.99)` | none |

## 2. Rules

1. Hover styles only inside `@media (hover: hover) and (pointer: fine)`, so touch devices never get stuck hovers.
2. Press feedback uses `:active`. iOS Safari needs a `touchstart` listener (even empty) on the document, or `cursor: pointer`, for `:active` to fire on non-links.
3. Scale between 0.9 and 0.98 on press. Never scale text-heavy elements above 1.0.
4. Never color alone for state: pair it with shape, icon or label.
5. Keyboard activation (Enter, Space) shows the same pressed state for the same time.
6. Never animate layout. Never `transition: all`.
7. The more often a control is used, the subtler its feedback: list rows and nav items get color only.

## 3. Patterns

CSS first:

```css
.btn {
  transition: transform 100ms var(--ease-out), background-color 120ms var(--ease-out);
}
@media (hover: hover) and (pointer: fine) {
  .btn:hover { background: var(--color-surface-2); }
}
.btn:active { transform: scale(0.97); }
@media (prefers-reduced-motion: reduce) {
  .btn { transition: background-color 120ms linear; }
  .btn:active { transform: none; }
}
```

Checkbox that draws its check:

```css
.check path { stroke-dasharray: 16; stroke-dashoffset: 16; transition: stroke-dashoffset 160ms var(--ease-out); }
input:checked + .check path { stroke-dashoffset: 0; }
```

Copy button with an announced result:

```tsx
function CopyButton({ value, label = 'Copy' }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => { if (!copied) return; const t = setTimeout(() => setCopied(false), 1500); return () => clearTimeout(t); }, [copied]);
  return (
    <button type="button" className="icon-btn" onClick={async () => { await navigator.clipboard.writeText(value); setCopied(true); }}>
      <span className="swap" data-state={copied ? 'b' : 'a'} aria-hidden="true"><CopyIcon /><CheckIcon /></span>
      <span className="sr-only" aria-live="polite">{copied ? 'Copied' : label}</span>
    </button>
  );
}
```

Toggle with a spring thumb (motion library):

```tsx
<button role="switch" aria-checked={on} onClick={() => setOn(!on)} className="switch" data-on={on}>
  <motion.span layout transition={springs.snappy} className="thumb" whileTap={{ scaleX: 1.15 }} />
</button>
```

Move to the motion library only for springs, layout indicators and sequenced swaps.

## 4. Timing table

| Interaction | Duration | Curve |
|---|---|---|
| Hover in | 120 ms | ease-out |
| Hover out | 160 ms | ease-out |
| Press down | 100 ms | ease-out |
| Release | snappy spring, or 160 ms | ease-out |
| Icon swap | 160 ms | ease-out |
| Focus ring | 120 ms | ease-out |

All inside the verify range of 100 to 400 ms.

## Traps

| Trap | Why it fails | Do instead |
|---|---|---|
| `:hover` without the media query | Sticky hover after a tap on phones | `(hover: hover) and (pointer: fine)` |
| `hover: scale(1.05)` with shadow glow | Busy, shifts neighbors visually, slows reading | Background step only |
| 300 ms press feedback | Feels laggy | 100 ms |
| Copy with no confirmation | People copy twice | Icon swap plus "Copied" announcement |
| Focus ring removed for looks | Keyboard users get lost | Visible ring, animated in |
| `transition: all` on buttons | Layout animates by accident | Named properties |

## Must pass before done

1. Every control in the inventory has hover (pointer only), press and state feedback.
2. /ui-verify passes, including the motion and reduced-motion checks.
3. You pressed every control with mouse, keyboard and touch emulation and saw feedback within 100 ms.

## Hand off

- /ui-springs for the shared spring set.
- /ui-shared-layout for tab indicators.
- /ui-toasts when a press triggers a background result.

Worked example with the measured before and after, the changes and the code diff: `references/example.md`.
