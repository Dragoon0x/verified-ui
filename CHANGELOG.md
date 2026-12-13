# Changelog

## 1.2.1

- Maker credit: Verified UI is built by Deep | Dragoon ([@0xDragoonLab](https://x.com/0xDragoonLab)). The package now lists an author, the README has a Maker section, and every page of the docs site ends with a "Made by" footer and a Follow link.
- The release workflow skips `npm publish` when the tagged version is already on npm, so a release can be tagged after publishing by hand.

## 1.2.0

### Depth

- Every skill rewritten to one structure: gather first, procedure, exact specs, code patterns, traps, a must-pass list and hand-offs. SKILL.md guidance roughly doubled, to about 49,600 words across the 47 skills.
- Every skill ships `references/example.md`: the request, what the engine caught on the page written without the skill, what the skill changed, the code diff and the measured result, generated from the stories by `site/stories/examples.mjs`.
- New references: worst-case content catalog and locale stress (`ui-stress`), scores for nine common moments with a timeline helper (`ui-choreography`), Expo recipes from setup checks to swipe decks and testing (`ui-expo-motion`), layout-shift fixes by stack and an annotated report (`ui-layout-shift`), a trace reading guide (`ui-motion-perf`), a verdict catalog with a worked audit (`ui-motion-audit`), feel words to numbers (`ui-motion`), a full toast system (`ui-toasts`) and rule writing (`ui-learn`).
- Spec fixes found while deepening: highlights and delta flashes now hold and fade within the 100 to 400 ms range, spinners and typing indicators go static under reduced motion (the standard allows no loops), the drag velocity projection in the motion contract is stated in px/s.

### New skill

- `ui-layout-shift` (47 skills): records shifts on a throttled phone with video, names the culprit and the cause, fixes by cause, and proves the fix with a before and after comparison under the same conditions.

### Engines

- `ui-layout-shift/scripts/shift.mjs`: slow 4G and 4× CPU by default, a scroll pass, scripted steps (click, hover, type, press, wait, waitFor, scroll), seven causes, session-window CLS, mp4 videos with the moved boxes drawn, `report.html`, and `--compare` with fixed, still there and new culprits.
- `ui-verify/scripts/verify.mjs` 1.2.0: session-window CLS, culprits named in findings, an extra throttled layout-shift pass at 375 px (`--throttle`, `--cpu`), `--file` served over local http so throttling applies, and finished one-shot animations now checked from their declared keyframes.
- `ui-motion-perf/scripts/frames.mjs`: plays an interaction at 4× CPU and reports long and dropped frames, the worst frame, long animation frames with scripts, and layout, style and script time, with `--compare`.
- `ui-stress/scripts/stress-data.mjs`: generates worst-case fixtures for named field kinds.
- `ui-profile --force` keeps the House rules section.
- `verify --src-ignore a,b` leaves deliberate bad examples or generated data out of the source scan; `fixtures`, `__fixtures__`, `__snapshots__` and `__mocks__` folders are skipped by default.

### Command line

- `npx verified-ui verify | shift | frames | judge | profile | stress-data` run the engines from npm with no skills installed; `npx verified-ui doctor` checks the project can run them; `npx verified-ui list` and `--version`.

### Site

- A "What it changed" section on every skill page: the request, the page without and with the skill side by side, the checks that flipped and the measured scores, with videos for layout shift.
- A Before and after page listing all 47 stories: 632 of 799 check results pass before, 799 of 799 after.
- A live layout-shift example with a network toggle and a reserve switch; supporting files linked from every skill page.

### Tests

- New tests for `--src-ignore`; new groups for layout shift (attribution, video, compare, reserved slots, scripted clicks), the throttled verify pass, the frame recorder and the stress generator; GitHub Actions for tests on push and npm publish on tags.

## 1.1.0

- npm package with the `npx verified-ui` installer; Open Graph image.

## 1.0.0

- First release: 46 skills, the verify engine with 17 checks and the visual judge, the docs site.
