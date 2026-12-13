# From feel words to numbers

People describe motion in feel words. Each word below maps to the parameter that usually causes it and the change that fixes it. Change one parameter at a time, then look again at 0.25× speed.

## Speed and weight

| They say | Usually caused by | Change |
|---|---|---|
| Slow, sluggish, laggy | Duration over the contract range; ease-in on entry; exit as long as entry | Cut duration to the range for the element's size; ease-out on entry; exit 30 to 40 percent shorter |
| Too fast, jarring, abrupt | Under 100 ms on medium or large elements; no easing; large distance | Raise to the range; shorten travel distance (8 to 16 px instead of 40) |
| Heavy, dragging | Spring mass over 1; low stiffness; long tail on an ease-out curve | Mass 1 or 0.8; stiffness up by 60 to 120; a curve with less tail |
| Floaty, drifting | Low damping with low stiffness; long settle | Damping up by 4 to 8; check settle time under 600 ms |
| Snappy (wanted) | High stiffness, damping ratio 0.85 to 0.95 | The snappy spring (500 / 40) |
| Smooth (wanted) | No overshoot, ease-out, enough duration for the distance | Ease-out `cubic-bezier(0.22, 1, 0.36, 1)` at 200 to 260 ms, or the default spring |

## Bounce and settle

| They say | Usually caused by | Change |
|---|---|---|
| Bouncy, wobbly, jelly | Damping ratio under 0.7 | Damping up until ζ ≥ 0.85 (see /ui-springs for the formula) |
| Rubbery on release | Rubber band constant too soft past the edge | Stiffer resistance (lower overshoot coefficient) |
| Stiff, robotic | Linear easing; duration-based motion on interruptible elements | Ease-out; springs for anything people trigger repeatedly |
| Mechanical | Every element with the same timing | Hierarchy: the leader moves most, others less (/ui-choreography) |
| Dead, flat | No press or state feedback | /ui-micro treatments |

## Space and direction

| They say | Usually caused by | Change |
|---|---|---|
| Came from nowhere | Scale from 0 or center origin | Scale from 0.96 at the trigger side |
| Disconnected | Overlay origin unrelated to its trigger | `transform-origin` at the trigger; shared element for card to detail |
| Confusing navigation | Same direction forward and back | Mirror for back (/ui-page-transitions) |
| Jumpy, janky content | Layout shift, not motion | /ui-layout-shift |
| Stuttering, choppy | Dropped frames | /ui-motion-perf |
| Busy, distracting | Too many things moving, motion on frequent paths | /ui-motion-audit; remove decoration |
| Cheap, gimmicky | Bounce, rotate, glow on routine controls | Remove; keep one restrained moment |

## Timing words

| Word | Meaning here | Typical value |
|---|---|---|
| Instant | No visible transition | 0 ms (or under 100 ms for color) |
| Quick | Small UI, feedback | 100 to 160 ms |
| Standard | Medium UI | 180 to 260 ms |
| Deliberate | Large UI, page-level | 240 to 400 ms |
| Stagger | Offset between siblings | 20 to 40 ms, cap 6 |
| Overlap | Next step starts before the previous ends | 40 to 70 percent of the previous duration |
| Settle | When a spring stops moving | Under 600 ms (UI), under 800 ms (page) |
| Delay | Wait before starting | Only for tooltips (400 ms) and holds before fades |

## Curves

| Name | Value | Use |
|---|---|---|
| Ease-out (strong) | `cubic-bezier(0.22, 1, 0.36, 1)` | Entering, appearing, most UI |
| Ease-in-out | `cubic-bezier(0.65, 0, 0.35, 1)` | Moving on screen, resizing |
| Ease-in | `cubic-bezier(0.55, 0, 1, 0.45)` | Leaving, under 150 ms only |
| Linear | `linear` | Progress, spinners, scroll-linked values |
| CSS `ease` | `cubic-bezier(0.25, 0.1, 0.25, 1)` | Avoid: its slow start reads as lag on entry |

## Asking the right question

When someone says the motion "feels off" and nothing above fits, ask one question with options:

```
Which is closest?
- It takes too long to finish
- It starts late
- It overshoots or wobbles
- It comes from the wrong place
- Too many things move at once
```

Each answer maps to one row above, so the fix is a parameter change rather than a rewrite.
