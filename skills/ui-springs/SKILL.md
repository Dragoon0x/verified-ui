---
name: ui-springs
description: Replace stiff duration-based animations with tuned, interruptible springs and keep spring settings consistent across the app. Use when the user mentions springs, physics, bouncy, natural motion, interruptible animation, animation feels robotic or stiff, or wants motion to feel like a native app.
---

# ui-springs

Springs make motion feel physical because they keep velocity when interrupted. Tune a few, reuse them everywhere.

Read `ui-motion/references/motion-contract.md` section 4 before starting.

## 1. Find the candidates

Search for duration-based animations on elements the user can interrupt or drag:

```bash
grep -rnE "duration|transition=|animate\(|keyframes|tween" --include=*.tsx --include=*.jsx --include=*.css src app components 2>/dev/null | head -80
```

Convert to springs when the element: is dragged or thrown, can be triggered again before it finishes, changes layout, or follows another moving element. Keep durations for: color, opacity-only fades, progress bars, loaders.

## 2. Define the spring set once

Create one module, `lib/springs.ts` (or extend the existing motion tokens), with named springs. Use Kinetiq's shared springs if Kinetiq is installed; otherwise the contract's table:

```ts
export const springs = {
  snappy:  { type: 'spring', stiffness: 500, damping: 40, mass: 1 },
  default: { type: 'spring', stiffness: 380, damping: 34, mass: 1 },
  soft:    { type: 'spring', stiffness: 260, damping: 30, mass: 1 },
  bouncy:  { type: 'spring', stiffness: 420, damping: 22, mass: 1 },
} as const;
```

Add the names to design.md `motion` so the verify report and other skills reference them.

## 3. Tuning method

1. Start from `default`.
2. Too slow to arrive: raise stiffness by 60. Too much overshoot: raise damping by 4. Feels floaty: lower mass to 0.8.
3. Check settle time stays under 600 ms (UI) or 800 ms (page-level). Use the library's `restDelta: 0.5` so it stops cleanly.
4. Overshoot over 4 percent of the travel distance only for `bouncy`, and `bouncy` appears at most once per screen.

## 4. Interruption test

For every converted animation: trigger it, trigger the reverse at 50 percent, confirm it reverses from the current position with no jump. Rapid-fire 5 clicks: the element must never teleport.

## 5. Velocity hand-off

When a drag releases into a spring, pass the drag velocity into the spring (`velocity` option, or `animate(x, target, { ...springs.soft, velocity })`). A flick should keep its speed into the settle.

## 6. Reduced motion

Under reduced motion, swap springs for a 150 ms opacity crossfade or an instant state change. Provide a `useMotionPreset()` helper that returns `{ duration: 0 }` variants under reduce.

## Done when

1. No component defines its own spring numbers; all import the named set.
2. Interruption test passes on every converted element.
3. /ui-verify PASS on affected routes.
