---
name: ui-critique
description: Give a structured design critique of an existing screen or screenshot with scored dimensions, specific findings tied to elements, and a prioritized fix list, without changing code unless asked. Use when the user asks for a design review, critique, feedback on a screen, what is wrong with this UI, rate my design, or shares a screenshot for review.
---

# ui-critique

Critique is specific or it is useless. Every finding names an element, says what is wrong, why it matters to the person using the screen, and how to fix it. "Feels cluttered" and "could be more modern" are not findings.

This skill does not change code unless the user asks. It produces a scored review someone else could act on without having seen the conversation.

## Gather first

1. **The evidence:**
   - A running route: run /ui-verify for screenshots at 375, 768 and 1440 px plus the automated findings.
   - A screenshot the user shared: use it as is and note which widths and states are missing.
2. **The screen's job:** who uses it and what they came to do. If unclear, infer it from the screen and state the assumption in the summary.
3. `design.md`, if present, so findings respect the project's system.

## 1. Look before you judge

Spend the first pass describing, not judging:

1. What is the first thing the eye lands on? The second? The third?
2. What is the primary action, and how many elements compete with it?
3. How many distinct text sizes, colors, radii and button styles are visible?
4. Where do edges line up, and where do they almost line up?
5. What happens at 375 px?

These answers become the evidence for the scores.

## 2. Score

Use the judge rubric (`ui-verify/references/judge.md`) for hierarchy, alignment, density and consistency, plus two dimensions for critique:

| Dimension | 5 means | 3 means |
|---|---|---|
| Hierarchy | One clear focal point; order of importance obvious | Two or more elements compete |
| Alignment | Every element sits on a shared edge or grid | Several near-misses of 2 to 8 px |
| Density | Spacing follows a scale; groups read as groups | Cramped in places, sparse in others |
| Consistency | One style per component type | Two button styles or radii for the same job |
| Clarity | A first-time user knows what the screen is for and what to do in 5 seconds | Purpose clear, next step unclear |
| Craft | States, edges, details and copy are finished; nothing looks default | Happy path polished, edges unfinished |

Every score cites one element as evidence.

## 3. Findings

Write each finding in this exact shape:

```
[Severity] Element → Problem → Why it matters → Fix
```

Severity:
- **Blocker:** breaks a task or accessibility (fails a verify check, unreachable action, unreadable text).
- **Major:** hurts comprehension or trust (competing CTAs, unclear labels, misaligned grid).
- **Minor:** polish (a 2 px misalignment, inconsistent icon weight).

Examples:

```
[Blocker] Muted helper text under the email field → #a0a0a0 on #ffffff is 2.6:1 → unreadable for many people, fails contrast → use the muted token (#595959, 7:1).
[Major] Pricing cards → "Pro" and "Team" buttons are both filled → the recommended plan does not stand out, slowing the decision → keep Pro filled, make Team outline.
[Minor] Card grid at 1440 px → right column ends 6 px short of the header's edge → the page looks slightly off → set the grid on the container's max width.
```

Rules:
1. Cite what you see, not guesses about intent.
2. 12 findings at most, ordered by severity, then impact. Group the remaining minor ones.
3. Include at least 2 things that work and should be kept, so fixes do not regress them.
4. No taste-only opinions without a reason tied to the user's task.
5. Every color, size and spacing claim is measured (from verify output or the screenshot), not estimated.

## 4. Output

1. **Summary:** one line with the single most important change.
2. **Score table:** six dimensions with evidence.
3. **Findings:** in the shape above.
4. **Keep:** what works.
5. **Next:** offer to apply the fixes, routed to the right skills through /ui-start.

```
Summary: The pricing page has no recommended plan; make Pro the only filled card and button.

| Dimension   | Score | Evidence |
|-------------|-------|----------|
| Hierarchy   | 2     | Three filled buttons of equal weight |
| ...
```

## Traps

| Trap | Why it fails | Do instead |
|---|---|---|
| "Feels cluttered" | Nobody can act on it | Name the elements and the spacing values |
| 30 findings | The important ones get lost | 12 at most, grouped |
| Only negatives | Fixes break what worked | A keep list |
| Estimating contrast | Wrong numbers lose trust | Measure |
| Rewriting the screen unasked | The user wanted a review | Offer, then apply on request |

## Must pass before done

The critique follows the shape above, every score has evidence, and every finding is actionable by someone who did not see the conversation.

## Hand off

- /ui-start to route the fixes to the right skills.
- /ui-verify to measure before and after.
- /ui-learn when the user agrees with a finding that should become a rule.

Worked example with the measured before and after, the changes and the code diff: `references/example.md`.
