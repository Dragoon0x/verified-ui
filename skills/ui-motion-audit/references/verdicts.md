# Verdict catalog

Common animations found in audits, with the usual verdict and what replaces them. Frequency changes verdicts: the same fade is a Keep on a once-a-session success screen and a Remove on a list people scroll all day. Use the row as a starting point, then apply the frequency rule.

## Page and section load

| Found | Verdict | Replace with |
|---|---|---|
| Every section fades up as it scrolls into view | Remove | Nothing; at most one reveal on the hero of a marketing page |
| Hero headline split into letters, typed out | Remove | Word reveal under 700 ms on marketing pages only (/ui-text-motion), or nothing |
| Dashboard tiles stagger in at 100 ms per tile | Fix | 30 ms steps, cap at 6, whole score under 600 ms (/ui-choreography) |
| Entrance replays on every visit | Fix | Play once per session |
| Full-screen loader before the app shows | Remove | Skeleton shell (/ui-loading-motion) |
| Logo animation on app start (web) | Remove | Static logo |
| Count-up of KPI numbers on load | Shorten | Show values at once; count up only on marketing pages, 400 ms |

## Hover

| Found | Verdict | Replace with |
|---|---|---|
| Cards lift with `translateY(-4px)` and a large shadow on hover in a list | Remove | Border or background step, 120 ms |
| Cards scale to 1.05 on hover | Remove | Background step; scale only below 1.0 on press |
| Buttons with a gradient sweep on hover | Remove | One background step |
| Icons rotate or bounce on hover | Remove | Color step |
| Hover styles without `(hover: hover)` | Fix | Wrap in `@media (hover: hover) and (pointer: fine)` |
| Hover transition 300 ms+ | Shorten | 120 ms in, 160 ms out |
| Table rows highlight on hover | Keep | Background only, no transition or under 120 ms |
| Link underline grows on hover | Keep | 120 ms |

## Press and controls

| Found | Verdict | Replace with |
|---|---|---|
| No press feedback on buttons | Fix (add) | `scale(0.97)` 100 ms (/ui-micro) |
| Press feedback 200 ms+ | Shorten | 100 ms down, snappy spring back |
| Ripple effect on web buttons | Remove (unless Material is the system) | Scale or background step |
| Toggle thumb slides with a linear 300 ms transition | Fix | Snappy spring; track color 160 ms |
| Checkbox check pops with a bounce | Fix | Path draws 160 ms ease-out, no bounce |
| Tab indicator jumps | Fix (add) | Shared layout slide, snappy spring (/ui-shared-layout) |
| Copy button with no feedback | Fix (add) | Icon swap and "Copied" for 1.5 s |

## Overlays

| Found | Verdict | Replace with |
|---|---|---|
| Modal scales from 0 at the center | Fix | From 0.96 at the trigger side, 220 ms |
| Modal entrance 400 ms+ | Shorten | 220 ms in, 160 ms out |
| Dropdown slides 20 px | Fix | Scale 0.96 → 1 from the trigger, 160 ms |
| Tooltip fades in with no delay on hover | Fix | 400 ms hover delay; instant on focus |
| Tooltip animates every time while moving across a toolbar | Fix | Skip the delay between adjacent triggers |
| Sheet animates `bottom` or `height` | Fix | `transform: translateY`, soft spring (/ui-sheets) |
| Backdrop blur animating over the full screen | Fix | Fade a solid tint; blur static or none |
| Exit as slow as entry | Fix | Exit faster than entry |

## Lists and data

| Found | Verdict | Replace with |
|---|---|---|
| Rows animate on initial render | Remove | No motion on first render |
| Rows keyed by index, all animate on each change | Fix | Stable ids (/ui-list-motion) |
| Removed item disappears instantly, neighbors jump | Fix (add) | Fade 140 ms, collapse 180 ms, FLIP neighbors |
| Filter change re-animates the whole grid | Fix | FLIP stayers, fade leavers and arrivals |
| Realtime inserts push the reading position | Fix | "New items" pill |
| Sort animates 200 rows individually | Fix | Crossfade the list, 160 ms |
| Chart animates on every data refresh from zero | Fix | Transition between states, 300 ms |

