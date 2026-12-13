---
name: ui-onboarding
description: Build or fix signup, first-run setup, welcome flows and product tours that get a new user to their first success fast and pass verification. Use when the user asks for onboarding, signup flow, setup wizard, welcome screen, first-run experience, getting started checklist or product tour.
---

# ui-onboarding

Onboarding has one goal: the user's first real success. Every step that does not move toward it gets cut, defaulted or deferred. Generated onboarding fails by welcoming instead of doing: a five-slide carousel of features, tiny dots for progress, and a "You're all set!" screen that leaves people on an empty dashboard.

## Gather first

1. Read `design.md`. Missing → run /ui-profile.
2. **Define the first success** in one line: "User sends their first invoice", "User deploys a project". Find where in the app that happens.
3. **List every field and decision** currently asked before that moment. Mark each one:

| Mark | Meaning | Treatment |
|---|---|---|
| Required now | The first success is impossible without it | Ask it, in the step where it is needed |
| Can default | A sensible value exists (timezone, currency, workspace name from the email domain) | Prefill it; editable later in settings |
| Can ask later | Useful but not needed yet (logo, team invites, billing) | Move to a checklist or settings |

4. Where the data comes from: email domain, OAuth profile, browser locale, an import file. Everything you can infer is a question you do not ask.

## 1. Flow rules

- Ask only required-now fields. Default the rest.
- 3 to 5 steps at most before the first success. Each step has one decision or one group of related fields.
- Progress in words and a bar: "Step 2 of 4". Never dots alone.
- Every step after the first has Back. Optional steps have Skip, and skipping never loses entered data.
- Persist as the user goes. A refresh resumes at the same step with the same answers.
- The last step lands inside the product, doing the first-success action. No "You're all set!" dead end.

## 2. Each step

| Element | Rule |
|---|---|
| Title | What this step is for, 3 to 7 words: "Connect your bank for payouts" |
| Helper line | Why it is asked, under 20 words |
| Fields | Follow /ui-forms: labels, autocomplete, inline errors |
| Primary button | Names the next step ("Continue to team setup"); the last one names the outcome ("Create workspace") |
| Secondary | Back as a quiet button on the left; Skip on optional steps |

Single column, 480 px wide at most, centered on the page with content left-aligned inside it.

```tsx
function Step({ index, total, title, helper, children, onNext, onBack, onSkip, primaryLabel, pending }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), [index]);          // screen readers hear the new step
  return (
    <form className="step" onSubmit={(e) => { e.preventDefault(); onNext(new FormData(e.currentTarget)); }}>
      <p className="small muted" aria-live="polite">Step {index} of {total}</p>
      <div role="progressbar" aria-label="Setup progress" aria-valuemin={0} aria-valuemax={total} aria-valuenow={index - 1} className="bar"><span style={{ width: `${((index - 1) / total) * 100}%` }} /></div>
      <h1 ref={heading} tabIndex={-1}>{title}</h1>
      <p className="lede">{helper}</p>
      {children}
      <div className="actions">
        {onBack && <button type="button" className="btn btn-ghost" onClick={onBack}>Back</button>}
        {onSkip && <button type="button" className="btn btn-ghost" onClick={onSkip}>Skip for now</button>}
        <button className="btn btn-primary" disabled={pending} aria-busy={pending}>{primaryLabel}</button>
      </div>
    </form>
  );
}
```

## 3. Persistence

| Option | Use when |
|---|---|
| Server draft (best) | Accounts exist from step 1; resume works across devices |
| URL step plus local storage | Before the account exists; `?step=2` survives refresh, answers in `localStorage` |
| In-memory only | Never: a refresh or a back gesture loses everything |

Validate each step on the server too; a resumed flow can carry stale data.

## 4. Getting-started checklist

When the product has several setup tasks that are not needed for the first success:

- 3 to 5 tasks, each a verb title plus the time it takes ("Connect a bank account · 2 min").
- A labelled progress bar and "1 of 3 done".
- Done tasks stay visible with a check and muted text; the next task shows its primary action.
- Dismissible ("Finish later"), and reopenable from the help menu. Never a modal that blocks the product.

## 5. Tours

Only when the UI has a non-obvious core interaction. At most 3 tooltips, each anchored to the real element, dismissible with Escape and a visible close button, never covering the control they describe, never auto-advancing. A short inline hint beside the control beats a tour.

## 6. States

- **Between steps:** the button shows progress and keeps its width; inputs stay visible; nothing jumps.
- **Server errors:** inline at the field or above the button; the form keeps every value.
- **Returning mid-flow:** "Welcome back. You were connecting a bank account" with Continue.
- **Invite flows:** the inviter's name and the workspace name on the first screen.

## 7. Phones

- The primary button sits in a footer pinned above the safe area: `padding-bottom: max(16px, env(safe-area-inset-bottom))`.
- Correct `inputmode` and `autocomplete` on every field so the right keyboard and autofill appear.
- The focused field stays visible above the keyboard: `scroll-margin-bottom` on inputs, no fixed elements covering them.

## Traps

| Trap | Why it fails | Do instead |
|---|---|---|
| Welcome carousel of features | Nobody reads it; it delays the first success | Go straight to step 1 |
| Asking for team size, role and goals | Data for marketing, friction for the user | Default or ask later |
| 8 px progress dots | Invisible, unlabeled, too small to tap | "Step 2 of 4" plus a labelled bar |
| 12 px gray Skip link | Fails contrast and tap size | A 44 px quiet button |
| Ending on "You're all set!" | Leaves people on an empty screen | Land them in the first-success action |
| Losing answers on refresh | People abandon | Persist every step |

## Must pass before done

1. /ui-verify passes on every step (each step rendered by URL or a test route).
2. 5 steps or fewer before the first success; every field marked and justified.
3. The flow survives a refresh mid-way with answers intact.
4. Focus moves to each new step's heading; Back and Skip work from the keyboard.

## Hand off

- /ui-forms for the fields, /ui-auth for the account creation step.
- /ui-empty-states for the screen people land on if they skip.
- /ui-copy for step titles and helpers.

Worked example with the measured before and after, the changes and the code diff: `references/example.md`.
