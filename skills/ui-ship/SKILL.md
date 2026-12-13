---
name: ui-ship
description: Final gate before merging UI work. Re-verifies every changed route, checks states and copy, and returns SHIP or BLOCK with reasons. Use when the user says ship it, ready to merge, final check, pre-merge review, or before opening a pull request with UI changes.
---

# ui-ship

The default answer is BLOCK. SHIP is earned with fresh evidence: a scorecard from after the last code change, on every route the change touched, in every theme the product has.

## 1. Find what changed

```bash
git diff --name-only "$(git merge-base origin/HEAD HEAD 2>/dev/null || echo HEAD~1)"...HEAD
git diff --name-only            # plus uncommitted work
```

Map changed files to routes:

| Changed file | Routes |
|---|---|
| A page or route file (`app/pricing/page.tsx`) | That route |
| A layout (`app/layout.tsx`, `app/(app)/layout.tsx`) | Every route under it (`--routes auto`) |
| A shared component | Every route that imports it: `grep -rl "from '@/components/Button'" app src` |
| Tokens, global CSS, `design.md` | Every route |

List the routes before going on.

## 2. Fresh verification

Run /ui-verify on every route from step 1 with a new pass number. A scorecard older than the last code change does not count.

```bash
$VERIFY --url http://localhost:3000 --routes /,/pricing,/settings/billing --pass 1
$VERIFY --url http://localhost:3000 --routes /,/pricing,/settings/billing --pass 1 --html-attr class=dark   # themed products
```

`$VERIFY` is set as in /ui-verify step 0. The default run includes the throttled layout-shift pass at 375 px.

## 3. Gate checklist

Each gate is a hard requirement.

| Gate | Requirement | How to check |
|---|---|---|
| Scorecard | PASS on every changed route: automated 17/17, judge ≥ 4 on every dimension | `.verified-ui/latest.json` → `verdict`, plus `judge.json` |
| Layout shift | CLS < 0.1 on every route, including slow-4g with 4× CPU; interactive changes checked with /ui-layout-shift steps | The cls check; `shift.md` for interactions |
| States | Every data view has loading, empty and error states, reachable in code | Read the components; name the state for each |
| Keyboard | Every control reachable with Tab, visible focus, Escape closes overlays | The focus-visible check plus a Tab pass |
| Copy | No blocklist phrases, no placeholder content, buttons say what they do | The ai-tells check plus a read of the diff |
| Tokens | No new literals in the diff | The raw-color and arbitrary-values checks plus `git diff` |
| Console | No errors or framework warnings on load | The runtime check plus the dev console |
| Dark mode | If the product has a dark theme, changed routes pass in it | The dark pass from step 2 |
| Motion | Durations in range, reduced motion honored | The motion and reduced-motion checks |

Look for new literals in the diff:

```bash
git diff -U0 | grep -E '^\+' | grep -nE '#[0-9a-fA-F]{3,8}\b|rgba?\(|\[[0-9]+px\]' | grep -vE 'tokens|theme|design\.md'
```

## 4. Verdict

Output exactly this block:

```
VERDICT: SHIP | BLOCK
Routes: /, /pricing, /settings/billing · light and dark
Automated: 17/17 · Judge: hierarchy 4.5, alignment 4.5, density 4.0, consistency 5.0
Layout shift: worst 0.012 (/pricing @375px slow-4g)
Blocking:
- <gate>: <specific finding with file, selector or value>
Non-blocking:
- <anything worth fixing later>
```

BLOCK if any gate fails. List every blocking item with the exact file, selector or finding. Never soften a BLOCK into a SHIP with notes.

## 5. Pull request summary (on SHIP)

```
## UI verification
Verified UI · 17/17 on 3 routes · light and dark · 375 / 768 / 1440 px · slow-4g shift pass
Judge: hierarchy 4.5 · alignment 4.5 · density 4.0 · consistency 5.0
Fixed during review: contrast on .muted (3.9 → 5.6:1), hero CLS 0.162 → 0.004
```

## Traps

| Trap | Why it fails | Do instead |
|---|---|---|
| Reusing an old scorecard | The change after it is unverified | Verify after the last change |
| Only the routes in the page files | Shared components break other routes | Map imports |
| Light only | The dark theme ships broken | Both passes |
| SHIP with "minor issues" | Gates stop meaning anything | BLOCK until fixed |
| Vague blockers ("fix spacing") | Nobody knows what to change | File, selector, value |

## Must pass before done

The verdict block is printed with every changed route covered, and every blocking item names a file, selector or value.

## Hand off

- On BLOCK: the skill that owns each failing gate (/ui-verify, /ui-layout-shift, /ui-empty-states, /ui-a11y, /ui-copy).
- On SHIP: /ui-learn if the review surfaced a rule worth keeping.

Worked example with the measured before and after, the changes and the code diff: `references/example.md`.
