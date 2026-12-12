---
name: ui-verify
description: Render the UI in a real browser, screenshot it at 375, 768 and 1440 px, score it against the 17 checks of the Verified UI standard plus a visual judge, and fix it until it passes. Use when any UI changed, when the user says verify, check, audit, score, QA, review the UI or does this look right, and before calling any UI work done.
---

# ui-verify

You do not get to say a UI is done. The scorecard does.

This skill renders the page, measures it, screenshots it, makes you look at the screenshots, and loops until every check passes or 3 passes run out.

## 0. Setup (once per project)

```bash
npm i -D playwright axe-core && npx playwright install chromium
```

Find the engine. The skills CLI installs to `.agents/skills` and links agent folders to it:

```bash
for d in .agents/skills .claude/skills .cursor/skills .codex/skills .gemini/skills "$HOME/.agents/skills" "$HOME/.claude/skills"; do [ -f "$d/ui-verify/scripts/verify.mjs" ] && VUI="$d" && break; done
echo "${VUI:?Verified UI not found. Install it: npx skills add Dragoon0x/verified-ui}"
```

Add `.verified-ui/` to `.gitignore`.

## 1. Start the app

Start the dev server in the background and wait until it answers. Note the port. For a static HTML file, skip this and use `--file`.

## 2. Run the automated pass

```bash
node "$VUI/ui-verify/scripts/verify.mjs" --url http://localhost:3000 --routes /,/pricing --pass 1
```

| Flag | Use |
|---|---|
| `--routes /a,/b` | Every route you created or changed. Never only the home page when you changed another route |
| `--routes auto` | Discover file-based routes (Next.js app and pages, SvelteKit, Astro). Dynamic routes are listed as skipped: pass them with real values |
| `--file ./index.html` | A static file instead of a server |
| `--color-scheme dark` | Emulate a dark system preference |
| `--html-attr class=dark` | Set a theme attribute before load (`data-theme=dark` also works) |
| `--design path` | Defaults to `./design.md`. If it is missing, run /ui-profile first |
| `--no-src` | Skip the source scan (only when the source is not in this repo) |

Exit codes: `0` every automated check passed, `1` at least one failed, `2` setup problem.

If the project has a dark theme, run a second pass with the dark flags. Both must pass.

Read `.verified-ui/latest.md`. It opens with **Fix in this order**: failing checks ranked by impact, each with a one-line fix.

## 3. Fix loop (max 3 passes)

Work down the ranked list. Each finding gives a route, a selector, a value, or a file and line.

Rules:
1. Fix the cause, not the measurement. Never hide an element, shrink text to dodge overflow, or delete content to pass a check.
2. Fix with tokens from `design.md`. Never introduce a new literal to fix a check.
3. Do not touch passing areas.
4. Re-run with `--pass 2`, then `--pass 3`.
5. After pass 3, if anything still fails, stop. Report what still fails and why, with the finding text. Do not claim done.

`references/standard.md` explains every check and its fix.

## 4. Visual judge (required once the automated checks pass)

Open every screenshot listed in `.verified-ui/latest.json` with your image viewing tool, at full size. Do not score from memory of the code.

Score each screenshot on hierarchy, alignment, density and consistency using the anchors in `references/judge.md`. Every score needs evidence that names an element you saw. The judge script rejects evidence that is vague or reused across screens.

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
node "$VUI/ui-verify/scripts/judge.mjs" .verified-ui/judge.json
```

Any score below 4 is a FAIL. Fix what the evidence names, then go back to step 2 with the next pass number.

Score honestly. A 5 means a senior product designer would ship it untouched. Inflated scores are worse than none, because the user trusts this report.

## 5. Report to the user

End with:
- the final verdict (PASS or FAIL) and the routes and color schemes covered
- automated checks passed out of total, and any skipped
- judge averages
- passes used
- for FAIL, the remaining findings, verbatim

Keep the scorecard in `.verified-ui/latest.md` so /ui-ship can read it.
