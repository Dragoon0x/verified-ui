---
name: ui-ship
description: Final gate before merging UI work. Re-verifies every changed route, checks states and copy, and returns SHIP or BLOCK with reasons. Use when the user says ship it, ready to merge, final check, pre-merge review, or before opening a pull request with UI changes.
---

# ui-ship

Default answer is BLOCK. SHIP is earned.

## 1. Find what changed

```bash
git diff --name-only origin/HEAD...HEAD 2>/dev/null || git diff --name-only HEAD~1
```

Map changed files to routes: page and layout files map directly; shared components map to every route that imports them (search with `grep -rl`). List the routes.

## 2. Fresh verification

Run /ui-verify on every route from step 1 with a new pass number (`--routes auto` lists every file-based route if the diff touched shared layout). A scorecard older than the last code change does not count.

## 3. Gate checklist

Each item is a hard requirement.

| Gate | Requirement | How to check |
|---|---|---|
| Scorecard | Final verdict PASS for every changed route | `.verified-ui/latest.json` → `verdict` |
| States | Every data view has loading, empty and error states, reachable in code | Read the components. Name the state for each. |
| Keyboard | Every interactive element reachable with Tab, visible focus ring, Escape closes overlays | Tab through in Playwright or read the components |
| Copy | No blocklist phrases, no placeholder content, buttons say what they do ("Save changes", not "Submit") | Grep the changed files |
| Tokens | No new literals in the diff | `git diff` and look for hex, rgb, px arbitrary values |
| Console | No errors or React key warnings on load | Scorecard runtime check plus dev console |
| Dark mode | If the project has a dark theme, changed routes pass verify in it | Re-run verify with `--color-scheme dark` or `--html-attr class=dark` |

## 4. Verdict

Output exactly this block:

```
VERDICT: SHIP | BLOCK
Routes: /, /pricing
Automated: 17/17 · Judge: hierarchy 4.5, alignment 4.5, density 4.0, consistency 5.0
Blocking:
- <gate>: <specific finding with file or selector>
Non-blocking:
- <anything worth fixing later>
```

BLOCK if any gate fails. List every blocking item with the exact file, selector or finding. Do not soften a BLOCK into a SHIP with notes.
