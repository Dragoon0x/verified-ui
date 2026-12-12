---
name: ui-forms
description: Build or fix forms with correct labels, validation, error messages, autofill and submit states that pass verification. Use when the user asks for a form, signup, login, checkout, contact form, input validation, multi-step form, or says the form is confusing or errors are bad.
---

# ui-forms

A good form is short, forgiving and impossible to lose.

## Gather first

1. Read `design.md`. Missing → run /ui-profile.
2. List the fields from the schema or API. For each: required or optional, type, validation rule, autocomplete token.
3. Cut every field the backend does not need now.

## Field anatomy

| Part | Rule |
|---|---|
| Label | Visible, above the input, tied with `for`/`id`. Never placeholder-only. |
| Optional marker | Mark the minority: if most fields are required, mark optional ones "(optional)". |
| Helper text | Under the label or input, `textMuted`, only when the format is not obvious. |
| Input | ≥ 44 px tall. Correct `type`, `inputmode`, `autocomplete`, `name`. Width hints the expected length (postcode short, address full). |
| Error | Under the input, `danger` color plus an icon, `aria-describedby` linking it, `aria-invalid="true"` on the input. |

## Autofill tokens (use these exact values)

`name`, `given-name`, `family-name`, `email`, `tel`, `organization`, `street-address`, `address-line1`, `address-level2` (city), `postal-code`, `country`, `cc-number`, `cc-exp`, `cc-csc`, `username`, `current-password`, `new-password`, `one-time-code`.

## Validation timing

- Validate a field on blur, not on every keystroke.
- After a field shows an error, re-validate on input so the error clears as soon as it is fixed.
- On submit, validate everything, focus the first invalid field, and show an error summary at the top for forms with more than 5 fields.
- Server errors map back to their field when possible.

## Error copy

Say what is wrong and how to fix it:
- "Enter an email address like name@company.com", not "Invalid input".
- "Password needs at least 12 characters, you have 8", not "Password too short".
No blame, no exclamation marks, no codes.

## Layout

- Single column. Two columns only for naturally paired short fields (first and last name, expiry and CVC).
- Related fields grouped under a `fieldset` with a `legend`.
- Primary submit left-aligned with the fields, full width on mobile.

## Submit states

| State | Treatment |
|---|---|
| Idle | Button names the action: "Create account", "Pay $29" |
| Submitting | Button disabled, spinner inside, label changes to "Creating account…", width fixed so nothing shifts |
| Success | Move the user forward (redirect or next step), or an inline confirmation that replaces the form |
| Failure | Error message above the button, all values kept, button re-enabled |

Never clear the form on error. Prevent double submit.

## Passwords and codes

Show/hide toggle with an accessible label. Strength or rule checklist that updates live. One-time codes: single input with `autocomplete="one-time-code"` and `inputmode="numeric"`, paste fills all digits.

## Done when

1. /ui-verify PASS, including 0 axe `label` violations.
2. Every field has the right autocomplete token.
3. You tested: submit empty, submit with one invalid field, submit valid. Each behaves as specified.
