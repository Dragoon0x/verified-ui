# Verified UI scorecard · pass 1

Target: `bench/demo/before.html` · Routes: / · Widths: 375 / 768 / 1440 px · Color scheme: light
Design profile: none (4 px grid defaults)

**Automated: 6/17 passed** · Verdict: **FAIL**

## Fix in this order

1. **Contrast: Body text ≥ 4.5:1, large text ≥ 3:1** (5 findings). Move text to a darker or lighter token; text-muted must still reach 4.5:1.
2. **Layout: No horizontal overflow at 320 px** (4 findings). Remove fixed widths, add minmax(0, 1fr) and min-width: 0, wrap long strings, put tables in a scroll container.
3. **Touch: Tap targets ≥ 44×44 px at 375 px** (2 findings). Raise padding to reach 44 px or extend the hit area with a pseudo-element.
4. **AI tells: 0 blocklist hits** (13 findings). See blocklist.md: replace each tell with the listed alternative.
5. **Motion: Durations 100 to 400 ms, no layout properties animated, no transition: all** (7 findings). Animate transform and opacity only, name exact properties, use design.md durations.
6. **Motion: prefers-reduced-motion stops loops and long animations** (1 finding). Wrap motion in prefers-reduced-motion: no-preference and stop loops under reduce.
7. **Type: ≤ 6 font sizes per screen** (3 findings). Snap sizes to the type scale and merge levels; use weight for extra contrast.
8. **Type: Body line height 1.4 to 1.6** (2 findings). Set body line height to 1.4 to 1.6.
9. **Type: Body line length 45 to 75 characters at 1440 px (±5 tolerance)** (2 findings). Constrain text to max-width: 60ch; step to 55ch if still long.
10. **Spacing: Padding, gaps and vertical margins on the 4 px grid** (10 findings). Replace each listed value with the nearest scale step; reset browser heading margins.
11. **Color: No raw color literals outside token files** (9 findings). Replace literals with tokens; add new colors to the token file first.

| Area | Check | Result |
|---|---|---|
| Accessibility | 0 serious or critical axe violations | PASS |
| Keyboard | Every keyboard focus stop shows a visible indicator | PASS |
| Contrast | Body text ≥ 4.5:1, large text ≥ 3:1 | FAIL |
| Layout | Cumulative layout shift < 0.1 | PASS |
| Layout | No horizontal overflow at 320 px | FAIL |
| Touch | Tap targets ≥ 44×44 px at 375 px | FAIL |
| Type | ≤ 2 text families, ≤ 1 code family | PASS |
| Type | ≤ 6 font sizes per screen | FAIL |
| Type | Body line height 1.4 to 1.6 | FAIL |
| Type | Body line length 45 to 75 characters at 1440 px (±5 tolerance) | FAIL |
| Spacing | Padding, gaps and vertical margins on the 4 px grid | FAIL |
| Color | No raw color literals outside token files | FAIL |
| Tokens | No arbitrary Tailwind px values for spacing, size, type or radius | PASS |
| Motion | Durations 100 to 400 ms, no layout properties animated, no transition: all | FAIL |
| Motion | prefers-reduced-motion stops loops and long animations | FAIL |
| AI tells | 0 blocklist hits | FAIL |
| Runtime | Page loads with no errors | PASS |

## FAIL · Contrast: Body text ≥ 4.5:1, large text ≥ 3:1
- .card:nth-child(1) > .muted
- .card:nth-child(2) > .muted
- .card:nth-child(3) > .muted
- .faq > p:nth-child(2)
- .faq > p:nth-child(4)

## FAIL · Layout: No horizontal overflow at 320 px
- /: page is 534px wide at 320px
- div.card (right edge 335px)
- div.card (right edge 534px)
- div.wide (right edge 450px)

## FAIL · Touch: Tap targets ≥ 44×44 px at 375 px
- /: body > section.grid:nth-of-type(2) > div.card:nth-of-type(1) > a is 76×42
- /: body > section.grid:nth-of-type(2) > div.card:nth-of-type(2) > a is 79×42

## FAIL · AI tells: 0 blocklist hits
- /: violet-blue gradient at html > body > section.hero:nth-of-type(1)
- /: gradient text at html > body > section.hero:nth-of-type(1) > h1
- /: filler copy at html > body > section.hero:nth-of-type(1) > h1 "Unlock the power of seamless billing"
- /: filler copy at html > body > section.hero:nth-of-type(1) > p "Supercharge your workflow with our cutting-edge, all-in-one "
- /: long centered paragraph at html > body > section.hero:nth-of-type(1) > p
- /: emoji used as icon at body > section.grid:nth-of-type(2) > div.card:nth-of-type(1) > h3 "🚀 Starter"
- /: emoji used as icon at body > section.grid:nth-of-type(2) > div.card:nth-of-type(2) > h3 "⚡ Pro"
- /: filler copy at body > section.grid:nth-of-type(2) > div.card:nth-of-type(2) > p:nth-of-type(2) "Take your business to the next level with advanced automatio"
- /: emoji used as icon at body > section.grid:nth-of-type(2) > div.card:nth-of-type(3) > h3 "🏢 Enterprise"
- /: filler copy at body > section.grid:nth-of-type(2) > div.card:nth-of-type(3) > p:nth-of-type(2) "World-class security and support for teams that need robust,"
- /: filler copy at html > body > section.faq:nth-of-type(3) > p:nth-of-type(1) "Our state-of-the-art support team is here to help you with a"
- /: long centered paragraph at html > body > section.faq:nth-of-type(3) > p:nth-of-type(1)
- /: placeholder content at html > body > section.faq:nth-of-type(3) > p:nth-of-type(2) "Lorem ipsum dolor sit amet. Contact john doe at example.com"

