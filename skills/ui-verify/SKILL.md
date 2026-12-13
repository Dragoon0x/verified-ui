---
name: ui-verify
description: Render the UI in a real browser, screenshot it at 375, 768 and 1440 px, score it against the 17 checks of the Verified UI standard plus a visual judge, and fix it until it passes. Use when any UI changed, when the user says verify, check, audit, score, QA, review the UI or does this look right, and before calling any UI work done.
---

# ui-verify

You do not get to say a UI is done. The scorecard does.

This skill renders the page in a real browser, measures it, screenshots it, makes you look at the screenshots, and loops until every check passes or 3 passes run out. Every other Verified UI skill ends here.

## 0. Setup (once per project)

```bash
npm i -D playwright axe-core && npx playwright install chromium
```

Find the engine. Two ways, same engine:

```bash
# A. From the installed skills (the skills CLI installs to .agents/skills and links agent folders to it)
for d in .agents/skills .claude/skills .cursor/skills .codex/skills .gemini/skills "$HOME/.agents/skills" "$HOME/.claude/skills"; do
  [ -f "$d/ui-verify/scripts/verify.mjs" ] && VUI="$d" && break
done
echo "${VUI:?Verified UI not found. Install it: npx skills add Dragoon0x/verified-ui}"
VERIFY="node $VUI/ui-verify/scripts/verify.mjs"

# B. From npm, without installing the skills
VERIFY="npx -y verified-ui verify"
```

Both resolve `playwright` and `axe-core` from the project first. Run `npx verified-ui doctor` if setup fails. Add `.verified-ui/` to `.gitignore`.

## 1. Start the app

Start the dev server in the background and wait until it answers. Note the port. For a static HTML file, skip this and use `--file` (it is served over a local http server, so network throttling applies).

## 2. Run the automated pass

```bash
$VERIFY --url http://localhost:3000 --routes /,/pricing --pass 1
```

| Flag | Use |
|---|---|
| `--routes /a,/b` | Every route you created or changed. Never only the home page when you changed another route |
| `--routes auto` | Discover file-based routes (Next.js app and pages, SvelteKit, Astro). Dynamic routes are listed as skipped: pass them with real values |
| `--file ./index.html` | A static file instead of a server |
| `--color-scheme dark` | Emulate a dark system preference |
| `--html-attr class=dark` | Set a theme attribute before load (`data-theme=dark` also works) |
| `--design path` | Defaults to `./design.md`. If it is missing, run /ui-profile first |
| `--throttle slow-4g` | The extra layout-shift pass at 375 px: `slow-4g` (default), `slow-3g`, `fast-4g` or `off` |
| `--cpu 4` | CPU slowdown for that pass (default 4×) |
| `--src dir` / `--no-src` | Source folder for the static scan (default `.`), or skip it when the source is not in this repo |
| `--src-ignore a,b` | Paths under the source folder to leave out of the scan, such as deliberate bad examples or generated data. `fixtures`, `__fixtures__`, `__snapshots__` and `__mocks__` folders are always skipped |
| `--wait ms` | Extra settle time after load (default 400) |

Exit codes: `0` every automated check passed, `1` at least one failed, `2` setup problem.

If the project has a dark theme, run a second pass with the dark flags. Both must pass.

## 3. What gets measured

| # | Check | Area |
|---|---|---|
| 1 | 0 serious or critical axe violations | Accessibility |
| 2 | Every keyboard focus stop shows a visible indicator | Keyboard |
| 3 | Body text ≥ 4.5:1, large text ≥ 3:1 | Contrast |
| 4 | Cumulative layout shift < 0.1, at every width and again on slow-4g with 4× CPU | Layout |
| 5 | No horizontal overflow at 320 px | Layout |
| 6 | Tap targets ≥ 44 × 44 px at 375 px | Touch |
| 7 | ≤ 2 text families, ≤ 1 code family | Type |
| 8 | ≤ 6 font sizes per screen | Type |
| 9 | Body line height 1.4 to 1.6 | Type |
| 10 | Body line length 45 to 75 characters at 1440 px | Type |
| 11 | Spacing on the design.md scale or the 4 px grid | Spacing |
| 12 | No raw color literals outside token files | Color |
| 13 | No arbitrary Tailwind px values | Tokens |
| 14 | Durations 100 to 400 ms, no layout properties animated, no `transition: all` | Motion |
| 15 | Under reduced motion nothing loops and nothing runs over 200 ms | Motion |
| 16 | 0 blocklist hits | AI tells |
| 17 | The page loads with no runtime errors | Runtime |

`references/standard.md` explains every check, how it is measured and how to fix it.

### Layout shift findings name the culprit

The CLS check uses the session-window score (shifts less than 1 s apart, windows up to 5 s, input-driven shifts excluded) and names what moved and why:

