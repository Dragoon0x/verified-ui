---
name: ui-forms
description: Build or fix forms with correct labels, validation, error messages, autofill and submit states that pass verification. Use when the user asks for a form, signup, login, checkout, contact form, input validation, multi-step form, or says the form is confusing or errors are bad.
---

# ui-forms

A good form is short, forgiving and impossible to lose. Generated forms fail in the same places every time: placeholders instead of labels, no autofill, errors that say "Invalid input", validation that shouts on the first keystroke, and a submit button that can be pressed twice.

## Gather first

1. Read `design.md`. Missing → run /ui-profile.
2. **List the fields** from the schema or API. For each: required or optional, type, validation rule, autocomplete token, and why the backend needs it now.
3. **Cut** every field the backend does not need now. Every field removed raises completion.
4. The form library in use (React Hook Form, Formik, Conform, server actions, plain HTML). Work with it; do not add a second one.
5. The validation schema, if one exists (Zod, Yup, Valibot). Errors come from one source of truth on client and server.

## 1. Field anatomy

| Part | Rule |
|---|---|
| Label | Visible, above the input, tied with `for` and `id`. Never placeholder-only: placeholders vanish on typing and fail contrast |
| Optional marker | Mark the minority. If most fields are required, mark optional ones "(optional)" |
| Helper text | Under the label or input in text-muted, only when the format or reason is not obvious; linked with `aria-describedby` |
| Input | 44 px tall or more. Correct `type`, `inputmode`, `autocomplete`, `name`. Width hints the expected length |
| Error | Under the input in the danger color with an icon, linked with `aria-describedby`; `aria-invalid="true"` on the input |

```tsx
function Field({ id, label, hint, error, optional, ...input }) {
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;
  return (
    <div className="field">
      <label htmlFor={id}>{label}{optional && <span className="muted"> (optional)</span>}</label>
      {hint && <p id={`${id}-hint`} className="hint">{hint}</p>}
      <input id={id} name={id} aria-invalid={error ? true : undefined} aria-describedby={describedBy} {...input} />
      {error && <p id={`${id}-error`} className="error"><AlertIcon aria-hidden="true" />{error}</p>}
    </div>
  );
}
```

## 2. Autofill tokens (exact values)

`name`, `given-name`, `family-name`, `email`, `tel`, `organization`, `street-address`, `address-line1`, `address-line2`, `address-level2` (city), `address-level1` (state), `postal-code`, `country`, `cc-name`, `cc-number`, `cc-exp`, `cc-csc`, `username`, `current-password`, `new-password`, `one-time-code`, `bday`.

Pair them with keyboards: `type="email"`, `type="tel"`, `inputmode="numeric"` for codes and card numbers (not `type="number"`, which adds spinners and drops leading zeros).

## 3. Validation timing

- Validate a field on **blur**, not on every keystroke. Nobody has finished typing an email at "s".
- Once a field shows an error, re-validate on **input** so it clears the moment it is fixed.
- On **submit**, validate everything, move focus to the first invalid field, and for forms with more than 5 fields show an error summary at the top with links to each field.
- **Server errors** map back to their field (`{ field: 'email', message: 'An account with this email exists. Sign in instead.' }`); unknown ones go above the submit button.

```ts
const [touched, setTouched] = useState<Record<string, boolean>>({});
const showError = (name: string) => (touched[name] || submitted) && errors[name];
// onBlur → setTouched({ ...touched, [name]: true }); onChange after an error → revalidate(name)
```

## 4. Error copy

Say what is wrong and how to fix it, with the user's value when it helps:
- "Enter an email address like name@company.com", not "Invalid input".
- "Password needs at least 12 characters. You have 8.", not "Password too short".
- "Card number is 16 digits. You entered 12."
No blame, no exclamation marks, no error codes in the message (log them).

## 5. Layout

- One column. Two columns only for naturally paired short fields: first and last name, expiry and security code, city and postal code.
- Related fields grouped in a `fieldset` with a `legend` (shipping address, payment).
- The submit button left-aligned with the fields; full width on phones.
- Long forms split into steps by topic, not by count; see /ui-onboarding for multi-step rules.

## 6. Submit states

| State | Treatment |
|---|---|
| Idle | The button names the action: "Create account", "Pay $1,240.00" |
| Submitting | Disabled, progress inside, label "Creating account…", width fixed so nothing shifts |
| Success | Move forward (redirect, next step) or replace the form with an inline confirmation |
| Failure | Message above the button, every value kept, the button enabled again |

Never clear a form on error. Prevent double submit by disabling during the request and keying the request (idempotency key) on payments.

## 7. Passwords, codes and sensitive fields

- Show and hide toggle as a real button tied to the field: `aria-controls`, `aria-pressed`, label "Show password".
- Rules shown before typing ("At least 12 characters"), updated live as a checklist; no hidden rules revealed only on failure.
- Allow paste everywhere, including passwords and codes.
- One-time codes: one input with `autocomplete="one-time-code"`, `inputmode="numeric"`, `maxlength` set; pasting fills it.
- Card fields: use the payment provider's hosted fields; style them to match the tokens.

## Traps

| Trap | Why it fails | Do instead |
|---|---|---|
| Placeholder as label | Disappears on typing; low contrast | Visible label |
| Red border as the only error | Invisible to color-blind users and screen readers | Message, icon, `aria-invalid`, `aria-describedby` |
| Validate on every keystroke | Errors before people finish | Blur, then input after an error |
| "Submit" | Says nothing | Name the outcome |
| `type="number"` for codes | Spinners, scroll changes values, leading zeros lost | `inputmode="numeric"` |
| Clearing fields after a server error | People retype everything and leave | Keep values, point at the field |

## Must pass before done

1. /ui-verify passes, including 0 axe label violations and tap targets ≥ 44 px.
2. Every field has the right autocomplete token and keyboard.
3. You tested three submissions: empty, one invalid field, valid. Each behaves as specified, with focus moved and nothing cleared.

## Hand off

- /ui-auth for sign-in and sign-up specifics.
- /ui-copy for labels, helpers and errors.
- /ui-a11y for a full keyboard and screen reader pass on complex forms.

Worked example with the measured before and after, the changes and the code diff: `references/example.md`.
