# Verified UI

UI skills for coding agents that check their own work.

Most UI skills tell the agent how to design. Verified UI makes the agent render what it built, measure it against 17 checks, look at the screenshots, and fix what fails before it tells you it is done.

**Site:** [verified-ui.vercel.app](https://verified-ui.vercel.app/) · every skill with a live example and a measured before and after.

**Built by Deep | Dragoon**, maker, builder and founder of Verified UI · follow [@0xDragoonLab](https://x.com/0xDragoonLab) on X for updates.

```bash
npx skills add Dragoon0x/verified-ui
```

Or from npm: `npx verified-ui` copies the skills to `.agents/skills` (`--claude` for `.claude/skills`, `--dir <path>` for anywhere else).

47 skills, organized by stage of work: set up, build screens, add motion, review and fix, ship and keep. Tested with Claude Code, Cursor, Codex and Gemini CLI (the skills CLI installs one copy to `.agents/skills` and links each agent to it). Free and MIT licensed.

## What ships

| | |
|---|---|
| Guidance | 47 skills with a shared structure: gather first, procedure, exact specs, code patterns, traps, a must-pass list and hand-offs. About 98,000 words across 109 files |
| Worked examples | Every skill ships `references/example.md`: the request, what the engine caught on the page an agent wrote without the skill, what the skill changed, the code diff, and the measured result |
| Engines | Four tools the skills run, 1,771 lines: the verify engine (17 checks and a visual judge), the layout-shift recorder (throttled phone, video, culprits, before and after), the frame recorder (dropped frames under 4× CPU) and a worst-case data generator |
| Proof | 47 before and after stories measured with the engine: 632 of 799 check results pass before, 799 of 799 after |

## What happens when you ask for a screen

```
/ui-start build our pricing page
```

1. **Profile.** `/ui-profile` scans your codebase and writes `design.md`: fonts, type scale, colors, radius, spacing, motion, components. Nothing to upload. Empty project? It picks one of 6 presets.
2. **Build.** The matching skill builds with your tokens only, real copy from your product, and every state (loading, empty, error).
3. **Verify.** `/ui-verify` opens the page in Chromium at 375, 768 and 1440 px, in light and dark, and runs 17 checks. Failures come back ranked by impact with a one-line fix each, and get re-measured, up to 3 passes.
4. **Judge.** The agent opens every screenshot and scores hierarchy, alignment, density and consistency, with evidence. Below 4 out of 5 fails. Vague or copy-pasted evidence is rejected.
5. **Ship.** `/ui-ship` re-verifies every changed route and returns SHIP or BLOCK.

## The standard

| # | Area | Check | Pass |
|---|---|---|---|
| 1 | Accessibility | axe scan | 0 serious or critical |
| 2 | Keyboard | Focus visible on every Tab stop | no invisible focus |
| 3 | Contrast | Text contrast | ≥ 4.5:1 body, ≥ 3:1 large |
| 4 | Layout | Cumulative layout shift, also on slow 4G with 4× CPU | < 0.1 |
| 5 | Layout | Horizontal overflow at 320 px | none |
| 6 | Touch | Tap targets at 375 px | ≥ 44 × 44 px |
| 7 | Type | Families | ≤ 2 text, ≤ 1 code |
| 8 | Type | Sizes per screen | ≤ 6 |
| 9 | Type | Body line height | 1.4 to 1.6 |
| 10 | Type | Body line length | 45 to 75 characters |
| 11 | Spacing | Padding, gaps, vertical margins | on your scale or the 4 px grid |
| 12 | Color | Raw literals outside token files | 0 |
| 13 | Tokens | Arbitrary Tailwind px values | 0 |
| 14 | Motion | Durations, animated properties | 100 to 400 ms, no layout properties, no `transition: all` |
| 15 | Motion | Reduced motion | no loops, nothing over 200 ms |
| 16 | AI tells | Stock gradients, gradient text, emoji icons, filler and placeholder copy | 0 |
| 17 | Runtime | Load errors | 0 |
| · | Judge | Visual score per screenshot | ≥ 4 / 5 on four dimensions |

Definitions and the fix for each check: [`skills/ui-verify/references/standard.md`](skills/ui-verify/references/standard.md).

## Proof

- **Before and after, every skill.** `site/stories/` holds one request per skill, the page an agent wrote without the skill, and the page with it. `node site/stories/measure.mjs` runs the engine on all 94 pages: **632 of 799** check results pass before, **799 of 799** after. The layout-shift story is recorded on a throttled phone: CLS **0.288 → 0**, with videos of both runs. Each skill page on the site shows its story; each skill folder carries it as `references/example.md`.
- **Engine tests.** `node tests/run.mjs` builds one page per check that must fail it, a clean page that must pass all 17, false-positive guards (order numbers like `#1042` are not colors, quoted terms in `<code>` are not filler), a dark-only contrast bug, a slow-network-only layout shift, layout-shift attribution and comparison, the frame recorder on janky and smooth pages, the stress generator, route discovery, the judge's evidence rules, the profile scanner and a lint of all 47 skills. Results: [`tests/RESULTS.md`](tests/RESULTS.md).
- **Demo page.** [`bench/demo/before.html`](bench/demo/before.html) is a pricing page written the way agents usually write one: **6 of 17** checks, FAIL. [`bench/demo/after.html`](bench/demo/after.html) is the same page after the loop: **17 of 17**, judge PASS (hierarchy 5.0, alignment 4.7, density 4.0, consistency 5.0). Scorecards and screenshots: [`bench/demo/scorecards`](bench/demo/scorecards).
- **This repo's site.** All 54 routes pass all 17 checks in light and in dark, source scan included: [`site/scorecard`](site/scorecard).

## The engines

Run them from the installed skills or straight from npm. They resolve `playwright` and `axe-core` from your project. Setup once: `npm i -D playwright axe-core && npx playwright install chromium`, then `npx verified-ui doctor` to check.

### Verify

```bash
npx verified-ui verify --url http://localhost:3000 --routes /,/pricing
# or: node .agents/skills/ui-verify/scripts/verify.mjs --url http://localhost:3000 --routes /,/pricing
```

| Flag | Does |
|---|---|
| `--routes auto` | Discovers file-based routes in Next.js (app and pages), SvelteKit and Astro; lists dynamic routes it skipped |
| `--file page.html` | Verifies a static file, served over local http so throttling applies |
| `--color-scheme dark` | Emulates a dark system preference |
| `--html-attr class=dark` | Sets a theme class or attribute before load |
| `--throttle slow-4g` | The extra layout-shift pass at 375 px on a slow network (`slow-3g`, `fast-4g` or `off`) |
| `--cpu 4` | CPU slowdown for that pass |
| `--src dir` / `--no-src` | Source scan for raw colors and arbitrary values |
| `--src-ignore a,b` | Leave deliberate bad examples or generated data out of the source scan |
| `--pass n` | Labels the fix-loop pass in the report |

Reports land in `.verified-ui/latest.md`, failing checks first in fix order. Layout-shift findings name the culprit: `/pricing @375px slow-4g: 0.162 · unsized media img.hero (0.151)`. Exit codes: 0 pass, 1 fail, 2 setup.

### Layout shift

```bash
npx verified-ui shift --url http://localhost:3000 --routes /pricing --label before
# fix, then prove it under the same conditions
npx verified-ui shift --url http://localhost:3000 --routes /pricing --label after --compare .verified-ui/shift/before
```

Loads each route on a throttled phone (slow 4G, 4× CPU, 375 px by default), scrolls to trigger lazy content, replays scripted clicks and typing (`--steps`), and records every shift with its cause (unsized media, content inserted above, font swap, animated layout, resized, style change), the culprit element and what moved. Writes `shift.md`, an mp4 per page with the moved boxes drawn, and with `--compare` a before and after report that names what was fixed, what is still there and what is new.

### Frames

```bash
npx verified-ui frames --url http://localhost:3000 --route /board --steps drag.json --label before
npx verified-ui frames --url http://localhost:3000 --route /board --steps drag.json --label after --compare .verified-ui/frames/before.json
```

Plays an interaction at 4× CPU slowdown and reports long and dropped frames, the worst frame, long animation frames with their scripts, and main-thread time split into layout, style and script.

### Stress data

```bash
npx verified-ui stress-data --fields customer:person,email:email,amount:money,due:date --rows 1000 --out fixtures/stress.json
```

Worst cases first (a 35-letter surname, a 68-character email, ¥ and € amounts, an invalid date, RTL text, script tags), then ordinary rows so pagination gets exercised.

## The skills

### 01 Set up (8)

Read the project and set the system every screen inherits.

| Skill | Does |
|---|---|
| `/ui-start` | Routes any UI request to the smallest set of skills and ends in verification. |
| `/ui-profile` | Reads the design system already in your code and writes design.md. Nothing to upload. |
| `/ui-typography` | Roles before sizes: six sizes, clear weights, measured lines and fonts that load without shift. |
| `/ui-color` | Semantic tokens with proven contrast, one accent, and no raw colors in components. |
| `/ui-layout` | One structure, one spacing scale, shared edges from 320 px to wide desktop. |
| `/ui-dark-mode` | A second palette designed on purpose, with elevation by lightness and no flash on load. |
| `/ui-icons` | One set, one stroke, sizes tied to text, and labels on every icon that acts. |
| `/ui-copy` | Buttons that say what happens, errors that say how to fix it, and no filler. |

### 02 Build screens (13)

Pages, flows and patterns built from your tokens, with every state.

| Skill | Does |
|---|---|
| `/ui-landing` | Marketing pages built from product facts, in the order visitors decide: what, who, proof, action. |
| `/ui-dashboard` | One question answered in five seconds, with KPIs, trend and detail tied to real fields. |
| `/ui-onboarding` | Five steps or fewer to the first real success, and it survives a refresh. |
| `/ui-pricing` | Plans that make the right choice obvious in ten seconds, with real prices and limits. |
| `/ui-settings` | Scannable sections, one save model per section, and guarded destructive actions. |
| `/ui-forms` | Short, forgiving forms with visible labels, the right autofill and errors that say how to fix it. |
| `/ui-tables` | Data tables built for finding one row fast, on every width, in every state. |
| `/ui-auth` | Sign in, sign up, magic link and codes that password managers fill without help. |
| `/ui-empty-states` | Audits every data view and gives it the loading, empty and error states people see first. |
| `/ui-navigation` | Top bars, sidebars, tab bars and mobile menus that always show where you are. |
| `/ui-command-menu` | A ⌘K palette that finds any page or action and never loses focus. |
| `/ui-search` | Results before you finish typing, facets with counts, and queries that live in the URL. |
| `/ui-charts` | The chart that answers the question fastest, labeled directly, readable by keyboard. |

### 03 Add motion (16)

Feedback, continuity and physics from tested parts.

| Skill | Does |
|---|---|
| `/ui-motion` | Motion assembled from tested Kinetiq components first, written by hand only when nothing fits. |
| `/ui-micro` | Every press, hover, toggle and copy answers within 100 ms, small and physical. |
| `/ui-springs` | One named set of springs, tuned once, interruptible everywhere. |
| `/ui-gestures` | Drag, swipe and pinch that track the finger 1:1 and finish with physics. |
| `/ui-sheets` | Bottom sheets and side drawers with snap points, drag to dismiss and correct focus. |
| `/ui-dialogs` | Overlays that come out of their trigger and go back into it. |
| `/ui-toasts` | Toasts that stack, swipe away, pause on hover and offer one chance to undo. |
| `/ui-page-transitions` | Route transitions that show direction without making anyone wait for content. |
| `/ui-shared-layout` | Elements that change size or place move as one continuous object, not a jump cut. |
| `/ui-list-motion` | Adds, removes, reorders and filters you can follow with your eyes. |
| `/ui-scroll-motion` | Reveals, progress and one parallax layer, inside a strict budget. |
| `/ui-loading-motion` | Skeletons, spinners and optimistic updates that make waiting feel shorter and never shift. |
| `/ui-number-motion` | Counters and prices that show the change and its direction without jitter. |
| `/ui-text-motion` | Headline reveals, label swaps and streaming text, with readability first. |
| `/ui-choreography` | Many elements entering as one composed sequence with one clear leader. |
| `/ui-expo-motion` | Native-feeling motion and gestures on the UI thread with Reanimated and Gesture Handler. |

### 04 Review and fix (8)

Measure, critique and stress the result, then fix what the numbers find.

| Skill | Does |
|---|---|
| `/ui-verify` | Renders, measures, screenshots and judges, then fixes until it passes or reports what is left. |
| `/ui-critique` | A scored design review where every finding names the element, the problem and the fix. |
| `/ui-stress` | Long names, huge numbers, empty fields, RTL and slow networks, then fixes what breaks. |
| `/ui-layout-shift` | Records shifts on a throttled phone with video, names the culprit, fixes it and proves it with a before and after. |
| `/ui-a11y` | Keyboard, screen reader, zoom and touch, tested like a user, beyond what scanners catch. |
| `/ui-motion-audit` | Every animation judged by its job: keep, fix, shorten or remove. |
| `/ui-motion-perf` | Steady frames by moving work to the compositor and measuring drops. |
| `/ui-reduced-motion` | Designed alternatives so every state change stays visible with less movement. |

### 05 Ship and keep (2)

Gate the merge and turn corrections into house rules.

| Skill | Does |
|---|---|
| `/ui-ship` | Re-verifies every route your branch touched and answers SHIP or BLOCK. |
| `/ui-learn` | Turns your corrections into written house rules every future session follows. |

### Workflows

| Workflow | Sequence |
|---|---|
| New product UI | /ui-profile → /ui-layout → /ui-landing → /ui-empty-states → /ui-micro → /ui-verify → /ui-ship |
| Audit and repair | /ui-verify → /ui-critique → /ui-layout → /ui-stress → /ui-layout-shift → /ui-verify |
| Motion polish | /ui-motion-audit → /ui-micro → /ui-springs → /ui-choreography → /ui-reduced-motion → /ui-motion-perf → /ui-verify |
| Mobile-first app | /ui-profile → /ui-navigation → /ui-sheets → /ui-gestures → /ui-a11y → /ui-verify |
| Design system | /ui-profile → /ui-typography → /ui-color → /ui-layout → /ui-icons → /ui-dark-mode → /ui-verify |
| Launch page | /ui-copy → /ui-landing → /ui-scroll-motion → /ui-layout-shift → /ui-verify → /ui-ship |

## Motion with Kinetiq

16 motion skills share one contract ([`skills/ui-motion/references/motion-contract.md`](skills/ui-motion/references/motion-contract.md)): durations by size, easing, named springs, interruptibility and reduced motion. `/ui-motion` installs tested components from the Kinetiq registry instead of improvising springs:

```bash
npx shadcn@latest registry add @kinetiq=https://www.kinetiqui.com/r/{name}.json
npx shadcn@latest add @kinetiq/pressure-button
```

## Site

`site/` is the docs site, live at [verified-ui.vercel.app](https://verified-ui.vercel.app/). Navigation follows the order you work in, with ⌘K search, a problem index, and a page per skill: a live example with 0.25× slow motion and a reduced-motion preview, **what it changed** (the request, the page without the skill and with it side by side, the checks that flipped, and the measured scores), when to reach for it, what it runs well with, which workflows include it, and the full SKILL.md your agent reads with its references and scripts. A Before and after page lists all 47 stories. Light and dark follow the system. Keyboard: `/` search, `[` and `]` previous and next page.

Build its data from the real skill files and the measured stories, then deploy the folder as a static site:

```bash
node site/stories/measure.mjs     # re-measure the stories (needs playwright and axe-core)
node site/stories/examples.mjs    # write references/example.md into every skill
node site/build.mjs
```

## Bench

`bench/` holds 12 fixed prompts, the protocol and a leaderboard script, so anyone can compare UI skill packs on identical prompts with identical scoring. Results are published in full, losses included.

## Maker

Verified UI is made by **Deep | Dragoon**, its maker, builder and founder. Follow [@0xDragoonLab](https://x.com/0xDragoonLab) on X for releases and what's next.

## License

MIT
