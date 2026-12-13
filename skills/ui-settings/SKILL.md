---
name: ui-settings
description: Build or fix account, workspace, team, notification and billing settings that are easy to scan, safe to change and pass verification. Use when the user asks for a settings page, preferences, account page, profile settings, team management, notification settings or admin configuration.
---

# ui-settings

Settings are scanned, not read. People arrive looking for one control, change it, and leave. Make every control findable by its name, every change safe and visibly saved, and every destructive action impossible to trigger by accident.

## Gather first

1. Read `design.md`. Missing → run /ui-profile.
2. **List every setting** from the data model or API. For each one:

| Field | Example |
|---|---|
| Label and what it does | "Invoice overdue: the day after the due date, once per invoice" |
| Control type | Switch, select, text, radio group, list |
| Default | On |
| Who can change it | Owner and admins |
| Save model | Instant or explicit |
| Destructive? | No |

3. The sections that already exist and their URLs. Settings URLs get bookmarked and linked from emails; keep them stable.

## 1. Structure

| Area | Rules |
|---|---|
| Navigation | Left nav from 1024 px with sections (Account, Workspace, Members, Notifications, Billing, Security, Advanced). Below 1024 px: a list of sections, each opening as its own page. Every section deep-linkable |
| Section page | Title, one-line description of what is here, then groups |
| Group | A heading, then 3 to 7 rows. More rows → split the group |
| Row | Label and helper on the left, control on the right from 768 px; stacked below. The whole row is the click target for switches |
| Danger zone | The last group on the page, set apart with the danger color on its heading or border; each action described in plain words |

```html
<div class="setting">
  <label for="overdue">
    <span>Invoice overdue</span>
    <span class="hint">The day after the due date, once per invoice.</span>
  </label>
  <input id="overdue" type="checkbox" role="switch" checked>
</div>
```

Switches: a native checkbox with `role="switch"`, 44 × 28 px or larger, labelled by its row. Never a div with a click handler.

## 2. Save model

Pick one per section and never mix them inside a section.

| Model | Use for | Behavior |
|---|---|---|
| **Instant** | Switches, selects, radio groups with low stakes | Applies on change; a status line or toast confirms; Undo for 5 seconds when the change is not trivially reversible |
| **Explicit** | Text fields, multi-field forms, anything with validation or cost | Save is disabled until something changes; a sticky bar "Unsaved changes · Discard · Save" appears when the user scrolls away; leaving warns |

```ts
// instant save with undo
async function toggle(key: string, next: boolean) {
  setValue(key, next);                                        // optimistic
  try { await api.patch('/settings', { [key]: next }); toast(`${label(key)} ${next ? 'on' : 'off'}`, { undo: () => toggle(key, !next) }); }
  catch { setValue(key, !next); toast(`Could not change ${label(key)}. Try again.`, { tone: 'error' }); }
}
```

Never a floating "Save" pill that covers content, and never a page-wide Save for a page of instant switches.

## 3. Destructive actions

- Describe the consequence in the row: "Delete the workspace and its 14 projects. This cannot be undone."
- Confirm in an alert dialog (see /ui-dialogs). For irreversible deletes, ask the user to type the name to confirm.
- The confirm button uses the danger token and names the action: "Delete workspace".
- Prefer reversible actions: archive with restore, soft delete with a 30-day grace period, shown in the row.

## 4. Members and lists

Follow /ui-tables. Include:
- Invite with an email field and a role select, sending on Enter.
- Pending invites with Resend and Revoke, and the date sent.
- Role changes confirmed when downgrading an admin or removing the last owner (block the last-owner case with a reason).
- The current user marked "You" and unable to remove themselves without transferring ownership.

## 5. States

| State | Treatment |
|---|---|
| Loading | Skeleton rows at the final row height |
| Saving | The control disabled with progress; the Save button keeps its width |
| Saved | A status line ("All changes saved") or a toast; never silent |
| Error | Under the field that failed, the value kept, the reason in words |
| Permission-limited | Controls visible but disabled, with "Only owners can change this" |
| Plan-limited | The control visible with the plan that unlocks it and a link to upgrade |

## Traps

| Trap | Why it fails | Do instead |
|---|---|---|
| Checkboxes with no label tied to them | Screen readers announce "checkbox"; the click target is tiny | Label the row, `role="switch"` |
| One-word labels ("Digest") | People cannot predict what changes | Label plus what it does and when |
| Instant and explicit saves mixed | People lose changes or save by accident | One model per section |
| Floating Save button | Covers content; unclear what it saves | Disabled Save in the section, sticky unsaved bar |
| "Are you sure?" for deletes | Says nothing about the consequence | Name the object and what is lost |
| Settings only reachable by clicking | Support cannot link to them | A URL per section |

## Must pass before done

1. /ui-verify passes on every settings section route.
2. Every destructive action has a consequence line and a confirmation; the last owner cannot be removed.
3. Every section is reachable by URL; every change shows that it saved.

## Hand off

- /ui-forms for text fields and validation, /ui-tables for member lists.
- /ui-dialogs for confirmations, /ui-toasts for save confirmations with undo.
- /ui-navigation for the settings sidebar.

Worked example with the measured before and after, the changes and the code diff: `references/example.md`.
