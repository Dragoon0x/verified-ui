# Verified UI test results

Run 2026-12-13 05:28 UTC · **53/53 passed**

| Group | Test | Result |
|---|---|---|
| engine | clean page passes every check | PASS |
| engine | unnamed icon button | PASS |
| engine | focus indicator removed | PASS |
| engine | low contrast text | PASS |
| engine | banner inserted after load | PASS |
| engine | fixed width wider than 320 | PASS |
| engine | small standalone link | PASS |
| engine | three text families | PASS |
| engine | eleven font sizes | PASS |
| engine | tight body line height | PASS |
| engine | overlong lines at 1440 | PASS |
| engine | off-scale padding | PASS |
| engine | transition all | PASS |
| engine | layout property animated | PASS |
| engine | entrance animation on top, finished before measuring | PASS |
| engine | loop ignores reduced motion | PASS |
| engine | filler headline | PASS |
| engine | emoji as icon | PASS |
| engine | script error | PASS |
| engine | source: raw colors and arbitrary values caught | PASS |
| engine | source: "#1042" text, CSS tokens and SVG fills not flagged | PASS |
| engine | source: --src-ignore leaves out bad examples; fixtures folders skipped | PASS |
| engine | dark scheme measured (dark-only contrast bug caught) | PASS |
| engine | unsized image caught only by the slow-network pass, img named | PASS |
| engine | same image with width and height passes | PASS |
| engine | route discovery: groups flattened, dynamic and api skipped | PASS |
| shift | unsized image on slow 4G: over budget, blamed on the img | PASS |
| shift | annotated video recorded for the shift | PASS |
| shift | width and height on the img: CLS under 0.01 | PASS |
| shift | compare: before and after report names the fixed cause | PASS |
| shift | late banner: blamed on the inserted element | PASS |
| shift | reserved slot: same banner, no shift | PASS |
| shift | scripted click: late rows after input are caught | PASS |
| frames | height animated with forced reflow: long frames caught, exit 1 | PASS |
| frames | same panel with transform: within budget, compare printed | PASS |
| stress | generator: worst cases first, then ordinary rows | PASS |
| stress | generator: unknown field kind exits 2 | PASS |
| judge | valid scores pass | PASS |
| judge | score below 4 fails the verdict | PASS |
| judge | reused evidence is rejected | PASS |
| judge | vague short evidence is rejected | PASS |
| profile | empty project asks for a preset (exit 3) | PASS |
| profile | preset writes valid, parseable tokens | PASS |
| profile | existing design.md is protected without --force (exit 4) | PASS |
| profile | --force regenerates tokens and keeps House rules | PASS |
| profile | scan reads Tailwind v4 theme, fonts, Kinetiq registry, type usage | PASS |
| skills | 47 skills have valid frontmatter, matching names and "Use when" triggers | PASS |
| skills | every /ui- reference resolves to an existing skill (109 files) | PASS |
| skills | every referenced script and reference file exists | PASS |
| skills | engine has 17 checks, standard.md documents 17 | PASS |
| skills | every public "N checks" claim says 17 | PASS |
| skills | every public skill count says 47 | PASS |
| skills | site lists all 47 skills once, every related skill and workflow step exists | PASS |
