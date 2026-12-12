# Bench protocol

The bench turns "this skill pack is better" into a number anyone can reproduce.

## Conditions

Run every prompt in `prompts.md` under each condition:

| ID | Condition |
|---|---|
| C0 | No skills installed |
| C1 to C3 | One other public UI skill pack each, installed with its documented command |
| VUI | Verified UI, invoked through `/ui-start` |

Hold constant: agent, model, temperature defaults, starting commit, prompt text. One fresh session per run. 3 runs per prompt per condition. Do not intervene during a run, and do not answer clarifying questions beyond "use your best judgment".

## Scoring

After each run, from the bench app root:

```bash
node path/to/verified-ui/skills/ui-verify/scripts/verify.mjs --url http://localhost:3000 --routes <route> --out bench-results/<condition>/<prompt>-run<n>
```

The automated checks are identical for every condition, so no pack is graded by its own rules. The verify engine does not know which condition produced the page.

Blind pick: put the 1440 and 375 screenshots for one prompt from all conditions side by side with labels removed and order shuffled. Ask at least 10 designers "Which would you ship?". Record picks.

## Leaderboard

```bash
node bench/leaderboard.mjs bench-results
```

Writes `bench-results/leaderboard.md` and `bench-results/leaderboard.json`:
- automated checks passed, averaged per condition and per prompt
- full-pass rate (all 17 automated checks green)
- most common failing checks per condition

Add blind-pick results to `bench-results/blind.json` as `{ "P01": { "C0": 1, "VUI": 7, ... } }` and re-run the leaderboard to include win rates.

## Publishing rules

- Publish every run, including losses. Selective results destroy trust.
- Publish screenshots next to scores.
- Re-run when a major model or agent version ships and date every table.
