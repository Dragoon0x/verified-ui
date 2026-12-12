---
name: ui-settings
description: Build or fix account, workspace, team, notification and billing settings that are easy to scan, safe to change and pass verification. Use when the user asks for a settings page, preferences, account page, profile settings, team management, notification settings or admin configuration.
---

# ui-settings

Settings are scanned, not read. Users arrive looking for one control. Make every control findable and every change safe.

## Gather first

1. Read `design.md`. Missing → run /ui-profile.
2. List every setting from the data model or API. For each: label, type (toggle, select, text, list), default, who can change it, whether it is destructive.

## Structure

| Area | Rules |
|---|---|
| Navigation | Left nav at ≥ 1024 px with sections (Account, Workspace, Members, Notifications, Billing, Security, Advanced). At < 1024 px: a list of sections that opens each as its own page. Deep-linkable URLs per section. |
| Section page | Title, one-line description, then groups of related settings. |
| Group | Group title, then rows. 3 to 7 rows per group. |
| Row | Label and helper text on the left, control on the right at ≥ 768 px. Stacked at < 768 px. |
| Danger zone | Last group on the page, `danger` colored border or label, each action described in plain words. |

## Save model (pick one per section, never mix)

- **Instant:** toggles and selects apply on change, confirm with a toast that offers Undo for 5 seconds.
- **Explicit:** text fields and multi-field forms use a Save button that is disabled until something changes, and a sticky bar "You have unsaved changes · Discard · Save" when the user scrolls away. Warn before leaving with unsaved changes.

## Destructive actions

- Describe the consequence: "Delete workspace and all 14 projects. This cannot be undone."
- Confirm in a dialog. For irreversible deletes, type the name to confirm.
- The confirm button uses the `danger` token and names the action: "Delete workspace".

## Members and lists

Follow /ui-tables. Include invite with role selection, pending invites with resend and revoke, role change with a confirmation when downgrading an admin.

## States

- Loading: skeleton rows matching the final layout.
- Save in progress: control disabled, spinner in the Save button, button width unchanged.
- Save error: message under the field that failed, input value kept.
- Permission-limited: controls visible but disabled with a line saying who can change them.

## Done when

1. /ui-verify PASS on every settings section route.
2. Every destructive action has a consequence line and a confirmation.
3. Every section is reachable by URL.
