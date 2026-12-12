---
name: ui-critique
description: Give a structured design critique of an existing screen or screenshot with scored dimensions, specific findings tied to elements, and a prioritized fix list, without changing code unless asked. Use when the user asks for a design review, critique, feedback on a screen, what is wrong with this UI, rate my design, or shares a screenshot for review.
---

# ui-critique

Critique is specific or it is useless. Every finding names an element, says why it matters and how to fix it.

## 1. Get the evidence

- A running route: run /ui-verify to get screenshots at 375, 768, 1440 and the automated findings.
- A screenshot the user shared: use it as is; note which widths are missing.
- Read design.md if present so findings respect the project's system.

## 2. Score

Use the judge rubric (`ui-verify/references/judge.md`) for hierarchy, alignment, density and consistency, plus two more for critique:

| Dimension | 5 means |
|---|---|
| Clarity | A first-time user knows what the screen is for and what to do in 5 seconds |
| Craft | States, edges, details and copy are finished; nothing feels default |

## 3. Findings

Write each finding in this exact shape:

```
[Severity] Element → Problem → Why it matters → Fix
```

Severity: **Blocker** (breaks a task or accessibility), **Major** (hurts comprehension or trust), **Minor** (polish).

Example:
`[Major] Pricing cards → "Pro" and "Team" buttons are both filled → the recommended plan does not stand out, slowing the decision → make only Pro filled, Team outline.`

Rules:
1. Cite what you see in the screenshot, not guesses about intent.
2. Maximum 12 findings, ordered by severity then impact. If there are more, group the minor ones.
3. Include at least 2 things that work and should be kept, so fixes do not regress them.
4. No taste-only opinions without a reason tied to the user's task.

## 4. Output

1. One-line summary: the most important change.
2. Score table.
3. Findings list.
4. Keep list.
5. Offer: apply the fixes (route to the right ui- skills via /ui-start).

## Done when

The critique follows the shape above and every finding is actionable by someone who did not see the conversation.