## Navigation

| Found | Verdict | Replace with |
|---|---|---|
| Whole page fades for 500 ms+ on every route | Shorten | 160 to 240 ms, direction-aware (/ui-page-transitions) |
| Header and sidebar animate with the page | Fix | Freeze persistent chrome |
| Same slide direction forward and back | Fix | Mirror for back |
| Route transition waits for data | Fix | Transition to the shell with skeletons |
| Mobile menu slides with `left` | Fix | `transform`, plus focus handling |

## Feedback and status

| Found | Verdict | Replace with |
|---|---|---|
| Success confetti on routine saves | Remove | A toast only when the result is not visible |
| Success animation on a once-per-session moment (first payment, onboarding done) | Keep | Under 600 ms, one bouncy element at most |
| Shake on wrong password | Keep if subtle | 3 cycles, 6 px, under 400 ms, with a text error |
| Pulsing "new" badge forever | Fix | Pulse once, then static |
| Notification bell wiggles on every message | Remove | Count badge update |
| Toasts slide 40 px with a bounce | Fix | 16 px, default spring, no bounce |

## Loading

| Found | Verdict | Replace with |
|---|---|---|
| Spinner for content areas | Fix | Skeleton at the final layout |
| Skeleton shimmer under reduced motion | Fix | Static skeleton |
| Spinner appears on fast responses | Fix | 150 ms delay, 400 ms minimum |
| Progress bar animates `width` | Fix | `scaleX` |
| Button collapses into a spinner circle | Fix | Locked width, spinner and label inside |

## Scroll and decoration

| Found | Verdict | Replace with |
|---|---|---|
| Parallax on text | Remove | Static |
| Multiple parallax layers | Fix | One decorative layer at most |
| Custom smooth-scroll library | Remove | Native scrolling |
| Header that shrinks by animating height | Fix | Swap to a compact header with transform |
| Background gradient blobs moving forever | Remove (or stop under reduced motion and when offscreen) | Static gradient |
| Auto-playing carousel | Fix | Manual, with controls; never auto-advance under reduced motion |
| Marquee of logos | Fix | Static grid, or pause on hover and under reduced motion |
| Lottie illustration looping in an empty state | Fix | Play once, or a static frame |

## Worked example

An invoicing app, three routes. Inventory found 23 animations.

```
Remove (8)
  Invoice cards lift and scale 1.03 on hover · 300 ms · constant       decoration on the main list
  Sections fade up on /dashboard · 600 ms · daily                      delays the data people came for
  Bell wiggles on new activity · 800 ms loop · constant                 distracting; the count badge says it
  Confetti after "Save draft" · 1.2 s · daily                           routine action, no reason to celebrate
  Logo pulse during route changes · loop · constant                     no job
  Sidebar icons rotate on hover · 250 ms · constant                     no job
  Rows animate in on first render · 400 ms · constant                   repeats on every visit
  Gradient blob drifting behind the header · loop · constant            decoration, costs paint every frame
Fix (9)
  New-invoice dialog scale(0) at center · 500 ms ease                   from 0.96 at the trigger, 220 ms in, 160 ms out
  Filters sheet animates bottom · 400 ms                                transform with the soft spring
  Status toggle linear 300 ms                                           snappy spring; color 160 ms
  Delete row vanishes, neighbors jump                                   fade 140 ms, collapse 180 ms, FLIP
  Route fade 500 ms on all routes                                       240 ms forward, mirrored back, chrome frozen
  Shimmer keeps running under reduced motion                            static skeleton
  Spinner on every request                                              skeletons, 150 ms delay
  Toasts slide 40 px with bounce                                        16 px, default spring
  Tab indicator jumps                                                   shared layout slide
Shorten (3)
  Button hover 250 ms → 120 ms
  Table row hover 200 ms → none
  Menu open 300 ms → 160 ms
Keep (3)
  Payment-sent check mark draw (once per payment)
  Copy invoice link: icon swap + "Copied"
  Number roll on the outstanding total when an invoice is paid
```

Result: 23 → 15 animations, 7 spring settings → 3 named, reduced motion 4 → 15 covered, verify motion findings 14 → 0, and the dashboard shows data 600 ms sooner.
