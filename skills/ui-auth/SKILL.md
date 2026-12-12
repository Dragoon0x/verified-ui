---
name: ui-auth
description: Build sign in, sign up, magic link, OAuth, password reset and two-factor screens that are fast, secure-feeling and work with password managers and autofill. Use when the user asks for a login page, sign in, sign up, authentication screens, forgot password, magic link, OTP, 2FA, or SSO buttons.
---

# ui-auth

Auth screens are a door. Get people through it in seconds, with their password manager doing the work.

Use the project's auth provider (Clerk, Auth.js, Supabase, Better Auth, Firebase) for logic; this skill owns the screens.

## Layout

- Single centered column, max 400 px, logo on top, H1 ("Sign in to Northwind" style: name the product).
- Order: OAuth buttons (if offered) → divider "or" → email field → password or magic link → primary button → secondary links.
- Sign in and sign up are separate routes with a link between them ("New here? Create an account").
- No marketing carousels next to the form on mobile. On desktop a quiet side panel is fine.

## Fields

| Field | Attributes |
|---|---|
| Email | `type="email" autocomplete="username" inputmode="email" autocapitalize="none" spellcheck="false"` |
| Password (sign in) | `type="password" autocomplete="current-password"`, show/hide toggle with `aria-label` |
| Password (sign up) | `autocomplete="new-password"`, live rules checklist (length ≥ 12, not breached if the provider checks), no confirm field |
| One-time code | Single input, `autocomplete="one-time-code" inputmode="numeric" pattern="[0-9]*"`, auto-submit when full, paste fills it |

Visible labels on every field. The form is a real `<form>` with a submit button so Enter and password managers work.

## Flows

1. **Sign in:** email + password, or email first then password on step 2 (lets SSO route by domain). Errors never reveal whether an email exists: "Email or password is incorrect".
2. **Magic link:** after submit, show "Check your email" with the address, a resend button disabled for 30 s with a countdown, and "Wrong email? Change it".
3. **Reset password:** same neutral confirmation regardless of account existence. Reset page signs the user in on success.
4. **2FA:** code screen with "Use a backup code" link and "Trust this device for 30 days" checkbox.
5. **OAuth:** buttons with provider logos and "Continue with Google" labels, in provider brand guidelines.

## States

- Submitting: button spinner, label "Signing in…", fields disabled but visible, width locked.
- Rate limited: say when they can try again.
- Session expired: return them to the page they were on after sign in (`?next=`).

## Done when

1. Password managers save and fill on sign up and sign in (test with the browser's manager).
2. Keyboard-only sign in works; Enter submits.
3. /ui-verify PASS on every auth route, including error and code states.