```
cls  /pricing @375px slow-4g: 0.162 · unsized media img.hero (0.151), inserted above div.promo (0.011)
```

Culprit types: unsized media, inserted above, web font swap, resized, moved. When a culprit only shows on the throttled pass, the page is fast on your machine and broken on a phone. For anything past a one-line fix (late banners, ads, embeds, interactions that shift content), hand off to /ui-layout-shift, which records a video, proves the fix with a before and after comparison, and covers clicks and scrolls.

## 4. Fix loop (max 3 passes)

Read `.verified-ui/latest.md`. It opens with **Fix in this order**: failing checks ranked by impact, each with a one-line fix. Each finding gives a route, a selector, a value, or a file and line.

Rules:
1. Fix the cause, not the measurement. Never hide an element, shrink text to dodge overflow, or delete content to pass a check.
2. Fix with tokens from `design.md`. Never introduce a new literal to fix a check.
3. Do not touch passing areas.
4. Re-run with `--pass 2`, then `--pass 3`.
5. After pass 3, if anything still fails, stop. Report what still fails and why, with the finding text. Do not claim done.

| Finding | Usual cause | Fix |
|---|---|---|
| `contrast` on muted text | Gray picked by eye | The muted token, which holds 4.5:1 |
| `tap` on icon buttons | 24 px icon with no padding | 44 px hit area around the icon |
| `overflow` at 320 px | Fixed widths, long words, wide tables | `min-width: 0`, wrapping, a scroll region |
| `spacing` | 15 px, 18 px, 22 px values | The nearest scale step |
| `motion` duration | 600 ms+ entrances | 200 to 320 ms from the tokens |
| `reduced-motion` | Spinners and shimmer keep looping | Static alternatives |
| `ai-tells` | Banned phrases in copy | /ui-copy |

## 5. Visual judge (required once the automated checks pass)

Open every screenshot listed in `.verified-ui/latest.json` with your image viewing tool, at full size. Do not score from memory of the code.

Score each screenshot on hierarchy, alignment, density and consistency using the anchors in `references/judge.md`. Every score needs evidence naming an element you saw. The judge script rejects evidence that is vague or reused across screens.

Write `.verified-ui/judge.json`:

```json
{
  "screens": [
    {
      "screenshot": ".verified-ui/runs/<run>/home-1440.png",
      "hierarchy":   { "score": 4, "evidence": "H1 is the largest element, primary CTA is the only filled button" },
      "alignment":   { "score": 4, "evidence": "Hero text, cards and footer share one left edge" },
      "density":     { "score": 4, "evidence": "Section gaps are 96px, card padding 24px, nothing cramped" },
      "consistency": { "score": 5, "evidence": "One radius, one button style, one icon set across the page" }
    }
  ]
}
```

```bash
node "$VUI/ui-verify/scripts/judge.mjs" .verified-ui/judge.json     # or: npx -y verified-ui judge .verified-ui/judge.json
```

Any score below 4 is a FAIL. Fix what the evidence names, then go back to step 2 with the next pass number.

Score honestly. A 5 means a senior product designer would ship it untouched. Inflated scores are worse than none, because the user trusts this report.

## 6. Report to the user

End with:
- the final verdict (PASS or FAIL) and the routes and color schemes covered
- automated checks passed out of total, and any skipped
- judge averages
- passes used
- for FAIL, the remaining findings, verbatim

```
Verified UI · PASS · pass 2 of 3
Routes /, /pricing · light and dark · 375, 768, 1440 px · slow-4g 4× CPU shift pass
Automated 17/17 · Judge hierarchy 4.5 · alignment 4.0 · density 4.0 · consistency 5.0
Fixed: contrast on .muted (3.9 → 5.6:1), CLS 0.162 → 0.004 (hero image sized), 3 tap targets
```

Keep the scorecard in `.verified-ui/latest.md` so /ui-ship can read it.

## Traps

| Trap | Why it fails | Do instead |
|---|---|---|
| Verifying only `/` | The changed route never gets checked | Every changed route |
| Light only on a themed app | Dark mode ships broken | A second pass with the dark flags |
| Hiding elements to pass | The product gets worse; the score lies | Fix the cause |
| `--throttle off` to pass CLS | Phones still see the shift | Fix the culprit |
| Judge scores without opening screenshots | The judge becomes fiction | Open every image at full size |
| Claiming done after pass 3 fails | The user ships a broken UI | Report the remaining findings |

## Hand off

- /ui-layout-shift for shift culprits that need a recording or an interaction.
- /ui-a11y for axe and keyboard findings beyond quick fixes.
- /ui-ship once everything passes.

Worked example with the measured before and after, the changes and the code diff: `references/example.md`.
