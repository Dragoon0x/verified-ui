---
name: ui-auth
description: Build sign in, sign up, magic link, OAuth, password reset and two-factor screens that are fast, secure-feeling and work with password managers and autofill. Use when the user asks for a login page, sign in, sign up, authentication screens, forgot password, magic link, OTP, 2FA, or SSO buttons.
---

# ui-auth

Auth screens are a door. Get people through it in seconds, with their password manager doing the typing, and never leak whether an account exists. Generated auth pages fail with placeholder-only fields, no autocomplete, a gray 12 px "Forgot password?" link, and a gradient "Login" button that is not inside a form.

Use the project's auth provider (Clerk, Auth.js, Supabase, Better Auth, Firebase, a custom backend) for logic; this skill owns the screens.

## Gather first

1. Read `design.md`. Missing → run /ui-profile.
2. **Methods offered:** password, magic link, one-time code, OAuth providers, SSO by domain, passkeys. Only show what the backend supports.
3. **Policies:** password rules, rate limits, session length, 2FA requirement, whether sign-up is open or invite-only.
4. **Where people go after:** the `next` URL handling, first-run onboarding for new accounts.

## 1. Layout

- One centered column, 400 px at most, logo on top, an H1 that names the product: "Sign in to Northbill".
- Order: OAuth buttons (if offered) → a divider "or" → email → password or magic link → primary button → secondary links.
- Sign in and sign up are separate routes with links between them: "New to Northbill? Create an account".
- On phones, no marketing panel next to the form. On desktop a quiet side panel is fine.

## 2. Fields

| Field | Attributes |
|---|---|
| Email | `type="email" autocomplete="username" inputmode="email" autocapitalize="none" spellcheck="false"` |
| Password (sign in) | `type="password" autocomplete="current-password"`, a Show button tied to it |
| Password (sign up) | `autocomplete="new-password"`, rules shown before typing, live checklist, no confirm field |
| One-time code | One input, `autocomplete="one-time-code" inputmode="numeric" maxlength="6"`, submits when full, paste fills it |
| Name (sign up, if needed) | `autocomplete="name"`, one field rather than first and last |

Visible labels on every field. The form is a real `<form>` with a submit button, so Enter and password managers work.

```html
<form method="post" action="/sign-in">
  <label for="email">Email</label>
  <input id="email" name="email" type="email" autocomplete="username" inputmode="email" autocapitalize="none" spellcheck="false" required>
  <div class="label-row"><label for="password">Password</label><a href="/reset">Reset password</a></div>
  <div class="password">
    <input id="password" name="password" type="password" autocomplete="current-password" required>
    <button type="button" aria-controls="password" aria-pressed="false">Show</button>
  </div>
  <button type="submit">Sign in</button>
</form>
```

## 3. Flows

| Flow | Rules |
|---|---|
| Sign in | Email and password, or email first then password on step 2 (lets SSO route by domain). Errors never reveal whether the email exists: "Email or password is incorrect" |
| Magic link | After submit: "Check your email" with the address shown, Resend disabled for 30 s with a countdown, and "Wrong email? Change it" |
| Reset password | The same neutral confirmation whether or not the account exists. The reset page signs the user in on success |
| Two-factor | A code screen with "Use a backup code" and "Trust this device for 30 days" |
| OAuth | "Continue with Google" style labels with the provider's own logo, following its brand rules |
| Passkeys | Offer "Sign in with a passkey" when supported; `autocomplete="username webauthn"` on the email field enables autofill |
| Invites | Show who invited them and to which workspace before asking for anything |

## 4. States

| State | Treatment |
|---|---|
| Submitting | The button shows progress, label "Signing in…", fields stay visible, width locked |
| Wrong credentials | One neutral message above the button; the email stays filled, the password clears |
| Rate limited | When they can try again, in minutes |
| Account locked | Why, and the one way out (reset, contact) |
| Session expired | Return to the page they were on after signing in (`?next=`), validated to be same-origin |
| Unverified email | Resend verification from the same screen |

## 5. Security that people can see

- Never show "No account with this email" on sign in or reset: it confirms which emails exist.
- Allow paste in every field; blocking paste makes password managers fail and weakens passwords.
- No CAPTCHA by default; add it only after repeated failures.
- `next` redirects only to same-origin paths.

## Traps

| Trap | Why it fails | Do instead |
|---|---|---|
| Placeholder-only fields | Password managers and screen readers struggle | Labels and autocomplete tokens |
| Buttons outside a `<form>` | Enter does nothing; managers do not save | A real form with a submit button |
| 12 px gray "Forgot password?" | Fails contrast and tap size | A 44 px link next to the password label |
| Confirm password field | Doubles typing, adds no safety with a Show button | One field plus Show |
| "Login" button on a "Sign in" page | Inconsistent words | Match the title: Sign in |
| Different messages for unknown emails | Leaks which accounts exist | One neutral message |

## Must pass before done

1. Password managers save on sign up and fill on sign in (test with the browser's manager).
2. Keyboard-only sign in works; Enter submits; focus moves to errors.
3. /ui-verify passes on every auth route, including error, code and check-your-email states.

## Hand off

- /ui-forms for field details, /ui-onboarding for what happens after sign-up.
- /ui-copy for error messages.
- /ui-a11y for a screen reader pass.

Worked example with the measured before and after, the changes and the code diff: `references/example.md`.
