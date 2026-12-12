# Verified UI scorecard · pass 3

Target: `bench/demo/after.html` · Routes: / · Widths: 375 / 768 / 1440 px · Color scheme: light
Design profile: `bench/demo/design.md`

**Automated: 17/17 passed** · Verdict: **PASS**

| Area | Check | Result |
|---|---|---|
| Accessibility | 0 serious or critical axe violations | PASS |
| Keyboard | Every keyboard focus stop shows a visible indicator | PASS |
| Contrast | Body text ≥ 4.5:1, large text ≥ 3:1 | PASS |
| Layout | Cumulative layout shift < 0.1 | PASS |
| Layout | No horizontal overflow at 320 px | PASS |
| Touch | Tap targets ≥ 44×44 px at 375 px | PASS |
| Type | ≤ 2 text families, ≤ 1 code family | PASS |
| Type | ≤ 6 font sizes per screen | PASS |
| Type | Body line height 1.4 to 1.6 | PASS |
| Type | Body line length 45 to 75 characters at 1440 px (±5 tolerance) | PASS |
| Spacing | Padding, gaps and vertical margins on the design.md scale (2, 4, 8, 12, 16, 24, 32, 48, 64, 96 px) | PASS |
| Color | No raw color literals outside token files | PASS |
| Tokens | No arbitrary Tailwind px values for spacing, size, type or radius | PASS |
| Motion | Durations 100 to 400 ms, no layout properties animated, no transition: all | PASS |
| Motion | prefers-reduced-motion stops loops and long animations | PASS |
| AI tells | 0 blocklist hits | PASS |
| Runtime | Page loads with no errors | PASS |

## Warnings for the visual judge
- /: identical icon-card grid (3 cards) at html > body > main.wrap > section.plans:nth-of-type(2)

## Screenshots
- ../../../tmp/vbench/demo/runs/2026-12-11T20-12-39-pass3/home-375.png
- ../../../tmp/vbench/demo/runs/2026-12-11T20-12-39-pass3/home-768.png
- ../../../tmp/vbench/demo/runs/2026-12-11T20-12-39-pass3/home-1440.png

Next: open every screenshot and score it with `references/judge.md`, then run `judge.mjs`.
## Visual judge

| Dimension | Average | Minimum to pass |
|---|---|---|
| hierarchy | 5 | 4 on every screen |
| alignment | 4.7 | 4 on every screen |
| density | 4 | 4 on every screen |
| consistency | 5 | 4 on every screen |

Every screen scored 4 or higher on every dimension.

**Final verdict: PASS**
