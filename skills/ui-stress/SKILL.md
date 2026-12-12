---
name: ui-stress
description: Stress test screens with extreme and real-world content such as long names, huge numbers, empty fields, many items, slow networks, RTL text and zoom, then fix what breaks. Use when the user asks to stress test, edge cases, break the UI, test with real data, long text handling, or says the UI breaks with real content.
---

# ui-stress

Designs are tested with perfect content. Users bring the rest. Break it here first.

## 1. Build the stress set

Create a fixture (or a `?stress=1` mode) that swaps real data for these values:

| Field type | Stress values |
|---|---|
| Person name | `Wolfeschlegelsteinhausenbergerdorff`, `Ana`, `李`, `Nguyễn Thị Minh Khai`, empty |
| Email | `a@b.co`, `firstname.middlename.lastname+filters@subdomain.company-name.co.uk` |
| Title or label | 1 character; 140 characters with no spaces; a sentence with emoji 🎉 |
| Number | 0, 1, −1, 999,999,999, 0.0001, null |
| Money | $0.00, $1,234,567.89, multi-currency (¥, €, CHF) |
| Date | Today, 3 years ago, future, invalid |
| Lists | 0 items, 1 item, 7 items, 1,000 items |
| Images | Missing, broken URL, very tall, very wide, transparent PNG |
| Text direction | Arabic or Hebrew strings (set `dir="rtl"` on a test route) |
| User-generated HTML | `<script>`, `<b>bold</b>` (must render as text) |

## 2. Environments

- Widths 320, 375, 768, 1440 and 200 percent zoom.
- Network: Slow 3G throttling, and offline.
- Locale: German (long words), Japanese (no spaces).
- Permissions: viewer role with read-only access.

## 3. Run and record

For each screen, run /ui-verify on the stress route plus a manual look at each width. Record every break: element, value, symptom (overflow, clipped, overlapping, wrapped badly, layout shift, crash, unescaped HTML).

## 4. Fix patterns

| Symptom | Fix |
|---|---|
| Long word overflows | `overflow-wrap: anywhere` on user content, `min-width: 0` on flex children |
| Single-line field clipped | Truncate with ellipsis and full value in `title` or tooltip |
| Huge numbers break layout | Abbreviate (1.2B) with exact value on hover, tabular figures, reserved width |
| Empty values show "undefined" or blanks | Fallback text ("No name") in muted style |
| Many items | Pagination or virtualization; "+12 more" for chip lists |
| Missing images | Fallback avatar with initials, neutral placeholder for media |
| RTL broken | Logical properties (`margin-inline-start`, `inset-inline-end`), flip directional icons |
| Unescaped HTML | Render as text; never `dangerouslySetInnerHTML` with user content |

## Done when

1. Every screen passes /ui-verify with the stress fixture.
2. Break table recorded with every item fixed.
3. Stress fixture kept in the repo for future checks.