## FAIL · Motion: Durations 100 to 400 ms, no layout properties animated, no transition: all
- /: html > body > section.grid:nth-of-type(2) > div.card:nth-of-type(1): transition: all (animates layout by accident) (all)
- /: html > body > section.grid:nth-of-type(2) > div.card:nth-of-type(1): duration out of range (all 600ms)
- /: html > body > section.grid:nth-of-type(2) > div.card:nth-of-type(2): transition: all (animates layout by accident) (all)
- /: html > body > section.grid:nth-of-type(2) > div.card:nth-of-type(2): duration out of range (all 600ms)
- /: html > body > section.grid:nth-of-type(2) > div.card:nth-of-type(3): transition: all (animates layout by accident) (all)
- /: html > body > section.grid:nth-of-type(2) > div.card:nth-of-type(3): duration out of range (all 600ms)
- /: html > body > div.pulse: layout property animated (width, height)

## FAIL · Motion: prefers-reduced-motion stops loops and long animations
- /: div.pulse loops forever

## FAIL · Type: ≤ 6 font sizes per screen
- home@375: 9 sizes (11, 12, 15, 17, 19, 22, 30, 40, 52px)
- home@768: 9 sizes (11, 12, 15, 17, 19, 22, 30, 40, 52px)
- home@1440: 9 sizes (11, 12, 15, 17, 19, 22, 30, 40, 52px)

## FAIL · Type: Body line height 1.4 to 1.6
- /: html > body > section.hero:nth-of-type(1) > p is 1.25
- /: html > body > section.faq:nth-of-type(3) > p:nth-of-type(1) is 1.2

## FAIL · Type: Body line length 45 to 75 characters at 1440 px (±5 tolerance)
- /: html > body > section.hero:nth-of-type(1) > p runs ~91 characters per line
- /: html > body > section.faq:nth-of-type(3) > p:nth-of-type(1) runs ~113 characters per line

## FAIL · Spacing: Padding, gaps and vertical margins on the 4 px grid
- 30px × 54: html > body > section.grid:nth-of-type(2) (paddingRight); html > body > section.grid:nth-of-type(2) (paddingLeft); html > body > section.grid:nth-of-type(2) > div.card:nth-of-type(1) (paddingTop)
- 15px × 36: body > section.grid:nth-of-type(2) > div.card:nth-of-type(1) > p.muted:nth-of-type(1) (marginTop); body > section.grid:nth-of-type(2) > div.card:nth-of-type(1) > p.muted:nth-of-type(1) (marginBottom); body > section.grid:nth-of-type(2) > div.card:nth-of-type(1) > p:nth-of-type(2) (marginTop)
- 6px × 18: body > section.grid:nth-of-type(2) > div.card:nth-of-type(1) > a (paddingTop); body > section.grid:nth-of-type(2) > div.card:nth-of-type(1) > a (paddingBottom); body > section.grid:nth-of-type(2) > div.card:nth-of-type(2) > a (paddingTop)
- 10px × 18: body > section.grid:nth-of-type(2) > div.card:nth-of-type(1) > h3 (marginTop); body > section.grid:nth-of-type(2) > div.card:nth-of-type(1) > h3 (marginBottom); body > section.grid:nth-of-type(2) > div.card:nth-of-type(2) > h3 (marginTop)
- 14px × 9: body > section.grid:nth-of-type(2) > div.card:nth-of-type(1) > a (marginTop); body > section.grid:nth-of-type(2) > div.card:nth-of-type(2) > a (marginTop); body > section.grid:nth-of-type(2) > div.card:nth-of-type(3) > a (marginTop)
- 50px × 9: html > body > section.hero:nth-of-type(1) (paddingBottom); html > body > section.grid:nth-of-type(2) (paddingTop); html > body > section.grid:nth-of-type(2) (paddingBottom)
- 22px × 6: html > body > section.hero:nth-of-type(1) (paddingRight); html > body > section.hero:nth-of-type(1) (paddingLeft); html > body > section.hero:nth-of-type(1) (paddingRight)
- 26px × 6: html > body > section.grid:nth-of-type(2) (rowGap); html > body > section.grid:nth-of-type(2) (columnGap); html > body > section.grid:nth-of-type(2) (rowGap)
- 24.9px × 6: html > body > section.faq:nth-of-type(3) > h2 (marginTop); html > body > section.faq:nth-of-type(3) > h2 (marginBottom); html > body > section.faq:nth-of-type(3) > h2 (marginTop)
- 18px × 3: html > body > section.hero:nth-of-type(1) > h1 (marginBottom); html > body > section.hero:nth-of-type(1) > h1 (marginBottom); html > body > section.hero:nth-of-type(1) > h1 (marginBottom)

## FAIL · Color: No raw color literals outside token files
- before.html:8 `#fff`
- before.html:9 `#6366f1`
- before.html:10 `#fff`
- before.html:13 `#eee`
- before.html:17 `#b5b5b5`
- before.html:19 `#7c3aed`
- before.html:21 `#9a9a9a`
- before.html:22 `#eee`
- before.html:23 `#a855f7`

## Warnings for the visual judge
- /: identical icon-card grid (3 cards) at html > body > section.grid:nth-of-type(2)

## Screenshots
- ../../../tmp/vbench/demo/runs/2026-12-11T20-12-31-pass1/home-375.png
- ../../../tmp/vbench/demo/runs/2026-12-11T20-12-31-pass1/home-768.png
- ../../../tmp/vbench/demo/runs/2026-12-11T20-12-31-pass1/home-1440.png

Next: fix in the order above, then re-run verify with `--pass 2`.